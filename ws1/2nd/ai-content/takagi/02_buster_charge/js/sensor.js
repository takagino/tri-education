// ADXL335 3軸加速度センサー（Web Serial API + キーボードテスト対応）
const Sensor = {
  isConnected: false,
  rawX: 338,
  rawY: 338,
  rawZ: 405,

  // ADXL335（3.3V駆動・Arduino 5V基準）の0G付近の目安値
  zeroG: 338,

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
      const ax = this.rawX - this.zeroG;
      const az = this.rawZ - this.zeroG;
      let deg = (Math.atan2(ax, az) * 180) / Math.PI;
      if (this.invertAngle) deg = -deg;
      this.rawAngle = deg;

      const target = constrain(deg - this.angleOffset, -55, 65);
      this.angle = lerp(this.angle, target, 0.22);
    } else {
      // 未接続時は上下キー（↑/↓・W/S）で角度を操作
      if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
        this.simAngle = min(55, this.simAngle + 1.8);
      }
      if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
        this.simAngle = max(-45, this.simAngle - 1.8);
      }
      this.angle = lerp(this.angle, this.simAngle, 0.25);
    }
  }
};
