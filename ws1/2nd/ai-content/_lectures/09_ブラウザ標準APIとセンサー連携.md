# 09_ブラウザ標準APIとセンサー連携

### コンテンツ制作（金1-2）

[00_導入](https://app.notion.com/p/00_-3cebdf471aca8099b067d7a323310d2e?pvs=21)

[01_Arduinoの基礎](https://app.notion.com/p/01_Arduino-3ecbdf471aca805198efd80b40681979?pvs=21)

[02_**センサー入力値の調整**](https://app.notion.com/p/02_-3f3bdf471aca80408e5acdb3862906cb?pvs=21)

[03_p5jsの基礎](https://app.notion.com/p/03_p5js-3f9bdf471aca80839972fc3e65dda794?pvs=21)

[04_ジェネラティブアートとセンサー連携](https://app.notion.com/p/04_-401bdf471aca804db4e5d869edc1f966?pvs=21)

[05_音楽とビジュアル表現](https://app.notion.com/p/05_-406bdf471aca80909716d12ac7b96a4b?pvs=21)

[06_p5playの基礎](https://app.notion.com/p/06_p5play-40fbdf471aca804092dcc2e58a507de3?pvs=21)

[07_ゲーム制作とセンサー連携](https://app.notion.com/p/07_-41bbdf471aca80c0a4a0de9c471ca660?pvs=21)

[08_アニメーションとセンサー連携](https://app.notion.com/p/08_-424bdf471aca806792f0e2c5a0b7d769?pvs=21)

[09_ブラウザ標準APIとセンサー連携](https://app.notion.com/p/09_-424bdf471aca806792f0e2c5a0b7d769?pvs=21)

---

# 1. はじめに

## 1-1. 今回学ぶこと

これまで `p5.js`・`p5.sound`・`p5play` といったライブラリを使って作品を作ってきましたが、実は **Webブラウザ自身が最初から持っている強力な標準機能（Web API）** を使うと、さらに多彩なインタラクションが実現できます。
（これまで Arduino との通信に使ってきた **Web Serial API** も、ブラウザ標準 API の1つです！）

今回は第8回で学んだ **ひよこのスプライトシート・アニメーション** と **ブラウザ標準 API × センサー** を組み合わせ、ひよこが「喋る・録音して声を変える・通知で呼ぶ・現在地を知る・言葉を聴き取る」作品を作ります。

- **音声合成（`SpeechSynthesis`）で日本語のセリフを喋らせ、口パクアニメと連動させる**
- **マイク録音（`MediaRecorder`）で自分の声を録音し、声の高さとスピードをリアルタイムに変える**
- **デスクトップ通知（`Notification API`）でひよこがお腹がすいたらPCに通知を出す**
- **位置情報（`Geolocation API`）で現在地を取得し、場所に応じて喋らせる**
- **センサー連携：距離に応じて喋るリアクション・お世話・ボイスチェンジャー**
- **音声認識（`SpeechRecognition`）で人間の言葉をテキストとして聴き取る**

---

## 1-2. 学習の進め方（2段階ステップ）

1. **【ステップ1】PC単体で各Web標準APIを動かす（第2章〜第5章）**
   まずはキーボードやマウス操作で、ひよこのアニメーションと音声合成・録音・通知・位置情報を連動させます。
2. **【ステップ2】Arduinoのセンサーを組み込む（第6章）**
   第4回・第8回と同じ赤外線距離センサー（`A7`）と `js/sensor.js` を組み込み、手の動きでセリフや声色、お世話アクションが反応するようにします。
3. **【ステップ3】音声認識・最終課題への応用アイデア（第7章）**
   Chrome の音声認識機能や、これまでの授業内容を組み合わせるアイデアを学びます。

---

# 2. プログラムに日本語を喋らせる（`SpeechSynthesis`）

## 2-1. `SpeechSynthesis` とは？

**`SpeechSynthesis`（スピーチ・シンセシス）** は、ブラウザに標準搭載されている「テキスト読み上げ（音声合成）」機能です。
APIキーや課金、音声用ライブラリは一切不要で、数行の JavaScript を書くだけで日本語のセリフを喋らせることができます。

### プロジェクトとスプライトシートの準備

作業フォルダ（`09/`）を作成し、第9回用のひよこスプライトシート **`assets/hiyoko_talk_sheet.png`**（`256 × 256` px ／ 1コマ `64 × 64` px ／ 4列 × 4行）を配置します。

```text
┌────────────────────────────────────────┐
│ row 0 (idle  / 待機)      : [1][2][3][4] │  ← まばたき・呼吸
│ row 1 (talk  / 喋る)      : [1][2][3][4] │  ← くちばしを動かして口パク
│ row 2 (hungry/ おなかすく): [1][2][3][4] │  ← 涙目・しょんぼり
│ row 3 (eat   / 食べる)    : [1][2][3][4] │  ← ニコニコもぐもぐ
└────────────────────────────────────────┘
```

```text
09/
├── index.html
├── assets/
│   └── hiyoko_talk_sheet.png
└── js/
    └── sketch.js
```

**`index.html`**

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>09_ブラウザ標準APIとセンサー連携</title>

  <!-- ① p5.js 本体 -->
  <script src="https://cdn.jsdelivr.net/npm/p5@1.11.4/lib/p5.min.js"></script>
  <!-- ② 物理演算エンジン Planck.js -->
  <script src="https://p5play.org/v3/planck.min.js"></script>
  <!-- ③ p5play v3 本体 -->
  <script src="https://p5play.org/v3/p5play.js"></script>
  <!-- ④ メインスケッチ -->
  <script src="js/sketch.js"></script>

  <style>
    body {
      margin: 0;
      padding: 0;
      overflow: hidden;
      background-color: #111424;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
    }
    canvas {
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
      border-radius: 8px;
    }
  </style>
</head>
<body>
</body>
</html>
```

---

## 2-2. 日本語のセリフを喋らせる＆声色を変える

**【STEP 1：ひよこを表示する土台を作る】**

まずは `assets/hiyoko_talk_sheet.png` を読み込み、画面中央にひよこを待機（`idle`）状態で表示します。

**`js/sketch.js`**

```javascript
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
  background('#1a1f36');
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(16);
  text('画面をクリックして喋らせてみよう！', width / 2, height - 40);
}
```

**【STEP 2：クリックで日本語を喋らせる（`speak()` 関数）】**

`new SpeechSynthesisUtterance(テキスト)` で発話データを作り、`speechSynthesis.speak(...)` に渡すだけでブラウザが喋り出します。
**`pitch`（声の高さ）** や **`rate`（話す速さ）** を変えることで、キャラクターに合わせた声色を作れます。

```javascript
// draw() の下に追加
function mousePressed() {
  speak('ピヨピヨ！ブラウザだけで日本語をしゃべっているよ！', 1.6, 1.1);
}

// テキストを日本語で喋らせる関数
function speak(message, pitch = 1.0, rate = 1.0) {
  // 前のセリフが途中ならキャンセルして新しく喋る
  speechSynthesis.cancel();

  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP'; // 日本語を指定
  uttr.pitch = pitch;  // 声の高さ（0.0 〜 2.0：高いと可愛い声、低いとロボット風）
  uttr.rate = rate;    // 話す速さ（0.1 〜 10.0）
  speechSynthesis.speak(uttr);
}
```

<aside>
⚠️

**【重要】`draw()` の中でそのまま `speak()` を呼ばないこと！**

`draw()` は1秒間に約60回実行されるため、条件なしで `speak()` を呼ぶと毎秒60回セリフが予約されて止まらなくなります。
必ず **`mousePressed()` / `keyPressed()` の中** か、第6章で学ぶ **「状態が変わった瞬間だけ1回呼ぶ」** 形にしてください。

</aside>

---

## 2-3. 「喋っている間だけ」ひよこの口をパクパクさせる

`uttr.onstart`（話し始めた瞬間）に **`hiyoko.changeAni('talk')`**、`uttr.onend`（話し終わった瞬間）に **`hiyoko.changeAni('idle')`** を実行すると、セリフに合わせてひよこが口をパクパクさせます！

```javascript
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
  background('#1a1f36');
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(16);
  text('1 / 2 / 3 キーを押して声色を変えてみよう', width / 2, height - 40);
}

function keyPressed() {
  if (key === '1') speak('ピヨピヨ！ぼくはヒヨコだよ！', 1.7, 1.2);
  if (key === '2') speak('通常の声でお話しします。', 1.0, 1.0);
  if (key === '3') speak('ワレワレハ、ウチュウジンダ。', 0.4, 0.85);
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();

  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;

  // ★ 話し始めたら口パク('talk')、終わったら待機('idle')に戻す
  uttr.onstart = () => { hiyoko.changeAni('talk'); };
  uttr.onend = () => { hiyoko.changeAni('idle'); };

  speechSynthesis.speak(uttr);
}
```

---

## ⭐️ 練習1：声色とセリフ表示をカスタマイズしよう

<aside>
⭐

**【練習1の課題】**
1. `keyPressed()` のセリフや `pitch`（高さ）・`rate`（速さ）を自分の好きなキャラクターに合わせて書き換えてみましょう。
2. ひよこが喋っている間、画面上部にもセリフの文字が表示されるように改造してみましょう（ヒント：`let currentText = '';` を用意して `speak()` 内で代入し、`onend` で `''` に戻す）。

</aside>

---

# 3. 自分の声を録音して変身させる（`MediaRecorder`）

## 3-1. `MediaRecorder` とは？

**`MediaRecorder`（メディアレコーダー）** は、PCのマイクやカメラから入力された音声・映像を、ブラウザ内でそのまま録音・録画できる標準 API です。

さらに、録音した音声を再生する `<audio>` オブジェクトには **`preservesPitch`（音程維持）** という設定があり、これを **`false`** にすると、カセットテープやレコードの早回し・遅回しのように **再生スピードと一緒に「声の高さ」もリアルタイムに変化** させることができます！

| `playbackRate`（再生速度） | 聞こえ方の変化（`preservesPitch = false` 時） |
|---|---|
| **`0.5 〜 0.8`** | ゆっくり＆**低い声**（怪獣・ロボット風） |
| **`1.0`** | 録音したままの**通常の声** |
| **`1.3 〜 2.0`** | 早口＆**高い声**（ヒヨコ・リス風） |

---

## 3-2. マイク録音とボイスチェンジャーの実装

**「`R` キーで録音開始 ➔ `S` キーで録音終了＆ループ再生 ➔ マウスの左右位置で声の高さとスピードをリアルタイム操作」** するスケッチです。
再生中はひよこも `talk` アニメーションになり、声のスピードに合わせて口パクの速さ（`frameDelay`）も変化します！

**`js/sketch.js`**

```javascript
let hiyoko;
let mediaRecorder;
let chunks = [];
let recordedAudio = null;
let isRecording = false;

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 120, 64, 64);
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
  textAlign(CENTER, CENTER);
  textSize(16);

  if (isRecording) {
    fill('#ff4757');
    text('🔴 録音中... マイクに話しかけて！\n（[S]キーで録音終了＆再生）', width / 2, 230);
  } else if (recordedAudio) {
    // マウスのX座標に応じて、声の高さ＆スピードを 0.5倍 〜 2.0倍 に変化
    let rate = constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);
    recordedAudio.playbackRate = rate;

    // 声のスピードに合わせて、ひよこの口パク速度も変える！
    hiyoko.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));

    fill('#2ed573');
    text(`🔊 再生中！マウスを左右に動かしてみよう\n現在のスピード＆高さ：${rate.toFixed(2)} 倍`, width / 2, 230);
  } else {
    fill('#ffffff');
    text('🎤 [R]キーで録音スタート！\n（ブラウザのマイク許可を「許可」してください）', width / 2, 230);
  }
}

function keyPressed() {
  if (key === 'r' || key === 'R') startRecording();
  if (key === 's' || key === 'S') stopRecording();
}

async function startRecording() {
  if (isRecording) return;
  if (recordedAudio) {
    recordedAudio.pause();
    recordedAudio = null;
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  mediaRecorder = new MediaRecorder(stream);
  chunks = [];

  mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
  mediaRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'audio/webm' });
    const url = URL.createObjectURL(blob);
    recordedAudio = new Audio(url);
    recordedAudio.preservesPitch = false; // ★ スピードと一緒に声の高さも変える！
    recordedAudio.loop = true;
    recordedAudio.play();

    hiyoko.changeAni('talk'); // 口パク開始
    stream.getTracks().forEach((track) => track.stop());
  };

  mediaRecorder.start();
  isRecording = true;
  hiyoko.changeAni('idle');
}

function stopRecording() {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    isRecording = false;
  }
}
```

---

## ⭐️ 練習2：自分の声を録音して変身させてみよう

<aside>
⭐

**【練習2の課題】**
1. Live Server でブラウザを開き、`R` キーを押してマイクに向かって短い言葉（「こんにちは！」「ピヨピヨ！」など）を話してから `S` キーで録音を止めてみましょう。
2. マウスを左右に動かして、自分の声とひよこの口パクが **低い怪獣の声（0.5倍）** から **高いヒヨコの声（2.0倍）** までリアルタイムに変化することを確認しましょう。

</aside>

---

# 4. お腹がすいたら通知を出す（`Notification API`）

## 4-1. `Notification API` とは？

**`Notification API`（ノーティフィケーション API）** を使うと、ブラウザのタブを閉じて別の作業をしているときでも、PCの画面右上（または右下）に **デスクトップ通知バナー** を出すことができます。

ひよこの満腹度（`hunger`）が時間とともに減っていき、お腹がすいたら **`hungry`（涙目）** アニメーションに切り替わって通知で呼んでくれるお世話システムを作ってみましょう！

---

## 4-2. お腹がすいたら通知＆涙目になる実装

**`js/sketch.js`**

```javascript
let hiyoko;
let hunger = 100;        // 満腹度（100 = 満腹 〜 0 = お腹ペコペコ）
let hasNotified = false; // すでに通知を出したかどうかのフラグ

