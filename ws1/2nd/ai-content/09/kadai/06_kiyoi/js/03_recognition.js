let hiyoko, recognition, isListening=false, isSpeaking=false, statusText='画面をクリックしてマイクをONにしよう！';
function setup() {
  new Canvas(500,300); hiyoko=makeHiyoko(120);
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(SR) {
    recognition=new SR(); recognition.lang='ja-JP'; recognition.continuous=true; recognition.interimResults=false;
    recognition.onresult=e=>{
      if(isSpeaking) return;
      const textResult=e.results[e.results.length-1][0].transcript;
      statusText=`聞き取った言葉：「${textResult}」`;
      if(textResult.includes('おはよう')) speak('おはようございます！今日も元気ピヨ！',1.6,1.1);
      else if(textResult.includes('おやつ')||textResult.includes('ごはん')) { hiyoko.changeAni('eat'); speak('わーい！もぐもぐおいしい！',1.7,1.2); }
      else if(textResult.includes('おなか')) { hiyoko.changeAni('hungry'); speak('ピヨもおなかすいちゃった…',1.2,.9); }
      else if(textResult.includes('右')) { hiyoko.x=min(width-45,hiyoko.x+35); speak('右に行くピヨ！'); }
      else if(textResult.includes('左')) { hiyoko.x=max(45,hiyoko.x-35); speak('左に行くピヨ！'); }
      else if(textResult.includes('大きく')) { hiyoko.scale=1.4; speak('大きくなったピヨ！'); }
      else if(textResult.includes('小さく')) { hiyoko.scale=1; speak('元に戻ったピヨ！'); }
    };
    recognition.onerror=e=>{ statusText=`音声認識エラー：${e.error}`; if(e.error==='not-allowed') isListening=false; };
    recognition.onend=()=>{ if(isListening && !isSpeaking) { try{recognition.start();}catch(e){} } };
  } else statusText='このブラウザは音声認識に未対応です。Chrome / Edgeを使ってね。';
}
function draw(){ clear(); background('#1a1f36'); fill('#fff'); textAlign(CENTER,CENTER); textSize(15); text(statusText,width/2,230,450,60); }
function mousePressed(){ if(recognition&&!isListening){ try{recognition.start(); isListening=true; statusText='🎤 聞き取り中…「おはよう」「おやつ」と話しかけて！'; }catch(e){statusText='マイクを開始できませんでした';} } }
function speak(message,pitch=1,rate=1){
  speechSynthesis.cancel(); isSpeaking=true;
  const u=new SpeechSynthesisUtterance(message); u.lang='ja-JP';u.pitch=pitch;u.rate=rate;
  u.onstart=()=>{hiyoko.changeAni('talk');};
  u.onend=u.onerror=()=>{isSpeaking=false;hiyoko.changeAni('idle');};
  speechSynthesis.speak(u);
}
function makeHiyoko(y=120){const s=new Sprite(250,y,64,64);s.anis.frameDelay=10;s.addAnis('assets/hiyoko_talk_sheet.png',{idle:{row:0,frames:4},talk:{row:1,frames:4,frameDelay:6},hungry:{row:2,frames:4},eat:{row:3,frames:4}});s.changeAni('idle');return s;}
