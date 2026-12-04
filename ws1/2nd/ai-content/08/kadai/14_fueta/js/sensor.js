const Sensor = {
    isConnected: false,
    rawValue: 0,
    value: 0,
    minVal: 50,   // 遠いときのセンサー値に合わせて調整
    maxVal: 600,  // 近いときのセンサー値に合わせて調整

    async connect() {
        if (!('serial' in navigator)) {
            alert('Google Chrome または Microsoft Edge を使用してください。');
            return;
        }

        try {
            const port = await navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            this.isConnected = true;
            console.log('Arduinoに接続しました');

            const decoder = new TextDecoderStream();
            port.readable.pipeTo(decoder.writable);
            const reader = decoder.readable.getReader();
            let buffer = '';

            while (true) {
                const { value, done } = await reader.read();
                if (done) break;

                buffer += value;
                const lines = buffer.split('\n');
                buffer = lines.pop();

                for (const line of lines) {
                    const num = Number.parseInt(line.trim(), 10);
                    if (Number.isFinite(num)) {
                        this.rawValue = num;
                    }
                }
            }
        } catch (err) {
            if (err.name === 'NotFoundError') {
                console.info('ポート選択がキャンセルされました');
            } else {
                console.error('シリアル接続エラー:', err);
            }
            this.isConnected = false;
        }
    },

    update() {
        if (!this.isConnected) return;

        const clamped = constrain(this.rawValue, this.minVal, this.maxVal);
        const mapped = map(clamped, this.minVal, this.maxVal, 0, 1);
        this.value = lerp(this.value, mapped, 0.2);
    }
};