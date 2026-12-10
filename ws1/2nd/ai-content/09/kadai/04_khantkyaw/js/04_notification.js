let hiyoko;
let hunger = 100;        // 満腹度（100 = 満腹 〜 0 = お腹ペコペコ）
let hasNotified = false; // すでに通知を出したかどうかのフラグ
let hasZeroNotified = false;

function setup() {
    new Canvas(500, 300);

    hiyoko = new Sprite(250, 120, 64, 64);
    hiyoko.anis.frameDelay = 10;
    hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
        idle: { row: 0, frames: 4 },
        talk: { row: 1, frames: 4, frameDelay: 6 },
        hungry: { row: 2, frames: 4 },
        eat: { row: 3, frames: 4 }
    });
    hiyoko.changeAni('idle');
}

// draw() の background('#1a1f36'); の下に追加

function draw() {
    clear();
    background('#1a1f36');

    // ① 時間とともに少しずつお腹がすく
    hunger = max(0, hunger - 0.15);

    // ② 満腹度が30未満になった瞬間、涙目('hungry')＋デスクトップ通知＆発話！
    if (hunger < 30 && !hasNotified) {
        hiyoko.changeAni('hungry');

        if (Notification.permission === 'granted') {
            new Notification('🐣 ピヨ！もう動けないよ…！', {
                body: '画面をクリックしてエサをあげてね！'
            });
        }
        speak('ピヨ！もう動けないよ…！', 1.7, 1.2);
        hasZeroNotified = true;
    }
    if (hunger < 0 && !hasZeroNotified) {
        hiyoko.changeAni('hungry');

        if (Notification.permission === 'granted') {
            new Notification('🐣 ピヨ！おなかすいたよ！', {
                body: '画面をクリックしてエサをあげてね！'
            });
        }
        speak('ピヨ！おなかすいたよー！', 1.7, 1.2);
        hasNotified = true;
    }

    // ③ 満腹度ゲージの描画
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

// draw() の下に追加
function mousePressed() {
    if (Notification.permission === 'default') {
        Notification.requestPermission();
    }

    // エサをあげて満腹度を回復し、もぐもぐ('eat')してから待機('idle')に戻る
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