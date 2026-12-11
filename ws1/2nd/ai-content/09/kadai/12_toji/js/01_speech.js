let hiyoko;
let currentText = '';

const randomMessages = [
  'おはよう',
  'こんにちは',
  'こんばんは',
  'おやすみ',
  'ピヨピヨ！',
];

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 140, 64, 64);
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
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(16);
    text('画面をクリックして喋らせてみよう！', width / 2, height - 40);

    text(currentText, width / 2, 40);
}

// キーボード操作でセリフを切り替える
function keyPressed() {
  if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
  if (key === '2') speak('普段はこんな声で話すよ。', 1.0, 1.0);
    if (key === '3') speak('お腹が空いたらこんな声になるよ。', 0.4, 0.85);
    if (key === '4') speak('おはこんばんにちは', 1.0, 1.0);
    if (key === '5') speak('あなたはだあれ', 1.0, 1.0);

}


// draw() の下に追加
function mousePressed() {
    let msg = floor(random(randomMessages.length));
  speak(randomMessages[msg], 1.0, 1.0);
}

// テキストを日本語で喋らせる関数
function speak(message, pitch = 1.0, rate = 1.0) {
  // 前のセリフが途中ならキャンセルして新しく喋る
  speechSynthesis.cancel();

  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP'; // 日本語を指定
  uttr.pitch = pitch;  // 声の高さ（0.0 〜 2.0：高いと可愛い声、低いとロボット風）
    uttr.rate = rate;    // 話す速さ（0.1 〜 10.0）

     // ★ 話し始めたら口パク('talk')、終わったら待機('idle')に戻す
    uttr.onstart = () => {
        currentText = message;
        hiyoko.changeAni('talk');
    };
    uttr.onend = () => {
        currentText = '';
        hiyoko.changeAni('idle');
    };

  speechSynthesis.speak(uttr);
}