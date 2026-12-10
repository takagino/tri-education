let hiyoko,mediaRecorder,chunks=[],recordedAudio=null,isRecording=false,micStream=null;
function setup(){new Canvas(500,300);hiyoko=makeHiyoko(120);}
function draw(){
 clear();background('#1a1f36');
 if(Sensor.isConnected)Sensor.update();
 if(recordedAudio){
   const rate=Sensor.isConnected?constrain(map(Sensor.value,0,1,.5,2),.5,2):constrain(map(mouseX,0,width,.5,2),.5,2);
   recordedAudio.playbackRate=rate;hiyoko.ani.frameDelay=floor(map(rate,.5,2,14,3));
   fill('#fff');textAlign(CENTER,CENTER);textSize(15);text(`再生中：${rate.toFixed(2)}倍\n${Sensor.isConnected?'手を近づける/離すと声が変わる':'マウス左右で声が変わる'}\n[Space] 一時停止`,250,235);
 }else{fill('#fff');textAlign(CENTER,CENTER);textSize(15);text(isRecording?'🔴 録音中… [S]で終了':'[R] 録音開始 / [S] 録音終了\n接続後はセンサーで声を変えられるよ',250,235);}
}
function keyPressed(){if(key==='r'||key==='R')startRecording();if(key==='s'||key==='S')stopRecording();if(key===' '&&recordedAudio){if(recordedAudio.paused)recordedAudio.play();else recordedAudio.pause();return false;}}
async function startRecording(){
 if(isRecording)return;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw new Error('マイク非対応');
  recordedAudio?.pause();recordedAudio=null;micStream=await navigator.mediaDevices.getUserMedia({audio:true});
  mediaRecorder=new MediaRecorder(micStream);chunks=[];mediaRecorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  mediaRecorder.onstop=()=>{recordedAudio=new Audio(URL.createObjectURL(new Blob(chunks,{type:mediaRecorder.mimeType||'audio/webm'})));recordedAudio.loop=true;recordedAudio.preservesPitch=false;recordedAudio.play();hiyoko.changeAni('talk');micStream.getTracks().forEach(t=>t.stop());};
  mediaRecorder.start();isRecording=true;hiyoko.changeAni('idle');
 }catch(e){alert('マイクを利用できません。localhost/HTTPSで開き、許可してください。');}
}
function stopRecording(){if(isRecording&&mediaRecorder){isRecording=false;mediaRecorder.stop();}}
function mousePressed(){if(!Sensor.isConnected)Sensor.connect();}
function makeHiyoko(y=120){const s=new Sprite(250,y,64,64);s.anis.frameDelay=10;s.addAnis('assets/hiyoko_talk_sheet.png',{idle:{row:0,frames:4},talk:{row:1,frames:4,frameDelay:6},hungry:{row:2,frames:4},eat:{row:3,frames:4}});s.changeAni('idle');return s;}
