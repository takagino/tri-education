let hiyoko;
let hunger = 100;
let hasNotified = false;
let isSpeaking = false;
let lastState = 'far';
let currentMessage = '画面をクリックしてArduinoに接続しよう';

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 110, 64, 64);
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

  // ① 時間とともに少しずつお腹がすく
  hunger = max(0, hunger - 0.1);
  if (hunger < 30 && !hasNotified) {
    if (Notification.permission === 'granted') {
      new Notification('🐣 ピヨ！おなかすいたよ！', {
        body: 'センサーに手を近づけてエサをあげてね！'
      });
    }
    speak('おなかすいたよー！', 1.7, 1.2);
    hasNotified = true;
  }

  // 満腹度ゲージ表示
  noStroke();
  fill('#57606f');
  rect(100, 235, 300, 18, 6);
  fill(hunger < 30 ? '#ff4757' : '#2ed573');
  rect(100, 235, map(hunger, 0, 100, 0, 300), 18, 6);

  // セリフを表示
  fill('#f1c40f');
  textAlign(CENTER, CENTER);
  textSize(18);
  text(currentMessage, width / 2, 195);
}