import {drawPossessedKnight} from './possessed-knight-model.js?v=1';
import {drawArchiveSpecter} from './archive-specter-model.js?v=1';
import {drawRuneKeeper} from './rune-keeper-model.js?v=1';
import {drawMorvain} from './morvain-model.js?v=2';
import {updateMorvain,drawMorvainWarnings} from './morvain-combat.js?v=1';
const floor3=()=>document.documentElement.dataset.ashTowerFloor==='3';
import {updateSealWardenSkills,drawSealWardenSkills} from './seal-warden-skills.js?v=towerbalance3';
import {drawSealWarden} from './seal-warden-model.js?v=nova1';
import {drawCorruptedKeeper} from './corrupted-keeper-model.js?v=1';
import {drawCursedKnight} from './cursed-knight-model.js?v=1';
import {drawAshGuard} from './ash-guard-model.js?v=2';
import {drawTowerSecondFloor,drawTowerThirdFloor} from './tower-floor-art.js?v=3';
import {skillDetails} from './skill-catalog.js?v=1';
import {refreshSkillAlert} from './skill-upgrade-alert.js?v=passive45';
import {applyPassives,passiveBook,passivePanel} from './passives.js?v=passive45';
import {skillArt} from './skill-art.js?v=2';
import {showSpecialization,validSpecialization,updateSpecializationHUD,specializations} from './specialization.js?v=1';
import {ascensionArt} from './ascension-art.js?v=1';
import {deathMenu} from './death.js?v=1';
import {gear,gearStats,dropGear,addPotion,usePotion,icon as potionIcon,refreshGearAlerts} from './equipment.js?v=gear45a';
import {goldAmount} from './currency.js?v=1';
import {attacks,attackingPose,warnings} from './melee.js?v=floor3';
import {attributes,hit,showSheet,updateVitals,combatPower} from './attributes.js?v=gear45a';
export default function create(portrait,state,nickname){
 if(!portrait)document.getElementById('arena').innerHTML=`<canvas id="field"></canvas>
<header><div><small id="level">AshRealm</small><h1>Следопыт</h1><div id="vitals"></div><div id="mana" aria-label="Мана"></div><div id="bar"><div id="xp"></div></div><button id="back" type="button">‹ Герои</button> <button id="details" type="button">Параметры</button> <span id="sync"></span></div><div id="stats"></div></header>
<div id="wave"></div><div id="loot"></div><div id="notice"></div>
<footer><span class="potionSlot" id="hpPotionSlot" title="Зелье здоровья · автоматически"><small></small></span><button id="skillUpgrade" type="button">Умения</button><button class="on" id="auto">Авто ✓</button>
<button class="skill" title="9 стрел широким веером" style="--c:#7ce4b4"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M16 27V4m-4 5 4-5 4 5M16 27 3 10m0 6v-6l6 1M16 27 29 10m-6 1 6-1v6"/></svg></b>Веер стрел<i></i><em></em></button>
<button class="skill" title="Три залпа по 10 стрел" style="--c:#ffc871"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M10 4 4 22m-2-6 2 6 5-3M19 7l-7 21m-2-6 2 6 5-3M29 4l-6 18m-2-6 2 6 5-3"/></svg></b>Дождь стрел<i></i><em></em></button>
<button class="skill" title="Пробивной выстрел сквозь всех врагов на линии" style="--c:#ff9270"><b><svg width="30" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M2 24 29 7l-4 8m4-8-9 1M4 17l9-6M12 25l9-6M3 21l6-4"/></svg></b>Пробой<i></i><em></em></button>
<button class="skill" style="--c:#8affc2"><b>✦</b>Шквал<i></i><em></em></button><button id="pause" aria-label="Пауза">Ⅱ</button><span class="potionSlot" id="mpPotionSlot" title="Зелье маны · автоматически"><small></small></span></footer>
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
 W=innerWidth;H=innerHeight;ratio=Math.min(devicePixelRatio||1,1.7,1900/Math.max(W,H));X=W/2;Y=H*(floor3()?495/650:.504);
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
const skills=[4.5,9,7,40],ready=[.42,1.5,3.36,0],colors=['#7ce4b4','#ffc871','#ff9270'],rarity=['#ffc763','#68e2ff','#de92ff','#ff9e42'];
const dist=(a,b={x:0,y:0})=>Math.hypot(a.x-b.x,a.y-b.y);
function say(s){$('notice').textContent=s;banner=time+1.65}
function spawn(boss=false,initial=false){
 const a=R(tau),r=initial?135+R(150):Math.min(385,Math.min(W/S*.46/Math.max(.01,Math.abs(Math.cos(a))),H/S*.39/Math.max(.01,Math.abs(Math.sin(a))))+R(50));
 const types=['hunter','guardian','cultist','frost','necromancer','phantom'];
 const firstFloor=document.documentElement.dataset.ashTowerFloor==='1',secondFloor=document.documentElement.dataset.ashTowerFloor==='2';const enemyLevel=firstFloor?3:secondFloor?6:Math.max(1,level);
 const unlocked=Math.min(types.length,enemyLevel);
 // The current hero level always has a featured enemy; older enemies remain in the mix.
 const featured=types[(enemyLevel-1)%types.length];
 const type=floor3()?['cursedknight','cultist','corruptedkeeper'][Math.floor(R(3))]:!boss&&document.documentElement.dataset.ashTowerFloor==='2'?(['ashguard','cursedknight','corruptedkeeper'][Math.floor(R(3))]):boss?'guardian':rand()<.72?featured:types[Math.floor(R(unlocked))];
 const variant=boss?enemyLevel:type===featured?enemyLevel:1+Math.floor(R(enemyLevel));
 const healthFactor={corruptedkeeper:1.28,cursedknight:1.12,ashguard:1.65,hunter:.78,guardian:2.5,cultist:.85,frost:1.05,necromancer:1.35,phantom:.9}[type];
 const hp=floor3()?Math.round(125*healthFactor):firstFloor?Math.round((boss?420:70)* (boss?1:Math.min(1.65,healthFactor))):secondFloor?Math.round(100*Math.min(1.4,healthFactor)):(boss?780:65+R(35))*(1+wave*.085)*(boss?1:Math.min(1.65,healthFactor))*(1+(variant-1)*.018)*(wave<10?(boss?.75:.85):1);
 mobs.push({x:r*Math.cos(a),y:r*Math.sin(a)*.88,hp,max:hp,boss,type,variant,phase:R(tau),v:boss?58:({corruptedkeeper:57,cursedknight:105,ashguard:49,hunter:115,guardian:39,cultist:52,frost:64,necromancer:47,phantom:96}[type]+R(15)),flash:0,spawnTime:time,teleportAt:time+3+R(2),summonAt:time+7+R(3)})
}
let hp=0,revive=0,mp=0,hpPotAt=0,mpPotAt=0;const manaCosts=[7,18,14,35];
const hero={x:0,y:0};
function start(clear=false){
 if(clear)hp=Math.min(statsNow().health,hp+Math.round(statsNow().health*(level<10?.18:.10)));
 wave++;const firstFloor=document.documentElement.dataset.ashTowerFloor==='1',secondFloor=document.documentElement.dataset.ashTowerFloor==='2';left=firstFloor?10:secondFloor||floor3()?9:Math.max(18,Math.ceil(wave*9.5)-(wave%3===0?7:0));nextWave=0;
 if(!firstFloor&&!secondFloor&&!floor3()&&wave%3===0){spawn(true,true);say('Владыка стаи')}
 for(let i=0,n=Math.min(left,firstFloor||secondFloor||floor3()?2:level<10?5:15);i<n;i++){spawn(false,true);left--}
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
const loadout=gear(nickname,'archer');
 const skillNames=["Веер стрел","Дождь стрел","Пробой","Шквал стрел"];const skillKey='ash.skills.v1.'+String(nickname||'preview').toLowerCase()+'.archer';let skillData={ranks:[0,0,0],books:[0,0,0]};try{const saved=JSON.parse(localStorage.getItem(skillKey));if(saved?.ranks&&saved?.books)skillData=saved}catch{}const saveSkills=()=>{try{localStorage.setItem(skillKey,JSON.stringify(skillData))}catch{}};const ascended=()=>[0,1,2].includes(skillData.ascension);const specialization=()=>level>=20&&ascended()&&validSpecialization(skillData.specialization)?skillData.specialization:-1;const pendingFirst=()=>level>=10&&!ascended();const pendingSecond=()=>level>=20&&ascended()&&specialization()<0;const pendingAscension=()=>pendingFirst()||pendingSecond();const unlocked=i=>i===3?level>=30:(i===0&&Number(skillData.ranks[0])>0)||(i===1&&ascended())||(i===2&&level>=20);const rank=i=>unlocked(i)?Math.min(10,Math.max(1,skillData.ranks[i]||0),1+Math.floor(level/5)):0;const boost=i=>1+.07*(rank(i)-1);let ultimateUntil=0;const cooldown=i=>(i===3?skills[3]-(rank(3)-1)*.5:skills[i])*(1-statsNow().cooldownReduction);
const statsNow=()=>{const st=gearStats(attributes('archer',level,bonus,false),loadout);if(skillData.ascension===0)st.chance=Math.min(1,st.chance+.10);if(skillData.ascension===1){st.rate*=1.15;st.speed*=1.15;st.windup/=1.15;st.recovery/=1.15}if(skillData.ascension===2)st.multiplier+=.30;if(time<ultimateUntil){st.rate*=1.5;st.speed*=1.5;st.windup/=1.5;st.recovery/=1.5}return applyPassives('archer',st,skillData,level)};
function damage(m,n,col,skill=false){if(pendingAscension())return;
 if(!m||m.hp<=0)return;
 const st=statsNow();const {crit,value}=hit(st,n*(document.documentElement.dataset.ashTowerFloor==='2'?.78:floor3()?.75:1),rand(),skill);
 m.hp-=value;m.flash=time+.12;
 effect('text',m.x+R(20)-10,m.y-16,crit?1.05:.64,crit?'#ffdf8b':col,{value,crit,criticalHit:crit});
 if(m.hp>0)return;
 kills++;if(level-wave<5&&passiveBook(skillData,level,m.boss))saveSkills();if(level-wave<5&&Math.random()<(m.boss?.12:.008)){const i=1+Math.floor(Math.random()*2);skillData.books[i]++;saveSkills();}dropGear(nickname,'archer',loadout,level,attributes('archer',level,bonus),combatPower,(document.documentElement.dataset.ashTowerFloor==='1'?3:document.documentElement.dataset.ashTowerFloor==='2'?6:floor3()?9:wave),m.boss);streak=time-lastKill<1.6?streak+1:1;lastKill=time;
 burst(m.x,m.y,col,m.boss?65:12);effect('blast',m.x,m.y,.34,col,{r:m.boss?138:38});
 const roll=rand(),tier=m.boss?3:roll<.045?2:roll<.2?1:0;
 drops.push({x:m.x,y:m.y,t:time,tier});
 xp+=document.documentElement.dataset.ashTowerFloor==='1'?(m.boss?40:18):document.documentElement.dataset.ashTowerFloor==='2'?(m.boss?90:24):floor3()?(m.boss?120:32):(m.boss?75:10);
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
   const spread=specialization()===0?6:4;for(let k=-spread;k<=spread;k++)projectile(tip,aim+k*.88/spread,0)
 }else if(i===1){
   // Three staggered volleys. Mark each landing point before impact.
   for(let j=0;j<7;j++)effect('sky',tip.x,tip.y,.48,colors[i],{angle:aim+(j-3)*.095});
   for(let wave=0;wave<(specialization()===1?4:3);wave++)events.push({at:time+.22+wave*.32,wave})
 }else{
   projectile(tip,aim,i);if(i<0&&time<ultimateUntil)projectile(tip,aim+.035,-1);if(i<0&&rand()<(statsNow().doubleShot||0))projectile(tip,aim-.035,-1);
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
    b.hit.add(m);damage(m,155*boost(2)*(specialization()===2?1.5:1),b.color,true);burst(m.x,m.y,b.color,10,118)
   }else if(t<first){first=t;nearest=m}
  }
  if(nearest){
   damage(nearest,b.kind===0?80*boost(0):64,b.color,b.kind===0);burst(nearest.x,nearest.y,b.color,6,73);b.range=0
  }
  b.x+=dx;b.y+=dy;b.range-=len
 }
 bolts=bolts.filter(b=>b.range>0);
 const due=events.filter(e=>e.at<=time);events=events.filter(e=>e.at>time);
 for(const e of due){
  if(e.wave!==undefined){launchVolley(e.wave);continue}
  const m=closest(e);
  if(m&&dist(e,m)<(m.boss?39:25))damage(m,38*boost(1),colors[1],true);
  burst(e.x,e.y,'#d9ac70',4,52);effect('stuck',e.x,e.y,.42,colors[1])
 }
}
function receive(){
 const loss=attacks(mobs,hero,time,wave,statsNow().defense)*(wave<10?.85:1);
 if(!loss)return;
 hp=Math.max(0,hp-Math.round(loss));shake=Math.max(shake,3);
 effect('text',hero.x,hero.y-42,.84,'#ff5252',{value:'−'+loss,crit:true});
 burst(hero.x,hero.y,'#ff5439',12,120);
 if(!hp){
  ultimateUntil=0;revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;
  events=[];bolts=[];
  for(const m of mobs)m.swing=null
 }
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function floor3Bounds(o){if(!floor3())return;const mx=Math.max(0,W/S*.5-36);o.x=clamp(o.x,-mx,mx);o.y=clamp(o.y,(H*.56-Y)/S,(H*.91-Y)/S);}
function step(dt){if(pendingAscension())return;
 time+=dt;shake*=Math.exp(-dt*10);
 if(revive){
  if(time<revive){deathMenu(revive-time,wave);fx=fx.filter(f=>time<f.t+f.d);sparks=[];return}
  revive=0;deathMenu(0,wave);hp=statsNow().health;mp=statsNow().mana;wave=Math.max(0,wave-2);
  mobs=[];fx=[];sparks=[];hero.x=hero.y=0;ready.fill(time);
  $('notice').textContent='';banner=0;start();return
 }
 const vit=statsNow();mp=Math.min(vit.mana,mp+dt*vit.mana*.025);if(hp>0&&hp<=vit.health*.8&&time>=hpPotAt&&usePotion(nickname,'archer',loadout,'hpPotion')){hp=Math.min(vit.health,hp+Math.round(vit.health*.25));hpPotAt=time+8}if(mp<=vit.mana*.8&&time>=mpPotAt&&usePotion(nickname,'archer',loadout,'mpPotion')){mp=Math.min(vit.mana,mp+vit.mana*.30);mpPotAt=time+8}
 if((document.documentElement.dataset.ashTowerFloor==='2'||floor3())&&document.documentElement.dataset.ashTowerBoss==='summon'){
  mobs.length=0;left=0;nextWave=0;
  const hpBoss=floor3()?650:520;
  mobs.push({x:0,y:-150,hp:hpBoss,max:hpBoss,boss:true,type:floor3()?'morvain':'sealwarden',variant:level,phase:R(tau),v:33,flash:0,spawnTime:time,teleportAt:time+8,summonAt:time+9});
  document.documentElement.dataset.ashTowerBoss='fighting';say(floor3()?'Архивариус Морвейн пробудился!':'Страж Печати пробудился!');
 }
 if((document.documentElement.dataset.ashTowerFloor!=='2'&&!floor3())||document.documentElement.dataset.ashTowerBoss!=='fighting'){
 if(left&&time>=spawnAt&&mobs.length<(['1','2','3'].includes(document.documentElement.dataset.ashTowerFloor)?3:level<10?8:16)){spawn();left--;spawnAt=time+(['1','2','3'].includes(document.documentElement.dataset.ashTowerFloor)?1.5:level<10?.65:.45)}
 }

 if(!left&&!mobs.length&&!['1','2','3'].includes(document.documentElement.dataset.ashTowerFloor)){if(!nextWave)nextWave=time+2.5;if(time>=nextWave)start(true)}
 for(const m of mobs){
 if(m.swing)continue;const d=dist(m),v=(d>(floor3()&&m.type==='cultist'?170:m.boss?100:65)?m.v:0)*dt,a=Math.atan2(m.y,m.x),side=Math.sin(m.phase+time)*11+(d<85?28:0);
 m.x-=v*Math.cos(a)+dt*side*Math.sin(a);m.y-=v*Math.sin(a)-dt*side*Math.cos(a)
 }
 if(auto){cast(3);for(let i=0;i<3;i++)cast(i)}
 shoot();
 advanceArrows(dt);
 (floor3()?updateMorvain:updateSealWardenSkills)(mobs,time,hero,(amount,kind)=>{
  if(revive||hp<=0)return;
  const loss=Math.max(1,Math.round(amount*(1-(statsNow().damageReduction||0))));
  hp=Math.max(0,hp-loss);shake=Math.max(shake,6);
  effect('text',hero.x,hero.y-55,.9,'#ff6969',{value:'−'+loss,crit:true});
  burst(hero.x,hero.y,kind==='nova'?'#bd7bff':'#ff9b60',18,180);
  if(!hp){revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;for(const mob of mobs)mob.swing=null}
 },()=>{shake=Math.max(shake,11);});
 receive();
 if(floor3()){hero.x=clamp(hero.x,-W/S*.5+12,W/S*.5-12);hero.y=clamp(hero.y,(H*350/650-Y)/S,(H*.97-Y)/S);}
 for(const m of mobs)floor3Bounds(m);
 fx=fx.filter(f=>time<f.t+f.d);mobs=mobs.filter(m=>m.hp>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt}
 sparks=sparks.filter(p=>p.l>0);
 for(const d of drops)if(time-d.t>1.12){
 const k=Math.min(1,dt*7);d.x*=1-k;d.y*=1-k;
 if(dist(d)<10){d.dead=true;gold+=(document.documentElement.dataset.ashTowerFloor==='1'?[4,10,20,40]:[5,20,65,240])[d.tier];
 if(d.tier){feed.unshift({text:'Золото +'+[5,20,65,240][d.tier],t:time,color:rarity[d.tier]});feed.length=Math.min(feed.length,3)}
 }}
 drops=drops.filter(d=>!d.dead)
}
function demon(m){
 if(floor3()){const a=m.swing;const pose={...m,combat:true,attackAnim:a?Math.sin(Math.PI*Math.max(0,Math.min(1,(time-a.start)/(a.impact-a.start+.23)))):0};if(m.type==='morvain'){drawMorvain(c,pose,time);return}if(m.type==='cursedknight'){drawPossessedKnight(c,pose,time);return}if(m.type==='cultist'){drawArchiveSpecter(c,pose,time);return}if(m.type==='corruptedkeeper'){drawRuneKeeper(c,pose,time);return}}

 if(m.type==='sealwarden'){drawSealWarden(c,m,time);return;}
 if(m.type==='ashguard'){drawAshGuard(c,m,time);return;}
 if(m.type==='cursedknight'){drawCursedKnight(c,m,time);return;}
 if(m.type==='corruptedkeeper'){drawCorruptedKeeper(c,m,time);return;}
 const names={hunter:'Теневой волк',guardian:'Каменный голем',cultist:'Культист Бездны',frost:'Ледяной элементаль',necromancer:'Некромант',phantom:'Призрачный рыцарь'};
 const colors={hunter:'#d89b85',guardian:'#e9bd76',cultist:'#d69af8',frost:'#a8f4ff',necromancer:'#91e8b0',phantom:'#a9a5ff'};
 const kind=m.type||'hunter',accent=colors[kind]||'#e9bd76',phase=time*9+m.phase,walk=Math.sin(phase),bob=Math.sin(phase*2)*1.2;
 const face=m.x>0?-1:1,scale=m.boss?1.85:1.12;
 const P=(p,fill,edge='#101521',w=1.5)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke()};
 const E=(x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=fill;c.fill()};
 const L=(p,col,w=2)=>line(p,col,w);
 const plate=(x,y,p,fill,light,angle=0)=>{at(x,y,angle);P(p,fill);L(p.slice(0,6),light,1.5);end()};
 at(m.x,m.y);attackingPose(c,m,time);c.scale(scale,scale);
 E(0,25,25,7,'#02061099');
 c.save();c.scale(face,1);c.translate(0,bob);
 if(kind==='hunter'){
  // Side-profile quadruped: separate far and near legs, neck, muzzle and tail.
  L([-24,-4,-35,-10,-42,-20],'#22212d',9);L([-25,-5,-35,-11,-42,-20],'#66505a',5);
  for(const near of [false,true]){
   const shift=near?0:5,col=near?'#5d4650':'#292936';
   for(const x of [-18,15]){const a=walk*(x<0?1:-1)*(near?1:-1)*.45;at(x,7+shift,a);P([-6,-4,5,-4,8,8,3,16,8,23,-4,23,-7,14,-4,7],col);L([-3,22,6,22],'#bfa79d',1.5);end()}
   if(!near){P([-29,-7,-20,-17,4,-19,23,-10,24,4,11,13,-19,12,-30,3],'#493944');P([-27,-7,-17,-15,4,-16,15,-9,3,-3,-20,0],'#79616a');}
  }
  P([8,-15,18,-24,29,-19,32,-6,21,7,12,4],'#56434e');
  P([16,-22,17,-39,26,-27,31,-36,35,-20,35,-10,27,-4,19,-10],'#80636b');
  P([18,-34,24,-26,20,-25],'#bc898a');
  P([26,-19,36,-18,45,-12,42,-5,29,-6,23,-11],'#a68b89');
  P([40,-13,46,-12,44,-8,39,-8],'#171b25');L([29,-7,40,-5],'#29212a',2);
  P([35,-6,38,-6,36,0],'#f4dfbc');E(29,-19,2.8,2,accent);
  for(let j=0;j<4;j++)L([-17+j*6,-11,-21+j*6,-3],'#a78a87',1.2);
 }else if(kind==='guardian'){
  for(const side of [-1,1]){
   const x=side*12;plate(x,13,[-9,-6,7,-6,10,11,-9,13],'#454e59','#8e9ba4',walk*side*.12);
   plate(x,24,[-10,-5,10,-5,13,3,-12,5],'#69747b','#b4b9ae');
   at(side*24,-10,walk*side*.13);
   P([-12,-12,9,-15,16,-4,11,8,-12,7],'#7c8688');P([-10,-10,8,-12,12,-5,-5,-3],'#b0b8ad');
   P([-9,7,12,7,15,23,-12,24],'#555e68');P([-13,20,15,19,17,32,-15,33],'#899397');L([-9,24,11,24],accent,1.5);end();
  }
  P([-20,-19,20,-19,23,6,12,17,-12,17,-23,6],'#535d65');
  P([-17,-15,0,-19,17,-15,13,3,0,10,-13,3],'#9ba49d');
  P([-10,-3,0,-11,10,-3,0,9],'#28363d');glow(0,0,12,'#ffbb6655');P([-5,-2,0,-7,5,-2,0,5],accent);
  P([-12,-35,12,-35,16,-24,11,-15,-11,-15,-16,-24],'#747f84');
  P([-10,-32,10,-32,12,-26,-12,-26],'#bfc2b3');L([-10,-24,-3,-23],accent,3);L([3,-23,10,-24],accent,3);
  L([-19,-13,-13,-6,-17,1],'#303c45',2);L([17,5,9,9,13,14],'#303c45',2);
 }else if(kind==='frost'){
  for(const side of [-1,1]){at(side*22,-6,walk*side*.13);P([-10,-12,0,-24,11,-10,9,15,0,24,-9,12],'#367eaa');P([-10,-12,0,-24,0,19,-9,12],'#a4edff');L([0,-22,9,-9], '#efffff',1.5);end()}
  P([-18,-18,0,-29,18,-18,22,6,0,32,-22,6],'#25638e');
  P([-18,-18,0,-29,0,25,-22,6],'#8bd9ed');P([0,-29,18,-18,22,6,0,25],'#4ca5cf');
  P([-9,-34,0,-48,10,-34,8,-20,-8,-20],'#c4f8ff');L([-6,-28,6,-28],'#23678f',3);
  P([-7,-3,0,-12,7,-3,0,10],'#e9ffff');glow(0,0,15,'#9eefff66');
  for(let j=0;j<3;j++){let a=time*1.3+j*tau/3,x=Math.cos(a)*29,y=18+Math.sin(a)*8;P([x-4,y,x,y-8,x+4,y,x,y+8],'#a9efff')}
 }else{
  const lich=kind==='necromancer',knight=kind==='phantom';
  const cloth=lich?'#294b3e':knight?'#343657':'#51335e',trim=lich?'#b2c6a1':knight?'#aeb6dc':'#c79b72',armor=knight?'#626b91':cloth;
  // Full humanoid rig: cape, boots, torso, shoulders, elbows, hands, head, weapon.
  P([-14,-19,14,-19,24,22+walk*2,8,30,-5,25,-24,29-walk*2],cloth);
  for(const side of [-1,1]){at(side*8,12,walk*side*.17);P([-5,-4,5,-4,7,15,-6,15],knight?'#4e5675':'#202831');P([-6,12,6,12,10,20,-7,20],armor);L([-5,13,5,13],trim,1.3);end()}
  P([-14,-20,14,-20,13,5,7,15,-7,15,-13,5],armor);
  P([-11,-17,0,-12,11,-17,8,4,0,9,-8,4],knight?'#8992b4':lich?'#385c4a':'#765080');
  L([-12,7,12,7],trim,3);P([-4,5,0,10,4,5,0,2],trim);
  if(lich){for(let j=0;j<4;j++)L([-7,-11+j*4,0,-9+j*4,7,-11+j*4],'#d5d5b9',2)}
  for(const side of [-1,1]){
   at(side*14,-15,walk*side*.15);
   P([-8,-5,8,-6,11,5,0,10,-10,5],armor);L([-7,-4,7,-5],trim,1.8);
   P([-5,7,5,7,7,20,-6,20],cloth);P([-6,17,7,17,8,24,-7,24],lich?'#cbd0b6':armor);end()
  }
  if(lich){
   P([-10,-36,-6,-41,6,-41,10,-36,9,-26,5,-20,-5,-20,-9,-26],'#dedbc1');
   E(-4,-33,3,3,'#172c27');E(4,-33,3,3,'#172c27');E(-4,-33,1.4,1.4,accent);E(4,-33,1.4,1.4,accent);
   P([-2,-27,0,-31,2,-27],'#34463e');for(let j=0;j<3;j++)L([-4+j*4,-25,-4+j*4,-21],'#59675a',1);
  }else if(knight){
   P([-12,-35,0,-43,12,-35,11,-21,0,-16,-11,-21],'#828dad');
   P([-10,-34,0,-40,10,-34,7,-29,-7,-29],'#b8c1dc');P([-9,-29,9,-29,7,-24,-7,-24],'#171d32');L([-6,-27,6,-27],accent,2);L([0,-39,0,-30],'#d0d7e8',1.5);
  }else{
   P([-15,-28,0,-44,15,-28,11,-17,-11,-17],cloth);P([-10,-29,0,-36,10,-29,6,-19,-6,-19],'#1b1727');P([-5,-29,5,-29,4,-23,-4,-23],'#b99a94');E(-3,-27,1.5,1.5,accent);E(3,-27,1.5,1.5,accent);L([-13,-28,0,-42,13,-28],trim,1.5);
  }
  at(23,5,walk*.13);
  if(knight){P([-3,12,3,12,3,-35,0,-45,-3,-35],'#c0c8e5');L([0,-39,0,9],'#f1edff',1.5);L([-9,9,9,9],trim,4);L([0,12,0,23],'#30364c',4)}
  else{L([0,25,0,-38],'#241e29',6);L([0,25,0,-38],trim,3);P([-7,-39,0,-49,7,-39,0,-31],accent);glow(0,-39,13,lich?'#77ffaa66':'#b879ff66')}
  end();
 }
 if(m.flash>time){E(0,-8,12,12,'#ffffff33')}
 c.restore();
 if(m.boss||m.hp<m.max){L([-18,-54,18,-54],'#140d1b',4);L([-18,-54,-18+36*Math.max(0,m.hp/m.max),-54],accent,2)}
 c.font='bold 10px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#090d19';
 const label=(m.boss?'Владыка големов':names[kind]||'Существо')+' '+(m.variant||1);
 c.strokeText(label,0,-62);c.fillStyle='#e7e4d9';c.fillText(label,0,-62);
 end();
}
let aim=.1,action=null,lastRelease=-2,lastColor='#ffce7c';
const queue=[],pivot={x:0,y:-18};
function cast(i){
 if(pendingAscension())return;
 if(!unlocked(i)||mp<manaCosts[i])return;
 if(revive||paused||time<ready[i]||queue.includes(i)||!closest(pivot))return;
 if(i===3){if(!mobs.some(m=>m.hp>0)||time<ultimateUntil)return;mp-=manaCosts[3];ultimateUntil=time+6;ready[3]=time+cooldown(3);burst(0,0,'#8affc2',48,180);say('Шквал стрел · 6 сек');return}
 queue.push(i);ready[i]=time+skills[i]*(1-statsNow().cooldownReduction)
}
function shoot(){
 if(!action&&time>=lastRelease+statsNow().recovery&&(queue.length||auto)){
   const target=closest(pivot);
   if(!target){queue.length=0;return}
   let i=queue.length?queue.shift():-1;if(i>=0&&mp<manaCosts[i])i=-1;if(i>=0)mp-=manaCosts[i];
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
let cityPose=null;
function ranger(){
 const p=action?Math.min(1,(time-action.start)/action.duration):0;
 const drawPower=Math.sin(p*pi/2),recoil=Math.max(0,1-(time-lastRelease)*8.5);
 const facing=Math.cos(aim)<0?-1:1,angle=Math.atan2(Math.sin(aim),Math.abs(Math.cos(aim)));
 const col=action?(colors[action.i]||'#ffd27c'):lastColor;
 const wind=4*Math.sin(time*4)+recoil*5,bob=1.4*Math.sin(time*3)-drawPower;
 const brass='#dea760',trim='#ffe1a0',shade='#080d17';
 at(0,0);c.scale(1,.55);if(!portrait&&!cityPose){glow(0,0,79,'#2acbc435');ring(0,0,64,'#65ebe057',1.3);
 at(0,0,time*.23);rune(55,14,'#7edcd577');end()}glow(0,26,cityPose?33:47,'#03040bfa');end();
 at(0,-18);c.scale(facing,1);c.lineJoin='round';c.lineCap='round';
 // Boots and planted stance
 for(const s of [-1,1]){
  const walk=cityPose?.moving?Math.sin(cityPose.stride)*s:0;at(walk*6,-Math.max(0,walk)*5);c.scale(s,1);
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
 if(f.criticalHit){c.translate(0,-54*u);const pop=1+0.42*Math.sin(Math.PI*Math.min(1,u*4));c.scale(pop,pop);c.textAlign='center';c.strokeStyle='#281008';c.lineWidth=4;c.fillStyle='#ffd477';c.font='900 13px system-ui';c.strokeText('КРИТ!',0,-22);c.fillText('КРИТ!',0,-22);c.font='900 29px Georgia';c.strokeText(f.value,0,3);c.fillText(f.value,0,3);if(u<.42){c.strokeStyle='#ffdc86';c.lineWidth=2*(1-u/.42);for(let i=0;i<8;i++){const a=i*Math.PI/4,r=19+u*60;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+8),Math.sin(a)*(r+8));c.stroke()}}}else{c.font='bold '+(f.crit?23:16)+'px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#090612';c.fillStyle=col;c.strokeText(f.value,0,-40*u);c.fillText(f.value,0,-40*u)}
 }else{
 let r=f.r*(1-(1-u)**3);glow(0,0,r+8,col+'dd');glow(0,0,Math.max(1,f.r*(1-u)*.72),'#fff4c7');
 ring(0,0,r,col,4*(1-u)+.1);ring(0,0,r*.8,'#fff6bd',1.1);
 for(let i=0;i<14;i++){c.rotate(tau/14);line([0,r*.53,0,r*(1.12+.17*Math.sin(7*i))],col,1.7)}
 }end()
}
function draw(){
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);drawTowerSecondFloor(c,bg.width,bg.height);drawTowerThirdFloor(c,bg.width,bg.height);
 c.setTransform(S*ratio,0,0,S*ratio,(X+R(shake)-shake/2)*ratio,(Y+R(shake)-shake/2)*ratio);
 for(const [x,y] of torches){glow(x,y,80+7*Math.sin(time*9+x),'#ff762185');for(let i=0;i<7;i++){let h=(time*36+i*5)%33;dot(x+Math.sin(time*6+i)*4,y-h,8-h*.21,i%2?'#ffc15b':'#ff661a')}glow(x,y-8,13,'#fffeb2')}
 for(let i=0;i<95;i++){let h=H/S,w=W/S;dot(Math.sin(i*1347)*w*.52+12*Math.sin(time+i),h/2-(time*(i%13+9)+i*53)%h,1.1,i%2?'#fda54ea0':'#94e8ff73')}
 for(const d of drops){at(d.x,d.y);const col=rarity[d.tier];glow(0,0,17,col+'99');
 if(d.tier){const g=c.createLinearGradient(0,0,0,-78);g.addColorStop(0,col);g.addColorStop(1,col+'00');poly([-3,0,-6,-78,6,-78,3,0],g)}
 poly([0,-9,6,-1,0,6,-6,-1],col);line([-4,-2,0,-7,3,-2],'#fff',1.5);end()}
 drawSealWardenSkills(c,mobs,time);drawMorvainWarnings(c,mobs,time);warnings(c,mobs,time);
 for(const mob of mobs){
  c.save();
  try{demon(mob)}
  catch(error){
   if(!window.__ashMobError){window.__ashMobError=true;console.error('AshRealm enemy renderer:',error)}
   c.restore();c.save();
   c.fillStyle='#e65b79';c.beginPath();c.arc(mob.x,mob.y,16,0,Math.PI*2);c.fill();
  }finally{c.restore()}
 }if(!revive)ranger();
 c.globalCompositeOperation='lighter';if(!revive&&time<ultimateUntil){at(0,-12);glow(0,0,72,'#4cff9c55');for(let j=0;j<3;j++){const ang=time*5+j*tau/3;ring(0,0,38+j*7,'#8affc2',2,ang,ang+1.2);at(0,0,ang);line([40,-5,53,0,40,5],'#d4ffe9',2);end()}end()}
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
function markEliraLesson(kind){try{const k='ash.elira.tutorial.v1.'+encodeURIComponent(nickname)+'-archer';const stage=Number(localStorage.getItem(k));if((stage===6&&kind==='skills')||(stage===7&&kind==='upgraded')||(stage===9&&kind==='passives'))localStorage.setItem(k+'.action',kind)}catch{}}
function openSkillUpgrade(){if(revive)return;markEliraLesson('skills');const existing=document.getElementById('skillUpgradeDialog');if(existing){if(!existing.open)existing.show();return}const wasPaused=paused;const d=document.createElement('dialog');d.id='skillUpgradeDialog';d.style.cssText='width:min(460px,90vw);max-height:88dvh;overflow:auto;background:#151c28;color:#eee0c9;border:1px solid #a88a59;border-radius:12px;padding:14px;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);margin:0;z-index:20000;box-shadow:0 20px 80px #000c';document.body.append(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const label=b.textContent||'';if(/Пассивные/.test(label))markEliraLesson('passives');if(/^(↑|Изучить|Улучшить)/.test(label)&&!b.disabled)markEliraLesson('upgraded')},true);d.addEventListener('close',()=>{d.remove();ui()},{once:true});let passiveTab=false;function render(){d.replaceChildren();const tabs=document.createElement('div');tabs.style.cssText='display:flex;gap:8px;margin-bottom:8px';for(const [label,value] of [['Активные',false],['Пассивные',true]]){const b=document.createElement('button');b.textContent=label;b.disabled=passiveTab===value;b.onclick=()=>{passiveTab=value;render()};tabs.append(b)}d.append(tabs);if(passiveTab){passivePanel(d,'archer',skillData,level,()=>gold,n=>{gold-=n},saveSkills,()=>{render();ui()});const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close);return}const h=document.createElement('h3');h.textContent='Умения · Золото '+gold;d.append(h);skillNames.forEach((name,i)=>{const r=rank(i),cost=100*r*r,cap=Math.min(10,1+Math.floor(level/5)),book=i!==3&&(skillData.books[i]||0)>0;const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #504738';const info=document.createElement('div');info.style.flex='1';info.style.minWidth='0';info.textContent=name+' · '+(r?r+'/10':'Не изучено')+(i===3?'':' · Книг: '+skillData.books[i])+(i===3?(r?' · КД '+(skills[3]-(r-1)*.5)+' сек.':' · Ур. 30'):r?' · '+(i===2&&'archer'==='warrior'?'Длительность':'Урон')+' +'+((r-1)*7)+'%':' · Ур. '+(i===2?20:10)+' или книга');const requirement=document.createElement('div');requirement.textContent=!r?'Открытие: уровень героя '+[1,10,20,30][i]:r>=10?'Максимальный ранг':'Следующий ранг '+(r+1)+' · уровень героя '+Math.max([1,10,20,30][i],r*5);requirement.style.cssText='font-size:12px;color:'+(r&&r<cap?'#b7dfc5':'#e8b38c');info.append(requirement);const description=document.createElement('div');description.textContent=skillDetails('archer',i)[1];description.style.cssText='font-size:12px;line-height:1.5;color:#c4d0d5;margin-top:5px';info.append(description);const b=document.createElement('button');b.textContent=!r?'Изучить':r===10?'Максимум':r>=cap?'Ур. '+(r*5):book?'↑ Книга':'↑ '+cost+' зол.';b.disabled=!r||r>=cap||(!book&&gold<cost);b.onclick=()=>{if(!r){if(!skillData.books[i])return;skillData.books[i]--;skillData.ranks[i]=1}else{if(r>=cap||(!book&&gold<cost))return;if(book)skillData.books[i]--;else gold-=cost;skillData.ranks[i]=r+1}saveSkills();render();ui()};const art=skillArt('archer',i,'#69c99a');art.style.cssText='width:44px;height:44px;flex:0 0 44px;border:1px solid #bda06c;border-radius:6px;'+(!r?'opacity:.55':'');row.append(art,info,b);d.append(row)});const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close)}render();try{d.show()}catch(e){d.remove();console.error('Skill dialog failed',e)}}
function ui(){refreshSkillAlert('archer',skillData,level,gold,skillNames,openSkillUpgrade);refreshGearAlerts(nickname,'archer',loadout,attributes('archer',level,bonus),combatPower);updateSpecializationHUD('archer',specialization(),buttons);for(const [slot,type] of [['hpPotionSlot','hpPotion'],['mpPotionSlot','mpPotion']]){const el=$(slot);if(el){if(!el.querySelector('canvas'))el.prepend(potionIcon({icon:type,rarity:'white',name:type==='hpPotion'?'Зелье здоровья':'Зелье маны'},'archer'));const n=loadout.items.find(a=>a.icon===type)?.count||0;el.querySelector('small').textContent=n;el.classList.toggle('empty',!n)}}
 updateVitals({...statsNow(),currentMana:mp},xp,hp);
 $('level').textContent=nickname+'  /  Ур. '+level;$('xp').style.width=xp/level/95*100+'%';
 $('stats').innerHTML='<strong class="goldAmount"></strong> золота<br><strong>⚔ БМ '+combatPower(statsNow()).toLocaleString('ru-RU')+'</strong><br>Убито '+kills;
 $('wave').innerHTML=(paused?'ПАУЗА':wave%3?'ВОЛНА '+wave:'БОСС · '+wave)+'<div>'+(time-lastKill<1.6&&streak>=3?'Серия ×'+streak:'Осталось '+(left+mobs.length))+'</div>';
 $('notice').textContent=revive?'':time>banner?'':$('notice').textContent;
 goldAmount($('stats').querySelector('.goldAmount'),gold);
 $('loot').innerHTML=feed.filter(a=>time-a.t<3).map(a=>'<div style="color:'+a.color+'">◇ '+a.text+'</div>').join('');
 buttons.forEach((b,i)=>{b.hidden=!unlocked(i);b.style.display=b.hidden?'none':'';b.disabled=b.hidden||mp<manaCosts[i];let v=Math.max(0,ready[i]-time);b.querySelector('i').style.width=(1-v/(cooldown(i)))*90+'%';b.querySelector('em').textContent=v?v.toFixed(1):''})
}
if(portrait){
  return (now,selected,cityOptions=null)=>{
   time=now;cityPose=cityOptions;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,380);
   c.setTransform(2.85,0,0,2.85,186,224);
   aim=-.22+.065*Math.sin(now*2);action=selected?{i:-1,start:now-(.23+.08*Math.sin(now*2)),duration:.48}:null;ranger();
  }
 }
 buttons.forEach((b,i)=>{const label=skillNames[i];b.title=label;b.setAttribute('aria-label',label);const art=b.querySelector('b');art.replaceChildren(skillArt('archer',i,b.style.getPropertyValue('--c').trim()||'#e6c78b'));for(const n of [...b.childNodes])if(n.nodeType===3)n.remove();b.onclick=()=>cast(i)});
$('auto').onclick=()=>{auto=!auto;if(!auto){for(const i of queue)ready[i]=time;queue.length=0;}$('auto').textContent=auto?'Авто ✓':'Авто ✕';$('auto').classList.toggle('on',auto)};
$('skillUpgrade').onclick=openSkillUpgrade;
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';ui()};
let last=0;
function showAscension(){if(!pendingFirst()||document.getElementById('ascensionDialog'))return;const d=document.createElement('dialog');d.id='ascensionDialog';d.style.cssText='width:min(720px,94vw);max-height:90dvh;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at top,#234b3b,#111f1b 65%);color:#f2e3cb;border:1px solid #b69a65;border-radius:16px;padding:clamp(12px,3vw,28px);box-shadow:0 0 55px #9570e64d;text-align:center';d.innerHTML='<div style="font-size:11px;letter-spacing:4px;color:#a9e8c2">ПЕРВОЕ ВОЗВЫШЕНИЕ · УРОВЕНЬ 10</div><div style="font-size:38px;color:#c5ffe0;text-shadow:0 0 22px #70c99b">✧</div><h2 style="font: bold clamp(22px,4vw,34px) Georgia;margin:5px">Следопыт</h2><p style="color:#b0d9c2">Ветер ведёт твою стрелу. Выбери свой путь.</p><p style="border:1px solid #a98a58;padding:8px;color:#ffdb98;border-radius:8px">Новое умение: Дождь стрел</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px" data-choices></div><p style="font-size:12px;color:#7aa38b">Можно выбрать только одну постоянную пассивку.</p><button data-confirm disabled>Принять возвышение</button>';d.querySelector('h2').before(ascensionArt('archer'));d.querySelector('h2').previousElementSibling.previousElementSibling.style.display='none';let chosen=-1;const choices=[['◉','Соколиный глаз','+10 п.п. шанса крита'],['➶','Стремительная тетива','+15% скорости атаки'],['✦','Смертельная точность','+30 п.п. критического урона']];const confirm=d.querySelector('[data-confirm]');confirm.style.cssText='position:static;display:block;margin:18px auto 8px;min-height:44px;padding:12px 22px;border:1px solid #e3c184;border-radius:8px;background:#284b3b;color:#ffe7b8';choices.forEach(([symbol,name,desc],i)=>{const b=document.createElement('button');b.style.cssText='display:grid;gap:7px;justify-items:center;align-content:center;min-height:115px;padding:10px;border:1px solid #618d75;border-radius:9px;background:#1d362a;color:#e1ffed;white-space:normal';b.innerHTML='<span style="font-size:28px;color:#b4ffd6">'+symbol+'</span><strong>'+name+'</strong><small>'+desc+'</small>';b.firstElementChild.replaceWith(ascensionArt('archer',i));b.onclick=()=>{chosen=i;for(const x of d.querySelector('[data-choices]').children){x.style.borderColor=x===b?'#f2d18a':'#618d75';x.style.background=x===b?'#365f49':'#1d362a';x.setAttribute('aria-pressed',String(x===b))}confirm.disabled=false;confirm.scrollIntoView({block:'end',behavior:'smooth'})};b.type='button';d.querySelector('[data-choices]').append(b)});const accept=()=>{if(chosen<0||!pendingFirst())return;skillData.ascension=chosen;skillData.ranks[1]=Math.max(1,skillData.ranks[1]||0);saveSkills();d.close();d.remove();paused=false;$('pause').textContent='Ⅱ';ui()};confirm.type='button';confirm.onclick=accept;d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);d.showModal();d.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'})}
function loop(now){
 const dt=last?Math.min(.16,(now-last)/1000):0;last=now;
 if(pendingAscension()){if(pendingFirst())showAscension();else showSpecialization('archer',i=>{if(!pendingSecond()||!validSpecialization(i))return false;const next={...skillData,specialization:i};try{localStorage.setItem(skillKey,JSON.stringify(next))}catch{return false}skillData=next;paused=false;$('pause').textContent='Ⅱ';say(specializations['archer'][i].name+' · Возвышение принято');ui();return true});draw()}else if(!paused){const steps=Math.max(1,Math.ceil(dt/.034));for(let k=0;k<steps&&!pendingAscension();k++)step(dt/steps);draw();if(time>=uiAt){ui();uiAt=time+.09}}
 frame=requestAnimationFrame(loop)
}

 let frame;
 const num=(key,min=0)=>Number.isFinite(state[key])?Math.max(min,state[key]):min;
 level=num('level',1);xp=num('xp');bonus=0;kills=num('kills');gold=num('gold');wave=num('wave',1)-1;
 hp=Math.min(statsNow().health,num('hp',1));
 if(!Number.isFinite(state.hp))hp=statsNow().health;mp=statsNow().mana; if(!loadout.potionStarter){loadout.potionStarter=true;addPotion(nickname,'archer',loadout,'hpPotion',10);addPotion(nickname,'archer',loadout,'mpPotion',10)}
 $('details').onclick=()=>showSheet({...statsNow(),currentMana:mp},xp,hp);
 $('field').setAttribute('aria-label','Арена');
 addEventListener('resize',resize);
 resize();start();ui();if(!state.balanceTest)frame=requestAnimationFrame(loop);
 return {loadout,statsNow,...(state.balanceTest?{testStep:()=>{if(!pendingAscension()&&!revive)step(1/30);return {time,hp,mp,kills,level,xp,gold,dead:!!revive,blocked:pendingAscension(),maxHP:statsNow().health}}}:{}),snapshot:()=>({level,xp,bonus,kills,gold,wave:revive?Math.max(1,wave-1):wave,hp:revive?statsNow().health:hp}),stop(){document.getElementById('ascensionDialog')?.remove();document.getElementById('skillUpgradeDialog')?.remove();deathMenu(0,wave);document.getElementById('gearToast')?.remove();document.getElementById('skillUpgradeToast')?.remove();cancelAnimationFrame(frame);removeEventListener('resize',resize)}}
}
