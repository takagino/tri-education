let star;
let floor;

function setup() {
    new Canvas(500, 300);
    world.gravity.y = 10;

    star = new Sprite(250, 150, 64, 64);
    star.anis.frameDelay = 8;
    star.addAnis('assets/star.png', {
        run: { row: 0, frames: 4, frameDelay: 16 },
        jump: { row: 1, frames: 4 },
        roll: { row: 2, frames: 6}
    });

    star.changeAni('stand');

    floor = new Sprite(250, 270, 500, 20, 'static');
    floor.color = '#2ed573';
}

function draw() {
  clear();
  background('#1a1f36');

    if (kb.presses('up') && star.colliding(floor)) {
    star.vel.y = -6; // 上向きの速度を与えて本当に跳び上がる！
    star.changeAni(['jump', 'stand']);
  }
  if (kb.presses('down') || kb.presses('space')) {
    star.changeAni(['roll', 'stand']);
  }

    if (star.ani.name !== 'jump' && star.ani.name !== 'roll') {
    if (kb.pressing('left')) {
      star.vel.x = -3;
      star.scale.x = -1; // 画像を左向きに反転
      star.changeAni('run');
    } else if (kb.pressing('right')) {
      star.vel.x = 3;
      star.scale.x = 1;  // 画像を右向き（元の向き）に戻す
      star.changeAni('run');
    } else {
      star.vel.x = 0;
      star.changeAni('stand');
    }
  }

  star.x = constrain(star.x, 32, width - 32);
}
