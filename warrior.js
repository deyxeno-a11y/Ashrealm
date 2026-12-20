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
<header><div><small id="level">AshRealm</small><h1>Воин</h1><div id="vitals"></div><div id="mana" aria-label="Мана"></div><div id="bar"><div id="xp"></div></div><button id="back" type="button">‹ Герои</button> <button id="details" type="button">Параметры</button> <span id="sync"></span></div><div id="stats"></div></header>
<div id="wave"></div><div id="loot"></div><div id="notice"></div>
<footer><span class="potionSlot" id="hpPotionSlot" title="Зелье здоровья · автоматически"><small></small></span><button id="skillUpgrade" type="button">Умения</button><button class="on" id="auto">Авто ✓</button>
<button class="skill" title="Четыре удара вокруг воина" style="--c:#ffd283"><b>⚔</b>Вихрь<i></i><em></em></button>
<button class="skill" title="Раскол земли перед воином" style="--c:#ff842e"><b>ϟ</b>Раскол<i></i><em></em></button>
<button class="skill" title="На 5 секунд повышает скорость атаки и урон" style="--c:#ff5649"><b>♨</b>Берсерк<i></i><em></em></button>
<button class="skill" style="--c:#ffb35c"><b>✦</b>Аватар<i></i><em></em></button><button id="pause" aria-label="Пауза">Ⅱ</button><span class="potionSlot" id="mpPotionSlot" title="Зелье маны · автоматически"><small></small></span></footer>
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
 for(let i=0;i<2400;i++){let x=(cr()-.5)*w,y=(cr()-.5)*h*1.6;dot(x,y,cr()*2,cr()<.5?'#06091040':'#81b4c114')}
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
const skills=[5,8,18,40],ready=[.38,1.8,3,0],rarity=['#ffc763','#68e2ff','#de92ff','#ff9e42'];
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
let hp=0,revive=0,mp=0,hpPotAt=0,mpPotAt=0;const manaCosts=[6,15,18,35];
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
const loadout=gear(nickname,'warrior');
 const skillNames=["Вихрь клинков","Раскол земли","Берсерк","Аватар войны"];const skillKey='ash.skills.v1.'+String(nickname||'preview').toLowerCase()+'.warrior';let skillData={ranks:[0,0,0],books:[0,0,0]};try{const saved=JSON.parse(localStorage.getItem(skillKey));if(saved?.ranks&&saved?.books)skillData=saved}catch{}const saveSkills=()=>{try{localStorage.setItem(skillKey,JSON.stringify(skillData))}catch{}};const ascended=()=>[0,1,2].includes(skillData.ascension);const specialization=()=>level>=20&&ascended()&&validSpecialization(skillData.specialization)?skillData.specialization:-1;const pendingFirst=()=>level>=10&&!ascended();const pendingSecond=()=>level>=20&&ascended()&&specialization()<0;const pendingAscension=()=>pendingFirst()||pendingSecond();const unlocked=i=>i===3?level>=30:(i===0&&Number(skillData.ranks[0])>0)||(i===1&&ascended())||(i===2&&level>=20);const rank=i=>unlocked(i)?Math.min(10,Math.max(1,skillData.ranks[i]||0),1+Math.floor(level/5)):0;const boost=i=>1+.07*(rank(i)-1);let ultimateUntil=0;const cooldown=i=>(i===3?skills[3]-(rank(3)-1)*.5:skills[i])*(1-statsNow().cooldownReduction);
