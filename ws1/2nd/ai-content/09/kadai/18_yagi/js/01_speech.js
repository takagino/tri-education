let hiyoko;
let currentText = '';

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 10;

    const floor = new Sprite(250, 288, 500, 24);
    floor.collider = 's';
    floor.color = '#59627f';

    hiyoko = new Sprite(250, 220, 64, 64);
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
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(16);
    if (currentText) {
        text(currentText, width / 2, 32);
    }
    text('1〜5 キーを押して声色を変えてみよう', width / 2, height - 40);
}

// キーボード操作でセリフを切り替える
function keyPressed() {
    if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
    if (key === '2') speak('普段はこんな声で話すヒヨ。', 1.0, 1.0);
    if (key === '3') speak('お腹が空いたヒヨ。', 0.4, 0.85);
    if (key === '4') speak('今日も元気にピョン！', 1.4, 0.9);
    if (key === '5') speak('いっしょに遊ぼうよ！', 0.8, 1.25);
}

function speak(message, pitch = 1.0, rate = 1.0) {
    speechSynthesis.cancel();

    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;

    // ★ 話し始めたら口パク('talk')、終わったら待機('idle')に戻す
    uttr.onstart = () => {
        currentText = message;
        hiyoko.changeAni('talk');
        hiyoko.vel.y = -5;
    };
    uttr.onend = () => {
        currentText = '';
        hiyoko.changeAni('idle');
    };

    speechSynthesis.speak(uttr);
}