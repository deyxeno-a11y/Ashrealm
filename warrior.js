import {attacks,attackingPose,warnings} from './melee.js';
import {attributes,hit,showSheet,updateVitals} from './attributes.js';
export default function create(portrait,state,nickname){
 if(!portrait)document.getElementById('arena').innerHTML=`<canvas id="field"></canvas>
<header><div><small id="level">AshRealm</small><h1>Воин</h1><div id="vitals"></div><div id="mana" aria-label="Бесконечная мана"></div><div id="bar"><div id="xp"></div></div><button id="back" type="button">‹ Герои</button> <button id="details" type="button">Параметры</button> <span id="sync"></span></div><div id="stats"></div></header>
<div id="wave"></div><div id="loot"></div><div id="notice"></div>
<footer><button class="on" id="auto">Авто ✓</button>
<button class="skill" title="Четыре удара вокруг воина" style="--c:#ffd283"><b>⚔</b>Вихрь<i></i><em></em></button>
<button class="skill" title="Раскол земли перед воином" style="--c:#ff842e"><b>ϟ</b>Раскол<i></i><em></em></button>
<button class="skill" title="На 5 секунд повышает скорость атаки и урон" style="--c:#ff5649"><b>♨</b>Берсерк<i></i><em></em></button>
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
let mobs=[],fx=[],sparks=[],drops=[],feed=[];
const skills=[3.6,4.5,12],ready=[.38,1.8,3],rarity=['#ffc763','#68e2ff','#de92ff','#ff9e42'];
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
const statsNow=()=>attributes('warrior',level,bonus,time<rage);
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
const hero={x:0,y:0},queue=[];
let aim=.15,stride=0,running=false,rage=0,action=null,locked=null,combo=1,manual=null;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function cast(i){
 if(revive||paused||ready[i]>time||queue.includes(i))return;
 if(i===2){
  rage=time+5;ready[i]=time+skills[i];burst(hero.x,hero.y,'#ff3b22',28);
  say('Берсерк · 5 сек');return
 }
 if(closest(hero))queue.push(i)
}
canvas.onpointerdown=e=>{
 if(revive||paused||auto)return;
 const point={x:(e.clientX-X)/S,y:(e.clientY-Y)/S};
 const m=closest(point);manual=m&&dist(m,point)<45?m:point;locked=null
};
function strike(m,n,col){
 damage(m,n,col);burst(m.x,m.y,col,9,162)
}
function splitEarth(a){
 const x=hero.x,y=hero.y,dx=Math.cos(a),dy=Math.sin(a);
 shake=6;burst(x+dx*70,y+dy*70,'#ff9743',42,245);
 const paths=[];
 for(let j=-3;j<=3;j++){
  const path=[36,0];for(let k=1;k<=8;k++)path.push(36+k*(24-Math.abs(j)*3)+R(12),j*k*5+R(24)-12);
  paths.push(path)
 }
 effect('crack',x,y,.86,'#ff7221',{a,paths});
 for(const m of mobs){
  const f=(m.x-x)*dx+(m.y-y)*dy,s=Math.abs((m.y-y)*dx-(m.x-x)*dy);
  if(f>=-12&&f<=228&&s<46+f*.44)strike(m,213,'#ffbf68')
 }
}
function fight(dt){
 running=false;
 if(auto&&mobs.length&&time>=ready[2])cast(2);
 if(manual&&manual.hp<=0)manual=null;
 if(action){
  const b=action,p=(time-b.t)/b.d;
  if(b.i===0){
   while(b.hits<4&&p>=.09+b.hits*.25){
    b.hits++;
    for(const m of mobs)if(dist(m,hero)<108)strike(m,54,'#ffe8a7')
   }
  }else if(!b.hits&&p>=.52){
   b.hits++;
   if(b.i===1)splitEarth(aim);
   else{
    for(const m of mobs)if(dist(m,hero)<96&&Math.cos(Math.atan2(m.y-hero.y,m.x-hero.x)-aim)>.13)strike(m,98,'#ffce87');
    shake=1.8
   }
  }
  if(p<1)return;
  action=null;locked=null
 }
 if(!auto&&!queue.length&&!manual)return;
 if(!locked||locked.hp<=0||manual)locked=manual||closest(hero);
 if(!locked)return;
 const d=dist(locked,hero),walk=locked.hp===undefined;
 aim=Math.atan2(locked.y-hero.y,locked.x-hero.x);
 if(d>(walk?4:66)){
  const v=Math.min(d-(walk?0:55),dt*(time<rage?339:265));
  const ox=hero.x,oy=hero.y;
  hero.x+=Math.cos(aim)*v;hero.y+=Math.sin(aim)*v;
  boundHero();
  running=dist({x:ox,y:oy},hero)>.12;
  if(running){stride+=v*.069;if(rand()<dt*11)burst(hero.x,hero.y+29,'#987859',2,32)}
  else if(walk)manual=locked=null;
  return
 }
 if(walk){manual=locked=null;return}
 let i=queue.length?queue.shift():-1;
 if(auto&&i<0){
  if(ready[0]<=time&&mobs.filter(m=>dist(hero,m)<110).length>=2)i=0;
  else if(ready[1]<=time)i=1;
  else if(ready[0]<=time)i=0
 }
 if(i>=0)ready[i]=time+skills[i];
 combo*=-1;
 action={i,t:time,d:i<0?statsNow().windup:(i===0?1.02:.73)/statsNow().speed,hits:0}
}
function boundHero(){
 const mx=W/S*.5-66,my=H/S*.5-Math.min(135,H/S*.22);
 hero.x=clamp(hero.x,-mx,mx);hero.y=clamp(hero.y,-my,my)
}
function receive(){
 const loss=attacks(mobs,hero,time,wave,statsNow().defense);
 if(!loss)return;
 hp=Math.max(0,hp-loss);shake=Math.max(shake,3);
 effect('text',hero.x,hero.y-42,.84,'#ff5252',{value:'−'+loss,crit:true});
 burst(hero.x,hero.y,'#ff5439',12,120);
 if(!hp){
  revive=time+5;action=null;queue.length=0;streak=0;lastKill=-10;
  running=false;locked=manual=null;rage=0;
  for(const m of mobs)m.swing=null
 }
}
function step(dt){
 time+=dt;shake*=Math.exp(-dt*10);boundHero();
 if(revive){
  if(time<revive){fx=fx.filter(f=>time<f.t+f.d);sparks=[];return}
  revive=0;hp=statsNow().health;wave=Math.max(0,wave-2);
  mobs=[];fx=[];sparks=[];hero.x=hero.y=0;ready.fill(time);
  $('notice').textContent='';banner=0;start();return
 }
 if(left&&time>=spawnAt){spawn();left--;spawnAt=time+.29}
 if(!left&&!mobs.length){if(!nextWave)nextWave=time+1.1;if(time>=nextWave)start(true)}
 for(const m of mobs){
  if(m.swing)continue;
  const d=dist(m,hero),a=Math.atan2(hero.y-m.y,hero.x-m.x);
  const speed=clamp((d-(m.boss?60:49))*4,-65,m.v*1.85);
  const side=14*Math.sin(time*2+m.phase);
  m.x+=dt*(speed*Math.cos(a)-side*Math.sin(a));m.y+=dt*(speed*Math.sin(a)+side*Math.cos(a))
 }
 for(let i=0;i<mobs.length;i++)for(let j=0;j<i;j++){
  const m=mobs[i],n=mobs[j],d=dist(m,n),gap=m.boss||n.boss?49:28;
  if(!m.swing&&!n.swing&&d>0&&d<gap){const k=(gap-d)*Math.min(.4,dt*8)/d,x=(m.x-n.x)*k,y=(m.y-n.y)*k;m.x+=x;m.y+=y;n.x-=x;n.y-=y}
 }
 fight(dt);
 receive();
 fx=fx.filter(f=>time<f.t+f.d);mobs=mobs.filter(m=>m.hp>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt}
 sparks=sparks.filter(p=>p.l>0);
 for(const d of drops)if(time-d.t>1.12){
 const k=Math.min(1,dt*14);d.x+=(hero.x-d.x)*k;d.y+=(hero.y-d.y)*k;
 if(dist(d,hero)<28||time-d.t>1.9){d.dead=true;gold+=[5,20,65,240][d.tier];
 if(d.tier){const boost=[0,1,3,10][d.tier];bonus+=boost/100;feed.unshift({text:['','Осколок льда','Руна бездны','Сердце бури'][d.tier]+'  +'+boost+'%',t:time,color:rarity[d.tier]});feed.length=Math.min(feed.length,3)}
 }}
 drops=drops.filter(d=>!d.dead)
}
function demon(m){
 const boss=m.boss;at(m.x,m.y);attackingPose(c,m,time);if(boss)c.scale(2.35,2.35);
 glow(0,6,25,'#03030bed');c.translate(0,Math.sin(time*4+m.phase)*3-5);
 if(false){glow(0,0,29,'#56dbff');ring(0,0,18,'#caffff',1.4)}const palette={hunter:'#ff3466',guardian:'#d5a66c',cultist:'#b16bff',frost:'#6feaff',necromancer:'#88e29b',phantom:'#c391ff'};
 const color=false?'#98fcff':m.flash>time?'#ffffff':boss?'#ff9249':palette[m.type]||'#ff3466';
 const age=Math.min(1,(time-(m.spawnTime||0))/.35);c.globalAlpha=age;
 // Each hero level introduces its own visible enemy variant: silhouette, crest and aura.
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

 // Distinct enemy silhouettes rather than recolored bats.
 const bob=Math.sin(time*5+m.phase)*2;
 // Visible level-based armor evolution: new horns, bulk, and glowing core.
 const tier=Math.min(5,Math.floor((variant-1)/5));
 if(tier){c.scale(1+tier*.095,1+tier*.095);glow(0,0,27+tier*7,`hsla(${hue},95%,60%,.32)`)}
 const dark='#101525';
 if(m.type==='hunter'){
  // Lean four-legged beast with lunging claws and pointed ears.
  poly([-17,8,-12,-8,0,-15,15,-7,19,8,7,15,-12,15],dark);
  poly([-11,-10,-17,-25,-3,-16,4,-24,13,-10],color);
  for(const side of [-1,1]){poly([side*9,5,side*20,16+bob,side*15,20,side*4,12],color);dot(side*6,-7,2,'#fff2b8')}
  poly([-6,12,0,21,6,12],color);
 }else if(m.type==='guardian'){
  // Heavy armored golem with broad shoulders and a stone shield.
  poly([-18,-14,-9,-23,10,-23,20,-14,16,16,-16,16],dark);
  poly([-19,-13,-9,-20,9,-20,19,-13,12,-6,-12,-6],color);
  poly([-10,-4,10,-4,13,13,0,20,-13,13], '#5a5465');
  for(const side of [-1,1]){poly([side*16,-12,side*26,-8,side*24,13,side*13,11], '#777080');line([side*17,-8,side*22,8],color,3)}
  dot(-5,-12,2,'#fff1bc');dot(5,-12,2,'#fff1bc');ring(0,5,7,color,2);
 }else if(m.type==='cultist'){
  // Floating robed spellcaster, no wings.
  poly([-12,-13,0,-24,12,-13,20,20,0,13,-20,20],dark);
  poly([-12,-13,0,-24,12,-13,7,1,-7,1],color);
  poly([-16,8,0,1,16,8,19,20,-19,20],'#322044');
  dot(-4,-11,2,'#fff');dot(4,-11,2,'#fff');
  for(const side of [-1,1]){line([side*12,0,side*24,8+bob],color,4);glow(side*24,8+bob,9,color)}
 }else if(m.type==='frost'){
  // Six-point crystalline elemental.
  for(let j=0;j<6;j++){const t=j*tau/6+time*.15;poly([Math.cos(t-.23)*8,Math.sin(t-.23)*8,Math.cos(t)*27,Math.sin(t)*27,Math.cos(t+.23)*8,Math.sin(t+.23)*8],j%2?'#b8faff':color)}
  poly([0,-13,12,0,0,14,-12,0],'#e4ffff');dot(0,0,4,'#2b9cc8');
 }else if(m.type==='necromancer'){
  // Skeletal sorcerer with staff and hovering skull.
  poly([-13,18,-9,-9,0,-19,9,-9,13,18], '#21362f');
  poly([-10,-9,0,-22,10,-9,6,1,-6,1],color);
  ring(0,-10,9,'#c4e6b2',2);dot(-4,-10,2,color);dot(4,-10,2,color);
  line([13,16,19,-22], '#b5a88a',3);glow(19,-22,12,color);
  for(let j=0;j<3;j++){const t=time*2+j*tau/3;dot(Math.cos(t)*17,Math.sin(t)*9+3,3,color)}
 }else{
  // Ethereal armored phantom with trailing wisps.
  poly([-13,-14,0,-23,13,-14,11,6,19,19,0,13,-19,19,-11,6], '#24203c');
  poly([-12,-14,0,-23,12,-14,7,-4,-7,-4],color);
  dot(-4,-12,2,'#fff');dot(4,-12,2,'#fff');
  for(let j=0;j<3;j++){const x=(j-1)*10;line([x,10,x+Math.sin(time*4+j)*5,24+bob],color,2)}
 }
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
function warrior(){
 const hot=time<rage,p=action?clamp((time-action.t)/action.d,0,1):0,i=action?.i;
 const spin=i===0,slam=i===1;
 const s=spin?aim+p*tau*2:aim,side=Math.cos(s)<0?-1:1;
 const walk=running?Math.sin(stride):0,wind=running?9:3;
 const swing=clamp((p-.28)/.45,0,1),cut=swing*swing*(3-2*swing);
 const drive=Math.sin(pi*p),bob=running?Math.abs(walk)*4:Math.sin(time*3)*1.2;
 const gold='#e6ad55',dark='#090c17',silver='#9aaec1',red='#b51e29';
 at(hero.x,hero.y);c.lineJoin='round';c.lineCap='round';
 at(0,29);c.scale(1,.37);glow(0,0,48,'#030411fa');if(hot){ring(0,0,39,'#ff4e2c',2);glow(0,0,74,'#ff280d99')}end();
 if(hot){
  glow(0,-8,57,'#ff310891');
  for(let j=0;j<22;j++){
   const z=(j*.37+time*1.43)%1,x=Math.sin(j*72+time)*32;
   line([x,25-z*76,x+Math.sin(j)*4,18-z*76],j%3?'#ff4728a0':'#ffb058',1.6)
  }
 }
 at(0,0);c.scale(side,1);
 const tail=wind*Math.sin(5*time)-wind*1.6;
 poly([-12,-26,-21,-23,-30+tail,0,-37+tail,20,-23+tail,16,-27+tail,25,-6,19,8,-9],'#510f23');
 poly([-12,-26,-21,-21,-28+tail,0,-36+tail,17,-16+tail,7,-4,-6],red);
 line([-20,-21,-27+tail,1,-35+tail,17],'#f45737',1.9);
 for(const k of [-1,1]){
  const foot=k*(14+walk*13),lift=Math.max(0,k*Math.cos(stride))*(running?10:0);
  line([6*k,5,13*k+walk*k*7,16,foot,28-lift],dark,13);
  at(foot,25-lift);poly([-7,-8,5,-11,6,0,13,4,12,8,-7,8],dark);
  poly([-7,-7,5,-10,3,1,-4,3],'#425065');line([-7,-7,4,-10],gold,2);line([-6,6,10,6],silver,1.3);end()
 }
 at(drive*3,-bob+drive*3,running?.15:drive*.1);
 poly([-18,-25,17,-25,12,-2,18,13,4,9,0,17,-19,12,-13,-3],dark);
 for(const k of [-1,1]){
  at(0,0);c.scale(k,1);
  poly([0,-21,17,-23,11,-10,0,-4],'#3d485e');line([1,-9,12,-15,17,-22],gold,1.8);
  poly([7,-23,14,-31,26,-25,29,-15,15,-13],dark);
  poly([10,-23,15,-29,25,-24,27,-19,16,-19],'#4d566b');
  line([11,-25,16,-30,26,-25,29,-16,16,-14],gold,2);
  line([4,3,13,1,16,10,6,8],gold,1.3);end()
 }
 line([-12,-2,12,-2],'#754328',5);poly([-5,-2,0,-7,5,-2,0,3],gold);
 at(2,-34,Math.sin(s)*.16);
 poly([-4,-9,-10,-23,-25,-25,-35,-14,-22,-17,-13,-13,-8,-5],red);
 line([-6,-11,-13,-20,-24,-22,-31,-16],'#ff7451',1.8);
 poly([-14,4,-13,-8,-5,-15,6,-15,15,-7,14,8,5,16,-8,12],dark);
 poly([-12,-2,-11,-8,-4,-13,5,-13,13,-6,14,-3,3,-5],'#687587');
 poly([-11,2,-2,6,4,14,-8,10],'#39475b');poly([8,5,14,2,12,8,6,14],'#536176');
 line([-13,-4,-6,-12,3,-15,13,-8],gold,2);
 line([2,-14,5,-5,6,10],gold,2.6);line([-8,-1,3,2],hot?'#fff':'#ff582d',2.5);line([8,1,14,-1],'#ffb249',2.3);
 glow(4,0,13,'#ff400f79');end();
 end();end();
 let a=side>0?-.83:pi+.83;
 if(spin)a=s;
 else if(slam)a=aim+side*(-1.9+2.17*cut);
 else if(action)a=aim+combo*(-1.36+2.72*cut);
 if(action){const rest=side>0?-.83:pi+.83;const weight=Math.min(1,p*6,(1-p)*6);a=rest+weight*Math.atan2(Math.sin(a-rest),Math.cos(a-rest))}
 const extension=action?12+9*drive:13;
 const hx=extension*Math.cos(a),hy=extension*Math.sin(a)-9;
 function arm(k,offset){
  const tx=hx+offset*Math.cos(a),ty=hy+offset*Math.sin(a);
  const ex=k*19+hx*.23,ey=-6+hy*.35;
  line([k*16,-18,ex,ey,tx,ty],dark,11);line([ex,ey,tx,ty],'#56627a',7);
  dot(tx,ty,5.5,gold);dot(tx,ty,3.9,dark)
 }
 arm(-1,-7);arm(1,4);
 if(spin||action&&swing>.06&&swing<1){
  at(0,-9,a);c.scale(1,spin?1:slam?side:combo);
  c.globalCompositeOperation='lighter';
  for(let j=0;j<(spin?2:1);j++){
   c.rotate(j*pi);
   for(let k=0;k<12;k++){
    const r=92-k*2;ring(0,0,r,hot?'#ff330b60':'#ff8c294a',3,-2.6+k*.18,0)
   }
   ring(0,0,91,'#fff4c5',2.8,-1.72,0);ring(0,0,99,'#ff964d',1.4,-1.25,-.28)
  }end()
 }
 at(hx,hy,a);
 line([-18,0,16,0],dark,6);line([-18,0,16,0],'#884939',3);dot(-17,0,4,gold);
 poly([9,-6,54,-6,74,0,54,6,9,6],dark);
 poly([11,-5,54,-5,74,0,54,5,11,5],hot?'#ff4920':'#637f9e');
 poly([11,-5,54,-5,74,0,11,0],hot?'#ffb736':'#d1e6f0');
 line([12,-5,54,-5,74,0,54,5],'#fff5cd',1.6);
 line([16,0,56,0],hot?'#fff3a7':'#364663',1.6);
 poly([20,-14,12,-13,7,0,12,13,20,14,15,9,13,0,15,-9],gold);
 dot(12,0,5,gold);dot(12,0,3,red);
 if(hot)glow(48,0,24,'#ff501f85');end();end()
}
function renderEffect(f){
 const u=(time-f.t)/f.d,col=f.color;
 at(f.x,f.y);c.globalAlpha=1-u*u;
 if(f.type==='crack'){
  c.rotate(f.a);
  for(const path of f.paths){
   const pts=path.slice(0,2*Math.min(9,2+Math.floor(u*42)));
   line(pts,'#100812',10);line(pts,'#c1370b',6);line(pts,'#ffbd43',3);line(pts,'#fff9c6',1.2)
  }
  glow(74,0,95,'#ff4a1460')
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
 for(const f of fx)if(f.type==='crack')renderEffect(f);
 warnings(c,mobs,time);mobs.forEach(demon);if(!revive)warrior();
 c.globalCompositeOperation='lighter';
 for(const f of fx)if(f.type==='blast')renderEffect(f);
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
 buttons.forEach((b,i)=>{let v=Math.max(0,ready[i]-time);b.classList.toggle('on',i===2&&rage>time||queue.includes(i));b.querySelector('i').style.width=(1-v/skills[i])*90+'%';b.querySelector('em').textContent=i===2&&rage>time?'+'+Math.ceil(rage-time):v?v.toFixed(1):''})
}
if(portrait){
  return (now,selected)=>{
   time=now;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,380);
   c.setTransform(2.85,0,0,2.85,186,224);
   aim=-.22+.065*Math.sin(now*2);warrior();
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>cast(i));
$('auto').onclick=()=>{auto=!auto;manual=locked=null;if(!auto){queue.length=0;say("Нажми на врага или на землю")}$('auto').textContent=auto?'Авто ✓':'Авто ✕';$('auto').classList.toggle('on',auto)};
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
