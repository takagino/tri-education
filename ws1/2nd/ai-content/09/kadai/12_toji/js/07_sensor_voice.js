let yukidaruma;
let mediaRecorder;
let chunks = [];
let recordedAudio = null;
let isRecording = false;
let recognition;
let isListening = false;
let isSpeaking = false;
let statusText = '［V］キーで雪だるまと会話しよう！';
let snowflakes = [];

const sheetFrameWidth = 1134 / 4;
const sheetFrameHeight = 851 / 3;

function getSheetRow(row) {
  return Array.from({ length: 4 }, (_, column) => [
    column * sheetFrameWidth,
    row * sheetFrameHeight,
    sheetFrameWidth,
    sheetFrameHeight
  ]);
}

function setup() {
  new Canvas(500, 300);
  snowflakes = Array.from({ length: 70 }, () => ({
    x: random(width),
    y: random(height),
    size: random(2, 6),
    speed: random(0.4, 1.4),
    drift: random(-0.3, 0.3)
  }));

  yukidaruma = new Sprite(250, 120);
  yukidaruma.addAni('idle', loadAni('assets/sheet_yukidaruma.png', getSheetRow(0)));
  yukidaruma.addAni('talk', loadAni('assets/sheet_yukidaruma.png', getSheetRow(1)));
  yukidaruma.addAni('branch', loadAni('assets/sheet_yukidaruma.png', getSheetRow(2)));
  yukidaruma.scale = 0.4;
  yukidaruma.anis.idle.frameDelay = 10;
  yukidaruma.anis.talk.frameDelay = 6;
  yukidaruma.anis.branch.frameDelay = 10;
  yukidaruma.changeAni('idle');

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      if (isSpeaking) return;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (!event.results[i].isFinal) continue;
        const text = event.results[i][0].transcript.trim();
        statusText = `聞き取った言葉：「${text}」`;
        reactToVoice(text);
      }
    };

    recognition.onend = () => {
      if (isListening && !isSpeaking && !isRecording) recognition.start();
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        statusText = `音声認識エラー：${event.error}`;
      }
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) {
        isListening = false;
      }
    };
  } else {
    statusText = 'このブラウザでは音声認識を使えません。Chrome を試してください。';
  }
}

function draw() {
  clear();
  background('#1a1f36');
  drawSnow();
  textAlign(CENTER, CENTER);
  textSize(16);

if (Sensor.isConnected) {
  Sensor.update();
}

  if (isListening) {
    fill('#74b9ff');
    textSize(14);
    text(`💬 雪だるまと会話中！\n${statusText}\n話しかけてみよう：\n「おはよう」「こんにちは」／「大きく」「小さく」\n「もとにもどって」／「踊って」`, width / 2, 225);
    textSize(16);
  } else if (isRecording) {
    fill('#ff4757');
    text('🔴 録音中... マイクに話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 230);
  } else if (recordedAudio) {
    // マウスのX座標に応じて、声の高さ＆スピードを 0.5倍 〜 2.0倍 に変化
    let rate = Sensor.isConnected
  ? map(Sensor.value, 0.0, 1.0, 0.5, 2.0)
  : constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);
    recordedAudio.playbackRate = rate;

    // マウスを上に動かすほど大きく、下に動かすほど小さくする
    let volume = constrain(map(mouseY, 0, height, 1, 0), 0, 1);
    recordedAudio.volume = volume;

    // 声のスピードに合わせて、雪だるまのアニメーション速度も変える！
    yukidaruma.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));

    fill('#2ed573');
    text(`🔊 左右：スピード＆高さ ${rate.toFixed(2)} 倍　上下：音量 ${(volume * 100).toFixed(0)}%`, width / 2, 230);
  } else {
    fill('#ffffff');
    text('🎤 [R]キーで録音スタート！\n💬 [V]キーで雪だるまとの会話を開始！\n（ブラウザのマイク許可を「許可」してください）', width / 2, 230);
  }
}

