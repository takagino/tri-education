// 第5章・練習4の完成コード：Notification API（2段階目の空腹最終警告通知を追加）
let hiyoko;
let hunger = 100;
let hasNotified = false;
let hasZeroNotified = false;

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

  hunger = max(0, hunger - 0.15);

  // ① 満腹度30未満になった瞬間の1段階目通知
  if (hunger < 30 && !hasNotified) {
    hiyoko.changeAni('hungry');

    if (Notification.permission === 'granted') {
      new Notification('🐣 ピヨ！おなかすいたよ！', {
        body: '画面をクリックしてエサをあげてね！'
      });
    }
    speak('ピヨ！おなかすいたよー！', 1.7, 1.2);
    hasNotified = true;
  }

  // ② 満腹度0になった瞬間の2段階目（最終警告）通知
  if (hunger === 0 && !hasZeroNotified) {
    if (Notification.permission === 'granted') {
      new Notification('⚠️ ピヨ！もう動けないよ…！', {
        body: '今すぐエサをあげてください！'
      });
    }
    speak('ピヨ…もうおなかペコペコで動けないよ…', 1.1, 0.85);
    hasZeroNotified = true;
  }

  noStroke();
  fill('#57606f');
  rect(100, 200, 300, 24, 8);
  fill(hunger < 30 ? '#ff4757' : '#2ed573');
  rect(100, 200, map(hunger, 0, 100, 0, 300), 24, 8);

  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(14);
  text(`満腹度: ${floor(hunger)} / 100`, width / 2, 182);
  text('画面クリックで通知許可 ＆ エサをあげる！', width / 2, 255);
}

function mousePressed() {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }

  hunger = 100;
  hasNotified = false;
  hasZeroNotified = false;
  hiyoko.changeAni(['eat', 'idle']);
  speak('もぐもぐ、おいしい！', 1.6, 1.1);
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();
  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;
  speechSynthesis.speak(uttr);
}
