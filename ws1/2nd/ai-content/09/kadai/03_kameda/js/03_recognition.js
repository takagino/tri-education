let hiyoko;
let recognition;
let isListening = false;
let isSpeaking = false;
let statusText = '画面をクリックしてマイクをONにしよう！';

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

function draw() {
    clear();
    background('#1a1f36');
    fill('#ffffff');
    textAlign(CENTER, CENTER);
    textSize(15);
    text(statusText, width / 2, 230);
}

