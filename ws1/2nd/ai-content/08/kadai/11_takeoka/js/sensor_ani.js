let purin;
let purinSheet;
let bgImg;

function preload() {
    purinSheet = loadImage('assets/purin_sheet.png');
    bgImg = loadImage('assets/back.png');
}

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 0; // 重力は使わない
    noSmooth(); // ドット絵をぼかさずくっきり表示

    const frameW = purinSheet.width / 4;
    const frameH = purinSheet.height / 3;
    console.log('sheet:', purinSheet.width, purinSheet.height, 'frame:', frameW, frameH);

    purin = new Sprite(250, 160);
    purin.spriteSheet = purinSheet;
    purin.anis.frameDelay = 8;

    purin.addAnis({
        stand: { row: 0, frames: 4, w: frameW, h: frameH },
        run: { row: 1, frames: 4, w: frameW, h: frameH },
        jump: {
            row: 2, frames: 4, w: frameW, h: frameH, frameDelay: 12
        }
    });

    // ドットの荒れを抑えたい場合は倍率を調整
    purin.scale = (64 / frameW) * 1.8;
    purin.changeAni('stand');
}

function draw() {
    clear();
    image(bgImg, 0, 0, width, height);

    if (!Sensor.isConnected) return;

    Sensor.update();
    let v = Sensor.value;

    if (v > 0.7) {
        purin.changeAni('jump');
    } else if (v > 0.25) {
        purin.changeAni('run');
        purin.ani.frameDelay = floor(map(v, 0.25, 0.7, 18, 8));
    } else {
        purin.changeAni('stand');
    }

    fill('#ffffff');
    noStroke();
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}

function mousePressed() {
    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}