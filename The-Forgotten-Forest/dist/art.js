import * as T from './three.module.min.js'
import {random,clamp} from './game.js'
function canvas(w,h=w){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})}
export function tex(c){
 let t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
export async function materials(){
 let im=new Image;im.src='./atlas.webp';await im.decode()
 let r=random(3975),m={}
 for(let [i,k] of ['earth','bark','wood','cement'].entries()){
 let c=canvas(512),s=im.width/2;c.drawImage(im,(i%2)*s+6,Math.floor(i/2)*im.height/2+6,s-12,im.height/2-12,0,0,512,512)
 m[k]=tex(c)
 }
 let c=canvas(512,1024)
 function line(x,y,a,b,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
 for(let j=0;j<200;j++){
 let t=(200-j)/200,y=t*900+6,sg=j%2?-1:1,w=sg*(18+190*t**.8)*(.4+r()*.7),drop=(r()*.6+.1)*Math.abs(w)
 if(j%14===0&&t>.5)continue
 let light=28+Math.floor(r()*38)
 for(let k=0;k<45;k++){
 let u=k/45,x=256+w*u,b=y+drop*Math.sin(u*1.65)-u*u*16
 line(x,b,x+w/45,b+drop*.027*Math.cos(u*1.65)-u*.6,4-u*3,'#292d22')
 for(let n=0;n<2;n++){
 let h=(6+r()*42)*(1-u*.65),a=sg*(2+r()*20),v=r()>.2?1:-.5
 line(x,b,x+a,b+h*v,3.3,'rgb('+Math.floor(light*.52)+','+light+','+Math.floor(light*.8)+')')
 for(let l=0;l<4;l++){
 let q=r(),X=x+a*q,Y=b+h*v*q
 line(X,Y,X+sg*(r()*14-4),Y+v*(3+r()*13),1.6,'rgb('+Math.floor(light*.68)+','+(light+Math.floor(r()*26))+','+Math.floor(light*.87)+')')
 }
 }}
 }
 m.pine=tex(c)
 c=canvas(256)
 for(let i=0;i<36;i++){
 let x=r()*220+18,h=30+r()*165,w=r()*130-65
 c.fillStyle=['#49602f','#758044','#374f2f','#779753','#445f35'][i%5]
 c.beginPath();c.moveTo(x-4,256);c.quadraticCurveTo(x,256-h*.8,x+w,256-h);c.quadraticCurveTo(x+6,256-h*.7,x+4,256);c.fill()
 }
 for(let i=-4;i<=4;i++){
 let a=i*.32,len=120+r()*120
 for(let n=0;n<28;n++){
 let u=n/28,x=128+len*u*Math.sin(a),y=254-len*u*Math.cos(a)+36*u*u
 for(let sg of [-1,1])line(x,y,x+Math.cos(a)*sg*18*(1-u)+Math.sin(a)*13,y+Math.sin(a)*sg*18*(1-u)-Math.cos(a)*13,3.4,'#779956')
 }}
 m.grass=tex(c)
 c=canvas(512)
 for(let j=0;j<512;j++){
 let lum=80+r()*70
 for(let k=0;k<6;k++){c.fillStyle='rgba('+lum+','+(lum+32)+','+(lum+40)+',0.45)';c.fillRect(512*r(),j,120*r(),1)}
 }
 m.water=tex(c)
 c=canvas(256);c.fillStyle='#352a1c';c.fillRect(0,0,256,256)
 for(let i=0;i<19000;i++){c.fillStyle=['#67553f','#423523','#5d4f3f','#64543b','#473e2c'][i%5];c.fillRect(r()*256,r()*256,r()*7,r()*4)}
 m.mud=tex(c)
 c=canvas(256);c.fillStyle='#e2dac0';c.fillRect(0,0,256,256);c.drawImage(document.getElementById('cover'),640,180,570,580,14,14,228,202);m.photo=tex(c)
 return m
}
export function label(s,col='#ffe1ae'){
 let c=canvas(512,128);c.fillStyle='#191e1c';c.fillRect(0,0,512,128);c.fillStyle=col;c.textAlign='center';c.font='bold 55px monospace';c.fillText(s,256,84,480);return tex(c)
}
export function actor(type){
 const root=new T.Group, parts=[],bad=['Hunter','Guardian','Echo'].includes(type),monster=bad&&type!=='Hunter',jacket=({Hunter:0x453d33,Guardian:0x342e28,Echo:0x293734,Eli:0xb04a1c,Voss:0xc3b9a1,Mara:0x277f8a,June:0x90541d,Saye:0xe3e0d4})[type]||0x414847,skin=monster?0x3f4039:0xb77850
 function bone(parent,x,y,z){let b=new T.Group;parent.add(b);b.position.set(x,y,z);return b}
 const sphere=new T.SphereGeometry(.5,10,7),cube=new T.BoxGeometry()
 function part(parent,x,y,z,w,h,d,col,box=false,glow=false){
 let mat=glow?new T.MeshBasicMaterial({color:col}):new T.MeshLambertMaterial({color:col})
 let mesh=new T.Mesh(box?cube:sphere,mat);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);parts.push(mesh);return mesh}
 const hip=bone(root,0,.92,0),torso=bone(hip,0,.05,0),head=bone(torso,0,.65,-.045)
 part(torso,0,.26,0,.56,.76,.36,jacket);part(hip,0,.025,0,.45,.26,.32,0x34332b)
 part(head,0,.056,0,.29,.36,.31,skin);part(head,0,.14,.022,.316,.24,.33,0x251f1a)
 part(head,0,.012,-.15,.05,.074,.079,skin)
 if(!bad){part(head,0,-.036,-.048,.254,.126,.215,type==='Eli'?0x462f25:skin);part(head,0,.17,0,.32,.14,.34,0x30372e)}
 if(type==='June'||type==='Saye'){
 part(head,0,.045,.11,.31,.45,.23,type==='June'?0x582d16:0xb1a8a2)
 if(type==='Saye')part(head,0,.055,-.14,.273,.066,.04,0x202424,true)
 }
 if(type==='Hunter'){part(head,0,.03,-.12,.29,.33,.14,0xd4be92);part(head,0,.203,0,.5,.048,.5,0x24221d)}
 if(!monster){
 part(torso,0,.28,.207,.38,.53,.24,0x394235,true);part(torso,0,.26,.34,.29,.27,.08,0x51513a,true)
 part(torso,0,.51,.22,.48,.129,.162,0x6c6145)
 }
 const limbs=[]
 for(let sg of [-1,1]){
 part(head,sg*.064,.058,-(bad?.19:.143),.05,.032,.024,bad?0xff471e:0x261b17,false,bad)
 if(monster){for(let k=0;k<3;k++)part(head,sg*(.13+k*.055),.32,.03*k,.046,.68-.09*k,.05,0x8f7752).rotation.z=-sg*(.35+k*.25)}
 else part(torso,sg*.142,.32,-.133,.055,.49,.065,0x333628,true)
 let arm=bone(torso,.258*sg,.476,0),fore=bone(arm,0,-.32,0),leg=bone(hip,.123*sg,0,0),shin=bone(leg,0,-.432,0)
 part(arm,0,-.135,0,.174,.415,.196,jacket);part(fore,0,-.126,0,.146,.35,.156,jacket)
 part(fore,0,-.307,0,.124,.172,.128,0x292923)
 if(sg===1&&!monster){part(fore,0,-.33,-.08,.079,.084,.28,0x181f22,true);part(fore,0,-.33,-.23,.1,.1,.034,0xffeab5,false,true)}
 part(leg,0,-.203,0,.219,.56,.243,0x353933);part(shin,0,-.19,0,.167,.50,.19,0x30362e)
 part(shin,0,-.39,-.05,.18,.19,.31,0x211e19)
 if(monster){arm.scale.y=1.55;fore.scale.y=1.24}
 limbs.push({sg,arm,fore,leg,shin})
 }
 if(monster)root.scale.setScalar(type==='Guardian'?2.15:1.35)
 root.userData.pose=(o,t)=>{
 let stride=o.stride||o.angle||0,m=o.stun||o.state==='bound'?0:o.speed>.05||o.state?1:0,cl=o.crouch,jump=o.vy>.2,climb=o.climb>0
 hip.position.y=(cl?.63:o.stun?.45:.92)+Math.sin(stride*2)*.037*m
 torso.rotation.x=o.swim?-1.13:cl?-.46:o.stun?-1:.02*Math.sin(t*2)-(monster?.37:.09)
 head.rotation.y=Math.sin(t*1.65)*.1
 for(let {arm,fore,leg,shin,sg} of limbs){
 let a=Math.sin(climb?t*10:stride)*sg*(climb?1:m)
 leg.rotation.x=(jump?.72*sg:a*.6)+(cl?.85:0);shin.rotation.x=cl?-1.52:Math.min(0,-a*.84)-.08
 arm.rotation.x=climb?2.45+a*.7:o.swim?stride*sg:jump?1.1:-(a*.48)+(bad?.66:.12)
 fore.rotation.x=o.light&&sg===1?1.34:monster?.04:.42
 }}
 return root
}
