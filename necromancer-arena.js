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
import {drawTowerSecondFloor,drawTowerThirdFloor,towerHeroOrigin,towerArenaBounds} from './tower-floor-art.js?v=arena-center4';
import {drawNecromancerModel} from './necromancer-model.js?v=3';
import necromancerPortrait from './necromancer.js?v=20261220-selection2';
import {createNecroSkills,necroSkills} from './necromancer-skills.js?v=passive45';
import {necroProgress,necroSkillMenu} from './necromancer-progress.js?v=passive45';
import {necroAscensionPanel} from './necromancer-ascension-ui.js?v=1';
import {necroSkillIcon} from './necromancer-skill-art.js?v=1';
import {necroIncoming} from './necromancer-skills.js?v=passive45';
import {skillArt} from './skill-art.js?v=1';
import {showSpecialization,validSpecialization,updateSpecializationHUD,specializations} from './specialization.js?v=1';
import {ascensionArt} from './ascension-art.js?v=1';
import {deathMenu} from './death.js?v=1';
import {gear,gearStats,dropGear,addPotion,usePotion,icon as potionIcon,refreshGearAlerts} from './equipment.js?v=gear45a';
import {goldAmount} from './currency.js?v=1';
import {incoming,attackingPose,warnings,rangedEnemy,enemyHoldRange,enemyAttackRange,enemyWindup} from './melee.js?v=caster-range1';
import {attributes,hit,showSheet,updateVitals,combatPower} from './attributes.js?v=gear45a';
// Isolated arena scaffold; not registered until necromancer combat is connected.
export default function create(portrait,state,nickname){
 if(portrait)return necromancerPortrait(portrait);
 if(!portrait)document.getElementById('arena').innerHTML=`<canvas id="field"></canvas>
<header><div><small id="level">AshRealm</small><h1>Некромант</h1><div id="vitals"></div><div id="mana" aria-label="Мана"></div><div id="bar"><div id="xp"></div></div><button id="back" type="button">‹ Герои</button> <button id="details" type="button">Параметры</button> <span id="sync"></span></div><div id="stats"></div></header>
<div id="wave"></div><div id="loot"></div><div id="notice"></div>
<footer><span class="potionSlot" id="hpPotionSlot" title="Зелье здоровья · автоматически"><small></small></span><button id="skillUpgrade" type="button">Умения</button><button class="on" id="auto">Авто ✓</button>
<button class="skill" style="--c:#78dfff"><b>ϟ</b>Призыв<i></i><em></em></button>
<button class="skill" style="--c:#ff8343"><b>☄</b>Взрыв<i></i><em></em></button>
<button class="skill" style="--c: #78cfff"><b>❄</b>Проклятие<i></i><em></em></button>
<button class="skill" style="--c:#d6a5ff"><b>◷</b>Голем<i></i><em></em></button><button id="pause" aria-label="Пауза">Ⅱ</button><span class="potionSlot" id="mpPotionSlot" title="Зелье маны · автоматически"><small></small></span></footer>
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
 W=innerWidth;H=innerHeight;ratio=Math.min(devicePixelRatio||1,1.7,1900/Math.max(W,H));X=W/2;
 S=Math.min(W/750,H/680);if(W<H)S=Math.min(W/535,H/890);Y=towerHeroOrigin(H,S);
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
const skills=[2.6,5.6,4.2,24],ready=[.42,1.5,3.36,0],colors=['#82eaff','#ff8f38','#7ecaff'],rarity=['#ffc763','#68e2ff','#de92ff','#ff9e42'];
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
 mobs.push({x:r*Math.cos(a),y:r*Math.sin(a)*.88,hp,max:hp,boss,type,variant,phase:R(tau),v:boss?58:({corruptedkeeper:57,cursedknight:105,ashguard:49,hunter:115,guardian:39,cultist:52,frost:64,necromancer:47,phantom:96}[type]+R(15)),flash:0,spawnTime:time,teleportAt:time+3+R(2),summonAt:time+7+R(3)});towerMobBounds(mobs[mobs.length-1]);
}
let hp=0,revive=0,mp=0,hpPotAt=0,mpPotAt=0;const manaCosts=[12,28,22,50];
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
const loadout=gear(nickname,'necromancer');
 const skillNames=necroSkills.map(s=>s.name),progress=necroProgress(nickname),skillData=progress.data;
 const saveSkills=progress.save,ascended=()=>skillData.ascension>=0&&skillData.ascension<3;
 const specialization=()=>level>=20&&ascended()&&skillData.specialization>=0&&skillData.specialization<3?skillData.specialization:-1;
 const pendingFirst=()=>level>=10&&!ascended(),pendingSecond=()=>level>=20&&ascended()&&specialization()<0;
 const pendingAscension=()=>pendingFirst()||pendingSecond();
 const statsNow=()=>gearStats(attributes('necromancer',level,bonus,false),loadout);
 let boltAt=-10;
const makeCombat=()=>createNecroSkills({stats:()=>({...statsNow(),rate:Math.max(.1,1/(statsNow().recovery+statsNow().windup))}),targets:()=>mobs,hero:()=>hero,damage:(m,n,skill)=>damage(m,n,'#8ef4a4',skill),effect:(type,x,y)=>{
 if(type==='deathCast'){burst(x,y-18,'#8ef4a4',2,30);return}
 if(type==='skeletonSlash'){burst(x,y,'#b8e8c5',3,30);return}
 const large=type==='corpseExplosion',summon=type==='summon',curse=type==='deathCurse';
 const col=large?'#d0ff9d':curse?'#c49aff':'#8ef4a4';
 burst(x,y,col,large?20:summon?9:5,large?150:70);
 effect('blast',x,y,large?.55:.28,col,{r:large?115:summon?60:curse?45:22})
},rank:i=>progress.rank(level,i),passive:i=>progress.passive(level,i),heal:n=>{hp=Math.min(statsNow().health,hp+n)},specialization:()=>progress.data.specialization,ascension:()=>progress.data.ascension,onAttack:()=>{boltAt=time}});
let necro=makeCombat(),necroStart=0;
function damage(m,n,col,skill=false){if(pendingAscension())return;
 if(!m||m.hp<=0)return;
 const st=statsNow(),crit=rand()<st.chance,value=Math.max(1,Math.round(n*(crit?st.multiplier:1)*(skill?1+(st.skillDamage||0):1)));
 m.hp-=value;m.flash=time+.12;
 effect('text',m.x+R(20)-10,m.y-16,crit?1.05:.64,crit?'#ffdf8b':col,{value,crit,criticalHit:crit});
 if(m.hp>0)return;
 necro.killed(m);kills++;progress.dropBook(level,m.boss);dropGear(nickname,'necromancer',loadout,level,attributes('necromancer',level,bonus),combatPower,(document.documentElement.dataset.ashTowerFloor==='1'?3:document.documentElement.dataset.ashTowerFloor==='2'?6:floor3()?9:wave),m.boss);streak=time-lastKill<1.6?streak+1:1;lastKill=time;
 burst(m.x,m.y,col,m.boss?65:12);effect('blast',m.x,m.y,.34,col,{r:m.boss?138:38});
 const roll=rand(),tier=m.boss?3:roll<.045?2:roll<.2?1:0;
 drops.push({x:m.x,y:m.y,t:time,tier});
 xp+=document.documentElement.dataset.ashTowerFloor==='1'?(m.boss?40:18):document.documentElement.dataset.ashTowerFloor==='2'?(m.boss?90:24):floor3()?(m.boss?120:32):(m.boss?75:10);
 if(xp>=level*95){xp-=level*95;level++;hp=Math.min(statsNow().health,hp+75);say('Уровень '+level+' · Новый противник!');burst(0,0,'#ffda82',45)}
}
function closest(p,list=mobs){let best=null,d=Infinity;for(const m of list)if(m.hp>0&&dist(p,m)<d){best=m;d=dist(p,m)}return best}
function enemyTarget(m){let target=hero,best=dist(m,hero);for(const u of necro.summons){if(u.hp<=0)continue;const d=dist(m,u)*(u.golem?.65:.85);if(d<best){best=d;target=u}}return target}
function enemyAttacks(){let total=0;for(const m of mobs){if(m.hp<=0||m.frozen>time){m.swing=null;continue}const reach=rangedEnemy(m)?enemyAttackRange(m):m.boss?106:78;if(m.swing){const a=m.swing;if(!a.done&&time>=a.impact){a.done=true;const targets=m.boss?[hero,...necro.summons]:[a.target];for(const t of targets){if(!t||(t!==hero&&(!necro.summons.includes(t)||t.hp<=0)))continue;if(dist(m,t)>reach+12||dist(t,a)>a.radius)continue;a.hit=true;if(t===hero)total+=incoming(wave,m.boss,statsNow().defense);else{const loss=incoming(wave,m.boss,statsNow().defense*.5);necro.hurtSummon(t,loss);burst(t.x,t.y,'#d8a88c',6,65)}}}if(time>=a.impact+.23)m.swing=null}else{const target=enemyTarget(m);if(dist(m,target)<=reach&&!(time<m.ready)){const impact=time+enemyWindup(m);m.swing={x:target.x,y:target.y,target,start:time,impact,radius:m.boss?51:31};m.ready=impact+(m.boss?2.65:2.15)+m.phase*.09}}}return total}
function receive(){
 const loss=necroIncoming(enemyAttacks()*(wave<10?.85:1)*(1-(statsNow().damageReduction||0)),skillData.ascension);
 if(!loss)return;
 hp=Math.max(0,hp-Math.round(loss));shake=Math.max(shake,3);
 effect('text',hero.x,hero.y-42,.84,'#ff5252',{value:'−'+loss,crit:true});
 burst(hero.x,hero.y,'#ff5439',12,120);
 if(!hp){
  revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;
  events=[];bolts=[];
  for(const m of mobs)m.swing=null
 }
}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
function towerMobBounds(o){towerArenaBounds(o,W,H,S,Y,false);}
function step(dt){if(pendingAscension())return;
 time+=dt;shake*=Math.exp(-dt*10);
 if(revive){
  if(time<revive){deathMenu(revive-time,wave);fx=fx.filter(f=>time<f.t+f.d);sparks=[];return}
  revive=0;deathMenu(0,wave);hp=statsNow().health;mp=statsNow().mana;wave=Math.max(0,wave-2);
  necro=makeCombat();necroStart=time;mobs=[];fx=[];sparks=[];hero.x=hero.y=0;
  $('notice').textContent='';banner=0;start();return
 }
 const vit=statsNow();mp=Math.min(vit.mana,mp+dt*vit.mana*.025);if(hp>0&&hp<=vit.health*.8&&time>=hpPotAt&&usePotion(nickname,'necromancer',loadout,'hpPotion')){hp=Math.min(vit.health,hp+Math.round(vit.health*.25));hpPotAt=time+8}if(mp<=vit.mana*.8&&time>=mpPotAt&&usePotion(nickname,'necromancer',loadout,'mpPotion')){mp=Math.min(vit.mana,mp+vit.mana*.30);mpPotAt=time+8}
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
 if(m.frozen>time||m.swing)continue;
 if(m.type==='phantom'&&time>m.teleportAt){m.teleportAt=time+4+R(2);effect('blast',m.x,m.y,.32,'#b78bff',{r:30});const a=R(tau);m.x+=Math.cos(a)*105;m.y+=Math.sin(a)*85;effect('blast',m.x,m.y,.4,'#b78bff',{r:35})}
 if(m.type==='necromancer'&&time>m.summonAt&&mobs.length<90){m.summonAt=time+9;for(let j=0;j<2;j++){const a=R(tau);mobs.push({x:m.x+Math.cos(a)*35,y:m.y+Math.sin(a)*35,hp:55*(1+wave*.08),max:55*(1+wave*.08),boss:false,type:'hunter',phase:R(tau),v:115,flash:0,spawnTime:time})}effect('blast',m.x,m.y,.55,'#b788ff',{r:65})}
 const target=enemyTarget(m),d=dist(m,target),v=(d>(enemyHoldRange(m,m.boss?100:65))?m.v:0)*dt,a=Math.atan2(m.y-target.y,m.x-target.x),side=Math.sin(m.phase+time)*11+(d<85?28:0);
 m.x-=v*Math.cos(a)+dt*side*Math.sin(a);m.y-=v*Math.sin(a)-dt*side*Math.cos(a)
 }
 if(auto)for(let i=0;i<4;i++)cast(i);
 necro.step(dt);
 (floor3()?updateMorvain:updateSealWardenSkills)(mobs,time,hero,(amount,kind)=>{
  if(revive||hp<=0)return;
  const loss=Math.max(1,Math.round(amount*(1-(statsNow().damageReduction||0))));
  hp=Math.max(0,hp-loss);shake=Math.max(shake,6);
  effect('text',hero.x,hero.y-55,.9,'#ff6969',{value:'−'+loss,crit:true});
  burst(hero.x,hero.y,kind==='nova'?'#bd7bff':'#ff9b60',18,180);
  if(!hp){revive=time+5;document.getElementById('sheet')?.close();deathMenu(5,wave);action=null;queue.length=0;streak=0;lastKill=-10;for(const mob of mobs)mob.swing=null}
 },()=>{shake=Math.max(shake,11);});
 receive();
 towerArenaBounds(hero,W,H,S,Y,true);
 for(const m of mobs)towerMobBounds(m);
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
let castAt=-10,castSkill=-1;
function cast(i){
 if(revive||paused||pendingAscension())return;
 const cost=necro.cast(i,level,mp);if(cost){mp-=cost;castAt=time;castSkill=i}
}
let lastSpell=-1;
function pose(i,p){
 const side=Math.cos(aim)<0?-1:1, pitch=Math.atan2(Math.sin(aim),Math.abs(Math.cos(aim)));
 const wind=Math.sin(p*pi),reach=p*p*(3-2*p),sky=i===1,ice=i===2;
 const x=20+reach*(sky?-4:ice?4:9)-wind*5;
 const y=-14+Math.sin(time*3)*1.2+(sky?-18*reach:ice?13*reach-17*wind:13*Math.sin(pitch)*reach-6*wind);
 const tilt=.13+reach*(sky?-.21:ice?-.13:.65+.43*pitch)-.37*wind;
 return {side,pitch,x,y,tilt,wind,reach,tip:{x:side*(x+34*Math.sin(tilt)),y:y-34*Math.cos(tilt)}}
}
function fireball(x,y,a){
 at(x,y,a);glow(0,0,31,'#ff4d09');
 for(let j=-2;j<=2;j++){
 const h=j*2.8;
 poly([0,h-3,-34-R(25),h+Math.sin(time*46+j)*6,0,h+3],j%2?'#ff4918ad':'#ffb52bcd')}
 dot(0,0,8,'#ff6312');dot(2,0,6,'#fff7bd');glow(3,0,12,'#ffde64');end()
}
let cityPose=null;
function drawNecromancer(){
 const i=action?action.i:lastSpell;
 const p=action?Math.min(1,(time-action.start)/action.duration):Math.max(0,1-(time-lastRelease)/.18);
 const {side,pitch,x,y,tilt,wind,reach}=pose(i,p);
 const col=colors[i]||'#ff872c',gold='#e7ac54',silk='#b32d35',dark='#120c21',cream='#ffe6a4';
 const sway=4*Math.sin(time*3)+wind*6;
 c.lineJoin='round';c.lineCap='round';
 at(0,22);c.scale(1,.46);glow(0,0,cityPose?35:60,'#010410fc');if(!cityPose){ring(0,0,49,col+'88',1.7);
 at(0,0,time*.46);rune(56,16,col+'a8');for(let k=0;k<3;k++){c.rotate(tau/3);line([0,-45,39,22,-39,22,0,-45],col+'65',1.2)}end()}end();
 at(0,0);c.scale(side,1);
 // Split mantle and layered robe
 poly([-9,-31,-21,-26,-29,0,-43+sway,20,-32+sway,17,-36+sway,29,-16,24,2,8],dark);
 poly([-10,-29,-19,-26,-27,2,-40+sway,18,-23,12,-14,0],silk);
 line([-17,-27,-24,0,-38+sway,16],gold,1.5);
 poly([-12,-18,-17,8,-31+sway,25,-14,19,0,10],'#621732');
 for(let k of [-1,1]){const walk=cityPose?.moving?Math.sin(cityPose.stride)*k:0;at(walk*5,-Math.max(0,walk)*3);poly([k*4,12,k*13,14,k*15,27,k*20,30,k*19,33,k*6,32],dark);end()}
 poly([-12,-26,10,-25,8,-5,21,24,8,28,1,24,-10,29,-25,24,-9,-6],dark);
 poly([-11,-24,8,-25,7,-4,17,22,6,25,-6,20,-21,23,-7,-7],'#49234e');
 poly([-7,-17,1,-4,-10,21,-19,22],'#861f39');
 poly([1,-6,7,-7,13,21,6,18],'#be3632');
 line([-22,22,-11,26,0,21,7,25,18,22],gold,1.7);
 poly([-4,-6,5,-6,4,25,0,32,-6,24],'#221936');line([-4,-5,-5,23,0,29,4,24,5,-6],gold,1.1);
 line([-9,-6,8,-8],gold,3);poly([-4,-6,0,-11,4,-7,0,-2],cream);
 at(3*reach-3*wind,-25+Math.sin(time*3)-wind*2);
 poly([-13,0,-23,-9,-14,8,1,16,16,5,19,-9,7,-2],'#76243c');
 line([-21,-8,-12,4,0,11,15,2,18,-8],gold,2);
 // Hood and glowing eyes
 at(0,-11,.16*pitch);
 poly([-15,10,-16,-3,-9,-15,1,-21,12,-13,17,3,12,10,1,16],dark);
 poly([-15,7,-14,-3,-8,-14,1,-19,10,-12,14,-3,5,-7,-3,1,-5,12],silk);
 poly([-14,7,-9,-7,0,-17,-4,-5,-6,9],'#741737');
 line([-13,-5,-7,-14,1,-19,10,-12],gold,1.7);
 line([-5,10,-2,0,5,-8,14,-3,15,5],gold,1.9);
 poly([1,-8,5,-14,8,-8,5,-4],cream);
 glow(7,3,11,'#ff5c18bf');line([2,1,6,2],cream,2);line([11,2,13,1],cream,2);
 line([-13,7,-6,14,2,17,13,10],'#ea5631',3);end();
 dot(0,10,4,gold);dot(0,10,2.6,col);end();
 function sleeve(s,ex,ey,hx,hy){
 line([s*10,-21,ex,ey,hx,hy],dark,11);line([s*10,-21,ex,ey],'#962440',8);
 line([ex,ey,hx,hy],'#492548',7);line([ex,ey-3,hx,hy-3],gold,1.5);
 dot(hx,hy,4.3,gold);dot(hx,hy,3,'#603335')}
 const hx=-19+reach*(i===2?-11:14),hy=-8-16*wind+(i===1?-23:8)*reach;
 sleeve(-1,-18,-12,hx,hy);
 if(action){glow(hx,hy,17,col);dot(hx,hy,2+wind*2,cream)}
 sleeve(1,13+reach*3,-10-wind*5,x,y);
 at(x,y,tilt);
 line([0,32,0,-29],dark,5);line([0,32,0,-29],gold,2.6);line([0,6,0,-5],'#6e3424',4);
 for(const s of [-1,1]){at(0,0);c.scale(s,1);
 poly([0,-20,10,-31,9,-42,6,-32,0,-28],gold);
 line([0,-23,8,-31,9,-39],cream,1.2);end()}
 glow(0,-34,19+13*p,col+'db');poly([0,-46,6,-34,0,-24,-6,-34],col);
 poly([0,-43,2,-34,0,-28,-3,-34],'#fffadd');
 if(action){at(0,-34,time*5);ring(0,0,12+p*4,col,1.4);for(let j=0;j<5;j++){c.rotate(tau/5);dot(0,12+p*4,1.8,cream)}end()}
 end();end()
}
function renderEffect(f){
 const u=(time-f.t)/f.d,col=f.color;
 at(f.x,f.y);c.globalAlpha=1-u*u;
 if(f.type==='sky'){
 fireball(Math.cos(f.angle)*u*490,Math.sin(f.angle)*u*490,f.angle)
 }else if(f.type==='arc'){
 const dx=f.from.x-f.x,dy=f.from.y-f.y;
 for(let j=0;j<2;j++){
 let p=[0,0];for(let k=1;k<11;k++)p.push(dx*k/11+R(20)-10,dy*k/11+R(20)-10);
 p.push(dx,dy);line(p,'#277dff48',15);line(p,'#4ebcffad',5);line(p,'#edffff',j?1:2.4);
 line([p[6],p[7],p[6]+18,p[7]-11,p[6]+14,p[7]-17,p[6]+32,p[7]-30],col)}
 glow(0,0,40,'#78dcff')
 }else if(f.type==='burn'){
 c.globalAlpha=.72*Math.min(1,(1-u)*5);glow(0,0,f.r,'#ff451933');ring(0,0,f.r,'#ff9637',2);ring(0,0,f.r*.77,'#df542766',5);for(let j=0;j<22;j++){const a=j*2.39996,r=f.r*Math.sqrt((j+.5)/22),x=Math.cos(a)*r,y=Math.sin(a)*r;const h=9+16*(.5+.5*Math.sin(time*9+j));poly([x-5,y,x+Math.sin(time*6+j)*4,y-h,x+7,y],'#ff6c27ad');poly([x-2,y,x+1,y-h*.55,x+3,y],'#ffcf72')}
 }else if(f.type==='meteor'){
 c.globalAlpha=1;ring(0,0,44,'#ff512fb0',2);ring(0,0,44*u,col,2);glow(0,0,70,'#ff371d6c');
 for(let i=0;i<4;i++){c.rotate(pi/2);line([0,-52,0,-36],'#ffa44c',2)}
 const y=(f.d-time+f.t)*830;c.translate(y*.49,-y);c.rotate(.455);
 glow(0,0,60,'#ff5810');poly([-19,2,0,-210,19,2],'#ff461990');poly([-11,0,0,-134,11,0],'#ffc235');dot(0,0,17,'#ff951e');dot(0,2,12,'#fffbd4');
 for(let i=0;i<14;i++){let h=R(147),x=R(48)-24;line([x,-h,x,-h-22],col,1.6)}
 }else if(f.type==='text'){
 if(f.criticalHit){c.translate(0,-54*u);const pop=1+0.42*Math.sin(Math.PI*Math.min(1,u*4));c.scale(pop,pop);c.textAlign='center';c.strokeStyle='#281008';c.lineWidth=4;c.fillStyle='#ffd477';c.font='900 13px system-ui';c.strokeText('КРИТ!',0,-22);c.fillText('КРИТ!',0,-22);c.font='900 29px Georgia';c.strokeText(f.value,0,3);c.fillText(f.value,0,3);if(u<.42){c.strokeStyle='#ffdc86';c.lineWidth=2*(1-u/.42);for(let i=0;i<8;i++){const a=i*Math.PI/4,r=19+u*60;c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r);c.lineTo(Math.cos(a)*(r+8),Math.sin(a)*(r+8));c.stroke()}}}else{c.font='bold '+(f.crit?23:16)+'px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#090612';c.fillStyle=col;c.strokeText(f.value,0,-40*u);c.fillText(f.value,0,-40*u)}
 }else if(f.type==='nova'){
 const r=f.r*u;if(r>43)for(let j=0;j<16;j++){const a=j*pi/8;at(0,0,a);poly([r+17,0,r-9,-6,r-18,0,r-9,6],col);poly([r+17,0,r-9,-6,r-15,0],"#e3fcff");end()}
 ring(0,0,r,'#239eff30',38);ring(0,0,r,'#307dff88',13);ring(0,0,r,'#adfaff',2);
 for(let j=0;j<12;j++){at(0,0,j*pi/6+u*3);
 for(let k=0;k<7;k++)ring(0,0,r*(1-k*.042),k?'#49ccff78':'#fff1ff',3-k*.3,-k*.08,.35-k*.09);
 dot(r,0,3,'#fff');end()}
 }else{
 let r=f.r*(1-(1-u)**3);glow(0,0,r+8,col+'dd');glow(0,0,Math.max(1,f.r*(1-u)*.72),'#fff4c7');
 ring(0,0,r,col,4*(1-u)+.1);ring(0,0,r*.8,'#fff6bd',1.1);
 for(let i=0;i<14;i++){c.rotate(tau/14);line([0,r*.53,0,r*(1.12+.17*Math.sin(7*i))],col,1.7)}
 }end()
}
function battleHero(){
 const spellPhase=(time-castAt)/.92,boltPhase=(time-boltAt)/.82;
 const activeSpell=spellPhase>=0&&spellPhase<1,p=activeSpell?spellPhase:boltPhase;
 let swing=0;
 if(p>=0&&p<.28)swing=-Math.sin(p/.28*Math.PI/2);
 else if(p>=.28&&p<.39)swing=-1;
 else if(p>=.39&&p<.63)swing=-Math.cos((p-.39)/.24*Math.PI);
 else if(p>=.63&&p<.75)swing=1;
 else if(p>=.75&&p<1)swing=Math.cos((p-.75)/.25*Math.PI/2);
 const cast=p>=0&&p<1?Math.sin(Math.PI*p):0;
 // Match the mage's ~85px silhouette and feet at y+32; preserve shared arena camera.
 c.save();c.translate(hero.x,hero.y);c.scale(1,1);
 drawNecromancerModel(c,{time,swing,cast,skill:activeSpell?castSkill:-1,x:0,y:0});
 c.restore()
}
function draw(){
 c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);drawTowerSecondFloor(c,bg.width,bg.height);drawTowerThirdFloor(c,bg.width,bg.height);
 c.setTransform(S*ratio,0,0,S*ratio,(X+R(shake)-shake/2)*ratio,(Y+R(shake)-shake/2)*ratio);
 for(const [x,y] of torches){glow(x,y,80+7*Math.sin(time*9+x),'#ff762185');for(let i=0;i<7;i++){let h=(time*36+i*5)%33;dot(x+Math.sin(time*6+i)*4,y-h,8-h*.21,i%2?'#ffc15b':'#ff661a')}glow(x,y-8,13,'#fffeb2')}
 for(let i=0;i<95;i++){let h=H/S,w=W/S;dot(Math.sin(i*1347)*w*.52+12*Math.sin(time+i),h/2-(time*(i%13+9)+i*53)%h,1.1,i%2?'#fda54ea0':'#94e8ff73')}
 for(const d of drops){at(d.x,d.y);const col=rarity[d.tier];glow(0,0,17,col+'99');
 if(d.tier){const g=c.createLinearGradient(0,0,0,-78);g.addColorStop(0,col);g.addColorStop(1,col+'00');poly([-3,0,-6,-78,6,-78,3,0],g)}
 poly([0,-9,6,-1,0,6,-6,-1],col);line([-4,-2,0,-7,3,-2],'#fff',1.5);end()}
 for(const f of fx)if(f.type==='burn')renderEffect(f);
 drawSealWardenSkills(c,mobs,time);drawMorvainWarnings(c,mobs,time);warnings(c,mobs,time);mobs.forEach(demon);for(const m of mobs)if(m.frozen>time&&specialization()===1){ring(m.x,m.y+12,m.boss?36:22,'#8ce9ff',2);glow(m.x,m.y,30,'#68d6ff44')}if(!revive){battleHero();necro.draw(c)}
 c.globalCompositeOperation='lighter';
 for(const b of bolts){const a=Math.atan2(b.m.y-b.y,b.m.x-b.x);fireball(b.x,b.y,a)}
 if(false){const p=(time-rewindAt)/1.4;c.save();c.globalAlpha=1-p;at(0,-20,-p*tau);glow(0,0,95,'#bd82ff88');ring(0,0,62,'#ffdf9a',3);ring(0,0,70,'#cda0ff',2);rune(66,12,'#ffe3b0');for(let j=0;j<12;j++){at(0,0,j*tau/12);line([0,-52,0,-59],'#fff1c9',2);end()}line([0,0,0,-43],'#ffe0a0',4);line([0,0,28,12],'#cda0ff',3);end();c.restore()}
 for(const f of fx)if(f.type!=='text'&&f.type!=='burn')renderEffect(f);
 for(const p of sparks){c.globalAlpha=p.l/p.max;line([p.x,p.y,p.x-p.vx*.043,p.y-p.vy*.043],p.color,2.3)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(const f of fx)if(f.type==='text')renderEffect(f)
}
let uiAt=0;
function markEliraLesson(kind){try{const k='ash.elira.tutorial.v1.'+encodeURIComponent(nickname)+'-necromancer';const stage=Number(localStorage.getItem(k));if((stage===6&&kind==='skills')||(stage===7&&kind==='upgraded')||(stage===9&&kind==='passives'))localStorage.setItem(k+'.action',kind)}catch{}}
function openSkillUpgrade(){if(revive)return;markEliraLesson('skills');const existing=document.getElementById('skillUpgradeDialog');if(existing){if(!existing.open)existing.show();return}const wasPaused=paused;const d=document.createElement('dialog');d.id='skillUpgradeDialog';d.style.cssText='width:min(460px,90vw);max-height:88dvh;overflow:auto;background:#151c28;color:#eee0c9;border:1px solid #a88a59;border-radius:12px;padding:14px;position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);margin:0;z-index:20000;box-shadow:0 20px 80px #000c';d.append(necroSkillMenu(progress,level,()=>gold,n=>{gold-=n}));const close=document.createElement('button');close.type='button';close.textContent='Закрыть';close.onclick=()=>d.close();d.append(close);document.body.append(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const label=b.textContent||'';if(/Пассивные/.test(label))markEliraLesson('passives');if(/^(↑|Изучить|Улучшить)/.test(label)&&!b.disabled)markEliraLesson('upgraded')},true);d.addEventListener('close',()=>{d.remove();ui()},{once:true});try{d.show()}catch(e){d.remove();console.error('Necromancer skill dialog failed',e)}}
function refreshSkillUpgradeAlert(){
 const d=progress.data,choices=[];
 for(let i=0;i<necroSkills.length;i++){
  const skill=necroSkills[i],rank=level>=skill.level?Math.max(1,Math.min(10,Number(d.ranks?.[i])||1)):0;
  if(rank&&rank<Math.min(10,1+Math.floor(level/5))&&(gold>=100*rank*rank||(Number(d.books?.[i])||0)>0))choices.push({name:skill.name,i,passive:false});
 }
 for(let i=0;i<5;i++){
  const rank=progress.passive(level,i);
  if(rank&&rank<Math.min(10,1+Math.floor(level/5))&&(gold>=100*rank*rank||(Number(d.passiveBooks?.[i])||0)>0))choices.push({name:['Сила нежити','Костяная защита','Поглощение душ','Власть над смертью','Тёмное наследие'][i],i,passive:true});
 }
 let toast=document.getElementById('necroSkillToast');
 if(!choices.length){toast?.remove();return}
 const signature=choices.map(x=>(x.passive?'p':'a')+x.i).join(',');
 if(toast?.dataset.signature===signature){toast.style.bottom=(12+(document.getElementById('gearToast')?.offsetHeight||0)+(document.getElementById('gearToast')?10:0))+'px';return;}
 if(!toast){toast=document.createElement('aside');toast.id='necroSkillToast';toast.style.cssText='position:fixed;left:12px;bottom:110px;z-index:1000;display:flex;align-items:center;gap:8px;width:min(280px,calc(100vw - 24px));box-sizing:border-box;min-height:84px;padding:8px 10px;background:#101b29ed;border:1px solid #68bb94;border-radius:7px;color:#e0fbe8;font:12px system-ui;box-shadow:0 0 18px #44d69a22';document.body.append(toast)}
 toast.dataset.signature=signature;
 toast.style.bottom=(12+(document.getElementById('gearToast')?.offsetHeight||0)+(document.getElementById('gearToast')?10:0))+'px';
 const art=necroSkillIcon(choices[0].i);art.style.cssText='width:42px;height:42px;flex:none';
 const info=document.createElement('div');const title=document.createElement('strong');title.textContent='Доступно улучшение умения';title.style.color='#9df0be';
 const subtitle=document.createElement('div');subtitle.textContent=choices.length===1?choices[0].name:'Доступно улучшений: '+choices.length;
 const btn=document.createElement('button');btn.type='button';btn.textContent='Улучшить';btn.style.cssText='margin-top:4px;padding:5px 8px;color:#eaffed;background:#285343;border:1px solid #79bb92;border-radius:4px;cursor:pointer';btn.onclick=openSkillUpgrade;
 info.append(title,subtitle,btn);toast.replaceChildren(art,info);
}
function ui(){refreshSkillUpgradeAlert();refreshGearAlerts(nickname,'necromancer',loadout,attributes('necromancer',level,bonus),combatPower);for(const [slot,type] of [['hpPotionSlot','hpPotion'],['mpPotionSlot','mpPotion']]){const el=$(slot);if(el){if(!el.querySelector('canvas'))el.prepend(potionIcon({icon:type,rarity:'white',name:type==='hpPotion'?'Зелье здоровья':'Зелье маны'},'necromancer'));const n=loadout.items.find(a=>a.icon===type)?.count||0;el.querySelector('small').textContent=n;el.classList.toggle('empty',!n)}}
 updateVitals({...statsNow(),currentMana:mp},xp,hp);
 $('level').textContent=nickname+'  /  Ур. '+level;$('xp').style.width=xp/level/95*100+'%';
 $('stats').innerHTML='<strong class="goldAmount"></strong> золота<br><strong>⚔ БМ '+combatPower(statsNow()).toLocaleString('ru-RU')+'</strong><br>Убито '+kills;
 $('wave').innerHTML=(paused?'ПАУЗА':wave%3?'ВОЛНА '+wave:'БОСС · '+wave)+'<div>'+(time-lastKill<1.6&&streak>=3?'Серия ×'+streak:'Осталось '+(left+mobs.length))+'</div>';
 $('notice').textContent=revive?'':time>banner?'':$('notice').textContent;
 goldAmount($('stats').querySelector('.goldAmount'),gold);
 $('loot').innerHTML=feed.filter(a=>time-a.t<3).map(a=>'<div style="color:'+a.color+'">◇ '+a.text+'</div>').join('');
 buttons.forEach((b,i)=>{b.hidden=level<necroSkills[i].level;b.style.display=b.hidden?'none':'';b.disabled=b.hidden||mp<Math.ceil(necroSkills[i].mana*(progress.data.ascension===1?.8:1));let v=Math.max(0,necro.ready[i]-(time-necroStart));b.querySelector('i').style.width=(1-v/necroSkills[i].cooldown)*90+'%';b.querySelector('em').textContent=v?v.toFixed(1):''})
}
if(portrait){
  return (now,selected,cityOptions=null)=>{
   time=now;cityPose=cityOptions;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,420,380);
   c.setTransform(2.85,0,0,2.85,186,224);
   aim=-.22+.065*Math.sin(now*2);action=selected?{i:-1,start:now-(.23+.08*Math.sin(now*2)),duration:.48}:null;drawNecromancer();
  }
 }
 buttons.forEach((b,i)=>{const label=skillNames[i];b.title=label;b.setAttribute('aria-label',label);const art=b.querySelector('b');art.replaceChildren(necroSkillIcon(i));for(const n of [...b.childNodes])if(n.nodeType===3)n.remove();b.onclick=()=>cast(i)});
$('auto').onclick=()=>{auto=!auto;if(!auto)queue.length=0;$('auto').textContent=auto?'Авто ✓':'Авто ✕';$('auto').classList.toggle('on',auto)};
$('skillUpgrade').onclick=openSkillUpgrade;
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';ui()};
let last=0;
function showAscension(stage){const id='ascensionDialog';if(document.getElementById(id))return;
 const d=document.createElement('dialog');d.id=id;d.style.cssText='width:min(600px,94vw);max-height:90dvh;overflow:auto;background:#101c1b;color:#e8e3d1;border:1px solid #927b50;border-radius:12px;padding:14px';
 d.append(necroAscensionPanel(stage,i=>{if(stage===1&&!pendingFirst()||stage===2&&!pendingSecond())return;
  if(stage===1)skillData.ascension=i;else skillData.specialization=i;
  saveSkills();d.close();paused=false;ui()}));
 document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()
}
function loop(now){
 const dt=last?Math.min(.16,(now-last)/1000):0;last=now;
 if(pendingAscension()){showAscension(pendingFirst()?1:2);draw()}else if(!paused){const steps=Math.max(1,Math.ceil(dt/.034));for(let k=0;k<steps&&!pendingAscension();k++)step(dt/steps);draw();if(time>=uiAt){ui();uiAt=time+.09}}
 frame=requestAnimationFrame(loop)
}

 let frame;
 const num=(key,min=0)=>Number.isFinite(state[key])?Math.max(min,state[key]):min;
 level=num('level',1);xp=num('xp');bonus=0;kills=num('kills');gold=num('gold');wave=num('wave',1)-1;
 hp=Math.min(statsNow().health,num('hp',1));
 if(!Number.isFinite(state.hp))hp=statsNow().health;mp=statsNow().mana; if(!loadout.potionStarter){loadout.potionStarter=true;addPotion(nickname,'necromancer',loadout,'hpPotion',10);addPotion(nickname,'necromancer',loadout,'mpPotion',10)}
 $('details').onclick=()=>showSheet({...statsNow(),currentMana:mp},xp,hp);
 $('field').setAttribute('aria-label','Арена');
 addEventListener('resize',resize);
 resize();start();ui();if(!state.balanceTest)frame=requestAnimationFrame(loop);
 return {loadout,statsNow,...(state.balanceTest?{testStep:()=>{if(!pendingAscension()&&!revive)step(1/30);return {time,hp,mp,kills,level,xp,gold,dead:!!revive,blocked:pendingAscension(),maxHP:statsNow().health}}}:{}),snapshot:()=>({level,xp,bonus,kills,gold,wave:revive?Math.max(1,wave-1):wave,hp:revive?statsNow().health:hp}),stop(){document.getElementById('ascensionDialog')?.remove();document.getElementById('skillUpgradeDialog')?.remove();deathMenu(0,wave);document.getElementById('gearToast')?.remove();document.getElementById('necroSkillToast')?.remove();cancelAnimationFrame(frame);removeEventListener('resize',resize)}}
}
