// ========================================
// 無常 — MUJO
// ========================================

const word = document.querySelector("#word");
const dustContainer = document.querySelector("#dust");
const enso = document.querySelector("#enso-circle");

const textInput = document.querySelector("#text-input");
const connectBtn = document.querySelector("#connect-btn");
const statusText = document.querySelector("#status-text");
const sensorValue = document.querySelector("#sensor-value");
const meterFill = document.querySelector("#meter-fill");

let fragments = [];
let particles = [];

let mouseValue = 0;
let currentValue = 0;
let previousState = "";

// ========================================
// Arduino接続
// ========================================

connectBtn.addEventListener("click", async () => {
  if (Sensor.isConnected || connectBtn.disabled) return;

  connectBtn.disabled = true;
  connectBtn.textContent = "接続中...";

  try {
    await Sensor.connect();
  } finally {
    connectBtn.disabled = false;
    connectBtn.textContent = "Arduino 接続";
  }
});

// ========================================
// マウス操作
// ========================================

window.addEventListener("mousemove", (e) => {
  if (Sensor.isConnected) return;

  mouseValue = gsap.utils.clamp(0, 1, e.clientY / window.innerHeight);
});

window.addEventListener("blur", () => {
  mouseValue = 0;
});

// ========================================
// 文字の断片を生成
// ========================================

function createWord(text) {
  word.innerHTML = "";
  fragments = [];

  const characters = [...text];

  word.setAttribute("aria-label", text);

  // 文字数に応じてサイズを変更
  word.style.fontSize = `clamp(40px, ${48 / characters.length}vmin, ${480 / characters.length}px)`;

  characters.forEach((char, charIndex) => {
    const container = document.createElement("div");

    container.className = "character";
    container.setAttribute("aria-hidden", "true");

    // 1文字を8×8の断片に分割
    const rows = 36;
    const cols = 36;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const el = document.createElement("span");

        el.className = "fragment";
        el.textContent = char;

        const top = (row / rows) * 100;
        const left = (col / cols) * 100;
        const bottom = 100 - ((row + 1) / rows) * 100;
        const right = 100 - ((col + 1) / cols) * 100;

        el.style.clipPath = `inset(${top}% ${right}% ${bottom}% ${left}%)`;

        container.appendChild(el);

        fragments.push({
          el,

          // 上側から徐々に消えていく
          threshold: gsap.utils.clamp(
            0.08,
            0.72,
            0.12 + (row / rows) * 0.4 + charIndex * 0.04 + Math.random() * 0.15,
          ),

          x: gsap.utils.random(-180, 180),
          y: gsap.utils.random(-260, -60),
          rotation: gsap.utils.random(-60, 60),
          phase: Math.random() * Math.PI * 2,

          setX: gsap.quickSetter(el, "x", "px"),
          setY: gsap.quickSetter(el, "y", "px"),
          setRotation: gsap.quickSetter(el, "rotation", "deg"),
          setScale: gsap.quickSetter(el, "scale"),
          setOpacity: gsap.quickSetter(el, "opacity"),
        });
      }
    }

    word.appendChild(container);
  });
}

createWord("淡雪");

// ========================================
// 好きな文字を入力
// ========================================

textInput.addEventListener("input", () => {
  const text = textInput.value.trim() || "淡雪";
  createWord(text);
});

// ========================================
// 墨の粒子を生成
// ========================================

const PARTICLE_COUNT = 120;

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const el = document.createElement("div");
  el.className = "dust";

  const size = gsap.utils.random(1, 4);

  el.style.width = `${size}px`;
  el.style.height = `${size}px`;

  dustContainer.appendChild(el);

  particles.push({
    el,

    startX: gsap.utils.random(-80, 80),
    startY: gsap.utils.random(-160, 160),

    x: gsap.utils.random(-260, 260),
    y: gsap.utils.random(-350, -80),

    phase: Math.random() * Math.PI * 2,
    speed: gsap.utils.random(0.5, 1.5),
    opacity: gsap.utils.random(0.15, 0.65),

    setX: gsap.quickSetter(el, "x", "px"),
    setY: gsap.quickSetter(el, "y", "px"),
    setOpacity: gsap.quickSetter(el, "opacity"),
    setScale: gsap.quickSetter(el, "scale"),
  });
}

