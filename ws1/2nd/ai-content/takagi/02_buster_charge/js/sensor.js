// 3軸加速度センサー（Web Serial API + キーボードテスト対応）
const Sensor = {
  isConnected: false,
  rawX: 500,
  rawY: 500,
  rawZ: 600,

  // 加速度センサーの値の範囲・水平基準値・判定しきい値
  minVal: 400,
  maxVal: 600,
  zeroG: 500,
  maxAngle: 90,         // x=400で+90°（上向き）、x=500で0°（水平）、x=600で-90°（下向き）
  chargeXTolerance: 15, // xが 500±15（485〜515）の範囲でチャージ
  chargeYTolerance: 30, // yが 500±30（470〜530）の範囲でチャージ
  fireZThreshold: 500,  // zがこの値以下（腕を振り上げた時）で発射

  // 水平キャリブレーション用オフセット（度）と向き反転フラグ
  angleOffset: 0,
  invertAngle: false,
  rawAngle: 0,
  angle: 0, // スムージング後の腕の角度（度：水平=0、上向き=+、下向き=-）

  // キーボードテスト用の目標角度
  simAngle: -20,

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
          if (parts.length >= 3) {
            const x = parseInt(parts[0], 10);
            const y = parseInt(parts[1], 10);
            const z = parseInt(parts[2], 10);
            if (!isNaN(x)) this.rawX = x;
            if (!isNaN(y)) this.rawY = y;
            if (!isNaN(z)) this.rawZ = z;
          }
        }
      }
    } catch (err) {
      console.error(err);
      this.isConnected = false;
    }
  },

  // 今のバズーカの構えを「水平（0°）」として記憶する
  calibrateHorizontal() {
    this.angleOffset = this.rawAngle;
  },

  update() {
    if (this.isConnected) {
      const clampedX = constrain(this.rawX, this.minVal, this.maxVal);
      // 400が上向き(+maxAngle)、500が水平(0°)、600が下向き(-maxAngle)
      let deg = map(clampedX, this.minVal, this.maxVal, this.maxAngle, -this.maxAngle);
      if (this.invertAngle) deg = -deg;
      this.rawAngle = deg;

      const target = constrain(deg - this.angleOffset, -this.maxAngle, this.maxAngle);
      this.angle = lerp(this.angle, target, 0.22);
    } else {
      // 未接続時は上下キー（↑/↓・W/S）で角度を操作
      if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
        this.simAngle = min(this.maxAngle, this.simAngle + 1.8);
      }
      if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
        this.simAngle = max(-this.maxAngle, this.simAngle - 1.8);
      }
      this.angle = lerp(this.angle, this.simAngle, 0.25);
    }
  },

  // xとyが共に500に近いか（未接続時は角度が水平付近か）
  get isChargingReady() {
    if (this.isConnected) {
      return (
        Math.abs(this.rawX - this.zeroG) <= this.chargeXTolerance &&
        Math.abs(this.rawY - this.zeroG) <= this.chargeYTolerance
      );
    }
    return Math.abs(this.angle) <= 12;
  },

  // zがしきい値以下（腕を振り上げて400付近になった時）か（未接続時は腕を上げたか）
  get isFireTriggered() {
    if (this.isConnected) {
      return this.rawZ <= this.fireZThreshold;
    }
    return this.angle >= 18;
  }
};
