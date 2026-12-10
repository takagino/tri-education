// Arduinoから Serial.println(analogRead(A7)); で送られる数値を読む簡易Web Serialヘルパー
const Sensor = {
  isConnected:false, value:0, rawValue:0, port:null, reader:null, buffer:'',
  async connect(){
    if(!('serial' in navigator)){alert('Web Serial APIに対応したChrome / Edgeで開いてください。');return;}
    try{
      this.port=await navigator.serial.requestPort();
      await this.port.open({baudRate:9600});
      this.isConnected=true; this.readLoop();
    }catch(e){this.isConnected=false;console.error(e);alert('Arduinoに接続できませんでした。');}
  },
  async readLoop(){
    const decoder=new TextDecoderStream();
    const closed=this.port.readable.pipeTo(decoder.writable);
    this.reader=decoder.readable.getReader();
    try{
      while(this.isConnected){
        const {value,done}=await this.reader.read();if(done)break;
        this.buffer+=value;
        const lines=this.buffer.split(/\r?\n/);this.buffer=lines.pop();
        for(const line of lines){const n=Number(line.trim());if(Number.isFinite(n)){this.rawValue=n;this.value=constrain(n/1023,0,1);}}
      }
    }catch(e){console.error('Serial read error:',e);}
    finally{this.isConnected=false;try{this.reader.releaseLock();}catch(e){};closed.catch(()=>{});}
  },
  update(){ /* readLoopで常時更新 */ }
};