const statsNow=()=>{const st=gearStats(attributes('warrior',level,bonus,time<rage),loadout);if(skillData.ascension===0)st.defense*=1.25;if(skillData.ascension===1)st.attack*=1.15;if(skillData.ascension===2)st.health=Math.round(st.health*1.2);if(time<ultimateUntil)st.attack*=1.3;return applyPassives('warrior',st,skillData,level)};
function damage(m,n,col,skill=false){if(pendingAscension())return;
 if(!m||m.hp<=0)return;
 const {crit,value}=hit(statsNow(),n*(document.documentElement.dataset.ashTowerFloor==='2'?1.18:floor3()?1.55:1),rand(),skill);
 if(specialization()===2&&time<rage&&hp>0){const heal=Math.min(statsNow().health-hp,Math.min(m.hp,value)*.1);if(heal>0){hp+=heal;glowHealAt=time}}
 if(hp>0)hp=Math.min(statsNow().health,hp+Math.min(m.hp,value)*(statsNow().lifesteal||0));m.hp-=value;m.flash=time+.12;
 effect('text',m.x+R(20)-10,m.y-16,crit?1.05:.64,crit?'#ffdf8b':col,{value,crit,criticalHit:crit});
 if(m.hp>0)return;
 kills++;if(level-wave<5&&passiveBook(skillData,level,m.boss))saveSkills();if(level-wave<5&&Math.random()<(m.boss?.12:.008)){const i=1+Math.floor(Math.random()*2);skillData.books[i]++;saveSkills();}dropGear(nickname,'warrior',loadout,level,attributes('warrior',level,bonus),combatPower,(document.documentElement.dataset.ashTowerFloor==='1'?3:document.documentElement.dataset.ashTowerFloor==='2'?6:floor3()?9:wave),m.boss);streak=time-lastKill<1.6?streak+1:1;lastKill=time;
 burst(m.x,m.y,col,m.boss?65:12);effect('blast',m.x,m.y,.34,col,{r:m.boss?138:38});
 const roll=rand(),tier=m.boss?3:roll<.045?2:roll<.2?1:0;
 drops.push({x:m.x,y:m.y,t:time,tier});
 xp+=document.documentElement.dataset.ashTowerFloor==='1'?(m.boss?40:18):document.documentElement.dataset.ashTowerFloor==='2'?(m.boss?90:24):floor3()?(m.boss?120:32):(m.boss?75:10);
 if(xp>=level*95){xp-=level*95;level++;hp=Math.min(statsNow().health,hp+75);say('Уровень '+level+'  ·  Урон +15%');burst(0,0,'#ffda82',45)}
}
function closest(p,list=mobs){let best=null,d=Infinity;for(const m of list)if(m.hp>0&&dist(p,m)<d){best=m;d=dist(p,m)}return best}
const hero={x:0,y:0},queue=[],shockwaves=[];let glowHealAt=-10;
let aim=.15,stride=0,running=false,rage=0,action=null,locked=null,combo=1,manual=null;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function cast(i){
 if(pendingAscension())return;
 if(!unlocked(i)||mp<manaCosts[i])return;
 if(revive||paused||ready[i]>time||queue.includes(i))return;
 if(i===3){if(!mobs.some(m=>m.hp>0)||time<ultimateUntil)return;mp-=manaCosts[3];ultimateUntil=time+6;ready[3]=time+cooldown(3);burst(hero.x,hero.y,'#ffb35c',48,180);say('Аватар войны · 6 сек');return}
 if(i===2){
  mp-=manaCosts[i];rage=time+5*boost(2);ready[i]=time+skills[i]*(1-statsNow().cooldownReduction);burst(hero.x,hero.y,'#ff3b22',28);
  say('Берсерк · 5 сек');return
 }
 if(closest(hero))queue.push(i)
}
canvas.onpointerdown=e=>{
 if(revive||paused||auto)return;
 const point={x:(e.clientX-X)/S,y:(e.clientY-Y)/S};
 const m=closest(point);manual=m&&dist(m,point)<45?m:point;locked=null
};
function strike(m,n,col,skill=false){
 damage(m,n,col,skill);burst(m.x,m.y,col,9,162)
}
function splitEarth(a,origin=hero,mult=1){
 const x=origin.x,y=origin.y,dx=Math.cos(a),dy=Math.sin(a);
 shake=6;burst(x+dx*70,y+dy*70,'#ff9743',42,245);
 const paths=[];
 for(let j=-3;j<=3;j++){
  const path=[36,0];for(let k=1;k<=8;k++)path.push(36+k*(24-Math.abs(j)*3)+R(12),j*k*5+R(24)-12);
  paths.push(path)
 }
 effect('crack',x,y,mult===1?.86:.65,mult===1?'#ff7221':'#ffdc90',{a,paths,echo:mult!==1});if(mult===1&&specialization()===1)shockwaves.push({at:time+.45,a,x,y});
 for(const m of mobs){
  const f=(m.x-x)*dx+(m.y-y)*dy,s=Math.abs((m.y-y)*dx-(m.x-x)*dy);
  if(f>=-12&&f<=228&&s<46+f*.44)strike(m,165*boost(1)*mult,mult===1?'#ffbf68':'#ffe1a0',true)
 }
}
function fight(dt){
 running=false;if(auto)cast(3);
 if(unlocked(2)&&auto&&mobs.length&&time>=ready[2])cast(2);
 if(manual&&manual.hp<=0)manual=null;
 if(action){
  const b=action,p=(time-b.t)/b.d;
  if(b.i===0){
   while(b.hits<(specialization()===0?6:4)&&p>=.09+b.hits*(specialization()===0?.15:.25)){
    b.hits++;
    for(const m of mobs)if(dist(m,hero)<108)strike(m,48*boost(0),'#ffe8a7',true)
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
 if(!locked||locked.hp<=0||manual||(floor3()&&locked.hp!==undefined&&!mobs.includes(locked)))locked=manual||closest(hero);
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
  else if(unlocked(1)&&ready[1]<=time)i=1;
  else if(ready[0]<=time)i=0
 }
 if(i>=0&&mp<manaCosts[i])i=-1;if(i>=0){mp-=manaCosts[i];ready[i]=time+skills[i]*(1-statsNow().cooldownReduction);}
 combo*=-1;
 action={i,t:time,d:i<0?statsNow().windup:(i===0?1.02:.73)/statsNow().speed,hits:0}
}
function boundHero(){
 if(floor3()){hero.x=clamp(hero.x,-W/S*.5+12,W/S*.5-12);hero.y=clamp(hero.y,(H*350/650-Y)/S,(H*.97-Y)/S);return;}
 const mx=W/S*.5-66,my=H/S*.5-Math.min(135,H/S*.22);
 hero.x=clamp(hero.x,-mx,mx);hero.y=clamp(hero.y,-my,my)
}
function receive(){
 const loss=attacks(mobs,hero,time,wave,statsNow().defense)*(floor3()?0.45:1)*(wave<10?.85:1)*(time<ultimateUntil?.7:1)*(1-(statsNow().damageReduction||0));
 if(!loss)return;
 hp=Math.max(0,hp-Math.round(loss));shake=Math.max(shake,3);
 effect('text',hero.x,hero.y-42,.84,'#ff5252',{value:'−'+loss,crit:true});
 burst(hero.x,hero.y,'#ff5439',12,120);
 if(!hp){
  shockwaves.length=0;ultimateUntil=0;revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;
  running=false;locked=manual=null;rage=0;
  for(const m of mobs)m.swing=null
 }
}
function floor3Bounds(o){if(!floor3())return;const mx=Math.max(0,W/S*.5-36);o.x=clamp(o.x,-mx,mx);o.y=clamp(o.y,(H*.56-Y)/S,(H*.91-Y)/S);}
function step(dt){if(pendingAscension())return;
 time+=dt;shake*=Math.exp(-dt*10);boundHero();
 if(revive){
  if(time<revive){deathMenu(revive-time,wave);fx=fx.filter(f=>time<f.t+f.d);sparks=[];return}
  revive=0;deathMenu(0,wave);hp=statsNow().health;mp=statsNow().mana;wave=Math.max(0,wave-2);
  mobs=[];fx=[];sparks=[];hero.x=hero.y=0;ready.fill(time);
  $('notice').textContent='';banner=0;start();return
 }
 const vit=statsNow();if(time<ultimateUntil&&hp>0)hp=Math.min(vit.health,hp+dt*vit.health*.05);mp=Math.min(vit.mana,mp+dt*vit.mana*.025);if(hp>0&&hp<=vit.health*.8&&time>=hpPotAt&&usePotion(nickname,'warrior',loadout,'hpPotion')){hp=Math.min(vit.health,hp+Math.round(vit.health*.25));hpPotAt=time+8}if(mp<=vit.mana*.8&&time>=mpPotAt&&usePotion(nickname,'warrior',loadout,'mpPotion')){mp=Math.min(vit.mana,mp+vit.mana*.30);mpPotAt=time+8}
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
  if(m.swing){if(floor3()){const mx=Math.max(0,W/S*.5-66),my=Math.max(0,H/S*.5-Math.min(135,H/S*.22));m.x=clamp(m.x,-mx,mx);m.y=clamp(m.y,-my,my);}continue;}
  const d=dist(m,hero),a=Math.atan2(hero.y-m.y,hero.x-m.x);
  const speed=clamp((d-(floor3()&&m.type==='cultist'?170:m.boss?60:49))*4,-65,m.v*1.85);
  const side=14*Math.sin(time*2+m.phase);
  m.x+=dt*(speed*Math.cos(a)-side*Math.sin(a));m.y+=dt*(speed*Math.sin(a)+side*Math.cos(a));
  if(floor3()){const mx=Math.max(0,W/S*.5-66),my=Math.max(0,H/S*.5-Math.min(135,H/S*.22));m.x=clamp(m.x,-mx,mx);m.y=clamp(m.y,-my,my);}
 }
 for(let i=0;i<mobs.length;i++)for(let j=0;j<i;j++){
  const m=mobs[i],n=mobs[j],d=dist(m,n),gap=m.boss||n.boss?49:28;
  if(!m.swing&&!n.swing&&d>0&&d<gap){const k=(gap-d)*Math.min(.4,dt*8)/d,x=(m.x-n.x)*k,y=(m.y-n.y)*k;m.x+=x;m.y+=y;n.x-=x;n.y-=y}
 }
 fight(dt);
 while(shockwaves.length&&shockwaves[0].at<=time){const e=shockwaves.shift();splitEarth(e.a,e,.5)}
 (floor3()?updateMorvain:updateSealWardenSkills)(mobs,time,hero,(amount,kind)=>{
  if(revive||hp<=0)return;
  const loss=Math.max(1,Math.round(amount*(floor3()?0.45:1)*(1-(statsNow().damageReduction||0))));
  hp=Math.max(0,hp-loss);shake=Math.max(shake,6);
  effect('text',hero.x,hero.y-55,.9,'#ff6969',{value:'−'+loss,crit:true});
  burst(hero.x,hero.y,kind==='nova'?'#bd7bff':'#ff9b60',18,180);
  if(!hp){revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;for(const mob of mobs)mob.swing=null}
 },()=>{shake=Math.max(shake,11);});
 receive();
 for(const m of mobs)floor3Bounds(m);
 fx=fx.filter(f=>time<f.t+f.d);mobs=mobs.filter(m=>m.hp>0);
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;p.l-=dt}
 sparks=sparks.filter(p=>p.l>0);
 for(const d of drops)if(time-d.t>1.12){
 const k=Math.min(1,dt*14);d.x+=(hero.x-d.x)*k;d.y+=(hero.y-d.y)*k;
 if(dist(d,hero)<28||time-d.t>1.9){d.dead=true;gold+=(document.documentElement.dataset.ashTowerFloor==='1'?[4,10,20,40]:[5,20,65,240])[d.tier];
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
let cityPose=null;
function warrior(){
 const hot=time<rage,p=action?clamp((time-action.t)/action.d,0,1):0,i=action?.i;
 const spin=i===0,slam=i===1;
 const s=spin?aim+p*tau*(specialization()===0?3:2):aim,side=Math.cos(s)<0?-1:1;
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
   line(pts,'#100812',10);line(pts,'#c1370b',6);line(pts,f.echo?'#fff1af':'#ffbd43',3);line(pts,'#fff9c6',1.2)
  }
  glow(74,0,95,'#ff4a1460')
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
 for(const f of fx)if(f.type==='crack')renderEffect(f);
 drawSealWardenSkills(c,mobs,time);drawMorvainWarnings(c,mobs,time);warnings(c,mobs,time);
 for(const mob of mobs){
  c.save();
  try{demon(mob)}
  catch(error){
   if(!window.__ashMobError){window.__ashMobError=true;console.error('AshRealm enemy renderer:',error)}
   c.restore();c.save();
   c.fillStyle='#e65b79';c.beginPath();c.arc(mob.x,mob.y,16,0,Math.PI*2);c.fill();
  }finally{c.restore()}
 }if(!revive)warrior();
 c.globalCompositeOperation='lighter';if(!revive&&time<ultimateUntil){at(hero.x,hero.y-12);glow(0,0,72,'#ff9b3455');for(let j=0;j<3;j++){const ang=time*2.5+j*tau/3;ring(0,0,38+j*7,'#ffb35c',2,ang,ang+1.2);at(0,0,ang);line([40,-5,53,0,40,5],'#ffe2a2',2);end()}end()}
 if(!revive&&time-glowHealAt<.45){glow(hero.x,hero.y,40,'#f45e7977');ring(hero.x,hero.y+17,30,'#ff9baf',2)}
 for(const f of fx)if(f.type==='blast')renderEffect(f);
 for(const p of sparks){c.globalAlpha=p.l/p.max;line([p.x,p.y,p.x-p.vx*.043,p.y-p.vy*.043],p.color,2.3)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(const f of fx)if(f.type==='text')renderEffect(f)
}
let uiAt=0;
function markEliraLesson(kind){try{const k='ash.elira.tutorial.v1.'+encodeURIComponent(nickname)+'-warrior';const stage=Number(localStorage.getItem(k));if((stage===6&&kind==='skills')||(stage===7&&kind==='upgraded')||(stage===9&&kind==='passives'))localStorage.setItem(k+'.action',kind)}catch{}}
function openSkillUpgrade(){if(revive)return;markEliraLesson('skills');const existing=document.getElementById('skillUpgradeDialog');if(existing){if(!existing.open)existing.show();return}const wasPaused=paused;const d=document.createElement('dialog');d.id='skillUpgradeDialog';d.style.cssText='width:min(460px,90vw);max-height:88dvh;overflow:auto;background:#151c28;color:#eee0c9;border:1px solid #a88a59;border-radius:12px;padding:14px;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);margin:0;z-index:20000;box-shadow:0 20px 80px #000c';document.body.append(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const label=b.textContent||'';if(/Пассивные/.test(label))markEliraLesson('passives');if(/^(↑|Изучить|Улучшить)/.test(label)&&!b.disabled)markEliraLesson('upgraded')},true);d.addEventListener('close',()=>{d.remove();ui()},{once:true});let passiveTab=false;function render(){d.replaceChildren();const tabs=document.createElement('div');tabs.style.cssText='display:flex;gap:8px;margin-bottom:8px';for(const [label,value] of [['Активные',false],['Пассивные',true]]){const b=document.createElement('button');b.textContent=label;b.disabled=passiveTab===value;b.onclick=()=>{passiveTab=value;render()};tabs.append(b)}d.append(tabs);if(passiveTab){passivePanel(d,'warrior',skillData,level,()=>gold,n=>{gold-=n},saveSkills,()=>{render();ui()});const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close);return}const h=document.createElement('h3');h.textContent='Умения · Золото '+gold;d.append(h);skillNames.forEach((name,i)=>{const r=rank(i),cost=100*r*r,cap=Math.min(10,1+Math.floor(level/5)),book=i!==3&&(skillData.books[i]||0)>0;const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px solid #504738';const info=document.createElement('div');info.style.flex='1';info.style.minWidth='0';info.textContent=name+' · '+(r?r+'/10':'Не изучено')+(i===3?'':' · Книг: '+skillData.books[i])+(i===3?(r?' · КД '+(skills[3]-(r-1)*.5)+' сек.':' · Ур. 30'):r?' · '+(i===2&&'warrior'==='warrior'?'Длительность':'Урон')+' +'+((r-1)*7)+'%':' · Ур. '+(i===2?20:10)+' или книга');const requirement=document.createElement('div');requirement.textContent=!r?'Открытие: уровень героя '+[1,10,20,30][i]:r>=10?'Максимальный ранг':'Следующий ранг '+(r+1)+' · уровень героя '+Math.max([1,10,20,30][i],r*5);requirement.style.cssText='font-size:12px;color:'+(r&&r<cap?'#b7dfc5':'#e8b38c');info.append(requirement);const description=document.createElement('div');description.textContent=skillDetails('warrior',i)[1];description.style.cssText='font-size:12px;line-height:1.5;color:#c4d0d5;margin-top:5px';info.append(description);const b=document.createElement('button');b.textContent=!r?'Изучить':r===10?'Максимум':r>=cap?'Ур. '+(r*5):book?'↑ Книга':'↑ '+cost+' зол.';b.disabled=!r||r>=cap||(!book&&gold<cost);b.onclick=()=>{if(!r){if(!skillData.books[i])return;skillData.books[i]--;skillData.ranks[i]=1}else{if(r>=cap||(!book&&gold<cost))return;if(book)skillData.books[i]--;else gold-=cost;skillData.ranks[i]=r+1}saveSkills();render();ui()};const art=skillArt('warrior',i,'#e29a69');art.style.cssText='width:44px;height:44px;flex:0 0 44px;border:1px solid #bda06c;border-radius:6px;'+(!r?'opacity:.55':'');row.append(art,info,b);d.append(row)});const close=document.createElement('button');close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close)}render();try{d.show()}catch(e){d.remove();console.error('Skill dialog failed',e)}}
function ui(){refreshSkillAlert('warrior',skillData,level,gold,skillNames,openSkillUpgrade);refreshGearAlerts(nickname,'warrior',loadout,attributes('warrior',level,bonus),combatPower);updateSpecializationHUD('warrior',specialization(),buttons);for(const [slot,type] of [['hpPotionSlot','hpPotion'],['mpPotionSlot','mpPotion']]){const el=$(slot);if(el){if(!el.querySelector('canvas'))el.prepend(potionIcon({icon:type,rarity:'white',name:type==='hpPotion'?'Зелье здоровья':'Зелье маны'},'warrior'));const n=loadout.items.find(a=>a.icon===type)?.count||0;el.querySelector('small').textContent=n;el.classList.toggle('empty',!n)}}
 updateVitals({...statsNow(),currentMana:mp},xp,hp);
 $('level').textContent=nickname+'  /  Ур. '+level;$('xp').style.width=xp/level/95*100+'%';
 $('stats').innerHTML='<strong class="goldAmount"></strong> золота<br><strong>⚔ БМ '+combatPower(statsNow()).toLocaleString('ru-RU')+'</strong><br>Убито '+kills;
 $('wave').innerHTML=(paused?'ПАУЗА':wave%3?'ВОЛНА '+wave:'БОСС · '+wave)+'<div>'+(time-lastKill<1.6&&streak>=3?'Серия ×'+streak:'Осталось '+(left+mobs.length))+'</div>';
 $('notice').textContent=revive?'':time>banner?'':$('notice').textContent;
 goldAmount($('stats').querySelector('.goldAmount'),gold);
 $('loot').innerHTML=feed.filter(a=>time-a.t<3).map(a=>'<div style="color:'+a.color+'">◇ '+a.text+'</div>').join('');
 buttons.forEach((b,i)=>{b.hidden=!unlocked(i);b.style.display=b.hidden?'none':'';b.disabled=b.hidden||mp<manaCosts[i];let v=Math.max(0,ready[i]-time);b.classList.toggle('on',i===2&&rage>time||queue.includes(i));b.querySelector('i').style.width=(1-v/(cooldown(i)))*90+'%';b.querySelector('em').textContent=i===2&&rage>time?'+'+Math.ceil(rage-time):v?v.toFixed(1):''})
}
if(portrait){
  return (now,selected,cityOptions=null)=>{
   time=now;cityPose=cityOptions;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,380);
   c.setTransform(2.85,0,0,2.85,186,224);
   aim=-.22+.065*Math.sin(now*2);running=Boolean(cityPose?.moving);stride=cityPose?.stride||0;warrior();
  }
 }
 buttons.forEach((b,i)=>{const label=skillNames[i];b.title=label;b.setAttribute('aria-label',label);const art=b.querySelector('b');art.replaceChildren(skillArt('warrior',i,b.style.getPropertyValue('--c').trim()||'#e6c78b'));for(const n of [...b.childNodes])if(n.nodeType===3)n.remove();b.onclick=()=>cast(i)});
$('auto').onclick=()=>{auto=!auto;manual=locked=null;if(!auto){queue.length=0;say("Нажми на врага или на землю")}$('auto').textContent=auto?'Авто ✓':'Авто ✕';$('auto').classList.toggle('on',auto)};
$('skillUpgrade').onclick=openSkillUpgrade;
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';ui()};
let last=0;
function showAscension(){if(!pendingFirst()||document.getElementById('ascensionDialog'))return;const d=document.createElement('dialog');d.id='ascensionDialog';d.style.cssText='width:min(720px,94vw);max-height:90dvh;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at top,#49232b,#21151b 65%);color:#f2e3cb;border:1px solid #b69a65;border-radius:16px;padding:clamp(12px,3vw,28px);box-shadow:0 0 55px #9570e64d;text-align:center';d.innerHTML='<div style="font-size:11px;letter-spacing:4px;color:#e8a3a0">ПЕРВОЕ ВОЗВЫШЕНИЕ · УРОВЕНЬ 10</div><div style="font-size:38px;color:#e4a5a0;text-shadow:0 0 22px #bc6464">✧</div><h2 style="font: bold clamp(22px,4vw,34px) Georgia;margin:5px">Рыцарь</h2><p style="color:#b9a0a0">Сталь закалила твою волю. Выбери свой путь.</p><p style="border:1px solid #a98a58;padding:8px;color:#ffdb98;border-radius:8px">Новое умение: Раскол земли</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px" data-choices></div><p style="font-size:12px;color:#a57878">Можно выбрать только одну постоянную пассивку.</p><button data-confirm disabled>Принять возвышение</button>';d.querySelector('h2').before(ascensionArt('warrior'));d.querySelector('h2').previousElementSibling.previousElementSibling.style.display='none';let chosen=-1;const choices=[['◆','Несокрушимый','+25% физической защиты'],['⚔','Жажда битвы','+15% физической атаки'],['♥','Железное сердце','+20% максимального здоровья']];const confirm=d.querySelector('[data-confirm]');confirm.style.cssText='position:static;display:block;margin:18px auto 8px;min-height:44px;padding:12px 22px;border:1px solid #e3c184;border-radius:8px;background:#512c32;color:#ffe7b8';choices.forEach(([symbol,name,desc],i)=>{const b=document.createElement('button');b.style.cssText='display:grid;gap:7px;justify-items:center;align-content:center;min-height:115px;padding:10px;border:1px solid #a16b69;border-radius:9px;background:#321e26;color:#ffe3dc;white-space:normal';b.innerHTML='<span style="font-size:28px;color:#e6b0a0">'+symbol+'</span><strong>'+name+'</strong><small>'+desc+'</small>';b.firstElementChild.replaceWith(ascensionArt('warrior',i));b.onclick=()=>{chosen=i;for(const x of d.querySelector('[data-choices]').children){x.style.borderColor=x===b?'#f2d18a':'#a16b69';x.style.background=x===b?'#603239':'#321e26';x.setAttribute('aria-pressed',String(x===b))}confirm.disabled=false;confirm.scrollIntoView({block:'end',behavior:'smooth'})};b.type='button';d.querySelector('[data-choices]').append(b)});const accept=()=>{if(chosen<0||!pendingFirst())return;skillData.ascension=chosen;skillData.ranks[1]=Math.max(1,skillData.ranks[1]||0);saveSkills();d.close();d.remove();paused=false;$('pause').textContent='Ⅱ';ui()};confirm.type='button';confirm.onclick=accept;d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);d.showModal();d.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],{duration:420,easing:'ease-out'})}
function loop(now){
 const dt=last?Math.min(.16,(now-last)/1000):0;last=now;
 if(pendingAscension()){if(pendingFirst())showAscension();else showSpecialization('warrior',i=>{if(!pendingSecond()||!validSpecialization(i))return false;const next={...skillData,specialization:i};try{localStorage.setItem(skillKey,JSON.stringify(next))}catch{return false}skillData=next;paused=false;$('pause').textContent='Ⅱ';say(specializations['warrior'][i].name+' · Возвышение принято');ui();return true});draw()}else if(!paused){const steps=Math.max(1,Math.ceil(dt/.034));for(let k=0;k<steps&&!pendingAscension();k++)step(dt/steps);draw();if(time>=uiAt){ui();uiAt=time+.09}}
 frame=requestAnimationFrame(loop)
}

 let frame;
 const num=(key,min=0)=>Number.isFinite(state[key])?Math.max(min,state[key]):min;
 level=num('level',1);xp=num('xp');bonus=0;kills=num('kills');gold=num('gold');wave=num('wave',1)-1;
 hp=Math.min(statsNow().health,num('hp',1));
 if(!Number.isFinite(state.hp))hp=statsNow().health;mp=statsNow().mana; if(!loadout.potionStarter){loadout.potionStarter=true;addPotion(nickname,'warrior',loadout,'hpPotion',10);addPotion(nickname,'warrior',loadout,'mpPotion',10)}
 $('details').onclick=()=>showSheet({...statsNow(),currentMana:mp},xp,hp);
 $('field').setAttribute('aria-label','Арена');
 addEventListener('resize',resize);
 resize();start();ui();if(!state.balanceTest)frame=requestAnimationFrame(loop);
 return {loadout,statsNow,...(state.balanceTest?{testStep:()=>{if(!pendingAscension()&&!revive)step(1/30);return {time,hp,mp,kills,level,xp,gold,dead:!!revive,blocked:pendingAscension(),maxHP:statsNow().health}}}:{}),snapshot:()=>({level,xp,bonus,kills,gold,wave:revive?Math.max(1,wave-1):wave,hp:revive?statsNow().health:hp}),stop(){document.getElementById('ascensionDialog')?.remove();document.getElementById('skillUpgradeDialog')?.remove();deathMenu(0,wave);document.getElementById('gearToast')?.remove();document.getElementById('skillUpgradeToast')?.remove();cancelAnimationFrame(frame);removeEventListener('resize',resize)}}
}
