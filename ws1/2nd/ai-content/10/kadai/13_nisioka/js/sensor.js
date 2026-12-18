
/* =========================================
   BREATHE
   Distance Sensor
========================================= */

const Sensor = {

    // 接続状態
    isConnected: false,

    // Arduinoから受け取った数値
    rawValue: 120,

    // 0.0〜1.0に変換した数値
    value: 0,

    // センサーの調整値
    minVal: 120,
    maxVal: 600,

    // 値の滑らかさ
    smoothing: 0.15,

    // シリアル通信
    port: null,
    reader: null,

    // =====================================
    // Arduino接続
    // =====================================

    async connect() {

        if (!('serial' in navigator)) {

            alert(
                'このブラウザはWeb Serial APIに対応していません。\nGoogle ChromeまたはMicrosoft Edgeを使用してください。'
            );

            return false;

        }

        if (this.isConnected) {
            return true;
        }

        try {

            // ポート選択
            this.port = await navigator.serial.requestPort();

            // Arduinoと接続
            await this.port.open({
                baudRate: 9600
            });

            this.isConnected = true;

            console.log('Arduinoに接続しました！');

            // データ読み取り開始
            const decoder = new TextDecoderStream();

            this.port.readable.pipeTo(
                decoder.writable
            ).catch((error) => {

                if (this.isConnected) {
                    console.error('通信エラー:', error);
                }

            });

            this.reader = decoder.readable.getReader();

            // 読み取り処理はバックグラウンドで実行
            this.readData();

            return true;

        } catch (error) {

            console.error('接続エラー:', error);

            this.isConnected = false;

            return false;

        }

    },

    // =====================================
    // Arduinoデータ読み取り
    // =====================================

    async readData() {

        let buffer = '';

        try {

            while (this.isConnected) {

                const result = await this.reader.read();

                if (result.done) {
                    break;
                }

                buffer += result.value;

                const lines = buffer.split(/\r?\n/);

                buffer = lines.pop() || '';

                for (const line of lines) {

                    const num = Number(line.trim());

                    if (Number.isFinite(num)) {

                        this.rawValue = num;

                    }

                }

            }

        } catch (error) {

            if (this.isConnected) {
                console.error('データ読み取りエラー:', error);
            }

        } finally {

            this.isConnected = false;

            console.log('センサーとの通信が終了しました');

        }

    },

    // =====================================
    // センサー値を更新
    // =====================================

    update() {

        if (!this.isConnected) return;

        // 最小値〜最大値に制限
        const clamped = Math.max(
            this.minVal,
            Math.min(this.maxVal, this.rawValue)
        );

        // 0〜1に変換
        const mapped =
            (clamped - this.minVal) /
            (this.maxVal - this.minVal);

        // 滑らかに変化させる
        this.value +=
            (mapped - this.value) * this.smoothing;

    },

    // =====================================
    // 接続解除
    // =====================================

    async disconnect() {

        this.isConnected = false;

        try {

            if (this.reader) {

                await this.reader.cancel();

                this.reader.releaseLock();

                this.reader = null;

            }

            if (this.port) {

                await this.port.close();

                this.port = null;

            }

            console.log('センサーを切断しました');

        } catch (error) {

            console.error('切断エラー:', error);

        }

    }

};
