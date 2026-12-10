
let luffy;
let lastState = "";

// =====================================
// SETUP
// =====================================

function setup() {

    new Canvas(500, 300);
    world.gravity.y = 0;

    // Create Luffy
    luffy = new Sprite(280, 150, 90, 90);
    luffy.anis.frameDelay = 8;

    // Load Luffy sprite animations
    luffy.addAnis('assets/luffy.png', {

        run: {
            row: 0,
            frames: 4,
            frameDelay: 5
        },

        punch: {
            row: 1,
            frames: 4,
            frameDelay: 15
        },

        jump: {
            row: 2,
            frames: 4,
            frameDelay: 15
        }
    });

    luffy.changeAni('run');
}

// =====================================
// CONNECT ARDUINO
// =====================================

function mousePressed() {

    if (!Sensor.isConnected) {
        Sensor.connect();
    }
}

// =====================================
// MAIN DRAW
// =====================================

function draw() {

    clear();
    background('#fff');

    // Wait for Arduino connection
    if (!Sensor.isConnected) {

        fill('#000');
        noStroke();
        textAlign(CENTER);
        textSize(16);

        text("Click to connect Arduino", 250, 145);

        textAlign(LEFT);

        return;
    }

    // Get distance sensor value
    Sensor.update();

    let v = Sensor.value;

    // Determine action from sensor value
    let currentState = "far";

    if (v > 0.7) {

        currentState = "near";

    } else if (v > 0.25) {

        currentState = "middle";
    }

    // Change animation and voice when state changes
    if (currentState !== lastState) {

        if (currentState === "near") {

            luffy.changeAni('jump');

            speak("ジャンプ！");

        } else if (currentState === "middle") {

            luffy.changeAni('punch');

            speak("ゴムゴムのピストル！");

        } else {

            luffy.changeAni('run');

            speak("行くぞ！");
        }

        lastState = currentState;
    }

    // Display sensor information
    fill('#000');
    noStroke();
    textAlign(LEFT);
    textSize(14);

    text(
        `Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`,
        16,
        24
    );

    text(`Action: ${currentState}`, 16, 50);

    text("Luffy's Adventure", 16, 280);
}

// =====================================
// BROWSER SPEECH SYNTHESIS API
// =====================================

function speak(message) {

    const uttr = new SpeechSynthesisUtterance(message);

    uttr.lang = 'ja-JP';
    uttr.pitch = 1.2;
    uttr.rate = 1.0;

    speechSynthesis.cancel();
    speechSynthesis.speak(uttr);
}
