
let hiyoko;

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 140, 64, 64);
  hiyoko.anis.frameDelay = 10;
  hiyoko.addAnis('assets/hiyoko_talk_sheet.png', {
    idle:   { row: 0, frames: 4 },
    talk:   { row: 1, frames: 4, frameDelay: 6 },
    hungry: { row: 2, frames: 4 },
    eat:    { row: 3, frames: 4 }
  });
  hiyoko.changeAni('idle');
}

function draw() {
    clear();
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(16);
  text('画面をクリックして喋らせてみよう！', width / 2, height - 40);
}