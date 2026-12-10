let hiyoko, hunger=100, hasNotified=false, hasZeroNotified=false;
function setup(){new Canvas(500,300);hiyoko=makeHiyoko(115);}
function draw(){
  clear();background('#1a1f36'); hunger=max(0,hunger-.15);
  if(hunger<30&&!hasNotified){hiyoko.changeAni('hungry');notify('🐣 ピヨ！おなかすいたよ！','画面をクリックしてエサをあげてね！');speak('ピヨ！おなかすいたよー！',1.7,1.2);hasNotified=true;}
  if(hunger===0&&!hasZeroNotified){notify('🐣 もう動けないよ…！','早くエサをあげてね！');speak('もう動けないよ…！',.8,.8);hasZeroNotified=true;}
  noStroke();fill('#57606f');rect(100,200,300,24,8);fill(hunger<30?'#ff4757':'#2ed573');rect(100,200,map(hunger,0,100,0,300),24,8);
  fill('#fff');textAlign(CENTER,CENTER);textSize(14);text(`満腹度：${floor(hunger)} / 100`,250,180);text('画面クリックで通知許可 ＆ エサをあげる！',250,255);
}
function mousePressed(){if('Notification'in window&&Notification.permission==='default')Notification.requestPermission();hunger=100;hasNotified=false;hasZeroNotified=false;hiyoko.changeAni('eat');speak('もぐもぐ、おいしい！',1.6,1.1);}
function notify(title,body){if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body});}
function speak(m,p=1,r=1){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m);u.lang='ja-JP';u.pitch=p;u.rate=r;u.onstart=()=>hiyoko.changeAni('talk');u.onend=()=>hiyoko.changeAni(hunger<30?'hungry':'idle');speechSynthesis.speak(u);}
function makeHiyoko(y=120){const s=new Sprite(250,y,64,64);s.anis.frameDelay=10;s.addAnis('assets/hiyoko_talk_sheet.png',{idle:{row:0,frames:4},talk:{row:1,frames:4,frameDelay:6},hungry:{row:2,frames:4},eat:{row:3,frames:4}});s.changeAni('idle');return s;}
