
/* =========================================
   PLAY — THE LIVING TYPOGRAPHY
   Original Typography Project
   ========================================= */

const letters = gsap.utils.toArray(".letter");
const title = document.querySelector(".title");
const subtitle = document.querySelector(".subtitle");
const distanceDisplay = document.querySelector("#distance");

let currentMode = "play";
let mouseEnabled = true;
let sensorEnabled = false;

// -----------------------------------------
// 01 BASIC — INTRO ANIMATION
// -----------------------------------------

gsap.set(letters, {
    transformOrigin: "50% 50%"
});

const intro = gsap.timeline();

intro.from(title, {
    opacity: 0,
    scale: 0.2,
    rotation: -15,
    duration: 1.2,
    ease: "elastic.out(1, 0.5)"
});

intro.from(letters, {
    y: 180,
    rotation: 90,
    opacity: 0,
    stagger: 0.16,
    duration: 1,
    ease: "back.out(2)"
}, "-=0.7");

intro.from([subtitle, ".description"], {
    opacity: 0,
    y: 30,
    stagger: 0.2,
    duration: 0.8,
    ease: "power3.out"
}, "-=0.4");


// -----------------------------------------
// 02 STAGGER — INDIVIDUAL LETTER DANCE
// -----------------------------------------

function danceLetters() {
    currentMode = "dance";

    const dance = gsap.timeline();

    dance.to(letters, {
        y: -90,
        rotation: (i) => i % 2 === 0 ? 20 : -20,
        scale: 1.2,
        duration: 0.4,
        stagger: 0.12,
        ease: "power2.out"
    });

    dance.to(letters, {
        y: 30,
        rotation: (i) => i % 2 === 0 ? -15 : 15,
        duration: 0.3,
        stagger: 0.12,
        ease: "power2.in"
    });

    dance.to(letters, {
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 0.7,
        stagger: 0.12,
        ease: "elastic.out(1, 0.4)"
    });
}


// -----------------------------------------
// 03 MOUSE REACT — LETTERS ESCAPE
// Distance calculation from the lesson
// -----------------------------------------

window.addEventListener("mousemove", (e) => {
    if (!mouseEnabled || sensorEnabled) return;

    const mouseX = e.clientX;
    const mouseY = e.clientY;
    const maxDist = 180;

    for (const ch of letters) {
        const rect = ch.getBoundingClientRect();

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const dx = cx - mouseX;
        const dy = cy - mouseY;

        const dist = Math.hypot(dx, dy);

        if (dist < maxDist && dist > 0) {
            const power = (1 - dist / maxDist) * 95;

            const moveX = (dx / dist) * power;
            const moveY = (dy / dist) * power;
            const rot = (dx / dist) * 35;

            gsap.to(ch, {
                x: moveX,
                y: moveY,
                rotation: rot,
                scale: 1.25,
                color: "#ffffff",
                duration: 0.35,
                ease: "power2.out",
                overwrite: "auto"
            });

        } else {
            gsap.to(ch, {
                x: 0,
                y: 0,
                rotation: 0,
                scale: 1,
                color: getLetterColor(ch),
                duration: 0.8,
                ease: "elastic.out(1, 0.45)",
                overwrite: "auto"
            });
        }
    }
});

function getLetterColor(ch) {
    const colors = ["#ff5c8a", "#ffca4b", "#55d8e8", "#a58aff"];
    return colors[letters.indexOf(ch)];
}


// -----------------------------------------
// 04 VARIABLE FONT — FONT TRANSFORMATION
// -----------------------------------------

window.addEventListener("wheel", (e) => {
    const weight = gsap.utils.clamp(
        200,
        1000,
        650 + e.deltaY
    );

    const width = gsap.utils.clamp(
        60,
        150,
        100 + e.deltaY / 8
    );

    gsap.to(letters, {
        fontVariationSettings:
            `"wght" ${weight}, "wdth" ${width}`,
        duration: 0.4,
        ease: "power2.out"
    });
});


// -----------------------------------------
// 05 RANDOM LAYOUT — SCATTER LETTERS
// -----------------------------------------

function randomLayout() {
    currentMode = "random";

    letters.forEach((ch) => {
        gsap.to(ch, {
            x: gsap.utils.random(-250, 250),
            y: gsap.utils.random(-160, 160),
            rotation: gsap.utils.random(-65, 65),
            scale: gsap.utils.random(0.65, 1.6),
            duration: gsap.utils.random(0.5, 1.2),
            ease: "elastic.out(1, 0.5)",
            overwrite: "auto"
        });
    });
}