// ========================================
// 円相の初期設定
// ========================================

const circumference = 2 * Math.PI * 180;

enso.style.strokeDasharray = circumference;
enso.style.strokeDashoffset = 0;

const setMeter = gsap.quickSetter(meterFill, "scaleX");

// ========================================
// 初期アニメーション
// ========================================

gsap.from("#word", {
  opacity: 0,
  y: 20,
  duration: 2.5,
  ease: "power3.out",
});

gsap.from(".poem, .english, .seal", {
  opacity: 0,
  duration: 2,
  delay: 0.5,
});

gsap.from("header, footer, .frame", {
  opacity: 0,
  duration: 2,
  delay: 0.8,
});

gsap.from(".enso", {
  opacity: 0,
  scale: 0.9,
  duration: 3,
});

// ========================================
// 状態表示
// ========================================

function updateStatus(value) {
  let state;

  if (value < 0.2) {
    state = "存在";
  } else if (value < 0.45) {
    state = "変容";
  } else if (value < 0.75) {
    state = "消失";
  } else if (value < 0.95) {
    state = "残影";
  } else {
    state = "空";
  }

  if (state !== previousState) {
    statusText.textContent = state;

    gsap.fromTo(
      statusText,
      { opacity: 0.1 },
      {
        opacity: 1,
        duration: 0.8,
        overwrite: true,
      },
    );

    previousState = state;
  }

  sensorValue.textContent =
    " / " + String(Math.round(value * 100)).padStart(3, "0");

  setMeter(value);
}

// ========================================
// メインループ
// ========================================

gsap.ticker.add((time, deltaTime) => {
  Sensor.update();

  const target = Sensor.isConnected ? Sensor.value : mouseValue;

  // 近づくと消え、離れるとゆっくり再生
  const speed = target > currentValue ? 0.035 : 0.018;

  const smoothing = 1 - Math.pow(1 - speed, deltaTime / 16.67);

  currentValue += (target - currentValue) * smoothing;

  const value = gsap.utils.clamp(0, 1, currentValue);

  const screenScale = Math.min(window.innerWidth, window.innerHeight) / 800;

  connectBtn.hidden = Sensor.isConnected;

  // ----------------------------------------
  // 文字の消失・再構築
  // ----------------------------------------

  fragments.forEach((f) => {
    const progress = gsap.utils.clamp(0, 1, (value - f.threshold) / 0.25);

    const eased = progress * progress;

    const wave = Math.sin(time * 1.2 + f.phase) * 12 * progress;

    f.setX((f.x * eased + wave) * screenScale);

    f.setY(f.y * eased * screenScale);

    f.setRotation(f.rotation * progress);

    f.setScale(1 - progress * 0.8);

    f.setOpacity(1 - progress);
  });

  // ----------------------------------------
  // 粒子の拡散
  // ----------------------------------------

  const spread = gsap.utils.clamp(0, 1, (value - 0.15) / 0.85);

  // 最接近時には粒子も消える
  const dustOpacity = Math.pow(Math.sin(spread * Math.PI), 1.5);

  particles.forEach((p) => {
    const wave = Math.sin(time * p.speed + p.phase) * 18;

    p.setX((p.startX + p.x * spread + wave * spread) * screenScale);

    p.setY((p.startY + p.y * spread) * screenScale);

    p.setOpacity(dustOpacity * p.opacity);

    p.setScale(1 - spread * 0.7);
  });

  // ----------------------------------------
  // 円相の消失
  // ----------------------------------------

  enso.style.strokeDashoffset = circumference * (0.04 + value * 0.96);

  enso.style.opacity = 0.65 * (1 - value);

  // ----------------------------------------
  // 状態表示
  // ----------------------------------------

  updateStatus(value);
});
