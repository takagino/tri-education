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
- **音声認識（`SpeechRecognition`）で人間の言葉を聴き取り、ひよこが返事をする**
- **デスクトップ通知（`Notification API`）でひよこがお腹がすいたらPCに通知を出す**
- **位置情報（`Geolocation API`）で現在地を取得し、場所に応じて喋らせる**
- **センサー連携：距離に応じて喋るリアクション・お世話・ボイスチェンジャー**

---

## 1-2. 学習の進め方（2段階ステップ）

1. **【ステップ1】PC単体で各Web標準APIを動かす（第2章〜第6章）**
   まずはキーボードやマウス・マイク操作で、ひよこのアニメーションと音声合成・録音・音声認識・通知・位置情報を連動させます。
2. **【ステップ2】Arduinoのセンサーを組み込む（第7章）**
   第4回・第8回と同じ赤外線距離センサー（`A7`）と `js/sensor.js` を組み込み、手の動きでセリフや声色、お世話アクションが反応するようにします。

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
    └── 01_speech.js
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
  <!-- ④ メインスケッチ（章ごとにここを切り替えます） -->
  <script src="js/01_speech.js"></script>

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

まずは `js/01_speech.js` を新規作成し、`assets/hiyoko_talk_sheet.png` を読み込んで画面中央にひよこを待機（`idle`）状態で表示します。

**`js/01_speech.js`**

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

## ⭐️ 練習1：声色・セリフ・ジャンプをカスタマイズしよう

<aside>
⭐

**【練習1の課題】**
1. **セリフと声色のバリエーションを増やす**
   - `4` や `5` キーを追加して新しいセリフを増やしたり、セリフを配列にしてクリック時に `random()` でランダムに喋らせたりしてみましょう。
2. **喋っている間だけセリフの文字を表示する**
   - ひよこが喋っている間、画面上部にもセリフの文字が表示されるように改造してみましょう（ヒント：`let currentText = '';` を用意して `onstart` で代入し、`onend` で `''` に戻す）。
3. **話すと同時にピョンとジャンプさせる**
   - `setup()` で `world.gravity.y = 10;` と地面の床スプライト（`floor`）を追加し、`uttr.onstart` の中で `hiyoko.vel.y = -5;` を与えて、喋り出す瞬間にひよこが跳ねるようにしてみましょう。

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

**「`R` キーで録音開始 ➔ `S` キーで録音終了＆ループ再生 ➔ マウスの左右位置で声の高さとスピードをリアルタイム操作」** するスケッチを順番に作っていきましょう。

### STEP 1：新規ファイルを作成し、録音用の変数と土台を用意する

1. `js/` フォルダ内に新しく **`js/02_recorder.js`** を作成します。
2. `index.html` の読み込み先を **`js/02_recorder.js`** に切り替えます。

```html
  <!-- index.html の読み込みを変更 -->
  <script src="js/02_recorder.js"></script>
```

3. `js/02_recorder.js` に録音データを扱う変数と、ひよこを表示する基本コードを用意します。

**`js/02_recorder.js`**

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
}
```

### STEP 2：録音スタート／ストップ関数と `keyPressed()` を追加する

`draw()` の下に、`R` キーで録音開始・`S` キーで録音終了してループ再生するコードをコピペします。

```javascript
// draw() の下に追加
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

    stream.getTracks().forEach((track) => track.stop());
  };

  mediaRecorder.start();
  isRecording = true;
}

function stopRecording() {
  if (mediaRecorder && isRecording) {
    mediaRecorder.stop();
    isRecording = false;
  }
}
```

### STEP 3：録音・再生に合わせてひよこのアニメーションを切り替える

録音中は待機（`idle`）、録音終了して再生が始まったら口パク（`talk`）になるよう、`startRecording()` の中に2行だけ追加します。

```javascript
  // mediaRecorder.onstop = () => { ... } の中（recordedAudio.play(); の下）に追加
  hiyoko.changeAni('talk'); // 口パク開始
```

```javascript
  // startRecording() の末尾（isRecording = true; の下）に追加
  hiyoko.changeAni('idle'); // 録音中は待機に戻す
