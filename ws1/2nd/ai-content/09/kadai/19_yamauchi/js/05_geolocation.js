let hiyoko;
let locationText = '画面をクリックして現在地を調べよう！';

// 基準地点の緯度・経度（例：名古屋駅付近の座標）
const TARGET_LAT = 35.1709;
const TARGET_LON = 136.8815;

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 110, 64, 64);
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
  background('#1a1f36');
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(15);
  text(locationText, width / 2, 220);
}