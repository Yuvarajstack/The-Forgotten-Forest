// Standalone software triangle kernel. The caller owns the pixel, depth and texture memory.
let W:i32=0,H:i32=0,buffer:i32=0,zbuf:i32=0
let f:f32=0,fr:f32=0,fg:f32=0,fb:f32=0,density:f32=0,pulse:f32=0
let light:i32=0
export function start(w:i32,h:i32,base:i32,color:i32,d:f32,l:i32,p:f32):void{
 W=w;H=h;f=f32(h)*.714;buffer=base;zbuf=base+w*h*4
 fr=f32(color>>16&255);fg=f32(color>>8&255);fb=f32(color&255)
 density=d*d*1.45;light=l;pulse=p
 memory.fill(zbuf,0,w*h*4)
 let sky:i32=0xff000000|(color&255)<<16|(color&65280)|(color>>16&255)
 for(let j=0;j<w*h;j++)store<i32>(base+j*4,sky)
}
export function tri(xa:f32,ya:f32,da:f32,ta:f32,sa:f32,xb:f32,yb:f32,db:f32,tb:f32,sb:f32,xc:f32,yc:f32,dc:f32,tc:f32,sc:f32,tex:i32,tw:i32,th:i32,col:i32,lit:i32,base:f32):void{
 let za:f32=1/da,zb:f32=1/db,zc:f32=1/dc,w=f32(W),h=f32(H)
 let ax=w*.5+f*xa*za,ay=h*.5-f*ya*za,bx=w*.5+f*xb*zb,by=h*.5-f*yb*zb,cx=w*.5+f*xc*zc,cy=h*.5-f*yc*zc
 let x0=max(0,i32(ceil(min(ax,min(bx,cx))))),x1=min(W-1,i32(floor(max(ax,max(bx,cx))))),y0=max(0,i32(ceil(min(ay,min(by,cy))))),y1=min(H-1,i32(floor(max(ay,max(by,cy)))))
 if(x0>x1||y0>y1)return
 let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(det==0)return
 let ua=(by-cy)/det,ub=(cy-ay)/det,va=(cx-bx)/det,vb=(ax-cx)/det
 let cr=f32(col>>16&255)/255,cg=f32(col>>8&255)/255,cb=f32(col&255)/255
 let dy:f32=0,dx:f32=0
 for(let y=y0;y<=y1;y++){
 let l=ua*(f32(x0)-cx)+va*(f32(y)-cy),m=ub*(f32(x0)-cx)+vb*(f32(y)-cy)
 dy=f32(y)-h*.56
 for(let x=x0,id=(y*W+x)*4;x<=x1;x++,id+=4,l+=ua,m+=ub){
 if(l<-.0001||m<-.0001||l+m>1.0001)continue
 let U=l*za,V=m*zb,K=(f32(1)-l-m)*zc,iz=U+V+K
 if(iz<=load<f32>(zbuf+id))continue
 let d:f32=1/iz,px:i32=-1
 if(tex!=0){
 let u=(U*ta+V*tb+K*tc)*d,v=(U*sa+V*sb+K*sc)*d
 px=load<i32>(tex+4*((i32(v*f32(th)+65536)&(th-1))*tw+(i32(u*f32(tw)+65536)&(tw-1))))
 if((px>>>24)<86)continue}
 let fog:f32=f32(1)/( f32(1)+d*d*density),lum=base
 if(lit==0){
 if(light!=0){dx=f32(x)-w*.5;let r=(dx*dx+dy*dy)/(h*h)
 lum+=max<f32>(0,f32(1)-r*8)*f32(2.1)/( f32(1)+d*d*.038)}
 lum+=pulse*2.8/(f32(1)+d*.15)}
 store<f32>(zbuf+id,iz)
 let k=lum*fog,inv:f32=1-fog
 let rr=i32(min<f32>(255,f32(px&255)*cr*k+fr*inv)),gg=i32(min<f32>(255,f32(px>>8&255)*cg*k+fg*inv)),bb=i32(min<f32>(255,f32(px>>16&255)*cb*k+fb*inv))
 store<i32>(buffer+id,0xff000000|bb<<16|gg<<8|rr)
 }}
}
