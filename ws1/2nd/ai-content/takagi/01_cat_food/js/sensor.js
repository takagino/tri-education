// 左右2つの距離センサー（Web Serial API + キーボードテスト対応）
const Sensor = {
  isConnected: false,
  leftRaw: 0,
  rightRaw: 0,
  leftValue: 0,    // 0.0（お皿なし）〜 1.0（お皿あり）
  rightValue: 0,   // 0.0（お皿なし）〜 1.0（お皿あり）

  // 距離センサーのしきい値範囲（この範囲内でお皿あり＝餌が出る）
  minTriggerVal: 250,
  maxTriggerVal: 400,
  threshold: 0.5,  // お皿ありと判定する内部しきい値（0.0〜1.0）

  // キーボードテスト用フラグ（未接続時の動作確認・撮影用）
  simLeft: false,
  simRight: false,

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
          if (parts.length >= 2) {
            const l = parseInt(parts[0], 10);
            const r = parseInt(parts[1], 10);
            if (!isNaN(l)) this.leftRaw = l;
            if (!isNaN(r)) this.rightRaw = r;
          }
        }
      }
    } catch (err) {
      console.error(err);
      this.isConnected = false;
    }
  },

  update() {
    if (this.isConnected) {
      const targetL =
        this.leftRaw >= this.minTriggerVal && this.leftRaw <= this.maxTriggerVal ? 1.0 : 0.0;
      this.leftValue = lerp(this.leftValue, targetL, 0.35);

      const targetR =
        this.rightRaw >= this.minTriggerVal && this.rightRaw <= this.maxTriggerVal ? 1.0 : 0.0;
      this.rightValue = lerp(this.rightValue, targetR, 0.35);
    } else {
      // 未接続時はキーボードのテスト状態を使う
      this.leftValue = lerp(this.leftValue, this.simLeft ? 1.0 : 0.0, 0.25);
      this.rightValue = lerp(this.rightValue, this.simRight ? 1.0 : 0.0, 0.25);
    }
  },

  get hasLeft() {
    return this.leftValue >= this.threshold;
  },

  get hasRight() {
    return this.rightValue >= this.threshold;
  }
};