function setup() {
  new Canvas(500, 300);

  hiyoko = new Sprite(250, 120, 64, 64);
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

  // ① 時間とともに少しずつお腹がすく
  hunger = max(0, hunger - 0.15);

  // ② 満腹度が30未満になった瞬間、涙目('hungry')＋デスクトップ通知＆発話！
  if (hunger < 30 && !hasNotified) {
    hiyoko.changeAni('hungry');

    if (Notification.permission === 'granted') {
      new Notification('🐣 ピヨ！おなかすいたよ！', {
        body: '画面をクリックしてエサをあげてね！'
      });
    }
    speak('ピヨ！おなかすいたよー！', 1.7, 1.2);
    hasNotified = true;
  }

  // ③ 満腹度ゲージの描画
  noStroke();
  fill('#57606f');
  rect(100, 200, 300, 24, 8);
  fill(hunger < 30 ? '#ff4757' : '#2ed573');
  rect(100, 200, map(hunger, 0, 100, 0, 300), 24, 8);

  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(14);
  text(`満腹度: ${floor(hunger)} / 100`, width / 2, 182);
  text('画面クリックで通知許可 ＆ エサをあげる！', width / 2, 255);
}

function mousePressed() {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }

  // エサをあげて満腹度を回復し、もぐもぐ('eat')してから待機('idle')に戻る
  hunger = 100;
  hasNotified = false;
  hiyoko.changeAni(['eat', 'idle']);
  speak('もぐもぐ、おいしい！', 1.6, 1.1);
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();
  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;
  speechSynthesis.speak(uttr);
}
```

<aside>
💡

**通知が表示されないときのチェックポイント**
- ブラウザのURLバー左側のアイコンから「通知：許可」になっているか確認してください。
- Mac / Windows 自体の「集中モード（おやすみモード）」がオンになっていると通知バナーが隠れることがあります。

</aside>

---

# 5. 位置情報を取得して喋らせる（`Geolocation API`）

## 5-1. `Geolocation API` とは？

**`Geolocation API`（ジオロケーション API）** を使うと、PCやスマホが現在いる場所の **緯度（`latitude`）と経度（`longitude`）** を取得できます。

取得した位置情報と、登録しておいた場所（たとえば学校の座標）を比べることで、**「今どこにいるかに応じてひよこが喋る内容を変える」** ことができます！

---

## 5-2. 現在地を取得して場所に応じて喋る実装

**`js/sketch.js`**

```javascript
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
```

---

## ⭐️ 練習3：通知と位置情報をカスタマイズしよう

<aside>
⭐

**【練習3の課題】**
1. 第4章のプログラムで、満腹度が `30` 未満になったときにひよこが `hungry` になり、通知バナーと音声が出ることを確認しましょう（テスト時は `hunger - 0.5` のように速くすると確認しやすいです）。
2. 第5章のプログラムで、`TARGET_LAT` と `TARGET_LON` を自分の自宅や学校の近くの座標（Googleマップで右クリックすると座標をコピーできます）に変えて、セリフが変わるか試してみましょう。

</aside>

---

# 6. センサーを組み込む（Web Serial API 連携）

ここまで学んだ仕組みに、第4回・第8回と同じ **赤外線距離センサー（A7ピン）** と `js/sensor.js` を組み込んでみましょう！

---

## 6-1. ハードウェアと `js/sensor.js` の準備

1. **Arduino の配線とスケッチ**（第4回・第8回と同じ：A7ピンに距離センサーを接続し、`Serial.println(analogRead(A7));` を送信）
2. **`js/sensor.js` の作成**（`08/` フォルダの `js/sensor.js` をそのまま `09/js/sensor.js` にコピーして使えます）
3. **`index.html` に `sensor.js` を追加**

```html
  <!-- p5.js / p5play の後に追加 -->
  <script src="js/sensor.js"></script>
  <script src="js/sketch.js"></script>
