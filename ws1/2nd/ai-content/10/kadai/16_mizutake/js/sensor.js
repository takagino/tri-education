const Sensor = {
  isConnected: false,
  rawValue: 50,
  value: 0,
  minVal: 50,
  maxVal: 600,
  errorMessage: '',

  async connect() {
    if (!('serial' in navigator)) {
      this.errorMessage = 'Chrome / Edge の HTTPS または localhost で開いてください';
      return false;
    }

    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      this.isConnected = true;
      this.errorMessage = '';

      // 接続完了を先に返し、読み取りはバックグラウンドで続ける。
      this.readStream(port).catch((error) => {
        console.error('センサー読み取りエラー:', error);
        this.isConnected = false;
        this.errorMessage = 'センサーから値を読み取れませんでした';
      });
      return true;
    } catch (error) {
      console.error('センサー接続エラー:', error);
      this.isConnected = false;
      this.errorMessage = error.name === 'NotFoundError'
        ? 'ポートが選択されませんでした'
        : '接続できませんでした。ポートとArduinoを確認してください';
      return false;
    }
  },

  async readStream(port) {
    const decoder = new TextDecoderStream();
    const pipeDone = port.readable.pipeTo(decoder.writable);
    const reader = decoder.readable.getReader();
    let buffer = '';

    try {
      while (this.isConnected) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop();
        for (const line of lines) {
          const number = Number.parseFloat(line.trim());
          if (Number.isFinite(number)) this.rawValue = number;
        }
      }
    } finally {
      reader.releaseLock();
      await pipeDone.catch(() => {});
      this.isConnected = false;
    }
  },

  update() {
    if (!this.isConnected) return;
    const range = this.maxVal - this.minVal;
    const mapped = Math.min(1, Math.max(0, (this.rawValue - this.minVal) / range));
    this.value += (mapped - this.value) * 0.15;
  }
};
