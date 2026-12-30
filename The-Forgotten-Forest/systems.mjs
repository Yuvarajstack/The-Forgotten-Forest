import assert from 'node:assert/strict'
import {Game,challenge,dist} from './dist/game.js'
import {chapters} from './dist/story.js'
import {puzzleInput,route} from './dist/route.js'
let events=[],emit=(name,v)=>events.push(name)
let g=new Game(0,1,null,emit),p=g.p
g.update(.02,{jump:true});assert(p.y>.08)
for(let i=0;i<60;i++)g.update(.02,{})
assert.equal(p.y,0);g.update(.02,{crouch:true});assert(p.crouch)
g.update(.03,{sprint:true,forward:1});assert(p.energy<100&&p.running)
g.interact();assert.equal(g.step,0)
g.damage(43);g.heal();assert.equal(p.health,100)
g.lock=0;g.damage(150);assert.equal(events.at(-1),'dead')
g=new Game(3,1,null,emit);p=g.p
let e=g.enemies[0]
Object.assign(e,{x:0,z:47,yaw:Math.PI})
g.update(.02);assert.equal(e.state,'chase')
g.burst();assert(e.stun);assert.equal(p.charge,2)
g.reload();assert.equal(p.charge,3)
g.pulse=0;p.charge=0;p.cells=0;g.enemies=[];for(let j=0;j<500;j++)g.update(.02)
assert.equal(p.charge,1)
let o=g.traps[0];Object.assign(p,{x:o.x,z:o.z});g.update(.02,{crouch:true});assert(!o.spent)
g.update(.02);assert(o.spent&&p.health<100)
g=new Game(1);assert(g.block(15,-10));assert(g.block(0,-17));g.step=4;assert(!g.block(15,-10))
g=new Game(5);assert(g.block(19,5));g.step=2;assert(!g.block(19,5));assert(g.block(19,-17))
g=new Game(2);assert(!g.changed);g.step=2;assert(g.changed)
g=new Game(9);g.step=3;g.nextTarget();g.wakeGuardian();Object.assign(g.p,g.target);g.interact();assert.equal(g.step,3);g.burst();g.interact();assert.equal(g.step,4)
for(let c of chapters)for(let step of c.steps)if(step[7]){
 let p=challenge(step,false);if(p.lights)continue
 let bad=p.answer.split('').map(Number)
 bad[0]=(bad[0]+1)%p.keys.length
 let r;for(let i of bad)r=puzzleInput(p,i)
 assert.equal(r,-1);assert.equal(p.input,'')
}
console.log('PASS: jump, land, crouch, sprint, range, heal, death, chase, stun, reload, recovery, traps, gates, flood, village, guardian and wrong inputs.')
