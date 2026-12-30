import {dist} from './game.js'
export class Sound{
 constructor(cfg){this.cfg=cfg;this.forest=new Audio('forest.mp3');this.music=new Audio('score.mp3');this.forest.loop=this.music.loop=true}
 enable(){
 if(!this.ac){
 try{this.ac=new AudioContext;let a=this.ac;this.master=a.createGain();this.master.connect(a.destination)
 this.buf=a.createBuffer(1,a.sampleRate*3,a.sampleRate)
 let data=this.buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 this.rain=this.noise(2600,.01,1,0,true)
 }catch{}}
 this.ac?.resume().catch(()=>{})
 this.apply()
 if(!this.cfg.mute)for(let el of [this.music,this.forest])if(el.paused)el.play().catch(()=>{})
 }
 apply(){
 let v=this.cfg.mute?0:this.cfg.volume/100
 this.forest.volume=v*(this.under?.065:.58);this.music.volume=v*this.cfg.music/100*.72
 if(this.master)this.master.gain.value=v
 if(!v)this.stopVoice()
 }
 stopVoice(){window.speechSynthesis?.cancel()}
 voice(name,text){
 this.stopVoice()
 if(!window.speechSynthesis||!this.cfg.voice||this.cfg.mute)return
 const u=new SpeechSynthesisUtterance(text),i=['Eli','June','Mara','Voss','Dr. Saye','Guardian','Hunter','Whisper'].indexOf(name)
 let vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('en'))
 u.lang='en-US';if(vs.length)u.voice=vs[i%vs.length]||vs[0]
 u.pitch=[.9,1.1,1.04,.81,1,.52,.67,.76][i]||1;u.rate=i===5?.72:.92;u.volume=this.cfg.volume/100;speechSynthesis.speak(u)
 }
 envelope(n,vol,d,pan=0,loop=false){
 let a=this.ac,g=a.createGain(),t=a.currentTime;g.gain.value=vol
 if(!loop){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
 n.connect(g)
 if(a.createStereoPanner){let p=a.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(this.master)}else g.connect(this.master)
 return g
 }
 tone(hz,v=.12,d=.4,end=hz,pan=0){
 if(!this.ac)return;let a=this.ac,n=a.createOscillator();n.frequency.value=hz;n.frequency.exponentialRampToValueAtTime(end,a.currentTime+d)
 this.envelope(n,v,d,pan);n.start();n.stop(a.currentTime+d+.02)
 }
 noise(hz,v,d,pan=0,loop=false){
 if(!this.ac)return;let a=this.ac,n=a.createBufferSource(),f=a.createBiquadFilter();n.buffer=this.buf;n.loop=loop;f.type="lowpass";f.frequency.value=hz;n.connect(f);let g=this.envelope(f,v,d,pan,loop);n.start(0,Math.random()*.5);if(!loop)n.stop(a.currentTime+d);return g
 }
 fx(e,param){
 if(e==='foot'){this.noise(({leaf:2200,steel:800,water:3800,wood:515})[param],.22,.23);this.tone(param==='wood'?132:param==='steel'?211:82,.12,.17,45)}
 if(e==='pulse'){this.noise(7500,.26,.7);this.tone(1620,.18,.92,40)}
 if(e==='event'){this.noise(195,.8,2.4,-.65);this.tone(185,.12,2,120,.82)}
 if(e==='hurt'||e==='dead'){this.noise(345,.8,.55);this.tone(92,.3,.6,32)}
 if(e==='done'||e==='collect'){this.tone(530,.13,1.1);this.tone(799,.07,1.5)}
 if(e==='jump')this.noise(900,.22,.25)
 }
 tick(g,danger){
 if(!this.ac)return
 if(this.under!==g.c.under){this.under=g.c.under;this.apply()}
 this.rain.gain.setTargetAtTime(g.rain&&!g.c.under?.14:.0001,this.ac.currentTime,.34)
 if(danger&&g.time>(g.beat||0)){g.beat=g.time+.52;this.tone(83,.34,.4,31);this.tone(117,.16,.55,97)}
 if(g.rain&&g.time%16>15.7&&g.time>(g.thunder||0)){this.noise(180,1.45,2.4);g.thunder=g.time+6}
 if(g.L===1&&g.step<3&&g.time>(g.chime||0)){
 let p=g.p,angle=Math.atan2(g.target.x-p.x,p.z-g.target.z)-p.yaw
 this.tone([260,392,520][g.step],.4/(1+dist(p.x,p.z,g.target)*.1),1.9,240,Math.sin(angle));g.chime=g.time+2.25}
 }
}
