// 第6章 パターンB：距離センサー × ボイスチェンジャー
let hiyoko;
let mediaRecorder;
let chunks = [];
let recordedAudio = null;
let isRecording = false;

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 120, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle:   { row: 0, frames: 4 },
    talk:   { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat:    { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');
}

function draw() {
  clear();
  background('#1a1f36');

  if (Sensor.isConnected) {
    Sensor.update();
    fill('#ffffff');
    textAlign(LEFT, TOP);
    textSize(14);
    text(`Sensor: ${Sensor.value.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 16);
  }

  textAlign(CENTER, CENTER);
  textSize(16);

  if (isRecording) {
    fill('#ff4757');
    text('🔴 録音中... マイクに話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 230);
  } else if (recordedAudio) {
    let rate = Sensor.isConnected
      ? map(Sensor.value, 0.0, 1.0, 0.5, 2.0)
      : constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);

    recordedAudio.playbackRate = rate;
    hiyoko.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));

    fill('#2ed573');
    text(`🔊 再生中！（${Sensor.isConnected ? 'センサー' : 'マウス'}で操作）\n現在のスピード＆高さ：${rate.toFixed(2)} 倍`, width / 2, 230);
  } else {
    fill('#ffffff');
    text('画面クリックでArduino接続 ／ [R]キーで録音スタート！', width / 2, 230);
  }
}

function mousePressed() {
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function keyPressed() {
  if (key === 'r' || key === 'R') startRecording();
  if (key === 's' || key === 'S') stopRecording();
}

async function startRecording() {
  if (isRecording) return;
  if (recordedAudio) {
    recordedAudio.pause();
    recordedAudio = null;
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
  chunks = [];

  mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
  mediaRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'audio/webm' });
    const url = URL.createObjectURL(blob);
    recordedAudio = new Audio(url);
    recordedAudio.preservesPitch = false;
    recordedAudio.loop = true;
    recordedAudio.play();

    hiyoko.changeAni('talk');
    stream.getTracks().forEach((track) => track.stop());
  };

  mediaRecorder.start();
  isRecording = true;
  hiyoko.changeAni('idle');
}

function stopRecording() {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    isRecording = false;
  }
}