```

---

## 6-2. 連携パターンA：距離センサーでセリフ＋通知・手かざしでエサやり

第2章（`SpeechSynthesis`）と第4章（`Notification API`）を合体させ、**「おなかがすいたら涙目＆通知で呼び出し ➔ 距離センサーに手をかざすとエサを食べて回復する」** ひよこを作ってみましょう！

**`js/sketch.js`**

```javascript
let hiyoko;
let hunger = 100;
let hasNotified = false;
let isSpeaking = false;
let lastState = 'far';
let currentMessage = '画面をクリックしてArduinoに接続しよう';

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

  // ① 時間とともに少しずつお腹がすく
  hunger = max(0, hunger - 0.1);
  if (hunger < 30 && !hasNotified) {
    if (Notification.permission === 'granted') {
      new Notification('🐣 ピヨ！おなかすいたよ！', {
        body: 'センサーに手を近づけてエサをあげてね！'
      });
    }
    speak('おなかすいたよー！', 1.7, 1.2);
    hasNotified = true;
  }

  // ② センサー接続中の処理
  if (Sensor.isConnected) {
    Sensor.update();
    let v = Sensor.value;

    let currentState = 'far';
    if (v > 0.7) {
      currentState = 'near';
      // ★ 手を近づけるとエサをあげて満腹度が回復！
      if (hunger < 95) {
        hunger = 100;
        hasNotified = false;
        hiyoko.changeAni(['eat', 'idle']);
      }
    } else if (v > 0.25) {
      currentState = 'mid';
    }

    // ★ 状態が「前回と変わった瞬間」だけ1回喋る！
    if (currentState !== lastState) {
      if (currentState === 'near') {
        currentMessage = 'もぐもぐ！ありがとう！';
        speak(currentMessage, 1.6, 1.3);
      } else if (currentState === 'mid') {
        currentMessage = 'あ、だれか近づいてきた！';
        speak(currentMessage, 1.3, 1.1);
      } else {
        currentMessage = 'いなくなっちゃった…';
        speak(currentMessage, 0.9, 0.9);
      }
      lastState = currentState;
    }

    // アニメーションの優先順位（食べる中・喋る中 ＞ 空腹 ＞ 待機）
    if (hiyoko.ani.name !== 'eat' && !isSpeaking) {
      hiyoko.changeAni(hunger < 30 ? 'hungry' : 'idle');
    }

    fill('#ffffff');
    textAlign(LEFT, TOP);
    textSize(14);
    text(`Sensor: ${v.toFixed(2)} (raw: ${Sensor.rawValue})`, 16, 16);
  }

  // 満腹度ゲージ表示
  noStroke();
  fill('#57606f');
  rect(100, 235, 300, 18, 6);
  fill(hunger < 30 ? '#ff4757' : '#2ed573');
  rect(100, 235, map(hunger, 0, 100, 0, 300), 18, 6);

  // セリフを表示
  fill('#f1c40f');
  textAlign(CENTER, CENTER);
  textSize(18);
  text(currentMessage, width / 2, 195);
}

