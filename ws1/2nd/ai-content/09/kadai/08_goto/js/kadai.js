// 星の表示と音声認識（センサーの処理は sensor_kadai.js）。
let starSheet;
let selectedStar = null; // 星の名前を聞き取るまでは、説明文を表示しない。
let micMessage = '星の説明を知りたいときは、画面をクリックしてください';
let recognition;
let wantsListening = false;
let recognitionRunning = false;
let recognitionStarting = false;
let recognitionTimer;

// star.png は100px区切り。空白のコマは再生しない。
// 遠い：2段目、近い：3段目、もっと近い：1段目。
const STAR_ANIMATIONS = {
  far: { row: 1, frames: 4 },
  mid: { row: 2, frames: 6 },
  near: { row: 0, frames: 5 }
};
const STAR_CELL_SIZE = 100;
const STAR_FRAME_MS = 330;
const STAR_NAMES = { altair: 'アルタイル', vega: 'ベガ', deneb: 'デネブ', all: '夏の大三角' };
const STAR_DESCRIPTIONS = {
  all: 'こと座のベガ、はくちょう座のデネブ、\nわし座のアルタイルを結んだ大きな三角形です。',
  deneb: 'はくちょう座の尾にある明るい星です。\n夏の大三角をつくる3つの星のひとつです。',
  altair: 'わし座で最も明るい星です。\n七夕では「彦星」として知られています。',
  vega: 'こと座で最も明るい星です。\n七夕では「織姫星」として知られています。'
};

function preload() {
  starSheet = loadImage('assets/star.png');
}

function setup() {
  // 星のサイズと位置はそのまま、下に音声操作の案内を表示する。
  createCanvas(500, 440);
  imageMode(CENTER);
  textFont('sans-serif');
  setupRecognition();
}

function draw() {
  background('#1a1f36');
  updateSensorGuide();

  drawStarAnimation();

  noStroke();
  fill('#ffffff');
  textSize(14);
  textAlign(LEFT, TOP);
  const sensorStatus = Sensor.isConnected
    ? `Sensor: ${Sensor.value.toFixed(2)} (raw: ${Sensor.rawValue})`
    : sensorMessage;
  text(sensorStatus, 16, 12);
  textSize(12);
  text(micMessage, 16, 34, width - 32, 34);

  textAlign(CENTER, CENTER);
  textSize(16);
  fill('#f1c40f');
  text(STAR_NAMES[selectedStar || 'all'], width / 2, 76);
  fill('#ffffff');
  textSize(14);
  if (selectedStar) text(STAR_DESCRIPTIONS[selectedStar], width / 2, 230);

  drawVoiceGuide();

  fill('#aeb8d3');
  textAlign(CENTER, CENTER);
  textSize(12);
  text('画面クリック：マイクON / OFF　　Cキー：Arduino接続', width / 2, 426);
}

function drawVoiceGuide() {
  push();
  noStroke();
  fill('#222a45');
  rect(20, 278, width - 40, 130, 14);

  textAlign(LEFT, CENTER);
  textSize(14);
  fill('#ffffff');
  const instruction = !recognition
    ? '音声認識に対応したChromeで開いてね'
    : wantsListening
      ? '② 星の名前を話しかけてね'
      : '① 画面をクリックしてマイクをON';
  text(instruction, 36, 300);

  const listening = wantsListening && recognitionRunning;
  fill(listening ? '#254c49' : '#343d59');
  rect(382, 288, 82, 24, 12);
  fill(listening ? '#a4ead5' : '#d0d8ed');
  textAlign(CENTER, CENTER);
  textSize(11);
  const micStatus = !recognition ? '未対応'
    : listening ? 'マイク ON'
    : wantsListening ? '準備中' : 'マイク OFF';
  text(micStatus, 423, 300);

  textAlign(LEFT, CENTER);
  fill('#b7c2df');
  textSize(12);
  text('説明を知りたい名前を、声に出してみよう。', 36, 324);

  const choices = ['all', 'deneb', 'altair', 'vega'];
  choices.forEach((id, index) => {
    const x = 36 + index * 108;
    const selected = selectedStar === id;
    fill(selected ? '#50472b' : '#303b5c');
    rect(x, 340, 100, 30, 8);
    fill(selected ? '#ffe18a' : '#f2f5ff');
    textAlign(CENTER, CENTER);
    textSize(13);
    text(`「${STAR_NAMES[id]}」`, x + 50, 355);
  });

  fill('#b7c2df');
  textSize(12);
  text('たとえば「デネブ」や「デネブについて教えて」', width / 2, 388);
  pop();
}

