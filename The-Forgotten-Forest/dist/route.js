import {Game,dist} from './game.js'
import {endings} from './story.js'
export function route(g){
 let {p,target:t}=g;if(!t)return []
 let q=[],seen=new Set()
 for(let dx of [0,-1,1])for(let dz of [0,-1,1]){
 let x=Math.round(p.x)+dx,z=Math.round(p.z)+dz
 if(!g.block(x,z,.4)&&g.clear(p,{x,z}))q.push({x,z})}
 for(let i=0;i<q.length;i++){
 let a=q[i]
 if(dist(a.x,a.z,t)<(g.goal[2]==='ladder'?3.45:1.6)&&g.clear(a,t)){
 let path=[t];while(a){path.unshift(a);a=a.prev}return path}
 for(let [dx,dz] of [[0,-1],[-1,0],[1,0],[0,1]]){
 let x=a.x+dx,z=a.z+dz,id=x*256+z
 if(seen.has(id))continue
 seen.add(id);if(!g.block(x,z,.41)&&!g.block(x-dx*.5,z-dz*.5,.4))q.push({x,z,prev:a})}
 }return []
}
export function puzzleInput(q,n){
 if(q.lights){q.state??=q.initial.slice();q.state=q.state.map((v,i)=>Math.abs(i-n)<=1?!v:v);return q.state.every(Boolean)?1:0}
 q.input=(q.input||'')+n
 if(q.input===q.answer)return 1
 if(q.input.length===q.answer.length){q.input='';return -1}
 return 0
}
export function advance(g,emit){
 if(g.goal||g.L===9)throw Error('No chapter transition here')
 let next=new Game(g.L+1,g.diff,null,emit)
 next.items=g.items.slice();next.log=g.log.slice();next.p.third=g.p.third;next.p.light=g.p.light;next.elapsed=g.elapsed;next.flags=g.flags.slice()
 return next
}
export function finish(g,i){
 if(g.L!==9||g.goal||!endings[i])throw Error('Final console required')
 return endings[i]
}
