let purin;
let purinSheet;
let floor;

function preload() {
    purinSheet = loadImage('assets/purin_sheet.png');
}

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 10; // 重力を設定

    // ここに書く
    const frameW = purinSheet.width / 4;
    const frameH = purinSheet.height / 3;
    console.log('sheet:', purinSheet.width, purinSheet.height, 'frame:', frameW, frameH);

    purin = new Sprite(250, 200);
    purin.spriteSheet = purinSheet;
    purin.anis.frameDelay = 8;
    purin.rotationLock = true; // 着地時に回転しないように固定

    purin.addAnis({
        stand: { row: 0, frames: 4, w: frameW, h: frameH },
        run: { row: 1, frames: 4, w: frameW, h: frameH },
        jump: { row: 2, frames: 4, w: frameW, h: frameH, frameDelay: 12 }
    });

    purin.scale = 64 / frameW;
    purin.changeAni('stand');

    // 地面となる床を作成
    floor = new Sprite(250, 270, 500, 20, 'static');
    floor.color = '#2ed573';
}

function draw() {
    clear();
    background('#1a1f36');

    if (kb.presses('up') && purin.colliding(floor)) {
        purin.vel.y = -6;
        purin.changeAni(['jump', 'stand']);
    }
    if (kb.presses('down') || kb.presses('space')) {
        purin.changeAni(['jump', 'stand']);
    }

    if (purin.ani.name !== 'jump') {
        if (kb.pressing('left')) {
            purin.vel.x = -3;
            purin.scale.x = -1;
            purin.changeAni('run');
        } else if (kb.pressing('right')) {
            purin.vel.x = 3;
            purin.scale.x = 1;
            purin.changeAni('run');
        } else {
            purin.vel.x = 0;
            purin.changeAni('stand');
        }
    }

    purin.x = constrain(purin.x, 32, width - 32);
}