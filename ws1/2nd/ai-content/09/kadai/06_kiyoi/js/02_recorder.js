let hiyoko, mediaRecorder, chunks = [], recordedAudio = null, isRecording = false, micStream = null;
function setup() {
  new Canvas(500, 300);
  hiyoko = makeHiyoko(120);
}
function draw() {
  clear(); background('#1a1f36');
  fill('#fff'); textAlign(CENTER,CENTER); textSize(15);
  if (isRecording) text('🔴 録音中… [S]で終了',250,235);
  else if (recordedAudio) {
    const rate = constrain(map(mouseX,0,width,.5,2),.5,2);
    recordedAudio.playbackRate = rate;
    hiyoko.ani.frameDelay = floor(map(rate,.5,2,14,3));
    text(`🔊 再生中！左右で声を変える：${rate.toFixed(2)}倍\n[Space] 再生/一時停止`,250,235);
  } else text('🎤 [R] 録音開始 / [S] 録音終了',250,235);
}
function keyPressed() {
  if (key==='r'||key==='R') startRecording();
  if (key==='s'||key==='S') stopRecording();
  if (key===' ') {
    if (!recordedAudio) return false;
    if (recordedAudio.paused) { recordedAudio.play(); hiyoko.changeAni('talk'); }
    else { recordedAudio.pause(); hiyoko.changeAni('idle'); }
    return false;
  }
}
async function startRecording() {
  if (isRecording) return;
  try {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('このブラウザでは録音できません');
    if (recordedAudio) { recordedAudio.pause(); URL.revokeObjectURL(recordedAudio.src); recordedAudio=null; }
    micStream = await navigator.mediaDevices.getUserMedia({audio:true});
    mediaRecorder = new MediaRecorder(micStream); chunks=[];
    mediaRecorder.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks,{type:mediaRecorder.mimeType || 'audio/webm'});
      recordedAudio = new Audio(URL.createObjectURL(blob));
      recordedAudio.preservesPitch = false; recordedAudio.loop = true;
      recordedAudio.onplay = () => hiyoko.changeAni('talk');
      recordedAudio.onpause = () => hiyoko.changeAni('idle');
      recordedAudio.play().catch(console.error);
      micStream?.getTracks().forEach(t=>t.stop()); micStream=null;
    };
    mediaRecorder.start(); isRecording=true; hiyoko.changeAni('idle');
  } catch(e) { alert('マイクを開始できませんでした。HTTPSまたはlocalhostで開き、マイクを許可してください。\n'+e.message); }
}
function stopRecording() { if(mediaRecorder && isRecording) { isRecording=false; mediaRecorder.stop(); } }
function makeHiyoko(y=120) {
  const s=new Sprite(250,y,64,64); s.anis.frameDelay=10;
  s.addAnis('assets/hiyoko_talk_sheet.png',{idle:{row:0,frames:4},talk:{row:1,frames:4,frameDelay:6},hungry:{row:2,frames:4},eat:{row:3,frames:4}});
  s.changeAni('idle'); return s;
}
