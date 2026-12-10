const Sensor = {
    isConnected: false,
    joyX: 0,            // -1.0 (左) 〜 +1.0 (右)
    joyY: 0,            // -1.0 (上) 〜 +1.0 (下)
    joyBtn: false,      // true: 押されている / false: 離されている
    rawDistance: 0,     // 距離センサーの値（cm）
    isNight: false,     // 昼夜フラグ
    nightDistance: 20,  // 20cm以内で夜
    dayDistance: 30,    // 30cm以上で昼（間は状態を維持）
    deadZone: 40,       // ジョイスティック不感帯

    async connect() {
        if (!('serial' in navigator)) {
            alert('Google Chrome または Microsoft Edge を使用してください。');
            if (typeof showGameMessage === 'function') {
                showGameMessage('センサー接続にはChromeまたはEdgeが必要です。');
            }
            return;
        }

        try {
            const port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            this.isConnected = true;
            console.log('🟢 Arduinoに接続しました');

            // 受信ループはバックグラウンドで開始し、connect() 自体はすぐ完了させる
            this.readLoop(port);
        } catch (err) {
            console.error(err);
            this.isConnected = false;
            if (typeof showGameMessage === 'function') {
                showGameMessage('センサーに接続できませんでした。USB接続とポート選択を確認してください。');
            }
        }
    },

    async readLoop(port) {
        try {
            const textDecoder = new TextDecoderStream();
            port.readable.pipeTo(textDecoder.writable);
            const reader = textDecoder.readable.getReader();

            let buffer = '';
            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += value;
                const lines = buffer.split('\n');
                buffer = lines.pop();

                for (const line of lines) {
                    const parts = line.trim().split(',');
                    if (parts.length >= 4) {
                        const rawX = parseInt(parts[0], 10);
                        const rawY = parseInt(parts[1], 10);
                        const rawBtn = parseInt(parts[2], 10);
                        // x,y,button,distance または x,y,button,light,distance の形式に対応
                        const rawDistance = parseFloat(parts.length >= 5 ? parts[4] : parts[3]);

                        if (!isNaN(rawX) && !isNaN(rawY) && !isNaN(rawBtn) && !isNaN(rawDistance)) {
                            this.updateValues(rawX, rawY, rawBtn, rawDistance);
                        }
                    }
                }
            }
        } catch (err) {
            console.error(err);
            this.isConnected = false;
        }
    },

    updateValues(rawX, rawY, rawBtn, rawDistance) {
        // ジョイスティック加工（中心512基準）
        let dx = rawX - 512;
        let dy = rawY - 512;
        if (Math.abs(dx) < this.deadZone) dx = 0;
        if (Math.abs(dy) < this.deadZone) dy = 0;

        this.joyX = Math.max(-1, Math.min(1, dx / (512 - this.deadZone)));
        this.joyY = Math.max(-1, Math.min(1, dy / (512 - this.deadZone)));

        // 押し込みボタン状態
        this.joyBtn = (rawBtn === 1);

        // 距離センサーで昼夜を切り替える。閾値の間はちらつきを防ぐため状態を維持。
        this.rawDistance = rawDistance;
        if (rawDistance > 0 && rawDistance <= this.nightDistance) {
            this.isNight = true;
        } else if (rawDistance >= this.dayDistance) {
            this.isNight = false;
        }
    }
};
