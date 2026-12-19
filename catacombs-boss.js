/* Ksarven: independent boss encounter for Forgotten Catacombs. */
let catacombBossActive=false,catacombBarrier=false,catacombAttackStarted=-10,catacombAttackKind=0;
const catacombBossArt=new Image();catacombBossArt.src='ksarven.webp?v=1';
const catacombBossHP=500,catacombCooldown=20*60*1000;
const catacombSkills=[
 {name:'Хватка могилы',base:24,physical:true,description:'Призрачные руки бьют по физической защите.'},
 {name:'Похищение маны',base:17,description:'При попадании отнимает 15 маны.'},
 {name:'Печать костей',base:15,description:'После атаки поглощает 45% следующего попавшего удара.'},
 {name:'Пиршество душ',base:27,description:'Восстанавливает до 18 здоровья за счёт нанесённого урона.'},
 {name:'Реквием катакомб',base:35,description:'Мощная волна душ, доступная в последней фазе.'}
];
function catacombSeconds(){return Math.max(0,Math.ceil((Number(town.catacombBossRespawnAt||0)-Date.now())/1000))}
function catacombTime(){const s=catacombSeconds();return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function catacombPhase(){return enemy>0&&enemy<=maxBoss*.35}
function catacombKind(){const kind=turn%4;return kind===3&&catacombPhase()?4:kind}
function catacombDamage(st,kind=catacombKind()){
 const a=catacombSkills[kind];return Math.max(1,Math.round(a.base*100/(100+(a.physical?st.def:st.res))));
}
function catacombAbsorb(amount){
 if(!catacombBarrier||amount<=0)return amount;
 catacombBarrier=false;return Math.max(1,Math.round(amount*.55));
}
function catacombResponse(kind,actualDamage){
 if(kind===2){catacombBarrier=true;say('Печать костей','Следующее попадание по Ксарвену ослаблено на 45%.')}
 if(actualDamage<=0)return;
 if(kind===1){const drained=Math.min(15,mp);mp-=drained;say('Похищение маны','Потеряно маны: '+drained)}
 if(kind===3){const healed=Math.min(18,Math.ceil(actualDamage*.5),maxBoss-enemy);enemy+=healed;say('Пиршество душ','Ксарвен восстановил '+healed+' здоровья.')}
}
function catacombLobby(message='',loot=null){
 if(scene!=='forgotten-catacombs')return;
 catacombBossActive=false;catacombBarrier=false;catacombAttackStarted=-10;events=[];lock=false;battleAuto=false;next=shot=Infinity;turn=burn=ward=charge=0;used=[];
 const st=stats();life=maxHP=st.hp;mp=st.mp;enemy=0;maxBoss=1;foe.textContent='';target.hidden=true;hud();actions.replaceChildren();
 say('Забытые катакомбы',message||'В погребальном зале пробудился Ксарвен — хранитель забытых душ.');
 if(loot)showCombatReward(loot);
 const fight=button('Вызвать Ксарвена',startCatacombBattle,'Хранитель забытых душ · Ур. 10'),label=fight.querySelector('small');
 function refresh(){
  if(scene!=='forgotten-catacombs'||catacombBossActive||!fight.isConnected)return;
  const left=catacombSeconds();fight.disabled=left>0;label.textContent=left?'Возрождение через '+catacombTime():'Хранитель забытых душ · Ур. 10';
  if(left)later(1,refresh);
 }
 refresh();button('Вернуться в город',()=>home(),'Покинуть подземелье');
}
function startCatacombBattle(){
 if(scene!=='forgotten-catacombs'||catacombBossActive||catacombSeconds()>0||townProgress().level<10)return;
 events=[];actions.replaceChildren();lock=true;next=shot=Infinity;catacombBossActive=true;catacombBarrier=false;catacombAttackStarted=-10;
 const st=stats();life=maxHP=st.hp;mp=st.mp;enemy=maxBoss=catacombBossHP;turn=burn=charge=ward=0;used=[];battleAuto=true;
 foe.textContent='Ксарвен · Ур. 10';target.hidden=false;hud();
 say('Ксарвен — Хранитель забытых душ','«Твоё пламя согреет тех, кто веками не знал покоя…»');play(78,.8,.09,'triangle');later(2.4,catacombMoves);
}
function catacombMoves(){
 if(scene!=='forgotten-catacombs'||!catacombBossActive)return;
 actions.replaceChildren();lock=false;hud();
 if(!life||!enemy){
  battleAuto=false;catacombBossActive=false;catacombBarrier=false;
  if(life){
   const loot={gold:100,xp:120};town.catacombBossRespawnAt=Date.now()+catacombCooldown;town.gold+=loot.gold;gainTownXP(loot.xp);
   if(Math.random()<.30&&!town.pack.includes(26)&&town.pack.length<60){town.pack.push(26);loot.item=26}
   keepTown();catacombLobby('Ксарвен повержен!',loot);
  }else{say('Ксарвен одержал победу','Души катакомб вновь затихли. Попробуй ещё раз.');button('Повторить бой',()=>catacombLobby());button('Вернуться в город',()=>home());}
  return;
 }
 const st=stats(),kind=catacombKind(),danger=catacombDamage(st,kind);
 say((catacombPhase()?'Последний реквием · ':'')+catacombSkills[kind].name+' · '+danger+' урона',catacombSkills[kind].description+(catacombBarrier?' Активна защитная печать.':''));
 const autoBtn=button(battleAuto?'⚔ Автобой: ВКЛ':'⚔ Автобой: ВЫКЛ',()=>{battleAuto=!battleAuto;events=[];catacombMoves()});
 autoBtn.classList.add('battle-auto-toggle');autoBtn.dataset.active=battleAuto?'true':'false';
 const names=mage?['Огненное копьё','Метеорит','Пламя феникса']:['Удар','Парирование','Раскол'];
 const subs=mage?[(38+st.boost)+' · Поджог · +20 МП',(burn?110+st.boost:55+st.boost)+' · 35 МП',(24+st.boost)+' · Лечение +48 · 35 МП']:[(44+st.boost)+' · +1 ярость','Блок · +1 ярость',(105+st.boost)+' · −2 ярости · 20 МП'];
 names.forEach((name,i)=>{
  const cd=mage&&i===2&&ward>turn,cost=mage?(i===0?0:35):(i===2?20:0);
  const el=button(name,()=>{battleAuto=false;act(i,danger)},cd?'Осталось ходов · '+(ward-turn):subs[i],mage?3+i:i);
  el.dataset[mage?'fire':'steel']='';el.disabled=cd||mp<cost||(!mage&&i===2&&charge<2);
 });
 if(battleAuto)later(.65,()=>{
  if(scene!=='forgotten-catacombs'||!catacombBossActive||!battleAuto||lock||info.open)return;
  const choice=mage?(life<maxHP*.48&&mp>=35&&ward<=turn?2:burn&&mp>=35&&!catacombBarrier?1:0):(charge>=2&&mp>=20&&!catacombBarrier?2:life<maxHP*.4?1:0);
  act(choice,danger);
 });
}
function drawKsarven(x,s){
 if((!catacombBossActive&&catacombSeconds()>0)||!catacombBossArt.complete||!catacombBossArt.naturalWidth)return;
 const h=s*1.36,w=h*catacombBossArt.naturalWidth/catacombBossArt.naturalHeight,age=t-catacombAttackStarted,active=age>=0&&age<1.15;
 const p=active?age/1.15:0,lunge=active?Math.sin(p*Math.PI):0,hurt=1-ease((t-foeHit)/.35),dx=-s*.17*lunge+s*.04*hurt;
 shadow(x+dx,s*.45);c.save();c.translate(x+dx,Y-Math.sin(t*1.9)*s*.022-s*.035);c.rotate(-.055*lunge+.055*hurt);
 c.scale(1,1+.009*Math.sin(t*2));c.filter=hurt>.5?'brightness(1.35)':'none';c.drawImage(catacombBossArt,-w/2,-h,w,h);c.filter='none';c.restore();
 const cy=Y-h*.53;
 if(catacombBarrier){
  c.save();c.globalCompositeOperation='lighter';c.lineWidth=2;c.strokeStyle='#a2ecd5';c.globalAlpha=.46+.12*Math.sin(t*4);
  for(let j=0;j<6;j++){c.beginPath();c.ellipse(x,cy,s*.49,h*.51,0,t*.5+j*tau/6,t*.5+j*tau/6+.72);c.stroke()}
  c.restore();
 }
 if(catacombBossActive&&catacombPhase()){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<12;i++){const k=(t*.55+i*.618)%1;c.globalAlpha=(1-k)*.33;glow(x+Math.sin(i*4.8+t)*s*.39,Y-h*k,s*.035,'#76f7d3')}c.restore()}
 if(!active)return;
 c.save();c.globalCompositeOperation='lighter';c.lineWidth=Math.max(1.5,s*.012);c.globalAlpha=Math.sin(Math.PI*p)*.85;
 if(catacombAttackKind===0){
  for(let j=0;j<4;j++){c.strokeStyle='#a5f2d2';c.beginPath();c.moveTo(L-s*.31+j*s*.18,Y);c.quadraticCurveTo(L-s*.24+j*s*.18,Y-s*.37*lunge,L-s*.13+j*s*.18,Y-s*.60*lunge);c.stroke()}
 }else if(catacombAttackKind===1||catacombAttackKind===3){
  const col=catacombAttackKind===1?'#5888ff':'#53dfaa';
  for(let j=0;j<3;j++){c.strokeStyle=col;c.beginPath();c.moveTo(L,Y-s*.52);c.bezierCurveTo(L+(R-L)*.25,Y-s*(.85+j*.10),L+(R-L)*.75,Y-s*(.21+j*.15),x,cy);c.stroke()}
  for(let j=0;j<7;j++){const u=(p*1.7+j/7)%1;glow(L+(x-L)*u,Y-s*.52-Math.sin(u*Math.PI)*s*.26,s*.045,col)}
 }else if(catacombAttackKind===2){
  for(let j=0;j<8;j++){const a=j*tau/8+p*2;c.strokeStyle='#d4fff0';c.beginPath();c.arc(x,cy,s*(.15+.40*p),a,a+.46);c.stroke()}
 }else{
  for(let j=0;j<3;j++){const u=Math.max(0,p-j*.12),px=x+(L-x)*u;c.strokeStyle='#c6fff0';c.beginPath();c.ellipse(px,Y-s*.30,s*(.08+.40*u),s*(.17+.52*u),0,-Math.PI*.7,Math.PI*.7);c.stroke();glow(px,Y-s*.33,s*.10,'#62e6c5')}
 }
 c.restore();
}