// -----------------------------------------
// 06 TIMELINE — CHOREOGRAPHED ANIMATION
// -----------------------------------------

function playShow() {
    currentMode = "show";

    const show = gsap.timeline();

    show.to(letters, {
        y: -120,
        scale: 1.4,
        duration: 0.5,
        stagger: 0.12,
        ease: "power3.out"
    });

    show.to(letters, {
        rotation: 360,
        x: (i) => (i - 1.5) * 65,
        duration: 0.8,
        stagger: 0.1,
        ease: "back.inOut(1.7)"
    });

    show.to(letters, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        duration: 1,
        stagger: 0.15,
        ease: "elastic.out(1, 0.4)"
    });
}


// -----------------------------------------
// 07 BURST INPUT — KEYBOARD AND CLICK
// -----------------------------------------

function burstLetters() {
    currentMode = "burst";

    letters.forEach((ch, i) => {
        gsap.fromTo(ch, {
            x: 0,
            y: 0,
            scale: 1,
            rotation: 0
        }, {
            x: gsap.utils.random(-220, 220),
            y: gsap.utils.random(-180, 180),
            scale: gsap.utils.random(1.3, 2),
            rotation: gsap.utils.random(-180, 180),
            duration: 0.65,
            delay: i * 0.05,
            ease: "power3.out",
            yoyo: true,
            repeat: 1,
            repeatDelay: 0.25
        });

        gsap.to(ch, {
            color: gsap.utils.random([
                "#ff5c8a",
                "#ffca4b",
                "#55d8e8",
                "#a58aff",
                "#ffffff"
            ]),
            duration: 0.4
        });
    });
}


// Click individual letters to burst

letters.forEach((ch) => {
    ch.addEventListener("click", (e) => {
        e.stopPropagation();

        gsap.fromTo(ch, {
            scale: 1,
            rotation: 0
        }, {
            scale: 2.1,
            rotation: gsap.utils.random(-90, 90),
            duration: 0.3,
            repeat: 1,
            yoyo: true,
            ease: "back.out(2)"
        });
    });
});


// -----------------------------------------
// RESET — RETURN TO ORIGINAL POSITION
// -----------------------------------------

function resetLetters() {
    currentMode = "play";
    sensorEnabled = false;
    mouseEnabled = true;

    gsap.killTweensOf(letters);

    gsap.to(letters, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        fontVariationSettings: '"wght" 900, "wdth" 100',
        duration: 1,
        stagger: 0.08,
        ease: "elastic.out(1, 0.5)"
    });

    letters.forEach((ch) => {
        gsap.to(ch, {
            color: getLetterColor(ch),
            duration: 0.5
        });
    });
}


// -----------------------------------------
// BUTTON INPUT
// -----------------------------------------

document.querySelector("#danceBtn")
    .addEventListener("click", danceLetters);

document.querySelector("#randomBtn")
    .addEventListener("click", randomLayout);

document.querySelector("#burstBtn")
    .addEventListener("click", burstLetters);

document.querySelector("#resetBtn")
    .addEventListener("click", resetLetters);


// Keyboard input

document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
        e.preventDefault();
        playShow();
    }

    if (e.key.toLowerCase() === "r") {
        randomLayout();
    }

    if (e.key.toLowerCase() === "b") {
        burstLetters();
    }

    if (e.key.toLowerCase() === "c") {
        resetLetters();
    }
});


// -----------------------------------------
// 08 SENSOR TYPO — DISTANCE REACTION
// Called by the sensor script
// -----------------------------------------

function updateSensorDistance(distance) {
    if (!Number.isFinite(distance)) return;

    sensorEnabled = true;
    mouseEnabled = false;

    distanceDisplay.textContent = Math.round(distance) + " cm";

    if (distance < 15) {
        // Very close: explosive movement
        gsap.to(letters, {
            scale: 1.7,
            rotation: (i) => i % 2 === 0 ? 35 : -35,
            y: (i) => i % 2 === 0 ? -55 : 55,
            color: "#ffffff",
            duration: 0.4,
            stagger: 0.08,
            ease: "back.out(2)",
            overwrite: "auto"
        });

    } else if (distance < 35) {
        // Medium distance: dancing
        gsap.to(letters, {
            scale: 1.25,
            y: -35,
            rotation: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "elastic.out(1, 0.4)",
            overwrite: "auto"
        });

    } else {
        // Far: calm
        gsap.to(letters, {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: 0.8,
            stagger: 0.06,
            ease: "power2.out",
            overwrite: "auto"
        });
    }
}
