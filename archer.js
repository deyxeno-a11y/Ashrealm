import {attacks,attackingPose,warnings} from './melee.js';
import {attributes,hit,showSheet,updateVitals} from './attributes.js';
export default function create(portrait,state,nickname){
 if(!portrait)document.getElementById('arena').innerHTML=`<canvas id="field"></canvas>
<header><div><small id="level">AshRealm</small><h1>Следопыт</h1><div id="vitals"></div><div id="mana" aria-label="Бесконечная мана"></div><div id="bar"><div id="xp"></div></div><button id="back" type="button">‹ Герои</button> <button id="details" type="button">Параметры</button> <span id="sync"></span></div><div id="stats"></div></header>
<div id="wave"></div><div id="loot"></div><div id="notice"></div>
<footer><button class="on" id="auto">Авто ✓</button>
<button class="skill" title="9 стрел широким веером" style="--c:#7ce4b4"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M16 27V4m-4 5 4-5 4 5M16 27 3 10m0 6v-6l6 1M16 27 29 10m-6 1 6-1v6"/></svg></b>Веер стрел<i></i><em></em></button>
<button class="skill" title="Три залпа по 10 стрел" style="--c:#ffc871"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M10 4 4 22m-2-6 2 6 5-3M19 7l-7 21m-2-6 2 6 5-3M29 4l-6 18m-2-6 2 6 5-3"/></svg></b>Дождь стрел<i></i><em></em></button>
<button class="skill" title="Пробивной выстрел сквозь всех врагов на линии" style="--c:#ff9270"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M2 24 29 7l-4 8m4-8-9 1M4 17l9-6M12 25l9-6M3 21l6-4"/></svg></b>Пробой<i></i><em></em></button>
<button id="pause" aria-label="Пауза">Ⅱ</button></footer>
`;
 
'use strict';
const $=id=>document.getElementById(id),canvas=portrait||$('field'),bg=document.createElement('canvas'),buttons=[...document.querySelectorAll('.skill')];
let c=canvas.getContext('2d'),W,H,X,Y,S,ratio,seed=17;
const pi=Math.PI,tau=2*pi,rand=Math.random,R=n=>rand()*n,cr=()=>((seed=seed*16807%2147483647)/2147483647);
function path(p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function poly(p,col){path(p);c.fillStyle=col;c.fill()}
function line(p,col,w=1){path(p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function ring(x,y,r,col,w=1,a=0,b=tau){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function glow(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function at(x,y,a=0,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)}
function end(){c.restore()}
function rune(r,n,col){
 for(let i=0;i<n;i++){at(0,0,i*tau/n);c.translate(0,-r);
 line([-4,5,0,-6,4,5],col,1.4);
 line(i%3===0?[-5,0,5,0]:i%3===1?[0,-3,0,7]:[-5,-5,5,5],col,1.1);end()}
}
const torches=[];
function resize(){
 W=innerWidth;H=innerHeight;ratio=Math.min(devicePixelRatio||1,1.7,1900/Math.max(W,H));X=W/2;Y=H*.504;
 S=Math.min(W/750,H/680);if(W<H)S=Math.min(W/535,H/890);
 canvas.width=bg.width=Math.round(W*ratio);canvas.height=bg.height=Math.round(H*ratio);
 c=bg.getContext('2d');c.setTransform(ratio*S,0,0,ratio*S,X*ratio,Y*ratio);
 const w=W/S,h=H/S;seed=234;torches.length=0;
 c.fillStyle='#09111b';c.fillRect(-w,-h,w*2,h*2);
 at(0,0);c.scale(1,.78);
 for(let y=-Math.ceil(h/52)*52;y<h;y+=52)for(let x=-Math.ceil(w/86)*86+(y/52%2)*43;x<w;x+=86){
 const v=15+Math.floor(cr()*10);
 poly([x+2,y+4,x+7,y+1,x+80,y+1,x+85,y+7,x+83,y+49,x+4,y+51],'rgb('+v+','+(v+10)+','+(v+21)+')');
 line([x+4,y+3,x+78,y+2],'#839aba23',1.5);
 if(cr()<.36)line([x+30,y,x+45,y+17,x+41,y+25,x+58,y+35],'#060e1866',1.8)
 }
 for(let i=0;i<14000;i++){let x=(cr()-.5)*w,y=(cr()-.5)*h*1.6;dot(x,y,cr()*2,cr()<.5?'#06091040':'#81b4c114')}
 for(let i=0;i<55;i++)glow((cr()-.5)*w,(cr()-.5)*h,40+cr()*150,i%2?'#03061699':'#376a881a');
 for(const r of [96,108,124,216,238,326,351]){
 ring(0,0,r,'#030711ab',7);ring(0,1,r,'#63738a66',2);ring(0,0,r,'#937a564d',1)}
 rune(227,72,'#9f986274');
 for(let k=0;k<16;k++){at(0,0,k*pi/8);line([0,-128,0,-212],'#060e1899',3);
 poly([-8,-238,0,-264,8,-238,0,-223],'#685744');poly([-4,-238,0,-252,4,-238,0,-230],'#162130');end()}
 for(let k=0;k<40;k++){at(0,0,k*tau/40);line([0,-326,0,-351],'#020610',3);end()}
 end();
 glow(0,0,240,'#3374bb42');
 for(let i=0;i<110;i++){let x=(cr()-.5)*w,y=(cr()-.5)*h;if(Math.hypot(x,y*1.3)<340)continue;
 at(x,y,cr()*.45,cr()*1.7+.3);poly([-15,4,-10,-7,8,-12,16,1,10,9,-11,11],'#070d19');poly([-15,0,-9,-10,7,-15,15,-4,5,3],'#243449');end()}
 for(let side of [-1,1])for(let k of [-1,1]){
 let x=side*Math.min(w*.41,362),y=k*Math.min(189,h*.29);torches.push([x,y-35]);at(x,y);
 glow(0,0,72,'#02040aff');for(let j of [0,-10,-31]){let a=j===-10?13:21;poly([-a,j-9,a,j-9,a,j+5,0,j+12,-a,j+5],'#0a111d');poly([-a,j-9,0,j-17,a,j-9,0,j],'#536177');line([-a,j-8,0,j,a,j-8],'#997759',2)}end()}
 const shade=c.createRadialGradient(0,0,100,0,0,Math.max(350,w*.63,h*.62));shade.addColorStop(0,'#03051000');shade.addColorStop(1,'#02030cee');c.fillStyle=shade;c.fillRect(-w,-h,2*w,2*h);
 c=canvas.getContext('2d');if(paused)draw()
}

let time=0,auto=true,paused=false,kills=0,gold=0,level=1,xp=0,wave=0,left=0,spawnAt=0,nextWave=0,shake=0,banner=0,bonus=0,streak=0,lastKill=-5;
let mobs=[],fx=[],sparks=[],drops=[],feed=[],bolts=[],events=[];
const skills=[2.6,5.6,4.2],ready=[.42,1.5,3.36],colors=['#7ce4b4','#ffc871','#ff9270'],rarity=['#ffc763','#68e2ff','#de92ff','#ff9e42'];
const dist=(a,b={x:0,y:0})=>Math.hypot(a.x-b.x,a.y-b.y);
function say(s){$('notice').textContent=s;banner=time+1.65}
function spawn(boss=false,initial=false){
 const a=R(tau),r=initial?135+R(150):Math.min(385,Math.min(W/S*.46/Math.max(.01,Math.abs(Math.cos(a))),H/S*.39/Math.max(.01,Math.abs(Math.sin(a))))+R(50));
 const types=['hunter','guardian','cultist','frost','necromancer','phantom'];
 const enemyLevel=Math.max(1,level);
 const unlocked=Math.min(types.length,enemyLevel);
 // The current hero level always has a featured enemy; older enemies remain in the mix.
 const featured=types[(enemyLevel-1)%types.length];
 const type=boss?'guardian':rand()<.72?featured:types[Math.floor(R(unlocked))];
 const variant=boss?enemyLevel:type===featured?enemyLevel:1+Math.floor(R(enemyLevel));
 const healthFactor={hunter:.78,guardian:2.5,cultist:.85,frost:1.05,necromancer:1.35,phantom:.9}[type];
 const hp=(boss?1050:65+R(50))*(1+wave*.105)*healthFactor*(1+(variant-1)*.035);
 mobs.push({x:r*Math.cos(a),y:r*Math.sin(a)*.88,hp,max:hp,boss,type,variant,phase:R(tau),v:boss?58:({hunter:115,guardian:39,cultist:52,frost:64,necromancer:47,phantom:96}[type]+R(15)),flash:0,spawnTime:time,teleportAt:time+3+R(2),summonAt:time+7+R(3)})
}
let hp=0,revive=0;
const hero={x:0,y:0};
function start(clear=false){
 if(clear)hp=Math.min(statsNow().health,hp+Math.round(statsNow().health*.10));
 wave++;left=18+Math.min(wave*2,32);nextWave=0;
 if(wave%3===0){spawn(true,true);say('Владыка стаи')}
 for(let i=0;i<15;i++){spawn(false,true);left--}
 spawnAt=time+.32
}
function burst(x,y,color,n=16,power=150){
 for(let i=0;i<n;i++){const a=R(tau),v=R(power)+20,l=.22+R(.51);
 sparks.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),color,l,max:l})}
 if(sparks.length>520)sparks.splice(0,sparks.length-520)
}
function effect(type,x,y,d,color,data={}){
 fx.push({type,x,y,d,t:time,color,...data})
}
const statsNow=()=>attributes('archer',level,bonus,false);
function damage(m,n,col){
 if(!m||m.hp<=0)return;
 const {crit,value}=hit(statsNow(),n,rand());
 m.hp-=value;m.flash=time+.12;
 effect('text',m.x+R(20)-10,m.y-16,.64,crit?'#ffdf8b':col,{value,crit});
 if(m.hp>0)return;
 kills++;streak=time-lastKill<1.6?streak+1:1;lastKill=time;
 burst(m.x,m.y,col,m.boss?65:12);effect('blast',m.x,m.y,.34,col,{r:m.boss?138:38});
 const roll=rand(),tier=m.boss?3:roll<.045?2:roll<.2?1:0;
 drops.push({x:m.x,y:m.y,t:time,tier});
 xp+=m.boss?75:10;
 if(xp>=level*95){xp-=level*95;level++;hp=Math.min(statsNow().health,hp+75);say('Уровень '+level+'  ·  Урон +15%');burst(0,0,'#ffda82',45)}
}
function closest(p,list=mobs){let best=null,d=Infinity;for(const m of list)if(m.hp>0&&dist(p,m)<d){best=m;d=dist(p,m)}return best}
function projectile(tip,angle,kind){
 const speed=kind===2?950:kind===0?630:730;
 bolts.push({...tip,angle,kind,dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,
   color:colors[kind]||'#ffd18d',hit:new Set(),range:540})
}
function releaseSkill(i,tip,target){
 if(i===0){
   for(let k=-4;k<=4;k++)projectile(tip,aim+k*.22,0)
 }else if(i===1){
   // Three staggered volleys. Mark each landing point before impact.
   for(let j=0;j<7;j++)effect('sky',tip.x,tip.y,.48,colors[i],{angle:aim+(j-3)*.095});
   for(let wave=0;wave<3;wave++)events.push({at:time+.22+wave*.32,wave})
 }else{
   projectile(tip,aim,i);
   if(i===2)shake=2.5
 }
}
function launchVolley(wave){
 const targets=mobs.filter(m=>m.hp>0).sort((a,b)=>dist(a,pivot)-dist(b,pivot));
 if(!targets.length)return;
 for(let k=0;k<10;k++){
  const m=targets[(k+wave*10)%targets.length];
  const spread=k<targets.length?6:40;
  const x=m.x+R(spread*2)-spread,y=m.y+R(spread*2)-spread;
  const d=.36+R(.2);
  effect('fall',x,y,d,colors[1]);
  events.push({at:time+d,x,y})
 }
}
function advanceArrows(dt){
 for(const b of bolts){
  const dx=b.dx*dt,dy=b.dy*dt,len=Math.hypot(dx,dy);
  const pierce=b.kind===2;
  // Sweep the segment so even the fastest shaft cannot skip a target.
  let nearest=null,first=Infinity;
  for(const m of mobs){
   if(m.hp<=0||b.hit.has(m))continue;
   const t=Math.max(0,Math.min(1,((m.x-b.x)*dx+(m.y-b.y)*dy)/(len*len||1)));
   if(Math.hypot(m.x-b.x-t*dx,m.y-b.y-t*dy)>(m.boss?34:17)+(pierce?9:0))continue;
   if(pierce){
    b.hit.add(m);damage(m,215,b.color);burst(m.x,m.y,b.color,10,118)
   }else if(t<first){first=t;nearest=m}
  }
  if(nearest){
   damage(nearest,b.kind===0?95:64,b.color);burst(nearest.x,nearest.y,b.color,6,73);b.range=0
  }
  b.x+=dx;b.y+=dy;b.range-=len
 }
 bolts=bolts.filter(b=>b.range>0);
 const due=events.filter(e=>e.at<=time);events=events.filter(e=>e.at>time);
 for(const e of due){
  if(e.wave!==undefined){launchVolley(e.wave);continue}
  const m=closest(e);
  if(m&&dist(e,m)<(m.boss?39:25))damage(m,48,colors[1]);
  burst(e.x,e.y,'#d9ac70',4,52);effect('stuck',e.x,e.y,.42,colors[1])
 }
}
function receive(){
 const loss=attacks(mobs,hero,time,wave,statsNow().defense);
 if(!loss)return;
 hp=Math.max(0,hp-loss);shake=Math.max(shake,3);
 effect('text',hero.x,hero.y-42,.84,'#ff5252',{value:'−'+loss,crit:true});
 burst(hero.x,hero.y,'#ff5439',12,120);
 if(!hp){
  revive=time+5;action=null;queue.length=0;streak=0;lastKill=-10;
  events=[];bolts=[];
  for(const m of mobs)m.swing=null
 }
}
function step(dt){
 time+=dt;shake*=Math.exp(-dt*10);
 if(revive){
  if(time<revive){fx=fx.filter(f=>time<f.t+f.d);sparks=[];return}
  revive=0;hp=statsNow().health;wave=Math.max(0,wave-2);
  mobs=[];fx=[];sparks=[];hero.x=hero.y=0;ready.fill(time);
  $('notice').textContent='';banner=0;start();return
 }
 if(left&&time>=spawnAt){spawn();left--;spawnAt=time+.29}
 if(!left&&!mobs.length){if(!nextWave)nextWave=time+1.1;if(time>=nextWave)start(true)}
 for(const m of mobs){
 if(m.swing)continue;const d=dist(m),v=(d>(m.boss?100:65)?m.v:0)*dt,a=Math.atan2(m.y,m.x),side=Math.sin(m.phase+time)*11+(d<85?28:0);
 m.x-=v*Math.cos(a)+dt*side*Math.sin(a);m.y-=v*Math.sin(a)-dt*side*Math.cos(a)
 }
 if(auto)for(let i=0;i<3;i++)cast(i);
 shoot();
 advanceArrows(dt);
 receive();
 fx=fx.filter(f=>time<f.t+f.d);mobs=mobs.filter(m=>m.hp>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt}
 sparks=sparks.filter(p=>p.l>0);
 for(const d of drops)if(time-d.t>1.12){
 const k=Math.min(1,dt*7);d.x*=1-k;d.y*=1-k;
 if(dist(d)<10){d.dead=true;gold+=[5,20,65,240][d.tier];
 if(d.tier){const boost=[0,1,3,10][d.tier];bonus+=boost/100;feed.unshift({text:['','Осколок льда','Руна бездны','Сердце бури'][d.tier]+'  +'+boost+'%',t:time,color:rarity[d.tier]});feed.length=Math.min(feed.length,3)}
 }}
 drops=drops.filter(d=>!d.dead)
}
function demon(m){
 const boss=m.boss;at(m.x,m.y);attackingPose(c,m,time);if(boss)c.scale(2.35,2.35);
 // Character-sized enemies with a grounded shadow and articulated animation.
 c.save();c.scale(1.28,1.28);c.fillStyle='#02071188';c.beginPath();c.ellipse(0,19,23,8,0,0,tau);c.fill();c.restore();
 c.scale(1.22,1.22);
 glow(0,6,25,'#03030bed');c.translate(0,Math.sin(time*4+m.phase)*3-5);
 if(false){glow(0,0,29,'#56dbff');ring(0,0,18,'#caffff',1.4)}const palette={hunter:'#ff3466',guardian:'#d5a66c',cultist:'#b16bff',frost:'#6feaff',necromancer:'#88e29b',phantom:'#c391ff'};
 const color=false?'#98fcff':m.flash>time?'#ffffff':boss?'#ff9249':palette[m.type]||'#ff3466';
 const age=Math.min(1,(time-(m.spawnTime||0))/.35);c.globalAlpha=age;
 // Each hero level introduces its own visible enemy variant: silhouette, crest and aura.
 const enemyNames={hunter:'Теневой волк',guardian:'Каменный голем',cultist:'Культист Бездны',frost:'Ледяной элементаль',necromancer:'Некромант',phantom:'Призрачный рыцарь'};
 const variant=m.variant||1;
 const hue=(variant*47)%360;
 if(variant>1){
  c.save();c.rotate(time*.24*(variant%2?1:-1));
  ring(0,0,25+(variant%5)*2,`hsla(${hue},85%,65%,.38)`,1.4);
  for(let j=0;j<Math.min(8,2+variant%7);j++){
   const a=j*tau/Math.min(8,2+variant%7);
   dot(Math.cos(a)*(25+variant%5*2),Math.sin(a)*(25+variant%5*2),1.7,`hsl(${hue},90%,72%)`)
  }
  c.restore();
 }
 if(m.type==='guardian'){c.scale(1.35,1.35);ring(0,0,22,'#b9956688',3)}
 if(m.type==='phantom'){c.globalAlpha=age*(.65+.25*Math.sin(time*13+m.phase));glow(0,0,40,'#9b67ff77')}
 if(m.type==='frost'){for(let j=0;j<4;j++){const a=time*.9+j*pi/2;dot(Math.cos(a)*21,Math.sin(a)*21,3,'#a8f6ff')}}
 if(m.type==='necromancer'){ring(0,0,26,'#80e6aa88',1.5,0,time%tau)}
 glow(0,0,26,color+'42');
 at(0,0,Math.atan2(-m.y,-m.x)-pi/2);

 // Detailed hand-built silhouettes with independently animated limbs and lighting.
 const bob=Math.sin(time*5+m.phase)*2, gait=Math.sin(time*10+m.phase)*5;
 const tier=Math.min(5,Math.floor((variant-1)/5));
 if(tier){c.scale(1+tier*.07,1+tier*.07);glow(0,0,29+tier*6,'#a06cff40')}
 const ink='#10131e', metal='#525b6a', bone='#d6d4b8';
 if(m.type==='hunter'){
  // Wolf: articulated paws, long muzzle, mane, tail and glowing eyes.
  poly([-17,5,-25,-5-gait,-30,-15,-25,1,-16,13], '#4b2838');
  for(const side of [-1,1]){const x=side*12;poly([x-5,5,x+2,4,x+5,19+gait*side,x-2,22+gait*side],ink);line([x-2,21+gait*side,x+6,22+gait*side],color,2)}
  poly([-19,-5,-12,-16,5,-19,19,-10,20,8,6,15,-15,12], '#3c2636');
  poly([-14,-7,-5,-17,7,-15,15,-5,5,9,-10,8], '#713b51');
  for(let j=0;j<5;j++)poly([-12+j*5,-9,-8+j*5,-20-j%2*4,-3+j*5,-11],color);
  poly([4,-15,10,-29,16,-15,21,-27,22,-8],ink);
  poly([9,-8,26,-6,31,0,24,5,11,2], '#824253');
  poly([24,1,30,2,25,5],bone);dot(13,-9,2.5,'#ffe69a');dot(21,-9,2.5,'#ffe69a');
  line([24,4,28,7], '#ff8791',2);
 }else if(m.type==='guardian'){
  // Runic stone colossus: massive plated shoulders, moving fists, lit core.
  for(const side of [-1,1]){
   const x=side*12;
   poly([x-8,9,x+3,8,x+7,24,x-5,24], '#303744');
   poly([x-12,-15,x+1,-19,x+13,-11,x+12,3,x-9,4], '#596475');
   poly([x-10,-15,x+1,-19,x+10,-13,x+5,-9], '#929ba6');
   poly([x+8,0,x+19,2+gait*.3,x+19,17+gait*.3,x+7,15], '#3c4655');
   poly([x+8,13,x+21,12+gait*.3,x+23,20+gait*.3,x+8,22], '#737c86');
  }
  poly([-13,-16,0,-23,13,-16,16,10,0,19,-16,10], '#3d4758');
  poly([-11,-12,0,-18,11,-12,9,8,0,15,-9,8], '#7c8792');
  poly([-7,-14,0,-19,7,-14,5,-6,-5,-6], '#252c38');
  dot(-4,-12,2.4,'#ffd88c');dot(4,-12,2.4,'#ffd88c');
  poly([0,-4,8,4,0,13,-8,4], '#233746');glow(0,4,12,color);dot(0,4,4,'#ffe3a0');
  for(const side of [-1,1])line([side*8,-1,side*10,9],color,1.6);
 }else if(m.type==='cultist'){
  // Hooded warlock with sleeves, runic sash and floating spell circles.
  poly([-9,-10,0,-26,9,-10,16,9,22,24,0,18,-22,24,-16,9], '#261b37');
  poly([-13,7,0,1,13,7,20,23,0,18,-20,23], '#51335e');
  for(const side of [-1,1]){
   poly([side*8,-6,side*19,-5,side*27,12+bob,side*17,16+bob], '#352443');
   poly([side*17,10+bob,side*27,12+bob,side*29,19+bob,side*18,17+bob], '#79517c');
   glow(side*28,16+bob,10,color);ring(side*28,16+bob,7,color,1.6);
  }
  poly([-12,-9,0,-27,12,-9,8,3,-8,3], '#6c4778');
  poly([-7,-8,0,-17,7,-8,4,0,-4,0],ink);
  dot(-3,-8,2,'#f9aaff');dot(3,-8,2,'#f9aaff');
  line([-9,8,9,8], '#c49d66',3);poly([-3,6,0,11,3,6], '#ffd899');
  for(let j=0;j<3;j++){const a=time*1.8+j*tau/3;dot(Math.cos(a)*17,Math.sin(a)*7+18,1.5,'#df9cff')}
 }else if(m.type==='frost'){
  // Faceted elemental with separate orbiting shards and an animated ice heart.
  for(let j=0;j<6;j++){const a=j*tau/6+time*.16;const x=Math.cos(a)*27,y=Math.sin(a)*27;poly([x-5,y+4,x,y-10,x+6,y+1,x,y+10],j%2?'#6fd4ef':'#c4faff')}
  poly([-13,-15,0,-27,13,-15,20,4,0,22,-20,4], '#245a78');
  poly([-13,-15,0,-27,0,7,-20,4], '#6cc6df');
  poly([0,-27,13,-15,20,4,0,7], '#b8f4ff');
  poly([-15,5,0,-6,15,5,0,23], '#2b9ab9');
  poly([-7,1,0,-11,7,1,0,12], '#e6ffff');
  glow(0,1,12,'#b7faff');dot(0,1,3,'#ffffff');
  for(const side of [-1,1]){poly([side*12,-10,side*26,-15+bob,side*23,9+bob,side*12,8], '#7cdaf0');line([side*13,-9,side*23,6+bob], '#e5ffff',1.3)}
 }else if(m.type==='necromancer'){
  // Lich: skull, rib cage, ragged mantle, crowned horns and bone staff.
  poly([-17,20,-14,-9,-8,-20,0,-16,8,-20,14,-9,17,20,9,15,3,23,-3,15,-9,23], '#1d302b');
  poly([-14,-9,-8,-21,0,-18,8,-21,14,-9,7,4,-7,4], '#416451');
  for(const side of [-1,1]){poly([side*6,-17,side*12,-31,side*15,-18], '#9fb9a3');poly([side*12,-4,side*23,10+bob,side*18,15+bob,side*7,7], '#263c32')}
  poly([-8,-16,-7,-25,7,-25,8,-16,5,-10,-5,-10],bone);
  dot(-4,-20,2.5,'#7cffb1');dot(4,-20,2.5,'#7cffb1');poly([-2,-14,0,-18,2,-14], '#465e4d');
  for(let j=0;j<4;j++)line([-6,-5+j*4,6,-5+j*4], '#a6b8a5',1.5);
  line([19,20,22,-30], '#a5a18a',4);poly([15,-30,22,-37,29,-30,22,-24], '#9de8bd');
  glow(22,-30,15,'#66ff9c');dot(22,-30,4,'#d3ffe1');
 }else{
  // Wraith: floating mask, layered armor, trailing spectral fabric.
  for(let j=0;j<5;j++){const x=(j-2)*7;poly([x-5,4,x+5,4,x+4+Math.sin(time*3+j)*5,25+j%2*6+bob,x-5,19],j%2?'#4c3a77':'#322b57')}
  poly([-18,-9,0,-25,18,-9,13,11,0,18,-13,11], '#24213d');
  poly([-16,-8,0,-22,16,-8,8,1,-8,1], '#7055a0');
  for(const side of [-1,1]){poly([side*14,-8,side*24,-4,side*20,9,side*10,8], '#514477');line([side*13,-5,side*20,6], '#a998ec',1.5)}
  poly([-9,-16,0,-24,9,-16,6,-5,0,2,-6,-5], '#c5b9e7');
  poly([-6,-14,0,-18,6,-14,4,-9,-4,-9], '#25203c');
  dot(-3,-12,2.5,'#f8baff');dot(3,-12,2.5,'#f8baff');
  ring(0,2,16,'#b39cff',1,0,time%tau);
 }
 // Strong readable creature anatomy at combat zoom (not a recolor).
 c.save();
 if(m.type==='hunter'){
  // Wolf head, two pointed ears, broad muzzle, four distinct paws.
  poly([-20,-11,-16,-34,-5,-22,5,-22,16,-34,20,-11,15,6,-15,6], '#4e3541');
  poly([-17,-14,-15,-28,-7,-18], '#d08c8b');poly([7,-18,15,-28,17,-14], '#d08c8b');
  poly([-13,-9,0,-16,13,-9,10,3,0,14,-10,3], '#a16b70');
  poly([-7,0,0,15,7,0], '#ead0bd');poly([-4,8,0,13,4,8], '#201923');
  dot(-9,-8,3,'#ffe78a');dot(9,-8,3,'#ffe78a');
  for(const side of [-1,1]){poly([side*12,11,side*20,13+gait*side,side*21,23+gait*side,side*9,23], '#47303b');line([side*13,22,side*21,23], '#d6b2a1',2)}
 }else if(m.type==='guardian'){
  // Blocky stone head and separate giant stone fists.
  poly([-14,-28,13,-28,19,-15,14,-2,-13,-2,-19,-15], '#6c7880');
  poly([-12,-25,10,-25,14,-16,-11,-16], '#b3b9b2');
  poly([-11,-13,-3,-12,-5,-7,-13,-8], '#ffd27a');poly([3,-12,11,-13,13,-8,5,-7], '#ffd27a');
  for(const side of [-1,1]){poly([side*19,-5,side*33,-8,side*36,10+gait*.3,side*23,15+gait*.3], '#626d7a');poly([side*22,8,side*35,5,side*38,20,side*24,24], '#9aa4a7')}
  poly([-15,0,15,0,18,18,-18,18], '#5c6773');line([-10,6,10,6], '#c0b6a0',2);
 }else if(m.type==='cultist'){
  // Human hood with visible face, hanging robe and staff.
  poly([-15,-27,0,-38,15,-27,16,-7,-16,-7], '#583a6b');
  poly([-10,-23,0,-31,10,-23,8,-12,-8,-12], '#151022');
  dot(-4,-19,2,'#f7b6ff');dot(4,-19,2,'#f7b6ff');
  poly([-15,-5,15,-5,21,28,-21,28], '#392444');
  line([-10,7,10,7], '#c59a68',3);poly([-4,5,0,12,4,5], '#e8c37e');
  line([25,24,25,-33], '#b49a73',3);glow(25,-33,12,'#b46cff');ring(25,-33,7,'#e3a9ff',2);
 }else if(m.type==='frost'){
  // Ice crystal body with jagged crown and faceted arms.
  poly([-13,-16,-20,-31,-7,-26,0,-43,7,-26,20,-31,13,-16], '#9beeff');
  poly([-17,-16,0,-25,17,-16,22,9,0,27,-22,9], '#5bb9d9');
  poly([-15,-15,0,-25,0,23,-22,9], '#a9edff');
  poly([0,-25,17,-16,22,9,0,23], '#237dba');
  for(const side of [-1,1]){poly([side*17,-12,side*35,-22+bob,side*31,11+bob,side*19,14], '#a8f2ff')}
  dot(-6,-12,2.5,'#ffffff');dot(6,-12,2.5,'#ffffff');
 }else if(m.type==='necromancer'){
  // Obvious skull with jaw, teeth and skeletal hands.
  poly([-12,-26,-8,-34,8,-34,12,-26,10,-14,6,-9,-6,-9,-10,-14], '#e4dfc4');
  poly([-8,-22,-2,-24,-3,-18,-8,-18], '#182b27');poly([2,-24,8,-22,8,-18,3,-18], '#182b27');
  dot(-5,-21,2,'#6dffae');dot(5,-21,2,'#6dffae');
  poly([-3,-17,0,-21,3,-17], '#43594b');
  for(let j=0;j<4;j++)line([-7+j*4,-12,-7+j*4,-8], '#40564b',1.4);
  for(const side of [-1,1]){line([side*12,1,side*24,10+bob], '#c5c6ac',3);dot(side*24,10+bob,4,'#d4d9c3')}
 }else{
  // Spectral knight: helmet, visor, shoulder plates, trailing cloak.
  poly([-15,-23,0,-37,15,-23,12,-5,-12,-5], '#8991b9');
  poly([-12,-21,0,-31,12,-21,8,-14,-8,-14], '#b9bce3');
  poly([-10,-14,10,-14,8,-8,-8,-8], '#1a1735');
  dot(-5,-11,2.5,'#ffb7ff');dot(5,-11,2.5,'#ffb7ff');
  for(const side of [-1,1]){poly([side*12,-18,side*27,-15,side*24,-1,side*11,1], '#686a9c')}
  poly([-12,0,12,0,15,15,0,26,-15,15], '#373052');
  line([0,1,0,20], '#aaa4dd',2);
 }
 c.restore();
 // Fine material detailing: highlights, engraved armor, animated eyes and particles.
 c.save();
 if(m.type==='hunter'){
  line([-15,-7,-9,-13,-1,-14,7,-10],'#cf8d95',1.6);
  for(let j=0;j<3;j++){line([-14+j*7,3,-10+j*7,10],'#c66a78',1.3)}
  for(const side of [-1,1]){line([side*12,16+gait*side,side*16,21+gait*side],'#f1b4a2',1.4)}
 }else if(m.type==='guardian'){
  for(const side of [-1,1]){line([side*13,-15,side*19,-10,side*18,-1],'#c7b5a1',1.6);line([side*9,15,side*14,21],'#aeb5c2',1.4)}
  line([-7,-2,0,1,7,-2],'#b4a99c',1.5);
  for(let j=0;j<3;j++)dot(Math.cos(time*2+j*2.1)*9,4+Math.sin(time*2+j*2.1)*8,1.5,'#ffd29a');
 }else if(m.type==='cultist'){
  line([-10,-9,0,-22,10,-9],'#c28dcd',1.6);
  for(let j=0;j<3;j++){line([-10+j*7,13,-8+j*7,20],'#a37bb4',1.2)}
  ring(0,7,5,'#d4a4ee',1.5,0,time%tau);
 }else if(m.type==='frost'){
  line([-10,-13,0,-23,10,-13],'#f2ffff',1.5);
  for(let j=0;j<4;j++){const a=j*pi/2+time*.6;dot(Math.cos(a)*30,Math.sin(a)*30,1.8,'#e5ffff')}
  line([-11,6,0,17,11,6],'#b9f6ff',1.5);
 }else if(m.type==='necromancer'){
  line([-11,-8,-7,7,-13,19],'#a1c4a9',1.4);
  for(let j=0;j<3;j++){line([-5+j*5,6,-7+j*5,15],'#b7b5a0',1.2)}
  ring(22,-30,10,'#91eab7',1,0,time%tau);
 }else{
  line([-12,-8,0,-20,12,-8],'#c9b8f5',1.6);
  for(let j=0;j<4;j++){const a=j*pi/2+time*.9;dot(Math.cos(a)*23,Math.sin(a)*17,1.5,'#c8b4ff')}
  line([-9,6,0,13,9,6],'#a78cda',1.4);
 }
 c.restore();
 // Enemy identity: each creature is named for the silhouette actually drawn.
 c.save();c.rotate(-Math.atan2(-m.y,-m.x)+pi/2);
 c.textAlign='center';c.textBaseline='middle';
 c.font='bold 10px sans-serif';c.lineWidth=3;c.strokeStyle='#090d19';
 const label=boss?'Владыка големов':enemyNames[m.type]||'Существо';
 c.strokeText(label,0,-43-tier*4);c.fillStyle=boss?'#ffd58e':'#e7e4d9';c.fillText(label,0,-43-tier*4);
 c.restore();
 // Level-specific armor/crest, clearly visible even at arena zoom.
 if(variant>1){
  const spikes=2+variant%5;
  for(let j=0;j<spikes;j++){const xx=(j-(spikes-1)/2)*7;poly([xx-3,-19,xx,-27-(variant%6)*2,xx+3,-19],`hsl(${hue},85%,65%)`)}
  if(variant%3===0){ring(0,3,12,`hsl(${hue},85%,70%)`,2)}
  if(variant%4===0){for(const side of [-1,1])poly([side*13,1,side*24,-4,side*21,12],color)}
  // Large unique numbered crest makes each newly unlocked level unmistakable.
  c.save();c.rotate(-Math.atan2(-m.y,-m.x)+pi/2);
  c.font='bold 13px sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#0b1020';
  c.strokeText(String(variant),0,-31-tier*3);c.fillStyle='#fff4d6';c.fillText(String(variant),0,-31-tier*3);c.restore();
 }
 end();
 if(boss||m.hp<m.max){line([-13,-23,13,-23],'#140614',3);line([-13,-23,-13+26*m.hp/m.max,-23],color,2)}
 c.globalAlpha=1;end()
}
let aim=.1,action=null,lastRelease=-2,lastColor='#ffce7c';
const queue=[],pivot={x:0,y:-18};
function cast(i){
 if(revive||paused||time<ready[i]||queue.includes(i)||!closest(pivot))return;
 queue.push(i);ready[i]=time+skills[i]
}
function shoot(){
 if(!action&&time>=lastRelease+statsNow().recovery&&(queue.length||auto)){
   const target=closest(pivot);
   if(!target){queue.length=0;return}
   const i=queue.length?queue.shift():-1;
   let pick=target;
   if(i===2){
    let best=-1;
    for(const m of mobs){
     if(m.hp<=0)continue;
     const a=Math.atan2(m.y-pivot.y,m.x),dx=Math.cos(a),dy=Math.sin(a);
     let score=0;
     for(const n of mobs){
      const y=n.y-pivot.y;
      if(n.hp>0&&n.x*dx+y*dy>0&&Math.abs(n.x*dy-y*dx)<23)score+=n.boss?3:1
     }
     if(score>best){best=score;pick=m}
    }
   }
   action={i,target:pick,start:time,duration:i<0?statsNow().windup:(i===2?.58:.37)/statsNow().speed}
 }
 if(!action)return;
 const a=action;
 if(a.target.hp<=0)a.target=closest(pivot);
 if(!a.target){if(a.i>=0)ready[a.i]=time;action=null;return}
 const target=a.target;
 const goal=a.i===1?(target.x<0?-1.88:-1.26):Math.atan2(target.y-pivot.y,target.x);
 const p=(time-a.start)/a.duration;
 const delta=Math.atan2(Math.sin(goal-aim),Math.cos(goal-aim));
 aim+=delta*(p>.53?1:.4);
 if(p<1)return;
 lastRelease=time;lastColor=colors[a.i]||'#ffcd75';
 const tip={x:36*Math.cos(aim),y:pivot.y+36*Math.sin(aim)};
 burst(tip.x,tip.y,lastColor,7,85);
 releaseSkill(a.i,tip,target);
 action=null
}
function arrow(x,y,a,col,len=34){
 at(x,y,a);
 line([-len,0,0,0],'#dab581',1.9);
 poly([-len-4,-4,-len+6,-3,-len+10,0,-len+6,3,-len-4,4,-len,0],col);
 poly([5,0,-5,-4,-3,0,-5,4],col);line([-3,0,4,0],'#fff',1.4);end()
}
function ranger(){
 const p=action?Math.min(1,(time-action.start)/action.duration):0;
 const drawPower=Math.sin(p*pi/2),recoil=Math.max(0,1-(time-lastRelease)*8.5);
 const facing=Math.cos(aim)<0?-1:1,angle=Math.atan2(Math.sin(aim),Math.abs(Math.cos(aim)));
 const col=action?(colors[action.i]||'#ffd27c'):lastColor;
 const wind=4*Math.sin(time*4)+recoil*5,bob=1.4*Math.sin(time*3)-drawPower;
 const brass='#dea760',trim='#ffe1a0',shade='#080d17';
 at(0,0);c.scale(1,.55);glow(0,0,79,'#2acbc435');ring(0,0,64,'#65ebe057',1.3);
 at(0,0,time*.23);rune(55,14,'#7edcd577');end();glow(0,26,47,'#03040bfa');end();
 at(0,-18);c.scale(facing,1);c.lineJoin='round';c.lineCap='round';
 // Boots and planted stance
 for(const s of [-1,1]){
  at(0,0);c.scale(s,1);
  poly([0,16,9,16,17,29,19,43,25,47,24,51,11,50,9,33,-3,25],shade);
  poly([2,20,8,19,15,30,9,33],s===1?'#507082':'#324352');
  poly([9,33,17,30,18,42,13,44],'#643b2b');line([10,35,17,33],brass,1.5);line([13,48,23,49],'#90644a',1.8);end()
 }
 at(-drawPower*2-recoil*3,bob);
 // Split cloak and quiver
 poly([4,-6,-14,-9,-29,18,-44+wind,35,-32+wind,32,-35+wind,40,-17,33,-5,24],'#071a23');
 poly([-4,-5,-13,-8,-27,19,-40+wind,34,-23,26,-16,15],'#126568');
 poly([-12,-2,-17,20,-30+wind,37,-11,28,-5,9],'#174049');
 line([-14,-6,-27,19,-40+wind,34],'#5eb2a0',1.35);
 for(let j=0;j<3;j++){at(-13,3,-.67-j*.14);line([0,0,0,-30-j*3],'#c5935c',1.4);poly([0,-22-j*3,-3,-27-j*3,-2,-33-j*3,2,-32-j*3,3,-27-j*3],'#9fcbb3');end()}
 poly([-22,-8,-14,-13,2,16,-7,20],'#6a3827');line([-22,-8,-14,-13],brass,3);
 poly([-12,-5,10,-6,9,12,16,25,4,22,0,31,-15,24,-9,10],'#091825');
 poly([-8,-4,9,-4,7,14,0,24,-7,13],'#186165');
 poly([-8,-4,-1,10,-2,22,-8,16],'#0b363d');
 line([-8,-4,8,10],'#67311e',5);line([-8,-5,9,9],brass,1.2);
 line([-10,14,9,11],'#5e3223',5);line([-10,12,9,9],brass,1.2);
 poly([-4,12,0,8,4,12,0,16],trim);
 // Hood, shadowed face, scarf
 at(-1,-12,angle*.23);
 poly([-16,8,-14,-6,-6,-15,4,-16,14,-7,15,6,5,12,-7,13],shade);
 poly([-15,7,-12,-6,-6,-13,4,-15,12,-8,3,-8,-5,1,-4,11],'#207578');
 poly([-15,7,-9,-5,-3,-11,-7,1,-4,11],'#11414c');
 line([-14,1,-12,-6,-5,-14,4,-15,12,-8],'#75dbc5',1.5);
 line([-4,7,0,-4,8,-8,14,-5],brass,1.7);
 glow(8,0,10,'#27ffe586');line([3,-1,7,0],'#bffff6',1.8);line([11,0,13,-1],'#bffff6',1.6);
 poly([-9,6,3,3,14,3,10,10,1,16,-13,10],'#125156');
 line([-11,8,2,11,12,6],'#41a494',2);end();end();
 // Bow, articulated arms and moving nock in the aiming plane
 at(0,0,angle);
 const grip=26+5*drawPower-4*recoil,nock=grip-10-25*drawPower+3*recoil;
 const elbow=nock-14,ey=11+4*drawPower;
 function arm(x,y,u,v,w,z){
 line([x,y,u,v,w,z],shade,10);line([x,y,u,v],'#22666b',7);
 line([u,v,w,z],'#875032',6);line([u,v-2,w,z-2],brass,1.3);dot(w,z,4,'#33221f');dot(w,z-1,2.6,'#c98c58')
 }
 arm(5,5,17,5-3*drawPower,grip,0);
 arm(-6,6,elbow,ey,nock,0);
 const tip=grip-14-4*drawPower;
 line([tip,-31,nock,0,tip,31],drawPower>.4?col:'#e7dfc8',1.1);
 for(const side of [-1,1]){
 at(0,0);c.scale(1,side);
 const limb=[grip,0,grip+2,11,grip-3,21,tip,31,tip+1,36];
 line(limb,'#332019',5);line(limb,brass,3);line([grip+3,11,grip-2,21,tip,31],trim,1.2);
 poly([grip,7,grip+6,12,grip+1,18,grip-2,12],col);end()
 }
 line([grip,-5,grip,5],'#603521',4);
 if(action){
  if(action.i===0)for(const sign of [-1,1])arrow(nock+40,sign*8,sign*.19,col,41);
  const shaft=action.i===2?49:41;arrow(nock+shaft,0,0,col,shaft)
 }
 end();end()
}
function renderEffect(f){
 const u=(time-f.t)/f.d,col=f.color;
 at(f.x,f.y);c.globalAlpha=1-u*u;
 if(f.type==='sky'){
 arrow(Math.cos(f.angle)*u*490,Math.sin(f.angle)*u*490,f.angle,col,46)
 }else if(f.type==='fall'){
 c.globalAlpha=1;ring(0,0,9*(1-u)+3,'#f8d695ac',1.3);
 const h=(1-u)*355;arrow(h*.34,-h,1.9,col,33)
 }else if(f.type==='stuck'){
 arrow(0,0,1.9,col,22)
 }else if(f.type==='text'){
 c.font='bold '+(f.crit?23:16)+'px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#090612';c.fillStyle=col;c.strokeText(f.value,0,-40*u);c.fillText(f.value,0,-40*u)
 }else{
 let r=f.r*(1-(1-u)**3);glow(0,0,r+8,col+'dd');glow(0,0,Math.max(1,f.r*(1-u)*.72),'#fff4c7');
 ring(0,0,r,col,4*(1-u)+.1);ring(0,0,r*.8,'#fff6bd',1.1);
 for(let i=0;i<14;i++){c.rotate(tau/14);line([0,r*.53,0,r*(1.12+.17*Math.sin(7*i))],col,1.7)}
 }end()
}
function draw(){
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);
 c.setTransform(S*ratio,0,0,S*ratio,(X+R(shake)-shake/2)*ratio,(Y+R(shake)-shake/2)*ratio);
 for(const [x,y] of torches){glow(x,y,80+7*Math.sin(time*9+x),'#ff762185');for(let i=0;i<7;i++){let h=(time*36+i*5)%33;dot(x+Math.sin(time*6+i)*4,y-h,8-h*.21,i%2?'#ffc15b':'#ff661a')}glow(x,y-8,13,'#fffeb2')}
 for(let i=0;i<95;i++){let h=H/S,w=W/S;dot(Math.sin(i*1347)*w*.52+12*Math.sin(time+i),h/2-(time*(i%13+9)+i*53)%h,1.1,i%2?'#fda54ea0':'#94e8ff73')}
 for(const d of drops){at(d.x,d.y);const col=rarity[d.tier];glow(0,0,17,col+'99');
 if(d.tier){const g=c.createLinearGradient(0,0,0,-78);g.addColorStop(0,col);g.addColorStop(1,col+'00');poly([-3,0,-6,-78,6,-78,3,0],g)}
 poly([0,-9,6,-1,0,6,-6,-1],col);line([-4,-2,0,-7,3,-2],'#fff',1.5);end()}
 warnings(c,mobs,time);
 for(const mob of mobs){
  c.save();
  try{demon(mob)}
  catch(error){
   if(!window.__ashMobError){window.__ashMobError=true;console.error('AshRealm enemy renderer:',error)}
   c.restore();c.save();
   c.fillStyle='#e65b79';c.beginPath();c.arc(mob.x,mob.y,16,0,Math.PI*2);c.fill();
  }finally{c.restore()}
 }if(!revive)ranger();
 c.globalCompositeOperation='lighter';
 for(const b of bolts){
  if(b.kind===2){
   at(b.x,b.y,b.angle);
   for(let side of [-1,1])line([-105,side*6,-24,side*3,-5,0],'#ffd386a0',1.6);
   line([-125,0,0,0],'#ffe9b069',3);end()
  }
  arrow(b.x,b.y,b.angle,b.color,b.kind===2?57:32)
 }
 for(const f of fx)if(f.type!=='text')renderEffect(f);
 for(const p of sparks){c.globalAlpha=p.l/p.max;line([p.x,p.y,p.x-p.vx*.043,p.y-p.vy*.043],p.color,2.3)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(const f of fx)if(f.type==='text')renderEffect(f)
}
let uiAt=0;
function ui(){
 updateVitals(statsNow(),xp,hp);
 $('level').textContent=nickname+'  /  Ур. '+level;$('xp').style.width=xp/level/95*100+'%';
 $('stats').innerHTML='<strong>◆ '+gold+'</strong> золота<br>Убито '+kills+' · Урон +'+Math.round((bonus+.15*(level-1))*100)+'%';
 $('wave').innerHTML=(paused?'ПАУЗА':wave%3?'ВОЛНА '+wave:'БОСС · '+wave)+'<div>'+(time-lastKill<1.6&&streak>=3?'Серия ×'+streak:'Осталось '+(left+mobs.length))+'</div>';
 $('notice').textContent=revive?'Поражение · Возрождение через '+Math.ceil(revive-time)+' с':time>banner?'':$('notice').textContent;
 $('loot').innerHTML=feed.filter(a=>time-a.t<3).map(a=>'<div style="color:'+a.color+'">◇ '+a.text+'</div>').join('');
 buttons.forEach((b,i)=>{let v=Math.max(0,ready[i]-time);b.querySelector('i').style.width=(1-v/skills[i])*90+'%';b.querySelector('em').textContent=v?v.toFixed(1):''})
}
if(portrait){
  return (now,selected)=>{
   time=now;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,380);
   c.setTransform(2.85,0,0,2.85,186,224);
   aim=-.22+.065*Math.sin(now*2);action=selected?{i:-1,start:now-(.23+.08*Math.sin(now*2)),duration:.48}:null;ranger();
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>cast(i));
$('auto').onclick=()=>{auto=!auto;if(!auto){for(const i of queue)ready[i]=time;queue.length=0;}$('auto').textContent=auto?'Авто ✓':'Авто ✕';$('auto').classList.toggle('on',auto)};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';ui()};
let last=0;
function loop(now){
 const dt=last?Math.min(.16,(now-last)/1000):0;last=now;
 if(!paused){const steps=Math.max(1,Math.ceil(dt/.034));for(let k=0;k<steps;k++)step(dt/steps);draw();if(time>=uiAt){ui();uiAt=time+.09}}
 frame=requestAnimationFrame(loop)
}

 let frame;
 const num=(key,min=0)=>Number.isFinite(state[key])?Math.max(min,state[key]):min;
 level=num('level',1);xp=num('xp');bonus=num('bonus');kills=num('kills');gold=num('gold');wave=num('wave',1)-1;
 hp=Math.min(statsNow().health,num('hp',1));
 if(!Number.isFinite(state.hp))hp=statsNow().health;
 $('details').onclick=()=>showSheet(statsNow(),xp,hp);
 $('field').setAttribute('aria-label','Арена');
 addEventListener('resize',resize);
 resize();start();ui();frame=requestAnimationFrame(loop);
 return {snapshot:()=>({level,xp,bonus,kills,gold,wave:revive?Math.max(1,wave-1):wave,hp:revive?statsNow().health:hp}),stop(){cancelAnimationFrame(frame);removeEventListener('resize',resize)}}
}
