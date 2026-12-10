// 第7章：gsap.timeline() でシーンを連続再生するリリックPV風
const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });

// シーン1：下から登場して上へ消える
tl.fromTo('#s1',
  { y: 60, opacity: 0, scale: 0.9 },
  { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'power3.out' }
)
.to('#s1', { y: -50, opacity: 0, duration: 0.5, delay: 0.7, ease: 'power2.in' })

// シーン2：背景色を変えながら横からスライド
.to('body', { backgroundColor: '#1e1b4b', duration: 0.4 }, '<')
.fromTo('#s2',
  { x: -160, opacity: 0, skewX: 18 },
  { x: 0, opacity: 1, skewX: 0, duration: 0.6, ease: 'back.out(1.7)' }
)
.to('#s2', { x: 160, opacity: 0, duration: 0.45, delay: 0.6, ease: 'power2.in' })

// シーン3：拡大しながらインパクト登場
.to('body', { backgroundColor: '#4c0519', duration: 0.4 }, '<')
.fromTo('#s3',
  { scale: 2.2, opacity: 0 },
  { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' }
)
.to('#s3', { scale: 0.5, opacity: 0, duration: 0.4, delay: 0.6, ease: 'power2.in' })

// シーン4：クライマックスロゴ
.to('body', { backgroundColor: '#09090b', duration: 0.4 }, '<')
.fromTo('#s4',
  { y: 40, opacity: 0, letterSpacing: '0.4em', color: '#38bdf8' },
  { y: 0, opacity: 1, letterSpacing: '0.08em', color: '#facc15', duration: 0.9, ease: 'elastic.out(1, 0.5)' }
)
.to('#s4', { opacity: 0, duration: 0.6, delay: 1.0 });

// 画面クリックでタイムラインを最初からリスタート
document.body.addEventListener('click', () => {
  tl.restart();
});