```

### STEP 4：`draw()` の中にマウス操作で声の高さ・スピードを変える処理を追加する

`draw()` の `background('#1a1f36');` の下に、状態表示と `playbackRate`／口パク速度の変更処理をコピペします。

```javascript
  // draw() の background('#1a1f36'); の下に追加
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
```

---

## ⭐️ 練習2：自分の声を録音して変身させてみよう

<aside>
⭐

**【練習2の課題】**
1. Live Server でブラウザを開き、`R` キーで録音 ➔ `S` キーで再生し、マウスを左右に動かして声と口パクが変化することを確認しましょう。
2. **スペースキーで再生／一時停止を切り替える**
   - `keyPressed()` に `key === ' '` の判定を追加し、`recordedAudio.paused` なら `recordedAudio.play()` ＋ `hiyoko.changeAni('talk')`、再生中なら `recordedAudio.pause()` ＋ `hiyoko.changeAni('idle')` になるようにしてみましょう。
3. **マウスの縦位置（`mouseY`）で音量も変える**
   - `recordedAudio.volume`（`0.0 〜 1.0`）を使い、マウスを上に動かすと大きな声、下に動かすと小さな声になるように `map(mouseY, ...)` で改造してみましょう。

</aside>

---

# 4. マイクの言葉を聴き取って返事する（`SpeechRecognition`）

## 4-1. `SpeechRecognition` とは？

第2章の `SpeechSynthesis`（喋る）と同じ Web Speech API には、**「マイクに向かって話した日本語をテキストに変換する（音声認識）」** 機能 **`SpeechRecognition`** も備わっています。
（※Google Chrome / Microsoft Edge の Live Server 環境で動作します）

これを使えば、「おはよう」と話しかけるとひよこが返事をしたり、「おやつ」と言うと喜んで食べる **音声会話インタラクション** が作れます！

---

## 4-2. 話しかけた言葉にひよこが反応する実装

### STEP 1：新規ファイルを作成し、変数とひよこ表示の土台を作る

1. `js/` フォルダ内に新しく **`js/03_recognition.js`** を作成します。
2. `index.html` の読み込み先を **`js/03_recognition.js`** に切り替えます。

```html
  <!-- index.html の読み込みを変更 -->
  <script src="js/03_recognition.js"></script>
```

3. `js/03_recognition.js` に音声認識用の変数とひよこの表示コードを用意します。

**`js/03_recognition.js`**

```javascript
let hiyoko;
let recognition;
let isListening = false;
let isSpeaking = false;
let statusText = '画面をクリックしてマイクをONにしよう！';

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
  fill('#ffffff');
  textAlign(CENTER, CENTER);
  textSize(15);
  text(statusText, width / 2, 230);
}
```

### STEP 2：まずは聞き取った言葉を画面に表示する

`setup()` の末尾と `draw()` の下に音声認識のコードを追加し、マイクに向かって話した言葉が画面に表示されることを確認します。

```javascript
  // setup() の末尾（hiyoko.changeAni('idle'); の下）に追加
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';      // 日本語を認識
    recognition.continuous = true;   // 連続して聞き取り続ける

    recognition.onresult = (event) => {
      if (isSpeaking) return; // ひよこ自身の声に反応しないようガード

      const lastIndex = event.results.length - 1;
      const text = event.results[lastIndex][0].transcript;
      statusText = `聞き取った言葉：「${text}」`;
    };
  }
```

```javascript
// draw() の下に追加
function mousePressed() {
  if (recognition && !isListening) {
    recognition.start();
    isListening = true;
    statusText = '🎤 聞き取り中...「おはよう」「おやつ」と話しかけて！';
  }
}
```

### STEP 3：`if` 文で言葉に応じた返事とアニメーションを追加する

`recognition.onresult` の中に「特定の言葉が含まれていたら返事する `if` 文」を追加し、ファイル末尾に `speak()` 関数をコピペします。

```javascript
      // recognition.onresult 内の「statusText = ...」の下に追加
      if (text.includes('おはよう')) {
        speak('おはようございます！今日も元気ピヨ！', 1.6, 1.1);
      } else if (text.includes('おやつ') || text.includes('ごはん')) {
        hiyoko.changeAni(['eat', 'idle']);
        speak('わーい！もぐもぐおいしい！', 1.7, 1.2);
      } else if (text.includes('おなか')) {
        hiyoko.changeAni('hungry');
        speak('ピヨもおなかすいちゃった…', 1.2, 0.9);
      }
