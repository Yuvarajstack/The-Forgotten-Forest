import assert from 'node:assert/strict'
import {Game,dist,challenge} from './dist/game.js'
import {route,puzzleInput,advance,finish} from './dist/route.js'
import {chapters} from './dist/story.js'
for(let mode=0;mode<3;mode++){
 let g,beats=0,puzzles=0,deaths=0
 function emit(e,q){
 if(e==='dead')deaths++
 if(e==='done')beats++
 if(e==='puzzle'){
 puzzles++
 let sequence=q.lights?[0,2,3].filter(i=>i<q.keys.length):q.answer.split('').map(Number)
 let result=0;for(let i of sequence){result=puzzleInput(q,i);if(result===1)break}
 assert.equal(result,1);g.complete()
 }}
 g=new Game(0,mode,null,emit)
 for(let L=0;L<10;L++){
 assert.equal(g.L,L)
 while(g.goal){
 let step=g.step,path=route(g),p=g.p
 assert(path.length,'no path '+L+' '+step)
 for(let a of path){
 let n=0
 while(dist(p.x,p.z,a)>.18){
 if(++n>80)throw Error('stuck '+[L,step,p.x,p.z,a.x,a.z])
 p.yaw=Math.atan2(a.x-p.x,p.z-a.z)
 if(g.enemies.some(e=>dist(p.x,p.z,e)<5&&!e.stun)&&g.pulse<=0){if(!p.charge&&p.cells)g.reload();else if(p.charge)g.burst()}
 if(p.health<55&&p.meds)g.heal()
 g.update(1/40,{forward:1,sprint:true,crouch:g.traps.some(o=>dist(p.x,p.z,o)<1.45)})
 }
 if(g.nearby()?.main&&dist(p.x,p.z,g.target)<(g.goal[2]==='ladder'?3.5:1.75))break
 }
 if(g.goal[2]==='core'&&!g.enemies[0].stun){if(!p.charge&&p.cells)g.reload();while(g.pulse>.1||!p.charge){if(p.health<65&&p.meds)g.heal();g.update(.025)}g.burst()}
 g.interact()
 if(g.p.climb)for(let i=0;i<42;i++)g.update(.025)
 assert.equal(g.step,step+1,'interact '+[L,step,p.x,p.z])
 let save=g.snapshot(),copy=new Game(L,mode,JSON.parse(JSON.stringify(save)),emit)
 assert.equal(copy.step,g.step);assert.deepEqual(copy.items,g.items)
 if(g.goal)assert(route(copy).length)
 }
 console.log('✓',mode,L+1,g.c.title,Math.round(g.p.health),Math.round(g.time))
 if(L<9)g=advance(g,emit)
 }
 assert.equal(beats,48);assert.equal(deaths,0)
 for(let i=0;i<3;i++)console.log(finish(g,i)[0])
 console.log({beats,puzzles,deaths})
}

