import {Canvas,Image,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import {World} from './dist/world.js'
import {Game} from './dist/game.js'
globalThis.Image=class{set src(v){this.promise=loadImage('dist/'+v)}decode(){return this.promise.then(o=>Object.assign(this,{width:o.width,height:o.height,el:o}))}}
const cover=await loadImage('dist/forest.webp')
globalThis.document={createElement:()=>{let el=new Canvas(32,32),ctx=el.getContext('2d'),orig=ctx.drawImage.bind(ctx);ctx.drawImage=(o,...a)=>orig(o.el||o,...a);return el},getElementById:()=>cover}
globalThis.innerWidth=1280;globalThis.innerHeight=720
let world=new World,can=new Canvas(100,100)
let orig=can.getContext.bind(can);can.getContext=(type)=>type==='2d'?orig(type):null
globalThis.fetch=async()=>({arrayBuffer:()=>fs.readFileSync('dist/tri.wasm')})
await world.init(can,1)
for(let i=0;i<10;i++){
 let g=new Game(i);world.build(g)
 let t=performance.now()
 for(let j=0;j<5;j++){g.update(.02,{forward:1});world.draw()}
 console.log(i,Math.round((performance.now()-t)/5))
 fs.writeFileSync('/tmp/scene'+i+'.jpg',can.toBuffer('image/jpeg'))
 for(let n=0;n<g.c.steps.length;n++){
 g.step=n;g.nextTarget();let a=g.target
 g.p.x=a.x;g.p.z=a.z+3.5;g.p.y=g.floor(g.p.x,g.p.z);g.p.yaw=0;g.p.pitch=-.17;world.draw()
 if(n===g.c.steps.length-1||g.goal[2]==='ladder')fs.writeFileSync('/tmp/obj'+i+'-'+n+'.jpg',can.toBuffer('image/jpeg'))
 }
}
