// 第3章・練習2の完成コード：MediaRecorder（録音・Space再生停止・縦移動で音量変更）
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
  textAlign(CENTER, CENTER);
  textSize(15);

  if (isRecording) {
    fill('#ff4757');
    text('🔴 録音中... マイクに話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 230);
  } else if (recordedAudio) {
    // マウス横位置：スピード＆声の高さ（0.5倍 〜 2.0倍）
    let rate = constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);
    recordedAudio.playbackRate = rate;

    // マウス縦位置：音量（上＝1.0、下＝0.0）
    let vol = constrain(map(mouseY, height, 0, 0.0, 1.0), 0.0, 1.0);
    recordedAudio.volume = vol;

    hiyoko.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));

    if (recordedAudio.paused) {
      fill('#f1c40f');
      text('⏸ 一時停止中（[Space]キーで再開）', width / 2, 230);
    } else {
      fill('#2ed573');
      text(
        `🔊 再生中！（[Space]キーで一時停止）\nスピード＆高さ：${rate.toFixed(2)}倍 ／ 音量：${Math.round(vol * 100)}%`,
        width / 2,
        230
      );
    }
  } else {
    fill('#ffffff');
    text('🎤 [R]キーで録音スタート！\n（ブラウザのマイク許可を「許可」してください）', width / 2, 230);
  }
}

function keyPressed() {
  if (key === 'r' || key === 'R') startRecording();
  if (key === 's' || key === 'S') stopRecording();

  // スペースキーで再生／一時停止を切り替え
  if (key === ' ' && recordedAudio) {
    if (recordedAudio.paused) {
      recordedAudio.play();
      hiyoko.changeAni('talk');
    } else {
      recordedAudio.pause();
      hiyoko.changeAni('idle');
    }
  }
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
