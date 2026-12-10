let hiyoko;
let currentText = '';
let speechToken = 0;

function setup() {
  new Canvas(500, 300);
  hiyoko = new Sprite(250, 140, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle: { row: 0, frames: 4 },
    talk: { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat: { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');
}

function draw() {
  clear();
  background('#1a1f36');
  fill('#ffffff'); textAlign(CENTER, CENTER); textSize(16);
  text('クリック または 1 / 2 / 3 キーで喋るよ！', width / 2, height - 28);
  if (currentText) {
    fill('#ffffff'); noStroke(); rect(45, 22, 410, 54, 12);
    fill('#1a1f36'); textSize(14); text(currentText, 250, 49, 385, 42);
  }
}

function mousePressed() {
  speak('ピヨピヨ！ブラウザだけで日本語をしゃべっているよ！', 1.6, 1.1);
}

function keyPressed() {
  if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
  if (key === '2') speak('普段はこんな声で話すよ。', 1.0, 1.0);
  if (key === '3') speak('お腹が空いたらこんな声になるよ。', 0.4, 0.85);
}

function speak(message, pitch = 1, rate = 1) {
  if (!('speechSynthesis' in window)) { currentText = 'このブラウザは音声合成に対応していません'; return; }
  speechSynthesis.cancel();
  const token = ++speechToken;
  currentText = message;
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = 'ja-JP'; utterance.pitch = pitch; utterance.rate = rate;
  utterance.onstart = () => { if (token === speechToken) hiyoko.changeAni('talk'); };
  utterance.onend = utterance.onerror = () => {
    if (token === speechToken) { hiyoko.changeAni('idle'); currentText = ''; }
  };
  speechSynthesis.speak(utterance);
}