function mousePressed() {
  if (Notification.permission === 'default') {
    Notification.requestPermission();
  }
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}

function speak(message, pitch = 1.0, rate = 1.0) {
  speechSynthesis.cancel();
  const uttr = new SpeechSynthesisUtterance(message);
  uttr.lang = 'ja-JP';
  uttr.pitch = pitch;
  uttr.rate = rate;
  uttr.onstart = () => {
    isSpeaking = true;
    if (hiyoko.ani.name !== 'eat') hiyoko.changeAni('talk');
  };
  uttr.onend = () => {
    isSpeaking = false;
  };
  speechSynthesis.speak(uttr);
}
```

---

## 6-3. 連携パターンB：センサーの距離でボイスチェンジャー（`MediaRecorder`）

第3章で作ったボイスチェンジャーの **`map(mouseX, ...)` の部分だけを `Sensor.value` に差し替える** と、センサーに手を近づけたり遠ざけたりして、録音した自分の声とひよこの口パク速度を自在に変化させられます！

```javascript
// 第3章の draw() 内の再生部分をセンサー対応に書き換え
if (Sensor.isConnected) {
  Sensor.update();
  // センサー値（0.0〜1.0）を 0.5倍（低い声）〜 2.0倍（高い声）に変換
  let rate = map(Sensor.value, 0.0, 1.0, 0.5, 2.0);
  recordedAudio.playbackRate = rate;
  hiyoko.ani.frameDelay = floor(map(rate, 0.5, 2.0, 14, 3));
}
```

---

## ⭐️ 練習4：センサーで声と通知を操ってみよう

<aside>
⭐

**【練習4の課題】**
1. **連携パターンA**（または **パターンB**）を実際に Arduino と接続して動かしてみましょう。
2. セリフの内容や反応のしきい値（`0.25`, `0.7`）を調整し、自分だけのインタラクティブ・ひよこにカスタマイズしてみましょう。

</aside>

---

# 7. 応用：音声認識（`SpeechRecognition`）と作品への合体アイデア

## 7-1. マイクの日本語をテキストに変換する（`SpeechRecognition`）

Web Speech API には、喋るだけでなく **「マイクに向かって話した日本語を文字に変換する（音声認識）」** 機能も備わっています（Google Chrome / Microsoft Edge の Live Server 環境で動作します）。

```javascript
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SpeechRecognition();
recognition.lang = 'ja-JP';
recognition.continuous = true;

