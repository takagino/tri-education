let monster = {};
let player;
let floor;
let obstacleX;
let obstacleSpeed = 2.5;
let obstacleDelay = 120;
let gameOver = false;
let deathX;
let deathY;
let deathStarted = 0;
const deathFrameDuration = 500;
const playerSize = 64;
const groundSpriteOffset = 2;

function groundPlayerY() {
    return height - 40 - playerSize / 2;
}

// 画像の下にある透明な余白(表示サイズでのピクセル数)を測る
function bottomPadding(img) {
    img.loadPixels();
    for (let y = img.height - 1; y >= 0; y--) {
        for (let x = 0; x < img.width; x++) {
            if (img.pixels[(y * img.width + x) * 4 + 3] > 10) {
                return (img.height - 1 - y) * playerSize / img.height;
            }
        }
    }
    return 0;
}

// 死亡画像を、絵の足元が地面にぴったり付くように描く
const padCache = new Map();
function drawDeathImage(img) {
    if (!padCache.has(img)) padCache.set(img, bottomPadding(img));
    let pad = padCache.get(img);
    image(img, deathX, deathY + pad, playerSize, playerSize);
}

function preload() {
    monster.idle = loadImage('assets/character/character.png');
    monster.run1 = loadImage('assets/character/go1.png');
    monster.run2 = loadImage('assets/character/go2.png');
    monster.jump = loadImage('assets/character/jump.png');
    monster.roll1 = loadImage('assets/character/down1.png');
    monster.roll2 = loadImage('assets/character/down2.png');
    monster.eyes1 = loadImage('assets/character/eyes1.png');
    monster.eyes2 = loadImage('assets/character/eyes2.png');
    monster.eyes3 = loadImage('assets/character/eyes3.png');
}

function setup() {
    new Canvas(500, 300);
    pixelDensity(1);
    noSmooth();
    world.gravity.y = 10; // 重力を設定

    player = new Sprite(250, groundPlayerY(), playerSize, playerSize);
    player.visible = false;
    player.rotationLock = true; // 着地時に回転しないように固定

    // 地面となる床を作成
    floor = new Sprite(250, 270, 500, 20, 'static');
    floor.color = '#2ed573';
    obstacleX = width - 18;
}

function mousePressed() {
    if (gameOver && millis() - deathStarted >= deathFrameDuration * 3) restartGame();
}

function restartGame() {
    gameOver = false;
    player.x = width / 2;
    player.y = groundPlayerY();
    player.vel.x = 0;
    player.vel.y = 0;
    obstacleX = width - 18;
    obstacleSpeed = 2.5;
    obstacleDelay = 120;
}

function drawObstacle() {
    let groundY = height - 40;
    noStroke();
    fill('#7e2449');
    rect(obstacleX - 18, groundY - 7, 36, 7);
    fill('#ff496f');
    triangle(obstacleX - 18, groundY - 7, obstacleX - 7, groundY - 30, obstacleX + 4, groundY - 7);
    triangle(obstacleX - 4, groundY - 7, obstacleX + 7, groundY - 30, obstacleX + 18, groundY - 7);
}

function draw() {
    clear();
    background('#1a1f36');

    if (gameOver && millis() - deathStarted >= deathFrameDuration * 3 && kb.presses('r')) {
        restartGame();
    }

    let grounded = player.colliding(floor) || player.y >= groundPlayerY() - 1;
    let rolling = kb.pressing('down') || kb.pressing('space');
    let moving = kb.pressing('left') || kb.pressing('right');

    if (!gameOver) {
        if (grounded && player.vel.y >= 0) {
            player.y = groundPlayerY();
            player.vel.y = 0;
        }

        if (kb.presses('up') && grounded) {
            player.vel.y = -6;
        }

        if (kb.pressing('left')) {
            player.vel.x = -3;
            player.scale.x = -1;
        } else if (kb.pressing('right')) {
            player.vel.x = 3;
            player.scale.x = 1;
        } else {
            player.vel.x = 0;
        }

        if (obstacleDelay > 0) {
            obstacleDelay--;
        } else {
            obstacleX -= obstacleSpeed;
        }
        if (obstacleX < -24) {
            obstacleX = width + random(140, 240);
            obstacleSpeed = min(obstacleSpeed + 0.1, 4);
        }

        let touchingObstacle = abs(player.x - obstacleX) < 50 &&
            abs(player.y - (height - 55)) < 47;
        if (touchingObstacle) {
            gameOver = true;
            deathX = player.x;
            deathY = groundPlayerY();
            deathStarted = millis();
            player.y = deathY;
            player.vel.x = 0;
            player.vel.y = 0;
        }
    } else {
        player.x = deathX;
        player.y = deathY;
        player.vel.x = 0;
        player.vel.y = 0;
    }

    // 画面外へのはみ出し防止
    player.x = constrain(player.x, 32, width - 32);

    let pose;
    if (rolling) {
        pose = frameCount % 20 < 10 ? monster.roll1 : monster.roll2;
    } else if (!grounded || player.vel.y < 0) {
        pose = monster.jump;
    } else if (moving) {
        pose = frameCount % 16 < 8 ? monster.run1 : monster.run2;
    } else {
        pose = monster.idle;
    }

    drawObstacle();

    if (!gameOver) {
        fill(255, 220);
        noStroke();
        textAlign(LEFT, TOP);
        textSize(12);
        text('↑でジャンプ', 14, 12);

        push();
        let characterY = grounded ? groundPlayerY() + groundSpriteOffset : player.y;
        translate(player.x, characterY);
        scale(player.scale.x, 1);
        imageMode(CENTER);
        image(pose, 0, 0, playerSize, playerSize);
        pop();
    }

    if (gameOver) {
        // 修正: 死亡時も中心基準で描画する(これがないと左上基準になり、体が地面に埋まる)
        imageMode(CENTER);

        let deathElapsed = millis() - deathStarted;
        let deathPose = deathElapsed < deathFrameDuration ? monster.eyes1
            : deathElapsed < deathFrameDuration * 2 ? monster.eyes2
                : monster.eyes3;
        drawDeathImage(deathPose);

        if (deathElapsed >= deathFrameDuration * 3) {
            noStroke();
            fill(8, 10, 24, 190);
            rect(0, 0, width, height);
            drawDeathImage(monster.eyes3);
            fill(255);
            textAlign(CENTER, CENTER);
            textSize(28);
            text('ゲームオーバー', width / 2, height / 2 - 32);
            textSize(14);
            text('Rキーまたはクリックで再スタート', width / 2, height / 2 + 8);
        }
    }
}