function drawStarAnimation() {
  const animation = STAR_ANIMATIONS[SensorGuide.stage];
  const elapsed = millis() - SensorGuide.animationStartedAt;
  const frame = floor(elapsed / STAR_FRAME_MS) % animation.frames;
  const sx = frame * STAR_CELL_SIZE;
  const sy = animation.row * STAR_CELL_SIZE;

  // 画像は591×286px。右端と最下段は100px未満なので、画像内だけを切り出す。
  // 足りない部分を引き伸ばさず、100×100pxの枠内で元の位置に表示する。
  const sw = Math.min(STAR_CELL_SIZE, starSheet.width - sx);
  const sh = Math.min(STAR_CELL_SIZE, starSheet.height - sy);
  noTint();
  image(starSheet, 200 + sw / 2, 100 + sh / 2, sw, sh, sx, sy, sw, sh);
}

function setupRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    micMessage = '音声認識に対応したGoogle Chromeで開いてください';
    return;
  }
  recognition = new Recognition();
  recognition.lang = 'ja-JP';
  recognition.continuous = true;
  recognition.interimResults = false;

  recognition.onstart = () => {
    recognitionStarting = false;
    recognitionRunning = true;
    if (!wantsListening) {
      recognition.abort();
      return;
    }
    micMessage = '聞き取り中：下の4つの名前から、ひとつ話しかけてください';
  };
  recognition.onresult = (event) => {
    if (!wantsListening) return;
    for (let i = event.resultIndex; i < event.results.length; i++) {
      if (!event.results[i].isFinal) continue;
      const words = event.results[i][0].transcript;
      const id = findStarName(words);
      if (id) {
        selectedStar = id;
        micMessage = `「${STAR_NAMES[id]}」の説明を表示しています。別の名前も話しかけられます`;
      } else {
        micMessage = '下の4つの名前から、もう一度話しかけてください';
      }
    }
  };
  recognition.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') return;
    wantsListening = false;
    const messages = {
      'not-allowed': 'マイクの使用を許可して、もう一度クリックしてください',
      'service-not-allowed': 'この環境では音声認識を利用できません',
      'audio-capture': 'マイクの接続を確認してください',
      network: '音声認識の通信エラー。接続を確認して再開してください'
    };
    micMessage = messages[event.error] || `音声認識エラー：${event.error}`;
  };
  recognition.onend = () => {
    recognitionRunning = false;
    recognitionStarting = false;
    scheduleRecognition();
  };
}

function findStarName(words) {
  const text = words.toLowerCase().replace(/[\s、。,.!?！？]/g, '');
  if (/夏の大三角|なつのだいさんかく/.test(text)) return 'all';
  if (/デネブ|でねぶ|deneb/.test(text)) return 'deneb';
  if (/アルタイル|あるたいる|altair/.test(text)) return 'altair';
  if (/ベガ|べが|ヴェガ|vega/.test(text)) return 'vega';
  return null;
}

function mousePressed() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height || !recognition) return;
  wantsListening = !wantsListening;
  if (wantsListening) {
    startRecognition();
  } else {
    stopRecognition();
    micMessage = 'マイクOFF：クリックで再開します';
  }
}

function keyPressed() {
  if (key === 'c' || key === 'C') connectSensor();
}

function startRecognition() {
  if (!recognition || !wantsListening || recognitionRunning || recognitionStarting) return;
  clearTimeout(recognitionTimer);
  try {
    recognitionStarting = true;
    recognition.start();
  } catch (error) {
    recognitionStarting = false;
    micMessage = 'マイクを一度OFFにして、もう一度ONにしてください';
  }
}

function stopRecognition() {
  clearTimeout(recognitionTimer);
  if (recognition && (recognitionRunning || recognitionStarting)) recognition.abort();
}

function scheduleRecognition() {
  clearTimeout(recognitionTimer);
  if (wantsListening) {
    // 音声認識が自動終了したら、少し待って聞き取りを再開する。
    recognitionTimer = setTimeout(startRecognition, 600);
  }
}
