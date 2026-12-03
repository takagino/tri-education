let poses = {};
let intensity = 0;
let dangerTime = 0;
let dead = false;
let deathStarted = 0;
let demoStarted = false;

function preload() {
    poses.idle = loadImage("assets/character/character.png");
    poses.eyes1 = loadImage("assets/character/eyes1.png");
    poses.eyes2 = loadImage("assets/character/eyes2.png");
    poses.eyes3 = loadImage("assets/character/eyes3.png");
    poses.go1 = loadImage("assets/character/go1.png");
    poses.go2 = loadImage("assets/character/go2.png");
    poses.jump = loadImage("assets/character/jump.png");
    poses.down1 = loadImage("assets/character/down1.png");
    poses.down2 = loadImage("assets/character/down2.png");
    poses.gameOver = loadImage("assets/character/game_over.png");
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    frameRate(30);
    pixelDensity(1);
    noSmooth();
}

function mousePressed() {
    if (dead && mouseX > width / 2 - 90 && mouseX < width / 2 + 90 &&
        mouseY > height * 0.78 - 25 && mouseY < height * 0.78 + 25) {
        resetStory();
        return;
    }

    if (!Sensor.isConnected) {
        demoStarted = true;
        Sensor.connect();
    }
}

function resetStory() {
    dead = false;
    dangerTime = 0;
    intensity = 0;
    deathStarted = 0;
}

function getInputValue() {
    if (Sensor.isConnected) {
        Sensor.update();
        return Sensor.value;
    }

    if (!demoStarted) return 0;

    let cx = width / 2;
    let cy = height / 2;
    let maxDistance = min(width, height) * 0.55;
    let distance = dist(mouseX, mouseY, cx, cy);
    return constrain(map(distance, maxDistance, 0, 0, 1), 0, 1);
}

function drawBackground(v) {
    let red = 9 + v * 26;
    let green = 11 + v * 4;
    let blue = 24 + v * 13;
    background(red, green, blue);

    noStroke();
    for (let i = 0; i < 34; i++) {
        let x = (i * 137 + 31) % width;
        let y = (i * 83 + frameCount * (0.12 + v * 0.25)) % height;
        let alpha = 35 + v * 80;
        fill(255, 155, 175, alpha);
        circle(x, y, 1 + (i % 3));
    }

    let glow = drawingContext.createRadialGradient(width / 2, height / 2, 20,
        width / 2, height / 2, min(width, height) * 0.45);
    glow.addColorStop(0, `rgba(255, 90, 130, ${0.08 + v * 0.16})`);
    glow.addColorStop(1, "rgba(255, 90, 130, 0)");
    drawingContext.fillStyle = glow;
    drawingContext.fillRect(0, 0, width, height);
}

function getPose(v) {
    if (v < 0.18) return poses.idle;
    if (v < 0.38) return frameCount % 40 < 20 ? poses.eyes1 : poses.eyes2;
    if (v < 0.58) return frameCount % 24 < 12 ? poses.go1 : poses.go2;
    if (v < 0.78) return frameCount % 18 < 9 ? poses.jump : poses.eyes3;

    // zona de perigo: eyes1 -> eyes2 -> eyes3 até a morte (4000 ms)
    let dangerFrames = [poses.eyes1, poses.eyes2, poses.eyes3];
    let step = floor(dangerTime / (4000 / 3));
    return dangerFrames[constrain(step, 0, 2)];
}

function drawStory(v) {
    let title = "最後の出会い";
    let line = "彼は誰かが来るのをひとりで待ち続けていた。";

    if (v > 0.18) line = "何者かが現れた。彼は恐怖を感じた。";
    if (v > 0.38) line = "その距離はどんどん縮まっていく。";
    if (v > 0.58) line = "近づくほど、彼は速く走る。";
    if (v > 0.78) line = "小さな心臓は、もう耐えられない。";
    if (dead) line = "恐怖に負けた。それでも、あの気配はまだそこにいる。";

    textAlign(CENTER, TOP);
    noStroke();
    fill(255, 210, 218, 220);
    textSize(constrain(width * 0.012, 12, 17));
    text(title, width / 2, 54);

    fill(255);
    textSize(constrain(width * 0.018, 16, 24));
    text(line, width / 2, 86);

    textAlign(LEFT, TOP);
    textSize(13);
    fill(255, 210, 218, 180);
    text(Sensor.isConnected ? "センサー接続中" : "デモモード", 24, 24);

    if (!Sensor.isConnected) {
        textAlign(RIGHT, TOP);
        text("マウスをキャラクターに近づけてください", width - 24, 24);
    }
}

function draw() {
    let target = getInputValue();
    intensity = lerp(intensity, target, 0.12);
    drawBackground(intensity);

    let cx = width / 2;
    let cy = height / 2;
    let motion = intensity * intensity;

    if (!dead && intensity > 0.78) {
        dangerTime += deltaTime;
    } else if (!dead) {
        dangerTime = max(0, dangerTime - deltaTime * 0.8);
    }

    if (!dead && dangerTime > 4000) {
        dead = true;
        deathStarted = millis();
    }

    let x = cx;
    let y = cy;
    if (!dead) {
        let shake = motion * 8;
        x += sin(frameCount * (3 + intensity * 8)) * shake;
        y += cos(frameCount * (2.5 + intensity * 6)) * shake * 0.6;
        x += sin(frameCount * 0.035) * intensity * 18;
    }

    let characterSize = constrain(min(width, height) * (0.22 + intensity * 0.03), 150, 280);
    imageMode(CENTER);

    if (dead) {
        image(poses.gameOver, x, y, characterSize, characterSize);
    } else {
        image(getPose(intensity), x, y, characterSize, characterSize);
    }

    if (intensity > 0.58 && !dead) {
        noFill();
        stroke(255, 120, 150, 50 + intensity * 100);
        strokeWeight(2);
        circle(x, y, characterSize + sin(frameCount * 0.12) * 20);
    }

    drawStory(intensity);

    if (dead) {
        let elapsed = millis() - deathStarted;
        if (elapsed > 500) {
            noStroke();
            fill(7, 8, 18, constrain(map(elapsed, 500, 1200, 0, 170), 0, 170));
            rect(0, height * 0.68, width, height * 0.32);

            fill(255);
            textAlign(CENTER, CENTER);
            textSize(constrain(width * 0.018, 16, 24));
            text("おわり", width / 2, height * 0.73);

            fill(255, 135, 158);
            rectMode(CENTER);
            rect(width / 2, height * 0.78, 180, 50, 25);
            rectMode(CORNER);
            fill(255);
            textSize(15);
            text("もう一度", width / 2, height * 0.78);
        }
    }
}