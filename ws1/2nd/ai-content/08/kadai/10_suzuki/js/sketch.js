let hiyoko;
let floor;

function setup() {
  new Canvas(500, 300);
  world.gravity.y = 10; // 重力を設定

  // monster.png は 512×384（横4コマ×縦3段、1コマ128×128）
  hiyoko = new Sprite(250, 200, 128, 128);
  hiyoko.anis.frameDelay = 8;
  hiyoko.anis.frameSize = [128, 128]; // 切り出すサイズを固定（scaleの影響を受けないように）
  hiyoko.rotationLock = true; // 着地時に回転しないように固定

  hiyoko.addAnis('assets/monster.png', {
    stand: { row: 1, frames: 4 },
    run:   { row: 0, frames: 4 },
    jump:  { row: 2, frames: 4 },
  });
  hiyoko.changeAni('stand');
  hiyoko.scale = 0.5; // 画面上では64×64で表示

  // 地面となる床を作成
  floor = new Sprite(250, 270, 500, 20, 'static');
  floor.color = '#2ed573';
}

function draw() {
  clear();
  background('#1a1f36');

  // アクション（地面に触れているときだけジャンプ）
  if (kb.presses('up') && hiyoko.colliding(floor)) {
    hiyoko.vel.y = -6; // 上向きの速度を与えて本当に跳び上がる！
    hiyoko.changeAni(['jump', 'stand']);
  }

  if (hiyoko.ani.name !== 'jump') {
    if (kb.pressing('left')) {
      hiyoko.vel.x = -3;
      hiyoko.mirror.x = true; // 左向き
      hiyoko.changeAni('run');
    } else if (kb.pressing('right')) {
      hiyoko.vel.x = 3;
      hiyoko.mirror.x = false; // 右向き
      hiyoko.changeAni('run');
    } else {
      hiyoko.vel.x = 0;
      hiyoko.changeAni('stand');
    }
  }

  // 画面外へのはみ出し防止
  hiyoko.x = constrain(hiyoko.x, 32, width - 32);
}