function drawSnow() {
  noStroke();
  fill(255, 255, 255, 190);

  for (const snow of snowflakes) {
    snow.y += snow.speed;
    snow.x += snow.drift + sin(frameCount * 0.02 + snow.y * 0.04) * 0.25;

    if (snow.y > height + snow.size) {
      snow.y = -snow.size;
      snow.x = random(width);
    }
    if (snow.x < -snow.size) snow.x = width + snow.size;
    if (snow.x > width + snow.size) snow.x = -snow.size;

    circle(snow.x, snow.y, snow.size);
  }
}

// draw() の下に追加
function keyPressed() {
  if (key === 'v' || key === 'V') {
    toggleVoiceListening();
    return false;
  }

  if (key === 'b' || key === 'B') {
    yukidaruma.changeAni('branch');
    return false;
  }

  if (key === ' ' && recordedAudio) {
    if (recordedAudio.paused) {
      recordedAudio.play();
      yukidaruma.changeAni('talk');
    } else {
      recordedAudio.pause();
      yukidaruma.changeAni('idle');
    }
    return false;
  }

  if (key === 'r' || key === 'R') startRecording();
  if (key === 's' || key === 'S') stopRecording();
}

async function startRecording() {
  if (isRecording) return;
  if (isListening) stopVoiceListening();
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
    recordedAudio.preservesPitch = false; // ★ スピードと一緒に声の高さも変える！
    recordedAudio.loop = true;
      recordedAudio.play();
      yukidaruma.changeAni('talk'); // 雪だるまのアニメーション開始

    stream.getTracks().forEach((track) => track.stop());
  };

  mediaRecorder.start();
    isRecording = true;
    yukidaruma.changeAni('idle'); // 録音中は待機に戻す
}

function stopRecording() {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    isRecording = false;
  }
}

function toggleVoiceListening() {
  if (!recognition) return;

  if (isListening) {
    stopVoiceListening();
    statusText = '会話モードを終了しました。';
    return;
  }

  if (recordedAudio) recordedAudio.pause();
  isListening = true;
  statusText = '聞き取り中… 雪だるまに話しかけて！';
  recognition.start();
}

function stopVoiceListening() {
  isListening = false;
  if (recognition) recognition.stop();
}

function reactToVoice(text) {
  if (text.includes('おはよう')) {
    speak('おはよう！ 今日も寒いね。');
  } else if (text.includes('こんにちは')) {
    speak('こんにちは！ 遊びに来てくれてうれしいな。');
  } else if (text.includes('大きく')) {
    yukidaruma.scale = constrain(yukidaruma.scale + 0.1, 0.2, 0.8);
    speak('大きくなったよ！');
  } else if (text.includes('小さく')) {
    yukidaruma.scale = constrain(yukidaruma.scale - 0.1, 0.2, 0.8);
    speak('小さくなったよ。');
  } else if (text.includes('もとにもどって') || text.includes('元に戻って')) {
    yukidaruma.scale = 0.4;
    yukidaruma.changeAni('idle');
    speak('元の大きさに戻ったよ。');
  } else if (text.includes('踊って')) {
    yukidaruma.changeAni('branch');
    speak('楽しく踊るよ！', 'branch');
  } else {
    speak('ごめんね、もう一度言ってみて。');
  }
}

function speak(message, endAnimation = 'idle') {
  speechSynthesis.cancel();
  isSpeaking = true;
  if (recognition) recognition.stop();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = 'ja-JP';
  utterance.pitch = 1.25;
  utterance.rate = 1.1;
  utterance.onstart = () => {
    // 「踊って」のときは、返事をしている間も3行目を表示する。
    yukidaruma.changeAni(endAnimation === 'branch' ? 'branch' : 'talk');
  };
  utterance.onend = () => {
    isSpeaking = false;
    if (yukidaruma.ani.name === 'talk') yukidaruma.changeAni(endAnimation);
    if (isListening && !isRecording) recognition.start();
  };
  speechSynthesis.speak(utterance);
}

// js/07_sensor_voice.js の末尾に追加
function mousePressed() {
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}
