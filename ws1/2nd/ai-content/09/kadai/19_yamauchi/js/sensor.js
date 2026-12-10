// 1204/js/sensor.js の距離センサー用インターフェースを使用。
const Sensor = {
  isConnected: false,
  rawValue: null,
  value: 0,
  minVal: 120, // 手が遠いときの生値
  maxVal: 600, // 手が近いときの生値（遠いときより小さくても可）

  async connect(status) {
    let port;
    let reader;
    let opened = false;
    status.textContent = 'ポートを選択してください';

    try {
      port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      opened = true;
      status.textContent = '距離センサーのデータを待っています';

      reader = port.readable.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!/^[+-]?\d+$/.test(line.trim())) continue;
          const raw = Number(line.trim());
          if (!Number.isSafeInteger(raw)) continue;
          this.rawValue = raw;
          if (!this.isConnected) {
            this.value = this.normalize(raw);
            this.isConnected = true;
            status.textContent = 'Arduino 接続済み';
          }
        }
      }
      status.textContent = 'Arduino の接続が切れました';
    } catch (error) {
      if (opened) {
        status.textContent = 'Arduino の接続が切れました';
      } else if (error.name === 'NotFoundError') {
        status.textContent = 'ポートの選択をキャンセルしました';
      } else {
        status.textContent = '接続できません。シリアルモニタなどを閉じて再試行してください';
      }
    } finally {
      this.isConnected = false;
      this.rawValue = null;
      this.value = 0;
      reader?.releaseLock();
      if (opened) await port.close().catch(() => {});
    }
  },

  normalize(raw) {
    const proximity = (raw - this.minVal) / (this.maxVal - this.minVal);
    return Math.max(0, Math.min(1, proximity));
  },

  update() {
    if (!this.isConnected) return;
    this.value += (this.normalize(this.rawValue) - this.value) * 0.2;
  }
};
