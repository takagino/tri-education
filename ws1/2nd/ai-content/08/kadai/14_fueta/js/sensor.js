// Arduinoのシリアル値を受け取る処理
// Arduino側は Serial.println(値); で 1行1数値 を 9600bps で送る想定です。
const Sensor = {
  isConnected: false,
  rawValue: 0,
  value: 0, // 0 = 遠い / 1 = 近い（なめらかにした値）

  // ★ここをお使いのセンサーの実測値に合わせてください★
  //   farValue  = 遠いとき（誰もいないとき）にシリアルモニタに出る値
  //   nearValue = 近いとき（近づいたとき）にシリアルモニタに出る値
  // 超音波センサー(HC-SR04など・cm表示)の場合は小さいほど近いので
  //   farValue: 150, nearValue: 20 のように「far > near」にすればOKです。
  // 赤外線(アナログ)センサーの場合は大きいほど近いので
  //   farValue: 120, nearValue: 600 のように「far < near」にしてください。
  farValue: 120,
  nearValue: 600,

  async connect() {
    if (!('serial' in navigator)) {
      alert('Web Serial APIに対応したGoogle ChromeまたはMicrosoft Edgeで開いてください。');
      return false;
    }

    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 9600 });
      this.isConnected = true;
      console.log('Arduinoに接続しました');

      // 読み取りはバックグラウンドで継続し、接続処理はすぐに返す
      (async () => {
        const decoder = new TextDecoderStream();
        const closed = port.readable.pipeTo(decoder.writable).catch(() => {});
        const reader = decoder.readable.getReader();
        let buffer = '';

        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += value;
            // 改行で1行ずつに分割（※以前はバックスラッシュが二重で分割できていなかった）
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() ?? '';

            for (const line of lines) {
              const match = line.trim().match(/-?\d+(?:\.\d+)?/);
              if (match) this.rawValue = Number(match[0]);
            }
          }
        } catch (error) {
          console.error('シリアル読み取りエラー:', error);
        } finally {
          reader.releaseLock();
          this.isConnected = false;
          this.value = 0;
          await closed;
        }
      })();

      return true;
    } catch (error) {
      console.error('シリアル接続エラー:', error);
      this.isConnected = false;
      alert('Arduinoに接続できませんでした。ポートや接続状態を確認してください。');
      return false;
    }
  },

  // farValue -> 0 、nearValue -> 1 になるように正規化（大小どちらの向きでも可）
  update() {
    if (!this.isConnected) return;
    const mapped = (this.rawValue - this.farValue) / (this.nearValue - this.farValue);
    this.value = lerp(this.value, constrain(mapped, 0, 1), 0.12);
  }
};
