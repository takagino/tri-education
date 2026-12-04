let onigiri;
let floor;
let clouds = [
    { x: 80, y: 65, size: 1.0, speed: 0.4 },
    { x: 280, y: 105, size: 0.7, speed: 0.25 },
    { x: 510, y: 75, size: 1.2, speed: 0.35 }
];
let cloudBoost = 0;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 10;

    onigiri = new Sprite(250, 100, 64, 64);
    onigiri.rotationLock = true;
    onigiri.anis.frameDelay = 8;
    onigiri.anis.frameSize = [191, 188];

    onigiri.addAnis('assets/spritesheet.png', {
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

        if (onigiri.image) {
            onigiri.ani.scale = 0.48;
        }

        fill('#ffffff');
        noStroke();
        textSize(15);
        text('画面をクリックしてArduinoを接続', 16, 24);
        return;
    }

    Sensor.update();
    const motion = updateOnigiriAnimation();
    cloudBoost = motion.includes('ころころ') ? 3 : 0;
    if (onigiri.image) {
        onigiri.ani.scale = 0.48;
    }

    onigiri.x = constrain(onigiri.x, 32, width - 32);

    fill('#ffffff');
    noStroke();
    textSize(14);
    text(`${motion}  Sensor: ${Sensor.value.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 24);
}

function mousePressed() {
    if (!Sensor.isConnected) {
        void Sensor.connect();
    }
}

function drawClouds() {
    noStroke();
    fill(255, 255, 255, 220);

    for (const cloud of clouds) {
        cloud.x -= cloud.speed * cloudBoost;

        if (cloud.x < -70 * cloud.size) {
            cloud.x = width + 70 * cloud.size;
        }

        ellipse(cloud.x, cloud.y, 44 * cloud.size, 25 * cloud.size);
        ellipse(cloud.x - 18 * cloud.size, cloud.y + 5 * cloud.size,
            28 * cloud.size, 19 * cloud.size);
        ellipse(cloud.x + 19 * cloud.size, cloud.y + 5 * cloud.size,
            31 * cloud.size, 21 * cloud.size);
    }
}