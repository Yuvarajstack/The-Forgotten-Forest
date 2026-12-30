import {chapters} from './story.js'
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), dist=(x,z,o)=>Math.hypot(x-o.x,z-o.z)
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function lineDist(x,z,path){
 let d=999
 for(let i=1;i<path.length;i++){
 const [a,b]=path[i-1],[c,e]=path[i],u=c-a,v=e-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1)
 d=Math.min(d,Math.hypot(x-a-t*u,z-b-t*v))}
 return d
}
export function challenge(step,hard){
 if(!step[7])return
 let [title,hint,keys,answer]=step[7],lights=answer==='lights'
 if(lights){
 keys=keys.concat(hard?["+" ]:[])
 const n=keys.length
 let initial=Array.from({length:n},(_,i)=>[0,2,3].filter(j=>j<n&&Math.abs(j-i)<=1).length%2===0)
 // 3: 010, 4: 0111, 5: 01110
 return {title,hint,keys,lights,initial}
 }
 if(hard){hint+=" Then repeat the first input to confirm.";answer+=answer[0]}
 return {title,hint,keys,answer}
}
export class Game{
 constructor(level=0,difficulty=1,save=null,emit=()=>{}){
 this.L=level;this.c=chapters[level];this.diff=difficulty;this.emit=emit;this.rand=random(197*level+35)
 this.p={x:0,z:51,y:0,vy:0,yaw:0,pitch:0,health:100,energy:100,cells:4-difficulty,meds:3-difficulty,light:level>0,third:false,charge:3}
 this.step=0;this.time=0;this.items=[];this.log=[];this.collected=[];this.flags=[];this.lock=0;this.elapsed=0;this.pulse=0;this.rain=[3,5,9].includes(level)?1:0;this.nextEvent=18+Math.random()*14;this.event=0
 this.obstacles=[];this.trees=[];this.rocks=[];this.homes=[];this.traps=[];this.loot=[];this.enemies=[];this.walls=[]
 if(save){Object.assign(this.p,save.p);for(let k of ['items','log','collected','step','flags','elapsed'])this[k]=structuredClone(save[k])}
 this.build()
 this.p.y=this.floor(this.p.x,this.p.z)
 this.nextTarget();if(!save)this.face();if(this.L>=8&&this.step===3)this.wakeGuardian()
 }
 get goal(){return this.c.steps[this.step]}
 get changed(){return this.L===2&&this.step>=2}
 get opened(){return this.L===4&&this.step>=4||this.L===7&&this.step>=5||this.L===9&&this.step>=4}
 nextTarget(){let g=this.goal;this.target=g?{x:g[0],z:g[1]}:null}
 face(){if(this.target)this.p.yaw=Math.atan2(this.target.x-this.p.x,this.p.z-this.target.z)}
 snapshot(){return JSON.parse(JSON.stringify({L:this.L,p:{...this.p,vy:0,health:Math.max(this.p.health,55),energy:100},step:this.step,items:this.items,log:this.log,collected:this.collected,flags:this.flags,elapsed:this.elapsed}))}
 add(x,z,w,d,h,kind='wall',bottom=0,gate=false){let o={x,z,w,d,h,kind,bottom,gate};this.obstacles.push(o);if(kind!=='tree'&&kind!=='rock')this.walls.push(o);return o}
 build(){
 const c=this.c,r=this.rand
 for(const [x,z] of c.homes||[]){
 this.homes.push({x,z})
 let k=c.lab||c.flood?'cement':'wood'
 this.add(x,z-5,10,.35,4,k)
 for(let i of [-1,1]){this.add(x+5*i,z,.35,10,4,k);this.add(x+i*3.2,z+5,3.6,.36,4,k)}
 this.add(x,z+5,2.8,.38,1.1,k,2.9)
 if(c.lab)this.add(x,z+5,2.8,.42,3,'gate',0,true)
 }
 if(this.L===4)for(let x of [-14,-7,0,7,14])for(let z of [22,10])this.add(x,z,1.7,1.7,4.5,'pod')
 if(c.lab){
 this.passages=this.L===9?[[29,19],[2,22],[-16,-10],[-31,0]]:[[26,-19],[0,0],[-16,-23],[-29,22]]
 for(let [z,pass] of this.passages){
 for(const side of [-1,1]){let edge=side*49,inner=pass+side*3;this.add((edge+inner)/2,z,Math.abs(edge-inner),1,7,'cement')}
 }
 for(let [x,z] of this.L===9?[[0,17],[9,17],[-9,17],[-16,10],[17,-6],[3,-6],[-21,-24],[26,-24]]:[[0,36],[-6,11],[11,-8],[7,-22],[-37,19],[35,9],[-33,-40],[31,39]])this.add(x,z,3,8,7,'steel')
 }else if(!c.flood&&c.river){
 for(const i of [-1,1])this.add(15+i*1.95,-16,.24,14,1,'wood')
 this.add(15,-10,3.8,.4,3,'gate',0,true)
 }
 if(this.L===7){
 for(let i of [-1,1])this.add(i*25,-37,44,2,7,'rockwall')
 this.add(0,-37,6,1,6,'gate',0,true)
 }
 for(let i=0;i<(c.lab?0:650);i++){
 let x=r()*96-48,z=r()*112-56,s=.19+r()*.36
 if(lineDist(x,z,c.path)<2.6||this.home(x,z,8)||c.river&&Math.abs(z-c.river)<(c.flood?23:8)&&Math.abs(x-c.bridge)<7||this.block(x,z,1))continue
 let rock=r()<.16
 if(rock){s*=2;this.rocks.push(this.add(x,z,s*2,s*2,s*1.5,'rock'))}
 else this.trees.push(this.add(x,z,2*s,2*s,9+9*r(),'tree'))
 }
 for(let i=1;i<c.path.length;i++){
 let [x,z]=c.path[i],[a,b]=c.path[i-1],mid={x:(x+a)/2,z:(z+b)/2}
 if(i%2===1&&this.L>0&&!this.block(mid.x,mid.z,1)&&!this.water(mid.x,mid.z)&&!this.home(mid.x,mid.z,6))this.traps.push(mid)
 if(i%2===0||i===1){
 let X=mid.x+1.6,Z=mid.z+1.5
 if(!this.block(X,Z,.6)&&!this.water(X,Z))this.loot.push({x:X,z:Z,type:i%4===2?'Cell pack':'First aid',id:i})
 }}
 for(let [x,z,type] of c.hunters||[]){
 let o={x,z,sx:x,sz:z,type,yaw:Math.PI,state:'patrol',timer:0,stun:0,route:0,angle:0}
 this.enemies.push(o)
 }
 this.decoys=this.L===6?[{x:-9,z:37},{x:2,z:17},{x:18,z:4}]:[]
 this.friend={x:this.p.x+1.4,z:this.p.z+1.5}
 }
 home(x,z,size=5){return this.homes.find(o=>Math.abs(o.x-x)<size&&Math.abs(o.z-z)<size)}
 get gate(){return this.L===1?this.step>=4:this.opened}
 water(x,z){
 const c=this.c;if(!c.river)return false
 return Math.abs(z-c.river)<(c.flood?22:7)&&!(Math.abs(x-c.bridge)<1.9&&(!c.flood||z>9))
 }
 floor(x,z){
 if(this.water(x,z))return -.85
 if(this.c.under||this.home(x,z,6)||this.c.river&&Math.abs(z-this.c.river)<23)return 0
 let f=clamp((lineDist(x,z,this.c.path)-1.5)/6,0,1)
 for(let h of this.homes) f=Math.min(f,clamp((Math.max(Math.abs(h.x-x),Math.abs(h.z-z))-6)/4,0,1))
 if(this.c.river)f*=clamp((Math.abs(z-this.c.river)-23)/6,0,1)
 return f*(.6+.46*Math.cos(x*.4)+.55*Math.sin(z*.55+x*.13))
 }
 block(x,z,r=.35,y=0,eye=false){
 if(Math.abs(x)>47.6-r||Math.abs(z)>55.6-r)return true
 if(!eye&&this.water(x,z)&&(!this.c.flood||this.step<2))return true
 if(!eye&&this.c.flood&&this.step<3&&z< -16.6&&(Math.abs(x-19)>2.4||z< -16.84))return true
 for(let o of this.obstacles){
 if(o.gate&&this.gate||o.bottom>y+(eye?0:1.72)||eye&&o.h+o.bottom<=y)continue
 if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)return true
 }return false
 }
 clear(a,b,y=1.4){
 let n=Math.ceil(dist(a.x,a.z,b)*3)
 for(let i=1;i<n;i++)if(this.block(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.03,y,true))return false
 return true
 }
 move(o,dx,dz,y=0,r=.35){
 let x=o.x+dx,z=o.z+dz
 if(!this.block(x,o.z,r,y))o.x=x
 if(!this.block(o.x,z,r,y))o.z=z
 }
 nearby(){
 let {x,z}=this.p
 if(this.target&&dist(x,z,this.target)<(this.goal[2]==='ladder'?4:2.75)&&this.clear(this.p,this.target))return {main:true,name:this.goal[3]}
 for(let o of this.loot)if(!this.collected.includes(o.id)&&dist(x,z,o)<2&&this.clear(this.p,o))return o
 for(let o of this.decoys)if(dist(x,z,o)<2)return {fake:true,name:"Inspect the red copy"}
 }
 interact(){
 let o=this.nearby(),p=this.p;if(!o){this.emit("toast","Move closer to the marked object");return}
 if(o.fake){this.damage(11);this.emit("toast","False memory • follow the amber light");return}
 if(!o.main){this.collected.push(o.id);if(o===this.side){this.side=null;p.meds++;p.cells++;this.sideReward=true}if(o.type==='Cell pack')p.cells+=2;else p.meds++;this.emit("collect",o.type+(this.sideReward?' • bonus first aid and cell':''));this.sideReward=false;return}
 if(this.goal[2]==="core"&&!this.enemies[0].stun){this.emit("toast","Use Q or Pulse beside the core, then seal it");return}
 if(this.goal[2]==='ladder'){p.climb=1;p.yaw=0;p.pitch=.03;return}
 if(this.goal[7])this.emit('puzzle',challenge(this.goal,this.diff===2))
 else this.complete()
 }
 complete(){
 let g=this.goal
 if(g[6]&&!this.items.includes(g[6]))this.items.push(g[6])
 if(g[2]==='torch')this.p.light=true
 this.log.push([g[4],g[5],g[6]])
 this.step++;this.nextTarget();this.lock=2
 if(this.L>=8&&this.step===3)this.wakeGuardian()
 if(this.L===7&&this.step===1||this.L===5&&this.step===4)Object.assign(this.friend,{x:this.p.x,z:this.p.z})
 this.emit('done',g)
 }
 burst(){
 let p=this.p;if(!this.hasLight)return this.emit('toast','Find the flashlight first')
 if(this.pulse>.1)return
 if(p.charge<1){this.reload();return}
 p.charge--;this.pulse=.65;this.emit('pulse')
 for(let e of this.enemies)if(dist(p.x,p.z,e)<13||this.L===9&&this.step===3&&dist(p.x,p.z,this.target)<4&&e.type==='Guardian'){e.stun=5-this.diff;e.state='stunned'}
 }
 get hasLight(){return this.L||this.step>=2}
 reload(){
 let p=this.p;if(!this.hasLight)return
 if(p.charge>=3)return this.emit("toast","Pulse fully charged")
 if(p.cells){p.cells--;p.charge=3;this.emit("collect","Pulse reloaded")}
 else this.emit('toast','No cells • capacitor slowly recharges')
 }
 heal(){if(this.p.meds&&this.p.health<100){this.p.meds--;this.p.health=Math.min(100,this.p.health+55);this.emit('collect','Wounds treated')}else this.emit('toast',this.p.meds?'Health full':'No first aid left')}
 damage(n){if(this.lock>0)return;this.p.health=Math.max(0,this.p.health-n*[.65,1,1.28][this.diff]);this.lock=1.6;this.hit=.46;this.emit(this.p.health?'hurt':'dead')}
 wakeGuardian(){
 let guard=this.enemies.find(e=>e.type==="Guardian")
 Object.assign(guard,this.L===9?{x:7,z:-23}:{x:4,z:-27},{state:'search',timer:0,stun:0})
 this.wave=3.8
 }
 ai(e,dt){
 let p=this.p, D=dist(p.x,p.z,e),giant=e.type==='Guardian',d=this.diff
 if(e.stun>0){e.stun=Math.max(0,e.stun-dt);return}
 if(this.opened&&this.L===9&&giant){e.state="bound";return}
 let safe=this.L===3&&this.home(p.x,p.z,4.7)&&this.event!==2
 let ang=Math.atan2(p.x-e.x,e.z-p.z),sees=!safe&&D<(p.crouch?6:13)+d*2+(p.light?6:0)+(giant?5:0)&&(D<5||Math.cos(ang-e.yaw)>.12||e.state==='chase')&&this.clear(e,p)
 if(giant&&this.step===3&&this.L>=8){
 this.wave-=dt
 if(this.wave<0){
 if(D<12&&p.y-this.floor(p.x,p.z)<.38&&this.clear(e,p))this.damage(26)
 this.emit('shock');this.wave=5-d*.45
 }
 if(D<27&&this.clear(e,p))sees=true
 }
 let hears=!safe&&p.speed>.25&&D<(p.running?18:p.crouch?1.8:7)+d
 e.timer-=dt
 if(sees||hears){
 e.state=sees?'chase':'investigate';e.tx=p.x;e.tz=p.z;e.timer=3+d
 }else if(e.timer<=0||Math.hypot(e.x-e.tx,e.z-e.tz)<.8){
 if(e.state==='chase'||e.state==='investigate'){e.state='search';e.tx=e.x+Math.sin(this.time)*5;e.tz=e.z+Math.cos(this.time)*5;e.timer=4}
 else {e.state='patrol';let a=this.c.path[(e.route++ +2)%this.c.path.length];e.tx=a[0];e.tz=a[1];e.timer=9}
 }
 let dir=Math.atan2(e.tx-e.x,e.z-e.tz),speed=(e.state==='chase'?2.35+d*.39+this.L*.08:e.state==='investigate'?2.45:1.4)
 if(e.type==='Echo')speed+=.32
 if(giant&&this.step===3)speed*=1.16
 let old={x:e.x,z:e.z}
 for(let da of [0,.8,-.8,1.54,-1.54]){
 let a=dir+da
 if(!this.block(e.x+Math.sin(a)*.48,e.z-Math.cos(a)*.48,.32)){
 e.yaw=a;this.move(e,Math.sin(a)*dt*speed,-Math.cos(a)*dt*speed,0,.32);break}}
 e.angle+=dist(old.x,old.z,e)*3
 if(D<(giant?2.35:1.5)&&!safe&&this.clear(e,p))this.damage(17+this.L+(giant?8:0))
 }
 update(dt,input={}){
 let p=this.p,c=this.c;this.time+=dt;this.elapsed+=dt;this.lock-=dt;this.pulse=Math.max(0,this.pulse-dt);this.hit=Math.max(0,(this.hit||0)-dt)
 if(p.climb>0){p.climb-=dt;p.y=-.85+p.climb*-1.2+1.85;p.x+=(19-p.x)*dt*6;p.z+=(-20-p.z)*dt*4;if(p.climb<=0){p.z=-20;p.y=0;p.swim=false;this.complete()}return}
 if(p.charge===0){this.recover=(this.recover||0)+dt;if(this.recover>9){p.charge=1;this.recover=0;this.emit('toast','Emergency pulse ready')}}
 p.swim=this.water(p.x,p.z);p.crouch=!!input.crouch&&!p.swim
 let fw=input.forward||0,rt=input.right||0,l=Math.hypot(fw,rt)
 p.running=!!(input.sprint&&l&&!p.crouch&&p.energy>0&&!p.exhausted)
 p.energy=clamp(p.energy+dt*(p.running?-14:10),0,100)
 if(!p.energy)p.exhausted=true;if(p.energy>28)p.exhausted=false
 let speed=(p.running?6.65:p.crouch?1.85:3.85)*(p.swim?.68:1)
 let sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),mul=dt*speed/Math.max(1,l)
 let ox=p.x,oz=p.z,floor=this.floor(p.x,p.z)
 if(input.jump&&p.y<=floor+.02&&!p.swim&&p.energy>9){p.vy=5.65;p.energy-=9;this.emit('jump')}
 this.move(p,(fw*sn+rt*cs)*mul,(rt*sn-fw*cs)*mul,Math.max(0,p.y-floor))
 p.speed=Math.hypot(p.x-ox,p.z-oz)/dt
 p.stride=(p.stride||0)+p.speed*dt*(p.running?2.05:2.55)
 let ground=this.floor(p.x,p.z);p.vy-=15*dt;p.y+=p.vy*dt
 if(p.y<=ground){p.vy=0;p.y=ground}
 if(p.speed>.1&&(p.y<=ground+.02)&&this.time>(this.foot||0)){this.foot=this.time+(p.running?.3:p.crouch?.62:.46);this.emit('foot',p.swim?'water':c.lab?'steel':this.home(p.x,p.z)||c.river&&Math.abs(p.z-c.river)<7?'wood':'leaf')}
 for(let trap of this.traps)if(!trap.spent&&dist(p.x,p.z,trap)<.82&&p.y-ground<.39&&!p.crouch){trap.spent=true;this.damage(14);this.emit('toast','Snare • jump or crouch past red wires')}
 for(let e of this.enemies)this.ai(e,dt)
 if(this.L===7&&this.step>=1||this.L===5&&this.step>=4){
 let f=this.friend,d=dist(p.x,p.z,f),atGate=this.L===7&&this.step>=4
 let tx=atGate?3:p.x,tz=atGate?-32:p.z,dir=Math.atan2(tx-f.x,f.z-tz)
 if(d>2.6||atGate){f.yaw=dir;this.move(f,Math.sin(dir)*dt*4,-Math.cos(dir)*dt*4);if(d>13||atGate&&Math.hypot(f.x-3,f.z+32)>12){f.x=atGate?3:p.x;f.z=atGate?-32:p.z}}
 }
 if(this.time>this.nextEvent){
 this.nextEvent=this.time+26+Math.random()*26;this.event=1+Math.floor(Math.random()*3);this.eventEnd=this.time+9
 if(this.event===1&&!c.under)this.rain=1
 if(this.event===3&&this.L!==6){
 let pending=this.loot.find(o=>!this.collected.includes(o.id))
 if(pending){this.side=pending;this.sideEnd=this.time+35;this.emit('toast','Distress signal • recover the marked cache in 35s')}
 }
 if(this.event!==3||!this.side)this.emit('event',this.event===1?(c.under?'Grid failure • use your torch':'Storm front • thunder masks the trail'):this.event===2&&this.enemies.length?'Shelter compromised • stay low':'A voice behind you calls your name')
 }
 if(this.side&&this.time>this.sideEnd){this.side=null;this.emit('toast','Cache signal lost')}
 if(this.event&&this.time>this.eventEnd){this.event=0;this.rain=c.flood?1:0}
 }
}