recognition.onresult = (event) => {
  const lastIndex = event.results.length - 1;
  const text = event.results[lastIndex][0].transcript;
  console.log('聞き取った言葉:', text);

  if (text.includes('おはよう')) {
    speak('おはようございます！今日も元気ピヨ！', 1.6, 1.1);
  }
};

// 画面クリック等で recognition.start(); を呼ぶと聞き取り開始
```

---

# 8. まとめ

本単元では、外部ライブラリを使わずに **ブラウザ標準の Web API とセンサー・アニメーションを組み合わせる手法** を学びました。

1. **`SpeechSynthesis`**：日本語の発話・声色（`pitch` / `rate`）の制御と、`onstart` / `onend` を使った口パク連動。
2. **`MediaRecorder`**：マイク録音と `preservesPitch = false` ＋ `playbackRate` によるリアルタイム・ボイスチェンジャー。
3. **`Notification API`**：許可取得と満腹度に応じたデスクトップ通知。
4. **`Geolocation API`**：現在地の緯度・経度を取得し、場所に応じた発話インタラクション。
5. **`SpeechRecognition`**：話しかけた言葉をトリガーにする音声インタラクション。

これまで学んだ **アート・音楽・ゲーム・アニメーション・ブラウザ標準 API** の引き出しを自由に組み合わせて、ぜひ最終課題のオリジナル作品制作に活かしてください！
