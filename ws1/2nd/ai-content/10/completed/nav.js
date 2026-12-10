// サンプル間を移動するための共通ナビゲーションメニュー（アイコン開閉・縦並び）
(() => {
  const samples = [
    { dir: '01_basic', label: '01 基本' },
    { dir: '02_stagger', label: '02 1文字ずつ' },
    { dir: '03_mouse_react', label: '03 マウス反応' },
    { dir: '04_variable_font', label: '04 可変フォント' },
    { dir: '05_random_layout', label: '05 ランダム組版' },
    { dir: '06_timeline', label: '06 タイムライン' },
    { dir: '07_burst_input', label: '07 入力＆爆発' },
    { dir: '08_sensor_typo', label: '08 センサー' }
  ];

  const path = window.location.pathname;
  let isOpen = false;

  const wrapper = document.createElement('div');
  Object.assign(wrapper.style, {
    position: 'fixed',
    top: '14px',
    right: '14px',
    zIndex: '9999',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '8px',
    fontFamily: '"Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif'
  });

  // メニュー操作時に各サンプルの body クリックイベントが発火しないようにする
  wrapper.addEventListener('click', (e) => e.stopPropagation());

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.setAttribute('aria-label', 'サンプルメニューを開く');
  toggleBtn.textContent = '☰';
  Object.assign(toggleBtn.style, {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(15, 23, 42, 0.85)',
    color: '#f8fafc',
    fontSize: '18px',
    lineHeight: '1',
    cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  });

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'サンプル一覧');
  Object.assign(nav.style, {
    display: 'none',
    flexDirection: 'column',
    gap: '6px',
    minWidth: '165px',
    padding: '10px',
    borderRadius: '12px',
    background: 'rgba(15, 23, 42, 0.9)',
    backdropFilter: 'blur(8px)',
    boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)'
  });

  for (const s of samples) {
    const isCurrent = path.includes('/' + s.dir + '/');
    const a = document.createElement('a');
    a.href = `../${s.dir}/index.html`;
    a.textContent = s.label;
    Object.assign(a.style, {
      display: 'block',
      padding: '7px 12px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: 'bold',
      textDecoration: 'none',
      whiteSpace: 'nowrap',
      transition: 'background 0.2s, color 0.2s',
      background: isCurrent ? '#38bdf8' : 'rgba(255, 255, 255, 0.08)',
      color: isCurrent ? '#0f172a' : '#e2e8f0'
    });
    if (!isCurrent) {
      a.addEventListener('mouseenter', () => {
        a.style.background = 'rgba(255, 255, 255, 0.2)';
      });
      a.addEventListener('mouseleave', () => {
        a.style.background = 'rgba(255, 255, 255, 0.08)';
      });
    }
    nav.appendChild(a);
  }

  toggleBtn.addEventListener('click', () => {
    isOpen = !isOpen;
    nav.style.display = isOpen ? 'flex' : 'none';
    toggleBtn.textContent = isOpen ? '✕' : '☰';
  });

  wrapper.appendChild(toggleBtn);
  wrapper.appendChild(nav);
  document.body.appendChild(wrapper);
})();
