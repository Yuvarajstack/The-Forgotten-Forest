import {chapters,dossiers,endings} from './story.js'
import {Game,clamp,dist} from './game.js'
import {route,puzzleInput,advance,finish} from './route.js'
import {World} from './world.js'
import {Sound} from './sound.js'
const $=id=>document.getElementById(id),screen=$('screen'),hud=$('hud'),canvas=$('world'),fx=$('fx').getContext('2d')
let db={cfg:{volume:70,music:48,quality:1,diff:1,voice:true,mute:false,sens:50},unlock:0,awards:[],wins:[],save:null}
try{Object.assign(db,JSON.parse(localStorage.getItem('canopy-1')||'{}'))}catch{}
let cfg=db.cfg,snd=new Sound(cfg),game,world,mode='menu',returnMode='menu',busy=false,touch=matchMedia('(pointer:coarse)').matches,keys={},stick={x:0,y:0},run=false,low=false,jump=false,drag,joystick,question,msgTime=0,sel=0,previous=0,frame=0,init,focusNav=true,routeLine=[]
let cinema=0
let pad=n=>String(n).padStart(2,'0'),esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const icons={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 trophy:'M6 4h12v6a6 6 0 0 1-12 0zM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 16v4M7 21h10',
 bag:'M5 21V9a7 6 0 0 1 14 0v12zM9 4V2h6v2M8 20v-7h8v7M8 10h8',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17M15 5v17',
 pause:'M8 5v14m8-14v14',cam:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
}
let icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
let tool=(id,k,title)=>'<button class="icon" data-act="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(k)+'</button>'
let btn=(id,label,style='',off=false)=>'<button data-act="'+id+'" class="btn '+style+'" '+(off?'disabled':'')+'>'+label+'</button>'
function toast(text){$('toast').innerText=text;msgTime=performance.now()+3100}
function store(){try{localStorage.setItem('canopy-1',JSON.stringify(db))}catch{toast('Storage unavailable • checkpoints last this session')}}
function save(){db.save=game.snapshot();store()}
function award(name){if(!db.awards.includes(name)){db.awards.push(name);store();toast('Achievement  /  '+name)}}
function resetKeys(){keys={};stick={x:0,y:0};run=low=jump=false;drag=joystick=null;$('joy').firstChild.style.transform='';document.querySelectorAll('#pad button').forEach(b=>b.classList.remove('on'))}
function state(m){
 mode=m;document.body.dataset.mode=m;hud.hidden=m!=='play'
 if(m!=='play'){resetKeys();if(document.pointerLockElement)document.exitPointerLock()}
 screen.innerHTML=''
}
function menu(){
 state('menu');snd.stopVoice();snd.under=false;snd.apply();if(snd.rain)snd.rain.gain.value=0
 document.body.classList.remove('game');canvas.hidden=true
 screen.innerHTML='<div id="title"><h1><em>THE</em><span>FORGOTTEN</span><span>FOREST</span></h1><div id="sub">10 LEVELS OF FEAR</div><nav>'+
 [['new','New Game'],['continue','Continue'+(db.save?'<small>LV. '+pad(db.save.L+1)+'</small>':'')],['levels','Level Selection'],['settings','Settings'],['credits','Credits'],['exit','Exit']].map(([id,t])=>'<button data-act="'+id+'" '+(id==='continue'&&!db.save?'disabled':'')+'>'+t+'</button>').join('')+
 '</nav></div><div id="quick">'+tool('sound',cfg.mute?'mute':'sound',cfg.mute?'Unmute':'Mute')+(document.fullscreenEnabled?tool('full','full','Fullscreen'):'')+'</div><footer><span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>Enter</kbd> Select</span><button data-act="awards">'+icon('trophy')+' Achievements</button></footer>'
 let opts=nav();opts.forEach((b,i)=>b.onpointerenter=()=>select(i));select(db.save?1:0)
}
const nav=()=>[...document.querySelectorAll('nav button:enabled')]
function select(i){let opts=nav();sel=(i+opts.length)%opts.length;opts.forEach((b,j)=>b.classList.toggle('sel',j===sel))}
function panel(m,tag,title,html,wide=false){
 state(m);screen.innerHTML='<div class="veil"><div class="panel '+(wide?'wide':'')+'"><small>'+tag+'</small><h2>'+title+'</h2>'+html+'</div></div>'
}
const back=()=>btn('back','Back')
function settings(){
 let row=(key,labels)=>'<div class="row">'+labels.map((s,i)=>btn(key+i,s,cfg[key]===i?'active':'')).join('')+'</div>'
 let slider=(k,title)=>'<label class="row"><span>'+title+'</span><input type="range" min="0" max="100" data-key="'+k+'" value="'+cfg[k]+'"></label>'
 panel('settings','Options','Settings','<small>Difficulty</small>'+row('diff',['Easy','Normal','Hard'])+'<p>Difficulty changes supplies, detection range, damage and puzzle rules. Supply changes begin next level.</p><small>Graphics</small>'+row('quality',['Low','Balanced','High'])+slider('sens','Look speed')+slider('volume','Master volume')+slider('music','Music')+'<div class="row">'+btn('sound','Audio '+(cfg.mute?'off':'on'))+btn('voice','Voices '+(cfg.voice?'on':'off'))+'</div>'+btn('touch','Touch controls '+(touch?'on':'off'))+back())
}
function describe(){
 return '<p>Move with WASD, look with the mouse or arrow keys. Click the scene to capture the mouse, or drag to look. Follow amber diamonds. Use M for a route through doors.</p><p>Shift runs, Space jumps and Ctrl crouches. Jump or crouch past red tripwires. E interacts. F toggles light, Q fires a stun pulse and R reloads. H heals. V changes view. Tab opens your pack. Esc pauses.</p><p>On touchscreens use the left stick and drag the scene to look. Run and Duck toggle. Open the pack for healing and reloads.</p>'
}
function pause(){
 panel('pause','Level '+pad(game.L+1)+'  /  '+game.c.place,'Paused',btn('resume','Resume','primary')+btn('restart','Restart checkpoint')+btn('controls','Controls')+btn('settings','Settings')+btn('home','Main menu'))
}
function play(){
 state('play');snd.stopVoice();previous=performance.now()
 document.body.classList.add('game');canvas.hidden=false
 $('chapter').textContent=pad(game.L+1)+'  /  '+game.c.title
 $('task').textContent=game.goal[3]
 $('tools').innerHTML=tool('cam','cam','Change camera · V')+tool('bag','bag','Inventory · Tab')+tool('map','map','Map · M')+tool('pause','pause','Pause · Esc')
 $('pad').innerHTML=['Run','Duck','Jump','Light','Pulse','Use'].map(k=>'<button data-act="'+k+'">'+k+'</button>').join('')
 $('prompt').innerHTML='';$('danger').textContent=''
 if(game.time===0)game.lock=Math.max(game.lock,1.25)
}
async function start(L,loaded=null,carry=false){
 if(busy)return
 busy=true;let last=game
 panel('load','Level '+pad(L+1),chapters[L].title,'<p>Entering '+chapters[L].place+'…</p>')
 try{
 if(!world){world=new World;await $('cover').decode();await world.init(canvas,cfg.quality)}
 game=carry?advance(last,emit):new Game(L,cfg.diff,loaded,emit)
 world.build(game);world.draw()
 if(!loaded)save()
 play();toast(game.L===0&&!game.step?(touch?'Move with the stick • drag to look • tap Use':'WASD to move • Click to look • E to interact'):game.c.place+'  /  '+(loaded?'Checkpoint restored':'Checkpoint saved'))
 }catch(e){console.error(e);world=null;panel('error','Load error','Trail interrupted','<p>'+esc(e.message)+'</p>'+btn('home','Main menu'))}
 finally{busy=false}
}
function inventory(){
 let p=game.p
 panel('bag','Field kit  /  '+Math.ceil(p.health)+' HP','Backpack','<div class="row">'+btn('heal','First aid × '+p.meds,'',!p.meds||p.health>=100)+btn('reload','Reload × '+p.cells,'',!game.hasLight||p.charge===3||!p.cells)+'</div>'+btn('resume','Return','primary')+'<h3>Evidence</h3><p>'+(game.items.join('  •  ')||'No items yet.')+'</p><h3>Field journal</h3>'+game.log.slice().reverse().map(([s,t])=>'<small>'+s+'</small><p>'+t+'</p>').join('')+'<h3>Contacts</h3>'+[...new Set(['Eli',...game.log.map(a=>a[0])])].map(k=>'<p>'+dossiers[k]+'</p>').join(''),true)
}
function map(){
 panel('map','North up  /  '+game.c.place,'Trail map','<canvas id="map" width="500" height="570"></canvas><p>White marks your position. Follow the dotted line to the amber objective. Red marks danger. Green marks supplies.</p>'+btn('resume','Return'))
 let a=$('map').getContext('2d'),g=game,p=g.p
 a.translate(250,285);a.scale(5,5)
 function rect(x,z,w,d,col){a.fillStyle=col;a.fillRect(x-w/2,z-d/2,w,d)}
 rect(0,0,100,114,'#192f2b')
 for(let x=-50;x<=50;x+=10)rect(x,0,.14,114,'#2f4940')
 for(let z=-50;z<=50;z+=10)rect(0,z,100,.14,'#2f4940')
 if(g.c.river){rect(0,g.c.river,99,g.c.flood?44:14,'#39667a');rect(g.c.bridge,g.c.flood?19:-16,3.8,g.c.flood?18:15,'#998b68')}
 for(let o of g.obstacles)if(o.bottom<1&&!(o.gate&&g.gate))rect(o.x,o.z,Math.max(.74,o.w),Math.max(.74,o.d),o.kind==='tree'?'#365443':'#92a59b')
 for(let o of g.traps)if(!o.spent)rect(o.x,o.z,1.4,1.4,'#f05d48')
 for(let o of g.enemies)rect(o.x,o.z,2.5,2.5,'#f55c43')
 for(let o of g.loot)if(!g.collected.includes(o.id))rect(o.x,o.z,1.8,1.8,'#57e795')
 if(g.side){a.beginPath();a.arc(g.side.x,g.side.z,2.52,0,Math.PI*2);a.strokeStyle='#9bffce';a.lineWidth=.61;a.stroke()}
 let t=g.target
 a.strokeStyle='#ffca83';a.lineWidth=.58;a.setLineDash([1,1]);a.beginPath();a.moveTo(p.x,p.z)
 for(let o of route(g))a.lineTo(o.x,o.z)
 a.stroke();rect(t.x,t.z,3.2,3.2,'#ffab54')
 a.translate(p.x,p.z);a.rotate(p.yaw);a.beginPath();a.moveTo(0,-3);a.lineTo(2,2);a.lineTo(0,1);a.lineTo(-2,2);a.fillStyle='#fff';a.fill()
}
function puzzle(){
 let q=question,seq=q.input||'',lamps=q.state||q.initial
 panel('puzzle','Mechanism  /  '+game.c.place,q.title,'<p>'+q.hint+'</p><h3>'+(q.lights?lamps.map(v=>v?'●':'○').join('　'):Array.from(q.answer,(_,i)=>seq[i]!==undefined?q.keys[seq[i]]:'_').join('　'))+'</h3><div class="row">'+q.keys.map((s,i)=>btn('key'+i,s,q.lights&&lamps[i]?'active':'')).join('')+'</div><div class="row">'+btn('clear','Reset')+btn('resume','Step back')+'</div>')
}
function emit(e,value){
 snd.fx(e,value)
 if(e==='bonus'){toast('Cache recovered • extra first aid and cell');return}
 if(e==='shock'){snd.noise(160,1.4,.7);snd.tone(130,.28,.75,27);return}
 if(e==='dead'){panel('dead','Signal lost','Taken by the forest','<p>Stay low, turn off the flashlight or use a pulse to stun a pursuer.</p>'+btn('restart','Restart checkpoint','primary')+btn('home','Main menu'));return}
 if(e==='puzzle'){question=value;puzzle();return}
 if(e==='done'){
 let g=game,final=!g.goal
 if(!final)save()
 else {db.unlock=Math.max(db.unlock,Math.min(g.L+1,9));store()}
 if(g.L===0&&final)award('Stranger in the frame')
 if(g.L===3&&final)award('Out of sight')
 if(g.L===5&&g.step===4)award('Lifeline')
 if(g.L===8&&final)award('Into the heart')
 snd.voice(value[4],value[5])
 panel('story',final?'Level '+pad(g.L+1)+' complete':'Objective '+pad(g.step)+'  /  '+pad(g.c.steps.length),value[4],'<p>“'+value[5]+'”</p>'+(value[6]?'<p><small>Collected</small>　'+value[6]+'</p>':'')+btn('next',final?(g.L===9?'Open the console':'Enter '+chapters[g.L+1].title):'Continue','primary'))
 return
 }
 if(e==='event'&&value.startsWith('A voice'))snd.voice('Whisper','Eli. Right behind you.')
 if(e==='toast'||e==='event'||e==='collect')toast(value)
}
function next(){
 if(game.goal){play();return}
 if(game.L<9){snd.stopVoice();start(game.L+1,null,true);return}
 panel('choice','Core Zero','One last signal',btn('end0','Broadcast the archive and run')+btn('end1','Stay connected to your brother')+btn('socket','Inspect the third socket'))
}
function ending(i){
 let [tag,title,body]=finish(game,i)
 if(!db.wins.includes(i))db.wins.push(i)
 award(title);store();snd.voice('Eli',body)
 let film=new Game([0,3,4][i])
 film.p.light=false;film.p.third=false;film.step=0;film.rain=0
 if(i===0){film.p.x=10;film.p.z=-20;film.p.yaw=.14;film.p.pitch=.035;film.time=384}
 if(i===1){film.p.x=1;film.p.z=46;film.p.yaw=-.32;Object.assign(film.enemies[0],{x:1,z:42,yaw:Math.PI})}
 if(i===2){film.p.x=1;film.p.z=25;film.p.yaw=-.24;film.step=2;film.nextTarget();film.p.light=true}
 world.build(film);cinema=0
 document.body.dataset.outcome=i;panel('ending',tag+'  /  '+db.wins.length+' of 3',title,'<p>'+body+'</p>'+btn('choice','Return to the final choice')+btn('home','Main menu','primary'))
}
function action(id){
 if(busy)return
 snd.enable()
 if(id==='new'&&db.save)return panel('new','New game','Start again?','<p>This replaces your active checkpoint. Chapters and achievements stay unlocked.</p>'+btn('start','Start new game','primary')+btn('home','Cancel'))
 if(id==='new'||id==='start')return start(0)
 if(id==='continue'||id==='restart')return start(db.save.L,db.save)
 if(id==='levels')return panel('levels','Campaign  /  '+(db.unlock+1)+' of 10 unlocked','Level selection','<div class="grid">'+chapters.map((c,i)=>btn('level'+i,'<small>'+pad(i+1)+'</small>'+c.title,'',i>db.unlock)).join('')+'</div><p>Starting a level replaces your checkpoint.</p>'+btn('home','Back'),true)
 if(/^level\d/.test(id))return start(+id.slice(5))
 if(id==='settings'){returnMode=mode;return settings()}
 if(id==='controls'){returnMode='pause';return panel('controls','Field guide','Controls',describe()+back(),true)}
 if(id==='credits')return panel('credits','The Forgotten Forest','Credits','<p>An original survival mystery built for Sharukh Ahmed with OpenAI Codex and Three.js.</p><p>Original artwork and score generated with OpenAI. Voices use your browser’s speech engine. Barlow Condensed and Manrope are used under the SIL Open Font License.</p>'+btn('guide','Controls')+btn('home','Back'))
 if(id==='guide'){returnMode='menu';return panel('controls','Field guide','Controls',describe()+back(),true)}
 if(id==='awards')return panel('awards','Records  /  '+db.awards.length+' of 7','Achievements',['Stranger in the frame','Out of sight','Lifeline','Into the heart',...endings.map(e=>e[1])].map((t,i)=>'<p><small>'+(db.awards.includes(t)?'◆ Earned':'◇ Locked')+'</small>　'+(i>=4&&!db.awards.includes(t)?'Ending '+(i-3):t)+'</p>').join('')+btn('home','Back'))
 if(id==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>toast('Fullscreen unavailable here'));return}
 if(id==='exit'){state('exit');snd.music.pause();snd.forest.pause();snd.ac?.suspend();return panel('exit','Session ended','The Forgotten Forest','<p>You can close this tab. Your checkpoint is stored in this browser.</p>'+btn('home','Return to title'))}
 if(id==='sound'||id==='voice'||id==='touch'||/^(diff|quality)\d/.test(id)){
 if(id==='sound'){cfg.mute=!cfg.mute;snd.enable()}
 if(id==='voice'){cfg.voice=!cfg.voice;snd.stopVoice()}
 if(id==='touch'){touch=!touch;document.body.classList.toggle('touch',touch)}
 if(id.startsWith('diff')){cfg.diff=+id.at(-1);if(game)game.diff=cfg.diff}
 if(id.startsWith('quality')){cfg.quality=+id.at(-1);if(world){world.quality=cfg.quality;world.resize()}}
 store();let scroll=screen.querySelector('.panel')?.scrollTop
 if(mode==='settings'){settings();screen.querySelector('.panel').scrollTop=scroll}else menu();return}
 if(id==='home')return menu()
 if(id==='back')return returnMode==='pause'?pause():menu()
 if(id==='pause')return pause()
 if(id==='resume')return play()
 if(id==='next'||id==='choice')return next()
 if(id==='socket')return panel('socket','Observation port','Behind the glass','<p>The socket accepts the watch you recovered. A switch inside is marked “End trial”.</p>'+btn('end2','Use the watch and end the trial','primary')+btn('choice','Return'))
 if(id.startsWith('end'))return ending(+id.at(-1))
 if(id==='map')return map()
 if(id==='bag')return inventory()
 if(id==='heal'||id==='reload'){game[id]();if(mode==='bag')inventory();return}
 if(id.startsWith('key')){
 let i=+id.slice(3);snd.tone(285+i*72);let r=puzzleInput(question,i)
 if(r===1){game.complete();return}
 if(r===-1){toast('Sequence rejected • try again');snd.tone(84)}
 puzzle();return}
 if(id==='clear'){question.input='';question.state=null;return puzzle()}
 if(mode!=='play')return
 let p=game.p
 if(id==='cam')p.third=!p.third
 if(id==='Run'||id==='Duck'){if(id==='Run'){run=!run;low=false}else{low=!low;run=false}
 for(let [k,v] of [['Run',run],['Duck',low]])document.querySelector('[data-act="'+k+'"]').classList.toggle('on',v)}
 if(id==='Light'){if(game.hasLight){p.light=!p.light;snd.tone(845,.08,.1)}else toast('Find the flashlight first')}
 if(id==='Use'&&!p.climb)game.interact()
 if(id==='Pulse')game.burst()
 if(id==='Jump')jump=true
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(b&&!b.disabled){action(b.dataset.act);return}
 if(mode==='play'&&e.target===canvas&&!touch&&!document.pointerLockElement)try{canvas.requestPointerLock()?.catch(()=>toast('Drag to look around'))}catch{}
})
document.oninput=e=>{let k=e.target.dataset.key;if(k){cfg[k]=+e.target.value;store();snd.apply()}}
document.onkeydown=e=>{
 let k=e.code
 if(mode==='menu'&&['ArrowDown','ArrowUp','Enter'].includes(k)){
 e.preventDefault();if(k==='Enter'){if(!e.repeat)(document.activeElement?.closest('button')||nav()[sel]).click()}else select(sel+(k==='ArrowDown'?1:-1));return}
 if(e.repeat&&mode!=='play')return
 if(mode==='play'){
 if(k==='Tab'||k==='Space'||k.startsWith('Arrow')||k==='ControlLeft')e.preventDefault()
 keys[k]=1
 if(e.repeat)return
 let id={KeyV:'cam',KeyM:'map',KeyE:'Use',KeyF:'Light',KeyQ:'Pulse',KeyR:'reload',KeyH:'heal',Space:'Jump',Tab:'bag',Escape:'pause',KeyP:'pause'}[k]
 if(id){e.preventDefault();action(id)}
 }else if(k==='Escape'||mode==='map'&&k==='KeyM'||mode==='bag'&&k==='Tab'){
 e.preventDefault()
 if(['bag','pause','map','puzzle'].includes(mode))play()
 else if(['settings','controls'].includes(mode))action('back')
 else if(['new','levels','credits','awards','exit'].includes(mode))action('home')
 }else if(mode==='story'&&['Enter','KeyE','Space'].includes(k)){e.preventDefault();next()}
}
document.onkeyup=e=>delete keys[e.code]
function look(dx,dy){
 let p=game.p,r=.001+cfg.sens*.000042
 p.yaw+=dx*r;p.pitch=clamp(p.pitch-dy*r,-1.29,1.24)
}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play')pause()})
document.addEventListener('mousemove',e=>{if(mode==='play'&&document.pointerLockElement===canvas)look(e.movementX,e.movementY)})
canvas.onpointerdown=e=>{if(mode!=='play')return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!document.pointerLockElement&&mode==='play'&&drag?.id===e.pointerId){let m=e.pointerType==='touch'?2:1.6;look((e.clientX-drag.x)*m,(e.clientY-drag.y)*m);drag.x=e.clientX;drag.y=e.clientY}}
canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null}
let joy=$('joy')
function joystickMove(e){
 if(e.pointerId!==joystick)return
 let r=joy.getBoundingClientRect(),d=r.width*.34,x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,len=Math.max(d,Math.hypot(x,y))
 stick.x=x/len;stick.y=-y/len
 joy.firstChild.style.transform='translate('+stick.x*d+'px,'+(-stick.y*d)+'px)'
}
joy.onpointerdown=e=>{joystick=e.pointerId;joy.setPointerCapture(joystick);joystickMove(e)}
joy.onpointermove=joystickMove
joy.onpointercancel=joy.onpointerup=e=>{if(e.pointerId===joystick){stick.x=stick.y=0;joy.firstChild.style.transform='';joystick=null}}
window.onblur=()=>{if(mode==='play')pause()}
document.onvisibilitychange=()=>{if(document.hidden){if(mode==='play')pause();snd.music.pause();snd.forest.pause();snd.ac?.suspend()}}
const sparks=Array.from({length:140},()=>[Math.random(),Math.random(),.4+Math.random(),Math.random()*6])
function effects(t){
 const w=fx.canvas.width,h=fx.canvas.height
 fx.clearRect(0,0,w,h)
 if(mode==='play'&&game.rain&&!game.c.under&&!game.home(game.p.x,game.p.z)){
 fx.strokeStyle='#d7faff5e';fx.beginPath()
 for(let [x,y,r] of sparks){let a=(x*w+w-t*63*r%w)%w,b=(y*h+t*790*r)%h;fx.moveTo(a,b);fx.lineTo(a-3,b+24*r)}
 fx.stroke()
 }else if(mode==='menu'||mode==='play'&&!game.c.lab){
 for(let [x,y,r,n] of sparks.slice(0,mode==='menu'?57:28)){
 let a=(x*w+Math.sin(n+t*.42)*19),b=(y*h+h-t*8*r%h)%h
 fx.fillStyle='rgba(255,177,80,'+(.36+Math.sin(n+t*1.2)*.33)+')'
 fx.fillRect(a,b,r*1.6,r*1.6)
 }}
 if(mode==='play'&&game.hit){fx.fillStyle='rgba(171,22,9,'+game.hit*.62+')';fx.fillRect(0,0,w,h)}
}
function updateHUD(){
 let p=game.p,m=world.marker(),o=game.nearby()
 $('hp').textContent=Math.ceil(p.health)+' HP   /   '+Math.ceil(p.energy)+' STA'
 $('health').style.width=p.health+'%';$('energy').style.width=p.energy+'%'
 $('ammo').textContent=game.hasLight?(p.light?'Light on':'Light off')+'   /   '+('◆'.repeat(p.charge)+'◇'.repeat(3-p.charge))+'  '+p.cells+' cells':''
 let target=$('target');target.style.display=m&&!o?.main?'block':'none'
 if(m){target.style.left=m[0]*100+'%';target.style.top=m[1]*100+'%';target.textContent=m[2]+' m'}
 let text=o?(touch?'Use':'[ E ]')+'   '+(o.name||o.type):''
 if(game.goal?.[2]==='core'&&o?.main)text=game.enemies[0].stun?(touch?'Use':'[ E ]')+' Seal now  •  '+game.enemies[0].stun.toFixed(1)+' s':!p.charge?(p.cells?(touch?'Open pack to reload':'[ R ] Reload'):'Evade until pulse recovers'):(touch?'Pulse':'[ Q ] Pulse')+' then seal the core'
 if(game.side)$('task').textContent=game.goal[3]+'  ·  Cache '+Math.ceil(game.sideEnd-game.time)+'s (M)'
 else if($('task').textContent!==game.goal[3])$('task').textContent=game.goal[3]
 if(!text&&game.traps.some(a=>!a.spent&&dist(p.x,p.z,a)<4.2))text='Tripwire • crouch or jump'
 if(!text&&game.L===5&&game.step===2&&p.z< -13&&Math.abs(p.x-19)>2.5)text='Swim east to the service ladder'
 $('prompt').innerText=text
 let danger=game.enemies.some(e=>e.state==='chase'&&!e.stun),hunt=game.enemies.some(e=>['investigate','search'].includes(e.state))
 $('danger').textContent=danger?(touch?'Detected • Pulse':'Detected • Q pulse'):hunt?'Searching':''
 if(game.wave<1.3&&game.step===3&&game.L>=8&&game.enemies.some(e=>e.type==='Guardian'&&dist(p.x,p.z,e)<13&&!e.stun))$('danger').innerText='Shockwave  '+game.wave.toFixed(1)+'s  •  Jump'
 snd.tick(game,danger)
}
function resize(){fx.canvas.width=innerWidth;fx.canvas.height=innerHeight;world?.resize()}
window.onresize=resize;resize();document.body.classList.toggle('touch',touch);menu()
function loop(ts){
 requestAnimationFrame(loop)
 let dt=clamp((ts-previous)*.001,.0001,world?.cpu?.32:.12);previous=ts
 if(ts>msgTime&&$('toast').textContent)$('toast').textContent=''
 if(mode==='play'){
 let k=name=>Number(!!keys[name]),p=game.p
 p.yaw+=(k('ArrowRight')-k('ArrowLeft'))*dt*2.13;p.pitch=clamp(p.pitch+(k('ArrowUp')-k('ArrowDown'))*dt*1.6,-1.29,1.24)
 let input={forward:k('KeyW')-k('KeyS')+stick.y,right:k('KeyD')-k('KeyA')+stick.x,sprint:run||k('ShiftLeft')||k('ShiftRight'),crouch:low||k('ControlLeft')||k('ControlRight')||k('KeyC'),jump}
 for(let n=Math.ceil(dt/.031),i=0;i<n&&mode==='play';i++){game.update(dt/n,input);input.jump=false}
 jump=false
 if(mode==='play'){world.draw();updateHUD()}
 }
 if(mode==='ending'&&cinema<14){
 let film=world.g;cinema+=dt;film.time+=dt
 film.p.z-=dt*.095;film.p.yaw+=dt*.008;world.draw()
 }
 effects(ts*.001)
}
requestAnimationFrame(loop)
