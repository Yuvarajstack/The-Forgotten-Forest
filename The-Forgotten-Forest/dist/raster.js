// Perspective-correct texture mapping and depth buffer for browsers without WebGL.
import {Matrix4} from './three.module.min.js'
import {clamp} from './game.js'
const samples=new WeakMap,cache=new WeakMap
const rgb=color=>{let n=color.getHex();return [n>>16,n>>8&255,n&255]}
function sample(map){
 if(!map)return
 if(!samples.has(map)){
 const el=map.image,w=el.width,h=el.height
 samples.set(map,{w,h,data:new Uint32Array(el.getContext('2d').getImageData(0,0,w,h).data.buffer)})
 }
 return samples.get(map)
}
function cut(v,z){
 let a=v.at(-1),out=[]
 for(let b of v){
 if((a[2]<z)!==(b[2]<z)){
 let t=(z-a[2])/(b[2]-a[2]);out.push(a.map((x,i)=>x+t*(b[i]-x)))}
 if(b[2]>=z)out.push(b)
 a=b
 }return out
}
export class Raster{
 constructor(canvas){this.ctx=canvas.getContext('2d',{alpha:false});this.m=new Matrix4}
 async accelerate(){
 try{
 let wasm=await WebAssembly.instantiate(await (await fetch('./tri.wasm')).arrayBuffer(),{})
 this.fast=wasm.instance.exports;this.textures=new WeakMap;this.mem=4259840
 }catch{}
 }
 resize(w,h,q){
 let scale=Math.min(1,Math.sqrt([80000,182000,445000][q]/w/h))
 this.W=this.ctx.canvas.width=Math.round(w*scale);this.H=this.ctx.canvas.height=Math.round(h*scale)
 this.f=this.H*.714;this.im=this.ctx.createImageData(this.W,this.H);this.pixels=new Uint32Array(this.im.data.buffer);this.z=new Float32Array(this.pixels.length)
 }
 draw(world){
 let {camera,scene,g}=world,eye=camera.position,E=camera.matrixWorldInverse.elements
 this.fog=rgb(scene.background);this.density=scene.fog.density;this.bright=world.bright;this.light=g.p.light;this.pulse=g.pulse;this.t=g.time
 let [r,b,c]=this.fog
 if(this.fast)this.fast.start(this.W,this.H,65536,r<<16|b<<8|c,this.density,this.light?1:0,this.pulse)
 else this.pixels.fill(0xff000000|c<<16|b<<8|r);this.z.fill(0)
 let candidates=[]
 for(let o of [...world.land,...world.statics]){
 let x=o.x-eye.x,y=o.y-eye.y,z=o.z-eye.z,d=-(E[2]*x+E[6]*y+E[10]*z),w=o.r
 if(d+w<.1||d-w>(o.map==='grass'?11:o.map==='pine'?32:o.shape==='trunk'?37:44)||Math.abs(E[0]*x+E[4]*y+E[8]*z)>d*.71*camera.aspect+w*(1+camera.aspect*.65)||Math.abs(E[1]*x+E[5]*y+E[9]*z)>d*.71+1.3*w)continue
 o.depth=d;candidates.push(o)}
 for(let obj of world.dynamic)if(obj.visible){
 obj.updateMatrixWorld()
 obj.traverseVisible(o=>{if(o.geometry){o.depth=o.getWorldPosition?Math.hypot(o.matrixWorld.elements[12]-eye.x,o.matrixWorld.elements[14]-eye.z):0;if(o.depth<43)candidates.push(o)}})}
 candidates.sort((a,b)=>a.depth-b.depth)
 for(let o of candidates)this.mesh(o,camera.matrixWorldInverse)
 if(this.fast)this.pixels.set(new Uint32Array(this.fast.memory.buffer,65536,this.pixels.length))
 this.ctx.putImageData(this.im,0,0)
 }
 mesh(o,view){
 let {geometry:geo,material:mat}=o,A=geo.attributes.position.array,B=geo.attributes.uv.array,I=geo.index?.array,m=this.m.multiplyMatrices(view,o.matrixWorld).elements
 let verts=[],W=this.W,H=this.H,f=this.f
 let left=true,right=true,above=true,below=true,behind=true
 for(let i=0,j=0;i<A.length;i+=3,j+=2){
 let a=A[i],b=A[i+1],c=A[i+2],x=m[0]*a+m[4]*b+m[8]*c+m[12],y=m[1]*a+m[5]*b+m[9]*c+m[13],z=-(m[2]*a+m[6]*b+m[10]*c+m[14])
 if(z>=.075)behind=false
 if(x*f>=-W*z*.5)left=false;if(x*f<=W*z*.5)right=false
 if(y*f>=-H*z*.5)below=false;if(y*f<=H*z*.5)above=false
 verts.push([x,y,z,B[j]+(o.map==='water'?this.t*.05:0),1-B[j+1]])
 }
 if(left||right||above||below||behind)return
 if(!cache.has(mat))cache.set(mat,{col:rgb(mat.color),tex:sample(mat.map),lit:!!mat.isMeshBasicMaterial})
 let mt=cache.get(mat)
 if(this.fast){
 if(mt.tex&&!this.textures.has(mt.tex)){
 if(this.mem+mt.tex.data.byteLength>this.fast.memory.buffer.byteLength)this.fast.memory.grow(32)
 this.textures.set(mt.tex,this.mem);new Uint32Array(this.fast.memory.buffer,this.mem,mt.tex.data.length).set(mt.tex.data);this.mem+=mt.tex.data.byteLength
 }
 this.offset=this.textures.get(mt.tex)||0
 }
 for(let i=0;i<(I?I.length:verts.length);i+=3){
 let a=verts[I?I[i]:i],b=verts[I?I[i+1]:i+1],c=verts[I?I[i+2]:i+2]
 if(a[2]<.075&&b[2]<.075&&c[2]<.075)continue
 let v=a[2]<.075||b[2]<.075||c[2]<.075?cut([a,b,c],.075):[a,b,c]
 let shade=1
 if(!mt.lit&&!o.ground&&o.shape!=='plane'){
 let ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
 shade=.57+.42*Math.abs((nx*.51+ny*.78+nz*.34)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1))}
 for(let j=2;j<v.length;j++)this.tri(v[0],v[j-1],v[j],mt,shade)
 }
 }
 tri(a,b,c,mt,shade){
 if(this.fast){this.fast.tri(a[0],a[1],a[2],a[3],a[4],b[0],b[1],b[2],b[3],b[4],c[0],c[1],c[2],c[3],c[4],this.offset,mt.tex?.w||0,mt.tex?.h||0,mt.col[0]<<16|mt.col[1]<<8|mt.col[2],mt.lit?1:0,mt.lit?1:shade*this.bright);return}
 let W=this.W,H=this.H,f=this.f,za=1/a[2],zb=1/b[2],zc=1/c[2]
 let ax=W*.5+f*a[0]*za,ay=H*.5-f*a[1]*za,bx=W*.5+f*b[0]*zb,by=H*.5-f*b[1]*zb,cx=W*.5+f*c[0]*zc,cy=H*.5-f*c[1]*zc
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
 if(x0>x1||y0>y1)return
 let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(!det)return
 let ua=(by-cy)/det,ub=(cy-ay)/det,va=(cx-bx)/det,vb=(ax-cx)/det
 let tex=mt.tex,base=mt.lit?1:shade*this.bright,cr=mt.col[0]/255,cg=mt.col[1]/255,cb=mt.col[2]/255
 const density=this.density**2,fr=this.fog[0],fg=this.fog[1],fb=this.fog[2]
 for(let y=y0;y<=y1;y++){
 let l=ua*(x0-cx)+va*(y-cy),m=ub*(x0-cx)+vb*(y-cy)
 for(let x=x0,id=y*W+x;x<=x1;x++,id++,l+=ua,m+=ub){
 if(l<-.00001||m<-.00001||l+m>1.00001)continue
 let U=l*za,V=m*zb,K=(1-l-m)*zc,iz=U+V+K
 if(iz<=this.z[id])continue
 let d=1/iz,px=-1
 if(tex){
 let u=(U*a[3]+V*b[3]+K*c[3])*d,v=(U*a[4]+V*b[4]+K*c[4])*d
 px=tex.data[((v-Math.floor(v))*tex.h|0)*tex.w+((u-Math.floor(u))*tex.w|0)]
 if((px>>>24)<86)continue}
 let fog=1/(1+d*d*density*1.45),lum=base
 if(!mt.lit){
 if(this.light){let r=((x-W*.5)**2+(y-H*.56)**2)/(H*H)
 lum+=Math.max(0,1-r*8)*2.1/(1+d*d*.038)}
 lum+=this.pulse*2.8/(1+d*.15)}
 this.z[id]=iz
 let k=lum*fog,inv=1-fog
 let rr=Math.min(255,(px&255)*cr*k+fr*inv),gg=Math.min(255,(px>>8&255)*cg*k+fg*inv),bb=Math.min(255,(px>>16&255)*cb*k+fb*inv)
 this.pixels[id]=0xff000000|(bb<<16)|(gg<<8)|rr
 }}
 }
}
