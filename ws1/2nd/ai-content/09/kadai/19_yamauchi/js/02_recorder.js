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