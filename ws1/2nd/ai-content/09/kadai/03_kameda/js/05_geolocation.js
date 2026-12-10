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
        idle: { row: 0, frames: 4 },
        talk: { row: 1, frames: 4, frameDelay: 6 },
        hungry: { row: 2, frames: 4 },
        eat: { row: 3, frames: 4 }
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

// draw() の下に追加
function mousePressed() {
    if (!('geolocation' in navigator)) {
        locationText = 'このブラウザは位置情報に対応していません';
        return;
    }

    locationText = '📡 現在地を取得中...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;  // 緯度
            const lon = position.coords.longitude; // 経度
            const d = dist(lat, lon, TARGET_LAT, TARGET_LON);

            const latShort = lat.toFixed(2);
            const lonShort = lon.toFixed(2);

            let message = '';
            if (d < 0.1) {
                message = `今は名古屋の近く、北緯${latShort}度、東経${lonShort}度にいるピヨ！`;
            } else {
                message = `ここは北緯${latShort}度、東経${lonShort}度だね！お出かけ中かな？`;
            }

            locationText = `緯度: ${lat.toFixed(4)} / 経度: ${lon.toFixed(4)}\n「${message}」`;
            speak(message, 1.5, 1.1);
        },
        () => {
            locationText = '位置情報の取得が許可されませんでした';
        }
    );
}

function speak(message, pitch = 1.0, rate = 1.0) {
    speechSynthesis.cancel();
    const uttr = new SpeechSynthesisUtterance(message);
    uttr.lang = 'ja-JP';
    uttr.pitch = pitch;
    uttr.rate = rate;
    uttr.onstart = () => { hiyoko.changeAni('talk'); };
    uttr.onend = () => { hiyoko.changeAni('idle'); };
    speechSynthesis.speak(uttr);
}