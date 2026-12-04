let hiyoko;

function setup() {
  new Canvas(500, 300);
  world.gravity.y = 0; // 重力は使わない

  // 画面中央に配置し直す
  hiyoko = new Sprite(250, 150, 64, 64);
  hiyoko.anis.frameDelay = 8;

  hiyoko.addAnis('assets/hiyoko_sheet.png', {
    run:   { row: 0, frames: 4 },
    jump:  { row: 1, frames: 4 },
    roll:  { row: 2, frames: 4, frameDelay: 12 },
    stand: { row: 3, frames: 4 }
  });
  hiyoko.changeAni('stand');
}