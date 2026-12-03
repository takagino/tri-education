// 第2章・練習1の完成コード：SpeechSynthesis（セリフ追加・ランダム発話・文字表示・ジャンプ連動）
let hiyoko;
let floor;
let currentText = '';

// ランダム発話用のセリフリスト
const randomMessages = [
  '今日もいい天気ピヨ！',
  'おなかすいたな〜',
  'クリックしてくれてありがとう！',
  'いっしょに遊ぼうよ！'
];

function setup() {
  new Canvas(500, 300);
  world.gravity.y = 10; // 重力を設定

  hiyoko = new Sprite(250, 200, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.rotationLock = true; // 着地時に回転しないように固定
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle: { row: 0, frames: 4 },
    talk: { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat: { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');

  // 地面となる床を作成
  floor = new Sprite(250, 270, 500, 20, 'static');
  floor.color = '#2ed573';
}

function draw() {
  clear();
  background('#1a1f36');

  if (currentText !== '') {
    fill('#f1c40f');
    textAlign(CENTER, CENTER);
    textSize(18);
    text(currentText, width / 2, 60);
  }

  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(14);
  text('1〜4キー または 画面クリックで喋ってジャンプ！', width / 2, 22);
}

function mousePressed() {
  // クリックでランダムなセリフを喋る
  let msg = random(randomMessages);
  speak(msg, 1.6, 1.1);
}

function keyPressed() {
  if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
  if (key === '2') speak('普段はこんな声で話すよ。', 1.0, 1.0);
  if (key === '3') speak('お腹が空いたらこんな声になるよ。', 0.4, 0.85);
  if (key === '4') speak('やったー！高くジャンプできたピヨ！', 1.8, 1.3);
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();

  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;

  uttr.onstart = () => {
    currentText = message;
    hiyoko.changeAni('talk');
    // 喋り出す瞬間にピョンとジャンプ！
    if (hiyoko.colliding(floor)) {
      hiyoko.vel.y = -5;
    }
  };
  uttr.onend = () => {
    currentText = '';
    hiyoko.changeAni('idle');
  };

  speechSynthesis.speak(uttr);
}
