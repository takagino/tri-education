// 第8章：入力した文字を表示し、クリックで弾け飛ばす
const wordEl = document.getElementById('word');
const formEl = document.getElementById('form');
const inputEl = document.getElementById('text-input');

function renderWord(text) {
  wordEl.innerHTML = '';
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    wordEl.appendChild(span);
  }

  gsap.from('.char', {
    y: -80,
    opacity: 0,
    scale: 1.5,
    duration: 0.6,
    stagger: 0.04,
    ease: 'bounce.out'
  });
}

function burstWord() {
  const colors = ['#38bdf8', '#f472b6', '#facc15', '#4ade80', '#fb923c'];

  gsap.to('.char', {
    x: () => gsap.utils.random(-350, 350),
    y: () => gsap.utils.random(-260, 260),
    rotation: () => gsap.utils.random(-360, 360),
    scale: () => gsap.utils.random(0.6, 2.0),
    color: () => colors[Math.floor(Math.random() * colors.length)],
    opacity: 0,
    duration: 0.9,
    stagger: 0.02,
    ease: 'power3.out',
    onComplete: () => {
      // 弾け終わったら元の位置に戻す
      gsap.to('.char', {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        color: '#f8fafc',
        opacity: 1,
        duration: 0.8,
        stagger: 0.03,
        ease: 'elastic.out(1, 0.55)'
      });
    }
  });
}

renderWord(wordEl.textContent);

wordEl.addEventListener('click', burstWord);

formEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const val = inputEl.value.trim();
  if (val !== '') {
    renderWord(val);
    inputEl.value = '';
  }
});
