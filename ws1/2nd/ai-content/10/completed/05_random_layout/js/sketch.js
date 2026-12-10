// 第6章：ベースライン・サイズ・太さ・背景色をランダムに組むタイポグラフィ
const lines = document.querySelectorAll('.line');

// 1文字ずつ <span class="char"> に分割
for (const line of lines) {
  const text = line.textContent;
  line.innerHTML = '';
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    line.appendChild(span);
  }
}

// 1文字ずつランダムなベースライン・大きさ・太さ・背景色に変形
function randomizeLayout() {
  const boxColors = ['#91a17b', '#7fa19c', '#a39f74'];

  gsap.to('.char', {
    y: () => gsap.utils.random(-22, 22),
    scale: () => gsap.utils.random(0.72, 1.38),
    fontVariationSettings: () => `"wght" ${Math.round(gsap.utils.random(200, 900))}`,
    backgroundColor: () => (
      Math.random() < 0.45
        ? boxColors[Math.floor(Math.random() * boxColors.length)]
        : 'transparent'
    ),
    duration: 0.75,
    stagger: 0.025,
    ease: 'back.out(1.7)'
  });
}

// 初回実行
randomizeLayout();

// クリックで毎回新しい組版へモーフィング
document.body.addEventListener('click', randomizeLayout);