```

```javascript
// ファイルの一番下に追加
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
    if (hiyoko.ani.name !== 'eat' && hiyoko.ani.name !== 'hungry') {
      hiyoko.changeAni('idle');
    }
  };
  speechSynthesis.speak(uttr);
}
```

---

## ⭐️ 練習3：話しかける言葉でひよこを操ってみよう

<aside>
⭐

**【練習3の課題】**
まずは Live Server で画面をクリックしてマイクを許可し、「おはよう」「おやつ」「おなかすいた」と話しかけてひよこが反応することを確認しましょう。そのあと、以下のカスタマイズに挑戦してみてください：

1. **言葉でひよこを移動させる**
   - 「右」「左」と話しかけたら `hiyoko.x` が移動し、向き（`hiyoko.scale.x`）も反転するようにしてみましょう。
2. **言葉でひよこの大きさや背景色を変える**
   - 「大きく」「小さく」で `hiyoko.scale` が変わったり、「夜」「おやすみ」で背景色が暗くなり「おはよう」で明るくなったりするようにしてみましょう。
3. **好きな言葉への反応を増やす**
   - `else if (text.includes('...'))` を追加して、自分が好きな言葉に反応するオリジナルの返事を作ってみましょう。

</aside>

---

# 5. お腹がすいたら通知を出す（`Notification API`）

## 5-1. `Notification API` とは？

**`Notification API`（ノーティフィケーション API）** を使うと、ブラウザのタブを閉じて別の作業をしているときでも、PCの画面右上（または右下）に **デスクトップ通知バナー** を出すことができます。

ひよこの満腹度（`hunger`）が時間とともに減っていき、お腹がすいたら **`hungry`（涙目）** アニメーションに切り替わって通知で呼んでくれるお世話システムを作ってみましょう！

---

## 5-2. お腹がすいたら通知＆涙目になる実装

### STEP 1：新規ファイルを作成し、満腹度の変数と土台を作る

1. `js/` フォルダ内に新しく **`js/04_notification.js`** を作成します。
2. `index.html` の読み込み先を **`js/04_notification.js`** に切り替えます。

```html
  <!-- index.html の読み込みを変更 -->
  <script src="js/04_notification.js"></script>
```

3. `js/04_notification.js` に満腹度（`hunger`）と通知済みフラグ（`hasNotified`）、ひよこの表示コードを用意します。

**`js/04_notification.js`**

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
}
```

### STEP 2：`draw()` の中に「空腹判定・通知・ゲージ描画」を追加する

`draw()` の `background('#1a1f36');` の下に、満腹度が減って `30` 未満になったら通知を出す処理をコピペします。

```javascript
  // draw() の background('#1a1f36'); の下に追加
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
```

### STEP 3：`mousePressed()` と `speak()` をファイル末尾に追加する

クリック時に通知の許可を取りつつエサをあげて回復させる処理を `draw()` の下にコピペします。

```javascript
// draw() の下に追加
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

## ⭐️ 練習4：空腹通知をカスタマイズしよう

<aside>
⭐

**【練習4の課題】**
1. まずは満腹度が `30` 未満になったときにひよこが `hungry` になり、通知バナーと音声が出ることを確認しましょう（テスト時は `hunger - 0.5` のように減るスピードを速くすると確認しやすいです）。
2. **満腹度 `0` になったときの最終警告通知を追加する**
   - `let hasZeroNotified = false;` のような2つ目のフラグを用意し、`hunger === 0` になった瞬間にも「🐣 ピヨ！もう動けないよ…！」と2段階目の通知とセリフが出るように改造してみましょう（エサをあげたときに `hasZeroNotified = false;` に戻すのも忘れずに！）。

</aside>

---

# 6. 位置情報を取得して喋らせる（`Geolocation API`）

## 6-1. `Geolocation API` とは？

**`Geolocation API`（ジオロケーション API）** を使うと、PCやスマホが現在いる場所の **緯度（`latitude`）と経度（`longitude`）** を取得できます。

取得した位置情報と、登録しておいた場所（たとえば学校の座標）を比べることで、**「今どこにいるかに応じてひよこが喋る内容を変える」** ことができます！

---

## 6-2. 現在地を取得して場所に応じて喋る実装

### STEP 1：新規ファイルを作成し、位置情報用の変数と土台を作る

1. `js/` フォルダ内に新しく **`js/05_geolocation.js`** を作成します。
2. `index.html` の読み込み先を **`js/05_geolocation.js`** に切り替えます。

```html
  <!-- index.html の読み込みを変更 -->
  <script src="js/05_geolocation.js"></script>
