import * as T from './three.module.min.js'
import {actor,label,materials} from './art.js'
import {random,clamp,lineDist,dist} from './game.js'
import {Raster} from './raster.js'
const PI=Math.PI
export class World{
 async init(canvas,quality){
 this.el=canvas
 this.maps=await materials()
 let gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(gl){this.renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});this.renderer.shadowMap.type=T.PCFShadowMap}
 else {this.cpu=new Raster(canvas);await this.cpu.accelerate()}
 this.camera=new T.PerspectiveCamera(70,1,.065,145)
 this.quality=quality;this.resize()
 }
 resize(){
 let w=innerWidth,h=innerHeight,q=this.quality
 this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 if(this.renderer){this.renderer.shadowMap.enabled=q===2;this.renderer.setPixelRatio([.7,1,Math.min(devicePixelRatio,1.5)][q]);this.renderer.setSize(w,h,false)}
 else this.cpu.resize(w,h,q)
 }
 build(g){
 if(this.scene){this.scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()});this.temp.forEach(t=>t.dispose())}
 if(this.cpu?.fast){this.cpu.textures=new WeakMap;this.cpu.mem=4259840}this.reflect?.dispose();this.reflect=null;this.waterMesh=null;this.lastReflection=-10
 this.g=g;this.temp=[];let c=g.c,R=random(g.L+55133),s=this.scene=new T.Scene
 this.base=new T.Color(c.sky);s.background=this.base.clone();s.fog=new T.FogExp2(c.sky,c.fog)
 let geo={box:new T.BoxGeometry(),plane:new T.PlaneGeometry(),trunk:new T.CylinderGeometry(.26,.5,1,8),boulder:new T.DodecahedronGeometry(.5,0),hill:new T.ConeGeometry(.5,1,8),ball:new T.SphereGeometry(.5,10,7),ring:new T.TorusGeometry(.46,.038,5,24)}
 let batches=new Map,matCache=new Map,tmp=new T.Object3D
 this.gates=[];this.spares=[];this.snares=[];this.statics=[];this.actors=[];this.dynamic=[];this.wind=[]
 const material=(color,map,glow=false)=>{
 let id=color+'|'+map+'|'+glow
 if(!matCache.has(id)){
 let params={color,map:this.maps[map]||null,side:T.DoubleSide,alphaTest:map==='pine'||map==='grass'?.36:0}
 let m=glow?new T.MeshBasicMaterial(params):new T.MeshLambertMaterial(params);matCache.set(id,m)}
 return matCache.get(id)}
 const put=(shape,x,y,z,w,h,d,col=0xffffff,map='',ry=0,rx=0,rz=0,glow=false,parent=null)=>{
 let geometry=geo[shape],m=material(col,map,glow)
 if(parent){
 let obj=new T.Mesh(geometry,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,'YXZ');obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj}
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
 let key=shape+m.uuid
 if(!batches.has(key))batches.set(key,{geometry,m,all:[],map,shape})
 let mat=tmp.matrix.clone();batches.get(key).all.push(mat)
 this.statics.push({geometry,material:m,matrixWorld:mat,x,y,z,r:Math.hypot(w,h,d)*.5,map,shape})
 }
 let box=(...a)=>put('box',...a),beam=(x,y,z,w,h,d,col)=>put('box',x,y,z,w,h,d,col,'',0,0,0,true)
 const group=()=>{let a=new T.Group;s.add(a);this.dynamic.push(a);return a}
 const sign=(txt,x,y,z,wide=3)=>{
 let t=label(txt);this.temp.push(t)
 let mesh=new T.Mesh(geo.plane,new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.scale.set(wide,wide/4,1);s.add(mesh);this.dynamic.push(mesh)
 }
 // Ground patches share triangle buffers with the CPU renderer.
 let land=this.land=[]
 for(let Z=-60;Z<60;Z+=10)for(let X=-50;X<50;X+=10){
 let geo=new T.PlaneGeometry(10,10,10,10);geo.rotateX(-PI/2)
 let pos=geo.attributes.position,uv=geo.attributes.uv,colors=[]
 for(let j=0;j<pos.count;j++){
 let x=X+5+pos.getX(j),z=Z+5+pos.getZ(j)
 pos.setY(j,g.water(x,z)?-1.65:g.floor(x,z)-.045)
 uv.setXY(j,x*.26,z*.26)
 let shade=.88+Math.sin(x*.74+z*.84)*.08+R()*.12
 colors.push(shade,shade,shade)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 let m=new T.MeshLambertMaterial({map:c.lab?this.maps.cement:this.maps.earth,vertexColors:true,color:c.lab?0x899695:0xd4dbc1})
 let o=new T.Mesh(geo,m);o.position.set(X+5,0,Z+5);o.receiveShadow=true;s.add(o);o.updateMatrixWorld();land.push({geometry:geo,material:m,matrixWorld:o.matrixWorld,x:X+5,y:0,z:Z+5,r:8,ground:true})
 }
 if(!c.lab)for(let i=1;i<c.path.length;i++){
 let [x,z]=c.path[i],[a,b]=c.path[i-1],len=Math.hypot(x-a,z-b)
 for(let n=0;n<len;n+=1.25){
 let X=a+(x-a)*n/len,Z=b+(z-b)*n/len
 if(g.water(X,Z)||g.home(X,Z))continue
 put('plane',X,-.018+i*.0006,Z,2.15+R()*.55,1.72,1,0xb5a893,'mud',Math.atan2(x-a,z-b),-PI/2)
 for(let k=0;k<3;k++)put('boulder',X+R()*2-1,.004,Z+R()-.5,.11,.05,.15,0x656252)
 }}
 if(!c.under){
 for(let i=0;i<55;i++){
 let a=i*2.4
 put('hill',Math.sin(a)*85,11,Math.cos(a)*90,32+R()*36,28+R()*60,39,0x445350,'cement',a)}
 }else box(0,c.lab?7.3:23,0,130,.5,130,0x525c5b,'cement')
 for(let o of g.walls){
 let {x,z,w,h,d,kind:k,bottom}=o
 if(k==="pod")continue
 if(o.gate){let door=group();this.gates.push(door);door.position.set(x,0,z);put('box',0,h/2,0,w,h,d,0x675d43,'wood',0,0,0,false,door);for(let i of [-1,0,1])put('box',w*.27*i,h/2,d*.52,.067,h*.72,.04,0xf05028,'',0,0,0,true,door);continue}
 let n=Math.ceil(Math.max(w,d)/5)
 for(let i=0;i<n;i++){let off=(i+.5)/n-.5;box(x+(w>d?w*off:0),bottom+h/2,z+(w>d?0:d*off),w>d?w/n:w,h,w>d?d:d/n,k==='steel'?0x364549:k==='wood'?0xaf9f87:0x788583,k==='wood'?'wood':'cement')}
 if(c.lab&&h>=6)for(let j of [-1,1]){box(x,1.25,z+j*.03,w+.04,.22,d+.04,0x744128);beam(x,4.4,z+j*.03,w+.06,.076,d+.06,g.L===9?0xe15b33:0x72c1c1)}
 }
 this.shiftRoom=group();this.oldRoom=group()
 for(let {x,z} of g.homes){
 box(x,.005,z,9.95,.075,10,0x897966,c.lab?'cement':'wood')
 box(x,4,z,10.6,.2,10.7,0x4b4135,'wood')
 if(!c.lab){
 for(let sg of [-1,1]){box(x+2.81*sg,5.03,z,6.35,.28,11.4,0x464645,'wood',0,0,-sg*.392);for(let j of [-1,1])box(x+sg*4.91,2,z+j*5,.42,4.5,.44,0x473c30,'bark')}
 box(x-3,5,z-2,.96,4,1,0x564e46,'cement')
 for(let j=0;j<10;j++)box(x,4+j*.205,z,10-j, .24,10.1,0x766758,'wood')
 }
 for(let sg of [-1,1]){
 beam(x+sg*3.2,2.15,z+5.195,1.42,1.46,.045,g.L===6?0xa62114:0xf8b45c)
 for(let j of [-1,0,1])box(x+sg*3.2+.72*j,2.15,z+5.24,.094,1.59,.09,0x292823)
 box(x+sg*3.2,2.15,z+5.25,1.51,.105,.105,0x292823)
 box(x+sg*3.5,1,z-3,1.84,2,.93,0x836844,'wood')
 }
 beam(x,3.7,z,1.5,.07,.4,0xffd59d)
 if(g.L===2&&x===-16||g.L===6){
 for(let j of [-1,1]){
 let old=this.oldRoom,N=this.shiftRoom
 put('box',x+3*j,.4,z,2,.65,3.6,0xa19879,'wood',0,0,0,false,old)
 put('box',x+3*j,3.35,z,2,.65,3.6,0xb5b295,'cement',0,0,0,false,N)
 for(let n=0;n<9;n++)put('box',x+3*j,1.8,z-2+.5*n,.05,3.6,.06,0x944036,'',0,0,0,false,N)
 }}
 }
 if(c.lab){
 for(let x of [-40,-19,0,20,40])for(let z of [45,32,14,4,-9,-21,-35,-51]){
 let red=g.L===9?0xf77644:0xbae6ed
 box(x,5.95,z,4,.33,1,0x2d3838);beam(x,5.74,z,3.8,.1,.6,red)
 for(let j of [-1,1]){box(x+j*3,6.2,z,.23,.4,17,0x784432);beam(x+j*2,.007,z,.06,.03,12,red)}
 }
 for(let j of [-1,1])for(let i=0;i<10;i++){let z=i*11-50;box(j*48,3.5,z,1,7,11,0x919992,'cement');box(z,3.5,j*56,11,7,1,0x7c8484,'cement')}
 for(let [i,[z,x]] of g.passages.entries()){let txt=(g.L===9?['EAST NODE','WEST NODE','THE SEAL','ZERO']:['POWER','LAB','LOCK','CORE'])[i];box(x,5,z,6,3.8,1,0x63696b,'cement');sign(txt,x,4.25,z+.52,5)}
 }
 let trees=g.trees.slice()
 if(!c.lab)for(let i=0;i<330;i++){
 let a=R()*2*PI;trees.push({x:Math.sin(a)*(52+R()*14),z:Math.cos(a)*(60+R()*16),w:.5+R()*.6,h:12+R()*10})}
 for(let {x,z,w,h} of trees){
 let y=g.floor(x,z)-.25
 put('trunk',x,y+h*.45,z,w,h*.94,w,0xa39788,'bark',R()*6)
 let angle=R()*3
 for(let j=0;j<2;j++)put('plane',x,y+Math.max(h*.655,3.1+h*.46),z,h*(.52+.11*Math.sin(z)),h*(.91+.065*Math.sin(x)),1,g.L===6?0x856076:0xa1bea2,'pine',angle+j*PI/2)
 if(g.L===8){
 put('trunk',x,y+10,z,w*1.2,23,w,0x594837,'bark')
 put('ball',x,y+R()*4,z+.45,w,.6,w,0x24dcc5,'',0,0,0,true)
 }
 }
 for(let o of g.rocks)put('boulder',o.x,g.floor(o.x,o.z)+o.h*.24,o.z,o.w,o.h,o.w,0x737870,'cement',R()*4,R()*.4)
 if(!c.lab)for(let j=0;j<4200;j++){
 let x=R()*98-49,z=R()*114-57
 if(g.home(x,z,5.4)||g.water(x,z)||lineDist(x,z,c.path)<1.38)continue
 let h=.22+R()*.78
 put('plane',x,g.floor(x,z)+h*.42,z,h*1.9,h,1,[0x627243,0x849761,0x505c40,0x82916d][j%4],'grass',R()*PI)
 }
 if(c.river){
 for(let x=-48;x<=48;x+=4)for(let z=c.river-(c.flood?20:6);z<=c.river+(c.flood?20:6);z+=4)
 put('plane',x,-.16,z,4,4,1,0x598b9a,'water',0,-PI/2)
 for(let i=c.flood?10:-23;i<(c.flood?28:-8.8);i+=.62)box(c.bridge,0,i,3.84,.15,.59,0x886a48,'wood',0,0,R()*.026)
 }
 if(g.L===7||g.L===8)for(let j of [-1,1]){
 let z=g.L===7?-37:-23
 for(let k=0;k<7;k++){box(j*4,.6+k*1.25,z,2,1.2,3,0x77816b,'cement',k*.035);beam(j*4,1.21+k*1.25,z,1.9,.056,3,0xffc152)}
 box(0,9,z,11,1.45,3,0x545948,'cement')
 }
 // Set dressing and landmarks are specific to the memory being replayed.
 if(g.L===9){
 for(let [x,z] of [[0,17],[9,17],[-9,17],[-16,10],[17,-6],[3,-6],[-21,-24],[26,-24]]){
 for(let j=0;j<6;j++){let a=j*PI/3
 put('trunk',x+1.38*Math.sin(a),3,z+3.9*Math.cos(a),.6,7,.7,0x3e2927,'bark',a,.2,.2)}
 for(let j=0;j<4;j++)beam(x,1.6+j,z,3.35,.042,8.1,0xfb4f1f)
 }
 for(let j=0;j<6;j++)put('ring',12,3,-27-j*.34,6-j*.65,6-j*.65,2,j%2?0xc5301e:0xffbf72,'',0,0,0,true)
 for(let i of [-1,1])for(let j=0;j<3;j++){
 box(i*3.45,1.8,-41-j*1.6,1.4,3.6,1.25,0x141f23)
 for(let k=0;k<6;k++)beam(i*3.45,1+k*.38,-40.36-j*1.6,1,.08,.04,k%2?0xff6633:0x94f5e0)
 }
 sign('CANOPY    /    00',0,2.35,-47.65,6)
 }
 if(g.L===4){
 for(let x of [-14,-7,0,7,14])for(let z of [22,10]){
 put('trunk',x,2.3,z,2,4.6,2,0x354448,'cement')
 for(let y of [.25,4.25])beam(x,y,z,2.3,.1,2.3,0x58dcd4)
 }
 sign('K  /  ARCHIVE',22,2.3,-42.6,5)
 }
 if(g.L===5){
 for(let j of [-1,1])for(let n=0;n<4;n++){
 put('trunk',25+j*3.5,2,-33-n*2,1.2,4,1.2,0x485764,'cement')
 put('ring',25+j*3.5,2,-32.42-n*2,.7,.7,.7,0xbb4428)
 }
 sign('PUMP   /   06',25,2.3,-40.6,5)
 }
 if(g.L===8){
 for(let j=0;j<14;j++){
 let a=j*PI/7
 put('trunk',Math.sin(a)*14,10,-23+Math.cos(a)*14,1.6,28,2,0x733a27,'bark',a,-.65)
 put('ring',Math.sin(a)*6,9,-23+Math.cos(a)*6,4,12,2,0x37bfa5,'',a,-.6,0,true)
 }
 }
 if(g.L===6)for(let j=0;j<22;j++){
 let a=j*2.41,d=6+R()*19
 put('box',Math.cos(a)*d,6+R()*5,Math.sin(a)*d,1.9,2.9,.15,0xc38582,'photo',a,.25,R()-.5)
 }
 if(g.L===0)sign('ALDER   PASS',11,3.48,-32.75,3.3)
 if(g.L===3){for(let j of [-1,1]){put('trunk',-27+j*1.9,2,3,.3,4,.28,0x897765,'bark');box(-27+j*1.9,1.3,3,1.9,2.6,.23,0x564230,'wood')}
 box(-27,3.5,3,6,.23,3,0x453526,'wood')}
 if(g.L===2){for(let i=0;i<12;i++){let a=i*PI/6;box(1+Math.sin(a)*1.55,.43,Math.cos(a)*1.55,.78,.85,.32,0x737979,'cement',a)}}
 for(let {geometry,m,all,map} of batches.values()){
 if(map==='grass'||map==='pine'){
 let tm={value:0};this.wind.push(tm);m.onBeforeCompile=shader=>{shader.uniforms.time=tm;shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=sin(time*1.9+instanceMatrix[3].x+instanceMatrix[3].z*.5)*.032*(position.y+.5);')}
 }
 if(map==='water'&&this.renderer){
 this.reflect=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 this.probe=new T.CubeCamera(.12,70,this.reflect)
 m=new T.MeshPhongMaterial({color:0x648996,map:this.maps.water,bumpMap:this.maps.water,bumpScale:.073,envMap:this.reflect.texture,reflectivity:.48,combine:T.MixOperation,shininess:88})
 }
 let set=new T.InstancedMesh(geometry,m,all.length);if(map==='water')this.waterMesh=set;all.forEach((mat,i)=>set.setMatrixAt(i,mat));set.castShadow=!['grass','mud','water'].includes(map);set.receiveShadow=true;s.add(set)
 }
 this.apparition=actor(g.L===4?'Saye':'June');this.dynamic.push(this.apparition);s.add(this.apparition)
 this.hand=group()
 const handle=(x,y,z,w,h,d,color,glow=false)=>put('trunk',x,y,z,w,h,d,color,'',0,Math.PI*.5,0,glow,this.hand)
 handle(0,-.037,.09,.134,.27,.132,0x9a4820)
 handle(0,-.016,-.03,.125,.13,.134,0x55442e)
 handle(0,.01,-.101,.098,.17,.093,0x262e30)
 handle(0,.01,-.184,.138,.094,.138,0x151c22)
 for(let n=0;n<3;n++)handle(0,.01,-.162-.016*n,.137+n*.01,.011,.137+n*.01,n===2?0xe39c48:0x627175)
 this.objects=[]
 for(let [i,step] of c.steps.entries()){
 let [x,z,k]=step,a=group();this.objects.push(a);a.position.set(x,g.floor(x,z),z)
 let obj=(shape,X,Y,Z,w,h,d,col,lit=false,map='',rx=0,rz=0)=>put(shape,X,Y,Z,w,h,d,col,map,0,rx,rz,lit,a)
 const gold=0xffc069
 if(k==='pack'){obj('box',0,.42,0,.72,.85,.46,0x805932);obj('box',0,.34,.25,.59,.4,.23,0x514e30);for(let sg of [-1,1])obj('box',sg*.22,.46,.35,.06,.8,.08,0x312a22)}
 else if(k==='torch'){obj('trunk',0,.31,0,.27,.65,.27,0x282f35);obj('box',0,.63,0,.26,.09,.26,gold,true)}
 else if(k==='prints'){for(let j=0;j<7;j++)obj('ball',j%2*.31,.007,j*.4-1,.19,.045,.35,0x170e08)}
 else if(k==='ladder'){
 for(let j of [-1,1])obj('box',j*.68,.42,2,.1,3.6,.14,gold)
 for(let j=-2;j<=4;j++)obj('box',0,.48*j,2,1.38,.09,.12,0xe7963f)
 }else if(['Mara','Voss'].includes(k)){let person=actor(k);a.add(person);person.rotation.y=PI;person.userData.pose({},0)}
 else if(k==='flag'){obj('box',0,1.4,0,.1,2.8,.1,0x5b4730);obj('box',.52,2.4,0,1,.62,.065,0xbb441c)}
 else if(k==='hatch'){obj('box',0,.09,0,2,.13,2,0x353735);for(let j=-3;j<=3;j++)obj('box',0,.17,j*.24,1.9,.06,.08,0x959589)}
 else if(k==='rune'){obj('boulder',0,1.2,0,1.6,3.8,1.32,0x4c4d43,false,'cement');obj('ring',0,1.65,.66,.7,.7,.7,gold,true);obj('box',0,1.65,.66,.06,1,.05,gold,true)}
 else{
 obj('box',0,.46,0,1.45,.9,.8,0x665d50,false,c.lab?'cement':'wood')
 if(k==='photo')obj('box',0,1.27,0,.76,.76,.05,0xffffff,true,'photo')
 else if(k==='mirror')obj('box',0,1.58,0,.88,1.38,.075,0x9eacac,true)
 else if(['dial','console','switch','core'].includes(k)){
 obj('box',0,1.32,0,1.32,.9,.5,0x253331);obj('box',0,1.48,.264,1.06,.32,.035,0x78ddc4,true)
 for(let j=-2;j<=2;j++)obj('box',j*.216,1.1,.28,.11,.16,.08,gold,true)
 }else if(k==='watch'||k==='badge')obj('ring',0,1.14,0,.45,.45,.45,gold,true)
 else obj('box',0,1.035,0,.53,k==='cell'?.43:.18,.38,k==='card'&&i===1?0x429aff:k==='card'?0xe95345:gold,true)
 }}
 for(let l of g.loot){let a=group();a.position.set(l.x,g.floor(l.x,l.z)+.24,l.z);this.spares.push(a)
 put('box',0,0,0,.52,.4,.35,l.type==='First aid'?0xa02413:0x2a626c,'',0,0,0,false,a)
 for(let i of [0,1])put('box',0,0,0,i?.28:.065,i?.065:.28,.38,0xb9ffdf,'',0,0,0,true,a)}
 for(let l of g.traps){let a=group();a.position.set(l.x,.19,l.z);this.snares.push(a);for(let i of [0,1])put('box',0,0,0,1.92,.052,.055,0xff3918,'',i*1.57,0,0,true,a)}
 for(let l of g.decoys){let a=group();a.position.set(l.x,.9,l.z);put('ring',0,0,0,.9,.9,.9,0xff1414,'',0,0,0,true,a)}
 for(let o of [g.p,...g.enemies,g.friend]){
 let a=actor(o.type||(o===g.p?'Eli':g.L===7?'Voss':'Mara'));this.actors.push(a);s.add(a);this.dynamic.push(a)}
 this.sun=new T.DirectionalLight(0xffefd2,1.8);this.sun.castShadow=true
 Object.assign(this.sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:.2,far:95});this.sun.shadow.mapSize.set(1024,1024);this.sun.shadow.bias=-.00035
 this.hemi=new T.HemisphereLight(0xd5ebff,0x93887a,1.5)
 this.torch=new T.SpotLight(0xfff2cc,60,33,.51,.72,1.27);this.sun.target.position.set(0,0,0)
 this.beacon=new T.PointLight(0xffae51,5,6)
 this.pulse=new T.PointLight(0x86dfff,0,20)
 s.add(this.sun,this.sun.target,this.hemi,this.torch,this.torch.target,this.beacon,this.pulse)
 }
 draw(){
 const g=this.g,p=g.p,t=g.time,c=g.c,cam=this.camera
 let sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),bob=Math.sin((p.stride||0)*2)*(p.speed>.2?.036:0)
 let y=p.y+(p.crouch?1.09:1.63)+bob,back=0
 if(p.third)for(let v=.15;v<=3.6;v+=.15){
 let testY=y+.24*v-Math.sin(p.pitch)*v
 if(testY<p.y+.3||g.block(p.x-sin*v,p.z+cos*v,.15,testY,true)||g.home(p.x,p.z)&&testY>3.75)break
 back=v}
 cam.position.set(p.x-sin*back,y+back*(.24-Math.sin(p.pitch)),p.z+cos*back)
 cam.rotation.set(p.pitch-(back?.102:0),-p.yaw,(g.hit||0)*.053*Math.sin(t*49),'YXZ')
 cam.updateMatrixWorld()
 this.day=c.under?(g.event===1?.06:g.L===4&&!g.step?.14:.55):clamp(.52+.52*Math.sin((c.hour-6+t*.035)*PI/12),.09,1)
 let lightning=g.rain&&t%16>15.76&&t%16<15.91?1:0
 this.bright=.51+this.day*.68+lightning
 this.scene.background.copy(this.base).multiplyScalar(.5+this.day*.72+lightning)
 this.scene.fog.color.copy(this.scene.background);this.scene.fog.density=c.fog*(1+Math.sin(t*.21)*.11+g.rain*.24)
 this.sun.position.set(p.x-18,26,p.z-16);this.sun.target.position.set(p.x,0,p.z)
 this.sun.intensity=c.under?.14:.27+this.day*1.5+lightning*3;this.hemi.intensity=.91+this.day*1.32
 this.torch.position.set(p.x+.16*cos,y-.12,p.z+.16*sin);this.torch.target.position.set(p.x+sin*9,y+Math.tan(p.pitch)*9-.92,p.z-cos*9)
 this.torch.intensity=p.light?51:0;this.pulse.position.copy(this.torch.position);this.pulse.intensity=g.pulse*175
 if(g.target)this.beacon.position.set(g.target.x,1.8,g.target.z)
 this.maps.water.offset.x=t*.03;for(let tm of this.wind)tm.value=t
 this.gates.forEach(o=>o.visible=!g.gate)
 this.oldRoom.visible=!g.changed&&g.L!==6;this.shiftRoom.visible=!this.oldRoom.visible
 this.objects.forEach((o,i)=>o.visible=i===g.step)
 this.spares.forEach((o,i)=>o.visible=!g.collected.includes(g.loot[i].id))
 this.snares.forEach((o,i)=>o.visible=!g.traps[i].spent)
 this.actors.forEach((a,i)=>{
 let friend=i===this.actors.length-1,o=i===0?p:friend?g.friend:g.enemies[i-1]
 a.visible=i===0?back>.5:friend?(g.L===7&&g.step>=1||g.L===5&&g.step>=4):true
 if(!a.visible)return
 a.position.set(o.x,i===0?p.y:g.floor(o.x,o.z),o.z);a.rotation.y=-(o.yaw||0);a.userData.pose(o,t)
 })
 this.apparition.visible=(g.event===3&&!g.side||g.L===4&&g.step===4||g.L===3&&g.step===0)
 if(this.apparition.visible){
 let x=g.L===4?25:g.L===3?-9:g.target?.x+1.5,z=g.L===4?-40:g.L===3?24:g.target?.z
 if(Number.isFinite(x)&&Number.isFinite(z)){
 this.apparition.position.set(x,g.floor(x,z),z)
 this.apparition.rotation.y=Math.atan2(x-p.x,z-p.z)
 this.apparition.userData.pose({},t)
 }else this.apparition.visible=false
 }
 this.hand.visible=!!(p.light&&!p.third&&!p.swim&&!p.climb)
 if(this.hand.visible){
 this.hand.position.set(Math.min(.26,.16*cam.aspect),-.212+bob*.4,-.365).applyQuaternion(cam.quaternion).add(cam.position)
 this.hand.quaternion.copy(cam.quaternion);this.hand.rotateY(.24);this.hand.rotateX(.12)
 }
 if(this.renderer){
 if(this.reflect&&this.quality>0&&Math.abs(p.z-c.river)<30&&t-this.lastReflection>2.5){
 this.lastReflection=t;this.waterMesh.visible=false;this.hand.visible=false;this.probe.position.set(p.x,.4,c.river)
 this.probe.update(this.renderer,this.scene);this.waterMesh.visible=true
 }
 this.renderer.render(this.scene,cam)
 }
 else this.cpu.draw(this)
 }
 marker(){
 let g=this.g,c=this.camera
 if(!g.target)return
 let pt=new T.Vector3(g.target.x,1.93+g.floor(g.target.x,g.target.z),g.target.z).project(c)
 let delta=Math.atan2(g.target.x-g.p.x,g.p.z-g.target.z)-g.p.yaw
 return [pt.z>1?(Math.sin(delta)>0?.94:.06):clamp(.5+pt.x*.5,.06,.94),pt.z>1?.5:clamp(.5-pt.y*.5,.2,.76),Math.ceil(dist(g.p.x,g.p.z,g.target))]
 }
}
