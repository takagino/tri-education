let onigiri;
let floor;

let speechEnabled = false;
let currentText = '';
let previousMode = null;
let nextJumpAt = 0;
let lastSpokenAt = 0;
let rollingStartedAt = null;
let isHungry = false;

// 食べている間の満腹度
let feedingStartedAt = null;
let feedingProgress = 0;

// 雲の位置と動く速さ
let clouds = [
    { x: 80, y: 75, size: 1.0, speed: 0.4 },
    { x: 280, y: 115, size: 0.7, speed: 0.25 },
    { x: 510, y: 85, size: 1.2, speed: 0.35 }
];
let cloudSpeedMultiplier = 0;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 10;

    onigiri = new Sprite(250, 100, 64, 64);
    onigiri.rotationLock = true;
    onigiri.anis.frameDelay = 8;
    onigiri.anis.frameSize = [191, 188];

    onigiri.addAnis('assets/onigiri_spritesheet.png', {
        roll: { row: 0, frames: 4, frameDelay: 8 },
        jump: { row: 1, frames: 1, frameDelay: 8 },
        stand: { row: 2, frames: 1, frameDelay: 12 }
    });
    onigiri.changeAni('stand');

    floor = new Sprite(250, 280, 500, 20, 'static');
    floor.color = '#654b3c';
}

function draw() {
    clear();
    background('#92c8e1');
    drawClouds();

    if (!Sensor.isConnected) {
        onigiri.changeAni('stand');
        onigiri.ani.scale = 0.48;

        fill('#ffffff');
        noStroke();
        textAlign(CENTER, CENTER);
        textSize(15);
        text('画面をクリックしてArduinoに接続', width / 2, 230);
        text(currentText, width / 2, 40);
        return;
    }

    Sensor.update();

    const value = Sensor.value;
    const grounded = onigiri.colliding(floor);
    const rollingNow = value > 0.4 && value < 0.85;

    // 4秒間コロコロしたら空腹になる
    if (!isHungry && rollingNow) {
        if (rollingStartedAt === null) {
            rollingStartedAt = millis();
        }

        if (millis() - rollingStartedAt >= 5000) {
            isHungry = true;
            rollingStartedAt = null;
            feedingStartedAt = null;
            feedingProgress = 0;
            previousMode = 'hungry';

            if (speechEnabled) {
                speak('お腹がすいたよ。近づけてごはんをちょうだい。');
            }
        }
    } else if (!isHungry) {
        rollingStartedAt = null;
    }

    // 空腹中にセンサーへ手を近づけると、2秒かけて満腹になる
    if (isHungry && value >= 0.85) {
        if (feedingStartedAt === null) {
            feedingStartedAt = millis();
        }

        feedingProgress = constrain(
            (millis() - feedingStartedAt) / 2000,
            0,
            1
        );

        if (feedingProgress >= 1) {
            isHungry = false;
            feedingStartedAt = null;
            feedingProgress = 0;
            rollingStartedAt = null;
            previousMode = 'near';

            if (speechEnabled) {
                speak('ごはんありがとう！お腹いっぱい！');
            }
        }
    } else if (isHungry) {
        // 手を離したら、2秒の計測をやり直す
        feedingStartedAt = null;
        feedingProgress = 0;
    }

    let mode;

    if (isHungry) {
        mode = value >= 0.85 ? 'feeding' : 'hungry';
        onigiri.vel.x = 0;
        onigiri.changeAni(grounded ? 'stand' : 'jump');
    } else if (value >= 0.85) {
        mode = 'near';

        if (grounded && millis() >= nextJumpAt) {
            onigiri.vel.y = -6;
            nextJumpAt = millis() + 650;
            onigiri.changeAni('jump');
        } else {
            onigiri.changeAni(grounded ? 'stand' : 'jump');
        }
    } else if (rollingNow) {
        mode = 'middle';

        if (grounded) {
            onigiri.changeAni('roll');
            onigiri.ani.offset.y = 15;
        } else {
            onigiri.changeAni('jump');
        }
    } else {
        mode = 'far';
        onigiri.changeAni(grounded ? 'stand' : 'jump');
    }

    // コロコロ中だけ雲を動かす
    cloudSpeedMultiplier = mode === 'middle' ? 1 : 0;

    if (mode !== 'middle') {
        onigiri.ani.offset.y = 0;
    }

    onigiri.ani.scale = 0.48;

    // 状態が変わったときに喋る
    if (previousMode === null) {
        previousMode = mode;
    } else if (mode !== previousMode && mode !== 'feeding') {
        if (!speechEnabled) {
            previousMode = mode;
        } else if (millis() - lastSpokenAt > 1800) {
            previousMode = mode;

            const messages = {
                near: ['わあ！ぴょーん！'],
                middle: ['ころころ転がるよー！'],
                far: ['止まったよ！', 'ちょっとひと休み！'],
                hungry: ['お腹がすいたよ…']
            };

            const choices = messages[mode];
            if (choices) {
                speak(choices[Math.floor(Math.random() * choices.length)]);
            }
        }
    }

    fill('#ffffff');
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(14);

    const modeLabels = {
        near: '近い：ジャンプ',
        middle: '中くらい：ころころ',
        far: '遠い：待機',
        hungry: 'お腹がすいて休憩中',
        feeding: 'ごはんを食べているよ'
    };

    text(`状態：${modeLabels[mode]}`, width / 2, 24);
    text(currentText, width / 2, 50);

    // 空腹中だけ満腹度バーを表示
    if (isHungry) {
        textAlign(CENTER, CENTER);
        textSize(14);
        fill('#ffffff');
        text('満腹度', width / 2, 220);

        noStroke();
        fill('#57606f');
        rect(100, 235, 300, 18, 6);

        fill('#2ed573');
        rect(100, 235, 300 * feedingProgress, 18, 6);

        fill('#ffffff');
        textSize(12);
        text(`${Math.floor(feedingProgress * 100)}%`, width / 2, 265);
    }
}

function drawClouds() {
    noStroke();
    fill(255, 255, 255, 220);

    for (const cloud of clouds) {
        cloud.x -= cloud.speed * cloudSpeedMultiplier;

        if (cloud.x < -70 * cloud.size) {
            cloud.x = width + 70 * cloud.size;
        }

        ellipse(cloud.x, cloud.y, 44 * cloud.size, 25 * cloud.size);
        ellipse(
            cloud.x - 18 * cloud.size,
            cloud.y + 5 * cloud.size,
            28 * cloud.size,
            19 * cloud.size
        );
        ellipse(
            cloud.x + 19 * cloud.size,
            cloud.y + 5 * cloud.size,
            31 * cloud.size,
            21 * cloud.size
        );
    }
}

function mousePressed() {
    if (!speechEnabled) {
        speechEnabled = true;
        speak('こんにちは！ぼくはおにぎりだよ！');
    }

    if (!Sensor.isConnected) {
        void Sensor.connect();
    }
}

function speak(message, pitch = 1.2, rate = 1.0) {
    currentText = message;

    if (!('speechSynthesis' in window)) {
        console.warn('このブラウザーは音声合成に対応していません。');
        return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = 'ja-JP';
    utterance.pitch = pitch;
    utterance.rate = rate;

    utterance.onend = () => {
        if (currentText === message) {
            currentText = '';
        }
    };

    speechSynthesis.speak(utterance);
    lastSpokenAt = millis();
}