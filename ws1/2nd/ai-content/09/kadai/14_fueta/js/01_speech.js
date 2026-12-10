let hiyoko;
let currentText = '';

const randomMsg = ['おやすみ', 'ねむたい'];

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
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(16);
    text('1 / 2 / 3 キーを押して声色を変えてみよう', width / 2, height - 40);

    text(currentText, width / 2, 40);
}

function mousePressed() {
    let msg = Math.floor(Math.random() * randomMsg.length);
    speak(randomMsg[msg], 2.0, 1.8);
}

// キーボード操作でセリフを切り替える
function keyPressed() {
    if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
    if (key === '2') speak('普段はこんな声で話すよ。', 1.0, 1.0);
    if (key === '3') speak('お腹が空いたらこんな声になるよ。', 0.4, 0.85);
    if (key === '4') speak('おやすみ', 2.0, 1.8);
    if (key === '5') speak('ねむたい', 2.0, 1.8);
}

function speak(message, pitch = 1.0, rate = 1.0) {
    currentText = message;
    speechSynthesis.cancel();

    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;

    // ★ 話し始めたら口パク('talk')、終わったら待機('idle')に戻す
    uttr.onstart = () => { hiyoko.changeAni('talk'); };
    uttr.onend = () => { hiyoko.changeAni('idle'); };

    uttr.onstart = () => {
        currentText = message;
        hiyoko.changeAni('talk');
    }
    uttr.onend = () => {
        currentText = '';
        hiyoko.changeAni('idle');
    }

    speechSynthesis.speak(uttr);
}