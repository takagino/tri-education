// 07と同じWeb Serial接続（9600bps）。Arduino用ファイルはこの作品には不要です。
// 1行1数値、または07形式の「X,Y,ボタン,センサー値」に対応します。
const Sensor = {
    isConnected: false,
    isConnecting: false,
    rawValue: null,
    value: 0,
    // CSVで受け取る場合のセンサー列（0始まり）。07と同じ4列目を使用。
    inputColumn: 3,
    farValue: 50,
    nearValue: 600,
    lastReceivedAt: 0,
    status: 'Arduino未接続',

    get hasFreshData() {
        return this.isConnected && this.rawValue !== null &&
            performance.now() - this.lastReceivedAt < 1500;
    },

    acceptLine(line) {
        const parts = line.trim().split(',');
        // 未知の形式を距離として扱わず、単一数値または07の4列形式のみ受信。
        if (parts.length !== 1 && parts.length < 4) return;
        const required = parts.length === 1 ? parts : parts.slice(0, Math.max(4, this.inputColumn + 1));
        if (required.some(part => !/^-?\d+(\.\d+)?$/.test(part.trim()))) return;
        const number = Number(parts[parts.length === 1 ? 0 : this.inputColumn]);
        if (!Number.isFinite(number) || number < 0) return;
        this.rawValue = number;
        this.lastReceivedAt = performance.now();
    },

    calibrate(kind) {
        if (!this.hasFreshData) {
            this.status = 'Arduinoを接続し、データを受信してから記録してください';
            return;
        }
        const far = kind === 'far' ? this.rawValue : this.farValue;
        const near = kind === 'near' ? this.rawValue : this.nearValue;
        if (far === near) {
            this.status = '手の位置を変えて記録してください（遠い値と近い値が同じです）';
            return;
        }
        this.farValue = far;
        this.nearValue = near;
        this.status = `距離を調整しました：遠い ${far} / 近い ${near}`;
    },

    async connect() {
        if (this.isConnected || this.isConnecting) return;
        if (!('serial' in navigator)) {
            this.status = 'Arduino接続にはChromeまたはEdgeを使用してください';
            return;
        }
        this.isConnecting = true;
        this.status = 'Arduinoのポートを選択してください';
        let port;
        try {
            port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            this.isConnected = true;
            this.rawValue = null;
            this.value = 0;
            this.status = '接続しました。データの受信を待っています';
            void this.readLoop(port);
        } catch (error) {
            this.status = error.name === 'NotFoundError'
                ? 'ポート選択をキャンセルしました'
                : '接続できません：シリアルモニタを閉じて再接続してください';
            if (port?.readable) await port.close().catch(() => {});
        } finally {
            this.isConnecting = false;
        }
    },

    async readLoop(port) {
        let reader;
        try {
            reader = port.readable.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop();
                for (const line of lines) this.acceptLine(line);
                if (buffer.length > 4096) buffer = '';
                if (this.hasFreshData && this.status.includes('受信を待っています')) {
                    this.status = 'Arduino接続済み：手を近づけてみてください';
                }
            }
        } catch (error) {
            console.info('Arduino:', error.message);
        } finally {
            if (reader) reader.releaseLock();
            await port.close().catch(() => {});
            this.isConnected = false;
            this.rawValue = null;
            this.value = 0;
            this.status = '接続が切れました。ボタンで試せます';
        }
    },

    update() {
        if (!this.hasFreshData || this.farValue === this.nearValue) {
            this.value = 0;
            return;
        }
        const target = Math.max(0, Math.min(1,
            (this.rawValue - this.farValue) / (this.nearValue - this.farValue)));
        // センサーの細かな揺れだけをならす。再生速度の上限は設けない。
        this.value += (target - this.value) * 0.2;
    }
};