```

3. `js/05_geolocation.js` に基準地点の座標とテキスト表示用の基本コードを用意します。

**`js/05_geolocation.js`**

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
```

### STEP 2：`mousePressed()` で現在地を取得し、`speak()` で喋らせる

`draw()` の下に、現在地の緯度・経度を取得して場所に応じたセリフを喋るコードをコピペします。

```javascript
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
```

---

# 7. センサーを組み込む（Web Serial API 連携）

ここまで学んだ仕組みに、第4回・第8回と同じ **赤外線距離センサー（A7ピン）** と `js/sensor.js` を組み込んでみましょう！

---

## 7-1. ハードウェアと `js/sensor.js` の準備

1. **Arduino の配線とスケッチ**（第4回・第8回と同じ：A7ピンに距離センサーを接続し、`Serial.println(analogRead(A7));` を送信）
2. **`js/sensor.js` の作成**（`08/` フォルダの `js/sensor.js` をそのまま `09/js/sensor.js` にコピーして使えます）
3. **`index.html` に `sensor.js` を追加し、メインファイルを切り替える**

```html
  <!-- p5.js / p5play の後に追加 -->
  <script src="js/sensor.js"></script>
  <script src="js/06_sensor_pet.js"></script>
```

---

## 7-2. 連携パターンA：距離センサーでセリフ＋通知・手かざしでエサやり

第2章（`SpeechSynthesis`）と第5章（`Notification API`）を合体させ、**「おなかがすいたら涙目＆通知で呼び出し ➔ 距離センサーに手をかざすとエサを食べて回復する」** ひよこを順番に作っていきましょう！

### STEP 1：新規ファイルを作成し、変数・空腹通知・ゲージの土台を作る

1. `js/` フォルダ内に新しく **`js/06_sensor_pet.js`** を作成します（`index.html` で `js/06_sensor_pet.js` が読み込まれていることを確認してください）。
2. `js/06_sensor_pet.js` に必要な変数と、空腹通知・満腹度ゲージの基本コードを用意します。

**`js/06_sensor_pet.js`**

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
```

### STEP 2：`draw()` の中にセンサー連動処理（エサやり＆状態変化発話）を追加する

`draw()` の中の `// 満腹度ゲージ表示` の直前に、センサー値で「エサやり」「距離に応じたセリフ発話」「アニメーション切り替え」を行うコードをコピペします。

```javascript
  // draw() の「// 満腹度ゲージ表示」の直前に追加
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
```

### STEP 3：`mousePressed()`（通知許可＋Arduino接続）と `speak()` を追加する

`draw()` の下にクリック処理と発話関数をコピペすれば完成です！

```javascript
// draw() の下に追加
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

## 7-3. 連携パターンB：距離センサーでボイスチェンジャー（`MediaRecorder`）

第3章で作ったボイスチェンジャー（`js/02_recorder.js`）を複製して改造し、**マウスの代わりにセンサー値で声の高さとスピードを変える** ようにします。

### STEP 1：`02_recorder.js` を複製し、`index.html` の読み込みを切り替える

1. `js/02_recorder.js` を複製して **`js/07_sensor_voice.js`** を作成します。
2. `index.html` の読み込み先を **`js/07_sensor_voice.js`** に切り替えます。

```html
  <!-- index.html の読み込みを変更 -->
  <script src="js/sensor.js"></script>
  <script src="js/07_sensor_voice.js"></script>
