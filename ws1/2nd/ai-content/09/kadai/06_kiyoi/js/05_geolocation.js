let hiyoko, locationText='画面をクリックして現在地を調べよう！';
const TARGET_LAT=35.1709,TARGET_LON=136.8815;
function setup(){new Canvas(500,300);hiyoko=makeHiyoko(110);}
function draw(){clear();background('#1a1f36');fill('#fff');textAlign(CENTER,CENTER);textSize(15);text(locationText,width/2,220,460,100);}
function mousePressed(){
  if(!navigator.geolocation){locationText='このブラウザは位置情報に対応していません';return;}
  locationText='📡 現在地を取得中…';
  navigator.geolocation.getCurrentPosition(pos=>{
    const lat=pos.coords.latitude,lon=pos.coords.longitude;
    const d=dist(lat,lon,TARGET_LAT,TARGET_LON);
    const msg=d<.1?`今は名古屋の近く、北緯${lat.toFixed(2)}度、東経${lon.toFixed(2)}度にいるピヨ！`:`ここは北緯${lat.toFixed(2)}度、東経${lon.toFixed(2)}度だね！お出かけ中かな？`;
    locationText=`緯度: ${lat.toFixed(4)} / 経度: ${lon.toFixed(4)}\n「${msg}」`;speak(msg,1.5,1.1);
  },err=>{locationText=err.code===1?'位置情報の取得が許可されませんでした':'現在地を取得できませんでした';},{enableHighAccuracy:true,timeout:12000});
}
function speak(m,p=1,r=1){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(m);u.lang='ja-JP';u.pitch=p;u.rate=r;u.onstart=()=>hiyoko.changeAni('talk');u.onend=()=>hiyoko.changeAni('idle');speechSynthesis.speak(u);}
function makeHiyoko(y=120){const s=new Sprite(250,y,64,64);s.anis.frameDelay=10;s.addAnis('assets/hiyoko_talk_sheet.png',{idle:{row:0,frames:4},talk:{row:1,frames:4,frameDelay:6},hungry:{row:2,frames:4},eat:{row:3,frames:4}});s.changeAni('idle');return s;}
