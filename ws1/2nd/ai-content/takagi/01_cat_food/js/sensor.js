// 左右2つの距離センサー（Web Serial API + キーボードテスト対応）
const Sensor = {
  isConnected: false,
  leftRaw: 0,
  rightRaw: 0,
  leftValue: 0,    // 0.0（お皿なし）〜 1.0（お皿あり）
  rightValue: 0,   // 0.0（お皿なし）〜 1.0（お皿あり）

  // 距離センサーのアナログ値の範囲（環境・箱の高さに合わせて調整）
  minVal: 120,     // 遠い時（お皿を乗せていない時）
  maxVal: 550,     // 近い時（お皿を乗せた時）
  threshold: 0.45, // お皿ありと判定するしきい値（0.0〜1.0）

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
      const clampedL = constrain(this.leftRaw, this.minVal, this.maxVal);
      const mappedL = map(clampedL, this.minVal, this.maxVal, 0.0, 1.0);
      this.leftValue = lerp(this.leftValue, mappedL, 0.25);

      const clampedR = constrain(this.rightRaw, this.minVal, this.maxVal);
      const mappedR = map(clampedR, this.minVal, this.maxVal, 0.0, 1.0);
      this.rightValue = lerp(this.rightValue, mappedR, 0.25);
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
