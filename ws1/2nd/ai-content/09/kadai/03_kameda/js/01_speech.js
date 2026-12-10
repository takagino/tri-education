let hiyoko;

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
}

// キーボード操作でセリフを切り替える
function keyPressed() {
    if (key === '1') speak('aaaaaaaaaaaaaaaaaa', 1.7, 1.2);
    if (key === '2') speak('末筆ながら、亀田様の今後のご健勝とご活躍をお祈り申し上げます', 1.0, 1.0);
    if (key === '3') speak('しねぇぇぇぇえええええ', 0.4, 0.85);
}

function speak(message, pitch = 1.0, rate = 1.0) {
    speechSynthesis.cancel();

    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;

    // ★ 話し始めたら口パク('talk')、終わったら待機('idle')に戻す
    uttr.onstart = () => { hiyoko.changeAni('talk'); };
    uttr.onend = () => { hiyoko.changeAni('idle'); };

    speechSynthesis.speak(uttr);
}