```

### STEP 2：クリックで Arduino に接続する処理を追加する

`js/07_sensor_voice.js` の末尾に、`mousePressed()` をコピペします。

```javascript
// js/07_sensor_voice.js の末尾に追加
function mousePressed() {
  if (!Sensor.isConnected) {
    Sensor.connect();
  }
}
```

### STEP 3：`draw()` の `rate` 計算をセンサー対応に書き換える

`js/07_sensor_voice.js` の `draw()` の中にある `let rate = constrain(map(mouseX, ...)` の1行を、センサー接続時は `Sensor.value` を使うように書き換えます。

```javascript
// 第3章の draw() 内の「let rate = ...」の1行を以下に書き換え
if (Sensor.isConnected) {
  Sensor.update();
}
let rate = Sensor.isConnected
  ? map(Sensor.value, 0.0, 1.0, 0.5, 2.0)
  : constrain(map(mouseX, 0, width, 0.5, 2.0), 0.5, 2.0);
```

---

# 8. 課題：ブラウザ標準API × 距離センサーで作品を作ろう

今回学んだ **ブラウザ標準 API（`SpeechSynthesis` / `MediaRecorder` / `SpeechRecognition` / `Notification` / `Geolocation`）** の中から **1つ以上** を選び、**Arduino の赤外線距離センサー** と組み合わせたオリジナル作品を制作してください（**生成AIの使用可**）。

### 必須条件
1. **ブラウザ標準 API**（今回学んだ5つのうち1つ以上）を組み込むこと。
2. **赤外線距離センサー（`js/sensor.js`）** の値（`Sensor.value`）に反応する仕組みを作ること。
3. これまで学んだ `p5.js` の図形表現・`p5.sound`・`p5play` のアニメーション（ひよこや自作画像）などと自由に組み合わせてOK！

### 作品のアイデア例
- **おしゃべり＆お世話ペット**：距離センサーで撫でたりエサをあげたりすると機嫌が良くなり、放置すると通知で呼んだり、声で話しかけると返事したりするキャラクター。
- **近づくと変身するボイスチェンジャー楽器**：録音した自分の声や歌声を、センサーに手を近づける距離で高さ・速さやエフェクトを変えて演奏する。
- **防犯・おでかけアラート**：距離センサーに誰かが近づいたら「侵入者だピヨ！」と大声で喋り、PCにデスクトップ通知を送る。
- **近づくほど早口になる案内ロボット**：人が近づくと現在地や今日の挨拶をどんどん早口（`rate` 変化）で喋りかける受付ロボット。

### 【AI活用用プロンプト例】

生成AI（ChatGPT / Claude / Gemini 等）を使ってアイデアを実装したい場合は、以下のプロンプトをベースにしてみてください。

```markdown
あなたはクリエイティブコーディング（p5.js / p5play v3）とブラウザ標準 Web API のスペシャリストです。
以下の仕様に沿って、赤外線距離センサーとブラウザ標準 API を組み合わせた作品のコードを作成してください。

### 1. 作りたい作品の内容
【ここに作りたい作品のアイデアを書いてください】
（例：「距離センサーに人が近づいたら『いらっしゃいませ！』と喋ってデスクトップ通知を出し、画面のキャラクターが喜ぶ受付アプリ」）

### 2. 現在のプロジェクトの前提仕様（厳守）
- `index.html` で `p5.js (v1.11.4)`、`p5play (v3)`、`js/sensor.js` がすでに読み込まれています。
- `js/sensor.js` はグローバルオブジェクト `Sensor` を提供します：
  - `Sensor.isConnected`（Boolean：接続済みか）
  - `Sensor.connect()`（クリック時などに呼んでArduinoと接続）
  - `Sensor.update()`（`draw()` 内で毎フレーム呼び出す）
  - `Sensor.value`（`0.0`＝遠い 〜 `1.0`＝とても近い に調整済みの数値）
- 使用できるブラウザ標準 API：`SpeechSynthesis`, `MediaRecorder`, `SpeechRecognition`, `Notification`, `Geolocation`

### 3. 出力形式
- `js/08_work.js` にそのまま貼り付けて動く JavaScript コード全文（初心者向けの日本語コメント付き）
```

---

# 9. まとめ

本単元では、外部ライブラリを使わずに **ブラウザ標準の Web API とセンサー・アニメーションを組み合わせる手法** を学びました。

1. **`SpeechSynthesis`**：日本語の発話・声色（`pitch` / `rate`）の制御と、`onstart` / `onend` を使った口パク連動。
2. **`MediaRecorder`**：マイク録音と `preservesPitch = false` ＋ `playbackRate` によるリアルタイム・ボイスチェンジャー。
3. **`Notification API`**：許可取得と満腹度に応じたデスクトップ通知。
4. **`Geolocation API`**：現在地の緯度・経度を取得し、場所に応じた発話インタラクション。
5. **`SpeechRecognition`**：話しかけた言葉をトリガーにする音声インタラクション。

これまで学んだ **アート・音楽・ゲーム・アニメーション・ブラウザ標準 API** の引き出しを自由に組み合わせて、ぜひ最終課題のオリジナル作品制作に活かしてください！
