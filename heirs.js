const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),art=new Image(),cast=new Image()
art.src='heroes.webp';cast.src='cast.webp'
let W,H,S,L,R,Y,t=0,clock=0,state=1,life,enemy,next=Infinity,shot=Infinity,shield=0,attack=-10,heavy=false,hit=-10,end=0
let scene='',maxHP,maxBoss=1,lock=false,turn=0,skill=0,used=[],auto=false,silent=false,ac,events=[],vfx=[],last=0,shake=-10,swipe=-10,heroName='',souls=0,xp=0,foeHit=-10,bonus='',manual=0
const saveKey='ashrealm.heir.v1',tau=Math.PI*2,amber='#ffbe50'
const symbols=['M4 28L10 21M5 16L16 27M10 17L23 4L29 3L28 10L15 22ZM13 19L25 7','M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12ZM16 8V24M8 16H24','M16 26Q12 10 2 5Q4 21 16 26Q20 10 30 5Q28 21 16 26M16 6V26M10 6L16 2L22 6']
const svg=i=>'<svg viewBox="0 0 32 32"><path d="'+symbols[i]+'"/></svg>'
function fit(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 S=Math.min(H*.45,W*.44);L=.246*W;R=.752*W;Y=H*(H<560?.685:W<H?.66:.739)
}
onresize=fit;fit()
function play(freq,d=.4,vol=.075,kind='sine'){
 if(!ac||silent)return
 const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime
 o.type=kind;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.42,n+d)
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,n+d)
 o.connect(g).connect(ac.destination);o.start();o.stop(n+d)
}
document.addEventListener('pointerdown',()=>{if(window.AudioContext){ac??=new AudioContext();ac.resume()}},{capture:true})
mute.onclick=()=>{silent=!silent;mute.textContent=silent?'Звук выкл.':'Звук вкл.';play(660)}
function later(delay,call){events.push({at:t+delay,call})}
function say(title,txt){caption.textContent=title;hint.textContent=txt}
function button(label,fn,sub='',icon=-1){
 let el=document.createElement('button');el.innerHTML=(icon<0?'':svg(icon))+label+(sub?'<small>'+sub+'</small>':'')
 el.onclick=()=>{if(!lock&&!info.open){play(410,.17);fn()}};actions.append(el);return el
}
function hud(){
 const cp=document.getElementById('combatPowerValue');if(cp)cp.textContent=town&&typeof stats==='function'?stats().power.toLocaleString('ru'):'0';
 goldbar.style.width=100*life/maxHP+'%';red.style.width=100*enemy/maxBoss+'%'
 hp.textContent=life.toLocaleString('ru')+' / '+maxHP.toLocaleString('ru')
 statusText.textContent=enemy.toLocaleString('ru')+' / '+maxBoss.toLocaleString('ru')

}
function sceneTo(name){
 world.classList.remove('city','caer-veyl','fire-sanctum','ash-crypt','forgotten-catacombs');cryptBossActive=false;catacombBossActive=false;catacombBarrier=false;wolfTrailTransition=false;document.querySelectorAll('.forest-travel').forEach(el=>el.remove());streets.hidden=true;document.getElementById('district')?.remove()
 scene=name;events=[];lock=false;next=Infinity;shot=Infinity;auto=false;battleAuto=false;actions.replaceChildren()
 attack=hit=foeHit=shake=swipe=-10;vfx=[];shield=0
 let early=['horde','boss'].includes(scene)
 world.classList.toggle('temple',!early);world.classList.remove('ash-shrine','shadow-road','wolf-glade');skip.hidden=!early;heart.hidden=true;target.hidden=!early&&name!=='hunt'
 veil.hidden=true;veil.classList.remove('show');veil.replaceChildren()
}
function begin(){
 heroName='';souls=xp=manual=0;bonus='';sceneTo('horde');turn=0;used=[]
 chapter.textContent='Пролог';hero.textContent=(mage?'Маг огня':'Воин')+' · Ур. 100';foe.textContent='Легион Бездны'
 life=maxHP=48000;enemy=maxBoss=18000;hud()
 say('Последняя ночь столицы','Врата пали. Удержи мост, пока жители уходят в храм.')
 button(mage?'Метеоритный дождь':'Обрушить свет',()=>legend(1),'Удар по всему легиону',mage?4:1)
}

function boss(){
 sceneTo('boss');enemy=maxBoss=120000;foe.textContent='Пожиратель богов';hud()
 say('«Отдай мне своё сердце»','Пожиратель вышел из разлома. Выбери первый удар.')
 skills()
}
function skills(){
 actions.replaceChildren()
 spells.forEach((s,i)=>{button(s,()=>legend(i),used.includes(i)?'Сила исчерпана':['24 000 урона','31 000 урона','17 000 урона · лечение'][i],mage?3+i:i).disabled=used.includes(i)})
}
function legend(i){
 lock=true;skill=i;heavy=true;next=t+.62
 let army=scene==='horde'
 if(!army)used.push(i)
 say(army?(mage?'Небо в огне':'Свет над пеплом'):spells[i],army?'За последним отрядом закрываются ворота храма.':'')
 actions.querySelectorAll('button').forEach(b=>b.disabled=true)
 later(.62,()=>{
 attack=t;next=Infinity;let n=army?18000:[24000,31000,17000][i]
 enemy-=n;if(i===2&&!army)life=Math.min(maxHP,life+8000)
 strikeFX(R,n,amber);hud()
 if(army){later(1.45,boss);return}
 if(used.length===3){
 later(1.1,()=>{say('Пожиратель богов','«Ты спас их. Теперь посмотрим, кто спасёт тебя».');actions.replaceChildren();shot=t+2.5;play(90,2.5,.18,'triangle')})
 later(3.6,()=>{let remaining=life;life=0;hit=t;strikeFX(L,remaining,'#ef3b21');hud();say('Сердце умолкло','');play(55,2,.26)})
 later(4.65,fall);return
 }
 shot=t+1.2
 later(1.2,()=>{life-=14000;hit=t;strikeFX(L,14000,'#ff4522');hud()})
 later(1.95,()=>{lock=false;shot=Infinity;say('Последний рубеж','За мостом ещё слышны шаги. Выиграй для них время.');skills()})
 })
}
function fall(){
 sceneTo('dark');world.classList.remove("temple");veil.hidden=false;veil.innerHTML='<small>А Ш Р Е А Л М　 ◇　 П Р О Л О Г</small><h1>Смерть отступила</h1><p>«Я забрал твоё имя. Твою силу. Твоё королевство.<br>Почему же я всё ещё слышу твой голос?»</p><button>Открыть глаза</button>'
 veil.querySelector('button').onclick=wake;requestAnimationFrame(()=>veil.classList.add('show'))
 later(1.1,()=>play(95,.55,.23));later(1.4,()=>play(78,.5,.18));later(8,wake)
}
let mage=false,spells=[],burn=0,ward=0,charge=0,oldName='',draft=''
const classes=['Воин (недоступен)','Пробуждённый']
const fireSpells=['Огненное копьё','Метеоритный дождь','Пламя феникса']
const steelSpells=['Рассечение','Суд небес','Крылья зари']
const fireIcons=['M16 30C-2 25 8 12 11 10Q10 17 15 16Q20 11 15 2C23 6 33 26 16 30ZM16 30Q9 24 17 18Q23 25 16 30Z','M28 3L5 17Q-1 26 10 29Q17 30 20 21L28 3ZM24 5L12 20M27 16L23 23M8 9L14 5','M16 29Q4 24 3 7L14 17L16 6L18 17L29 7Q27 24 16 29ZM6 19L16 23L26 19']
const classKey='ashrealm.classes.v1'
function commit(){
 try{localStorage.setItem(classKey,JSON.stringify({heroName,mage}))}catch{chapter.textContent='Без сохранения'}
}
function setClass(value){
 mage=true;spells=mage?fireSpells:steelSpells
}
function classButtons(prologue){
 for(let v of [true]){
 let el=button(classes[+v],()=>{
 setClass(v)
 if(prologue)begin()
 else entry()
 },v?'Дальний бой · Поджог':'Ближний бой · Защита',v?3:0)
 el.dataset[v?'fire':'steel']=''
 }
}
function opening(){
 sceneTo('opening');heroName='';hero.textContent='Пробуждённый';foe.textContent=''
 life=maxHP=enemy=maxBoss=48000;target.hidden=false;chapter.textContent='Пролог';hud()
 say('Последняя ночь столицы','Пламя древней столицы ещё живёт в тебе. Пройди сквозь её последнюю битву и узнай, почему колокол снова зазвучал.')
 classButtons(true);skip.hidden=false
}
function wake(){
 sceneTo('select');heroName='';chapter.textContent='Через 300 лет'
 hero.textContent='Пробуждённый';foe.textContent='';life=maxHP=120;enemy=0;maxBoss=1
 target.hidden=true;hud()
 say('Пробуждение пепла','Триста лет спустя огонь вновь отзывается на твой зов. Прими наследие пепельного мага и открой новую главу истории Вальдхейма.')
 classButtons(false)
}
function entry(){
 sceneTo('entry');chapter.textContent='Пробуждение';hero.textContent=classes[+mage]+' · Ур. 1'
 life=maxHP=mage?120:180;enemy=0;maxBoss=1;hud()
 say(classes[+mage],mage?'Копьё поджигает цель. Метеорит взрывает метку. Пламя феникса возвращает здоровье.':'Отражай удары, накапливай ярость и вкладывай её в раскалывающий удар.')
 actions.innerHTML='<form><button type="button">Назад</button><input aria-label="Имя героя" maxlength="16" placeholder="Имя героя" autocomplete="off" required><button>Выбрать класс</button></form>'
 let form=actions.firstChild,input=form.querySelector('input');input.value=draft
 form.firstChild.onclick=()=>{draft=input.value;wake()}
 form.onsubmit=e=>{
 e.preventDefault();let n=input.value.trim()
 if(!/^[\p{L}\p{N}_-]{2,16}$/u.test(n)){hint.textContent='Введи от 2 до 16 букв или цифр. Можно использовать дефис и подчёркивание.';return}
 if(!createAccountHero(n)){hint.textContent='Это имя уже используется или нет свободной ячейки персонажа.';return}
 draft=heroName=n;home()
 }
}
let mp=0
let battleAuto=false;
let ashStoryPending=false;
let miniBossActive=false;
function miniBossTrial(){if(!town||town.quest!==2){if(town)gate();return}wolfHuntActive=false;miniBossActive=true;trial()}
let wolfHuntActive=false,wolfBiteAt=-10,wolfTrailStep=0,wolfTrailTransition=false;
function wolfTrial(){if(town.quest!==13)return;if((town.questMaterials||{}).leather>=3){starterQuestTalk('Кузница');return}wolfHuntActive=true;wolfTrailStep=Math.min(2,(town.questMaterials||{}).leather||0);trial()}
function trial(){
 battleAuto=false;wolfBiteAt=-10;wolfTrailTransition=false;
 if(town.quest!==2)miniBossActive=false; else{miniBossActive=true;wolfHuntActive=false}
 if(town.quest!==13)wolfHuntActive=false;
 mp=stats().mp
 sceneTo('hunt');battleAuto=true;turn=burn=charge=ward=0;used=[]
 life=maxHP=stats().hp;enemy=maxBoss=wolfHuntActive?95:miniBossActive?175:240;foe.textContent=wolfHuntActive?'Молодой волк':miniBossActive?'Страж пепельного алтаря':'Тень Пожирателя'
 world.classList.toggle('ash-shrine',miniBossActive);world.classList.toggle('shadow-road',!miniBossActive&&!wolfHuntActive);world.classList.toggle('wolf-glade',wolfHuntActive);world.dataset.forestStep=wolfHuntActive?String(wolfTrailStep):''
 moves()
}
function showAshEcho(){
 if(town.ashEchoSeen)return;
 town.ashEchoSeen=true;keepTown();
 panel('Эхо павшей столицы','Пепельный страж опускается на колени. Его броня осыпается, словно пережжённая бумага. В треснувшем алтаре вспыхивает знакомый голубой свет.<br><br>Из глубины руин доносится чужой голос:<br><br>«Наследник пламени… Ты пробудил то, что должно было остаться погребённым. Колокол зовёт не спасителя. Он зовёт последнего свидетеля».<br><br>Кристалл твоего посоха на мгновение становится багровым. Мир вокруг гаснет, и древний портал возвращает тебя в Вальдхейм.','Продолжить',()=>{
  panel('Бран · Изменившийся кристалл','«Ты вернулся… Но что случилось с посохом? Я помню его кристалл голубым. Теперь в глубине горит красная искра».<br><br>«Не рассказывай об этом каждому встречному. Сначала раздобудь защиту у Лейлы. А затем поговори с Селеной в храме — возможно, она знает, что означают слова о последнем свидетеле».','К Лейле',()=>{});
 });
}
function moves(){
 if(scene==='forgotten-catacombs'&&catacombBossActive){catacombMoves();return}
 if(scene==='ash-crypt'&&cryptBossActive){cryptMoves();return}
 actions.replaceChildren();hud();lock=false
 let st=stats()
 // Keep the health bar label compact; mana is reflected by skill availability.
 if(!life||!enemy){
 battleAuto=false;
 const loot={};
 if(life&&!wolfHuntActive){town.gold+=10;loot.gold=10;keepTown()}
 if(life&&wolfHuntActive&&town.quest===13){town.questMaterials=town.questMaterials||{};const before=town.questMaterials.leather||0;town.questMaterials.leather=Math.min(3,before+1);if(town.questMaterials.leather>before){gainTownXP(wolfXP);loot.xp=wolfXP;loot.material='leather';loot.amount=town.questMaterials.leather-before}keepTown()}
 if(life&&wolfHuntActive&&town.quest===13){
   const collected=town.questMaterials.leather;
   if(collected<3){
    wolfTrailTransition=true;
    say('Волк повержен · кожа '+collected+' / 3','Героиня бежит дальше по лесной тропе…');
    const travel=document.createElement('div');travel.className='forest-travel';
    travel.innerHTML='<div class="forest-travel-hero"></div><div class="forest-travel-label">'+(['Лесная тропа','Густой лес','Солнечная опушка'][collected]||'Лесная тропа')+' · '+(collected+1)+' / 3</div>';
    travel.style.setProperty('--travel-bg','url(\"'+['https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=83','https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=83','https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=83'][Math.min(2,collected)]+'\")');world.appendChild(travel);travel.insertAdjacentHTML('beforeend','<div class="forest-travel-reward">'+rewardCard(loot,{claimed:true,compact:true})+'</div>');
    setTimeout(()=>{if(travel.isConnected)travel.remove();if(wolfTrailTransition&&wolfHuntActive&&town.quest===13){wolfTrailStep=collected;trial()}},2200);
    return;
   }
  }
  if(life&&miniBossActive&&town.quest===2){finishIntroQuest(2);town.gold+=20;loot.gold+=20;loot.xp=introXP[2];town.ashEchoSeen=false;ashStoryPending=true;keepTown()}
 const storyWin=life&&town.quest===5;if(storyWin){finishIntroQuest(5);loot.xp=introXP[5];keepTown()}
 say(wolfHuntActive?(life?'Молодой волк повержен':'Волк одолел тебя') :miniBossActive?(life?'Страж алтаря повержен':'Страж алтаря победил'):(life?'Тень рассеялась':'Тень победила'),wolfHuntActive?(life?'Кожа добыта: '+((town.questMaterials||{}).leather||0)+' / 3.':'Вернись на опушку и попробуй снова.') :miniBossActive?(life?'Пепельная печать погасла. Портал возвращения открыт.':'Сила алтаря отбрасывает тебя назад. Попробуй ещё раз.'):'Испытание завершено за '+turn+' ходов.');
  if(life)showCombatReward(loot);
 if(!life)button('Повторить бой',wolfHuntActive?wolfTrial:miniBossActive?miniBossTrial:trial);
 
 button('В Вальдхейм',()=>{miniBossActive=false;wolfHuntActive=false;home();if(ashStoryPending){ashStoryPending=false;showAshEcho()}});return
 }
 let danger=Math.round(turn%3===2?74*100/(100+st.def):26*100/(100+st.res))
 say((wolfHuntActive?'Молодой волк':miniBossActive?'Страж алтаря':'Тень Пожирателя')+' готовит ' +(danger===74?'тяжёлый удар':'удар')+' · '+danger,mage?(burn?'Цель горит. Метеорит нанесёт двойной урон.':'Подожги цель копьём и взорви метку метеоритом.'):'Ярость · '+charge+' / 2. Парирование блокирует удар и даёт ярость.')
 const autoBtn=button(battleAuto?'⚔ Автобой: ВКЛ':'⚔ Автобой: ВЫКЛ',()=>{battleAuto=!battleAuto;events=[];moves()},battleAuto?'Нажми, чтобы управлять вручную':'Нажми для автоматического применения умений');
 autoBtn.classList.add('battle-auto-toggle');
 autoBtn.dataset.active=battleAuto?'true':'false';
 let names=mage?['Огненное копьё','Метеорит','Пламя феникса']:['Удар','Парирование','Раскол']
 let subs=mage?['38 · Поджог',burn?'110 · Взрыв':'55 урона','24 · Лечение +48']:['44 · +1 ярость','Блок · +1 ярость','105 · −2 ярости']
 names.forEach((name,i)=>{
 let cd=mage&&i===2&&ward>turn
 if(st.boost&&(mage||i!==1)&&!cd)subs[i]=subs[i].replace(/^[0-9]*/,v=>Number(v)+st.boost);let cost=i===0?0:mage?35:i===2?20:0
 if(!cd)subs[i]+=cost?' · '+cost+' МП':i===0?' · +20 МП':''
 let el=button(name,()=>{battleAuto=false;act(i,danger)},cd?'Осталось ходов · '+(ward-turn):subs[i],mage?3+i:i)
 el.disabled=mp<cost||cd||(!mage&&i===2&&charge<2);el.dataset[mage?'fire':'steel']=''
 })
 if(battleAuto){
  later(.65,()=>{
   if(!battleAuto||scene!=='hunt'||lock||!life||!enemy||info.open)return;
   let stNow=stats(),choice=0;
   if(mage){if(life<maxHP*.48&&mp>=35&&ward<=turn)choice=2;
    else if(burn&&mp>=35)choice=1;
    else choice=0;
   }else if(charge>=2&&mp>=20)choice=2;
   else if(life<maxHP*.4)choice=1;
   act(choice,Math.round(turn%3===2?74*100/(100+stNow.def):26*100/(100+stNow.res)));
  });
 }
}
function act(i,danger){
 const cryptFight=scene==='ash-crypt'&&cryptBossActive, catFight=scene==='forgotten-catacombs'&&catacombBossActive, attackKind=catFight?catacombKind():turn%3;
 let st=stats(),windup=.62*100/st.speed
 mp=Math.min(st.mp,mp+(i===0?20:mage?-35:i===2?-20:0))
 lock=true;skill=i;next=t+windup
 actions.querySelectorAll('button').forEach(el=>el.disabled=true)
 let amount=mage?[38,burn?110:55,24][i]:[44,0,105][i]
 let missed=amount&&Math.random()*100>=st.acc,critical=amount&&!missed&&Math.random()*100<st.crit
 if(amount)amount=missed?0:Math.round((amount+st.boost)*(critical?st.mult/100:1))
 if(!mage&&i===1)shield=t+1.6
 later(windup,()=>{
 attack=t;next=Infinity;if(catFight)amount=catacombAbsorb(amount);enemy=Math.max(0,enemy-amount)
 if(mage){
 if(i===2){life=Math.min(maxHP,life+48);ward=turn+3}
 if(i!==2&&!missed)burn=i===0
 }else charge=i===2?0:Math.min(2,charge+1)
 turn++
 if(missed)say('Промах',catFight?'Ксарвен уклонился':cryptFight?'Морвейн уклонился':'Тень ускользнула')
 if(critical)say('Критический удар','Урон · '+amount)
 if(amount)strikeFX(R,amount,mage?'#ff6821':amber)
 hud()
 if(!enemy){later(.95,moves);return}
 const responseDelay=catFight?.92:cryptFight&&cryptPhase()?.76/1.3:.76;
 if(catFight){catacombAttackStarted=t;catacombAttackKind=attackKind;play([92,242,135,72,52][attackKind],.65,.08,'triangle')}
 if(cryptFight){cryptAttackStarted=t;cryptAttackKind=attackKind;play(attackKind===0?96:attackKind===1?190:65,.5,.11,'triangle')}
 shot=wolfHuntActive||catFight?Infinity:t+responseDelay;wolfBiteAt=wolfHuntActive?t-.76:-10
 later(responseDelay,()=>{
 shot=Infinity
 const beforeLife=life;
 if((mage||i!==1)&&Math.random()*100<st.dodge)say('Уклонение','Урон не получен')
 else if(mage||i!==1){life=Math.max(0,life-danger);hit=t;strikeFX(L,danger,'#e23a13');if(cryptFight){cryptCurse=Math.max(0,cryptCurse-1);if(attackKind===1)cryptCurse=2}}
 else{say('Удар отражён','Ярость · '+charge+' / 2');play(860)}
 if(catFight)catacombResponse(attackKind,beforeLife-life);
 hud();later(.55,moves)
 })
 })
}
const dungeonGateIcon='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 43V23C6 12 14 5 24 5s18 7 18 18v20H6Z" fill="#43382d" stroke="#d4ae69" stroke-width="2"/><path d="M15 43V24a9 9 0 0 1 18 0v19Z" fill="#100e16" stroke="#d4ae69" stroke-width="2"/><path d="M6 28h9M6 36h9m18-8h9m-9 8h9M9 15l8 5M39 15l-8 5M24 5v10M19 43V28m5 15V25m5 18V28" stroke="#b69b6a" stroke-width="1.7"/><path d="M15 30h18m-18 7h18" stroke="#c39b59"/><path d="M20 6l4-3 4 3-4 6Z" fill="#f4cc82" stroke="#f4cc82"/></svg>';
const dungeonNames=['Склеп Пепла','Забытые катакомбы','Логово Теней','Ледяная цитадель','Бездна Падших'];
function gameMenu(){
 content.innerHTML='<div class="gameMenuView"><h2>Меню</h2><button class="gameMenuEntry" type="button" id="openDungeons">'+dungeonGateIcon+'<span>Подземелья</span></button><button class="gameMenuEntry" type="button" id="openFarmZones"><span>🌲 Фарм-зоны</span></button>'+(town&&heroName&&['hunt','ash-crypt','forgotten-catacombs'].includes(scene)?'<button class="gameMenuEntry" type="button" id="leaveBattle">'+dungeonGateIcon+'<span>Вернуться в город</span></button>':'')+'<button class="gameMenuEntry" type="button" id="openAccount"><span>Персонажи / Аккаунт</span></button></div>';
 content.querySelector('#openFarmZones').onclick=()=>{play(488,.2);showFarmZones()};
 content.querySelector('#openDungeons').onclick=()=>{play(488,.2);showDungeonMenu()};
 const leave=content.querySelector('#leaveBattle');if(leave)leave.onclick=()=>{info.close();miniBossActive=wolfHuntActive=wolfTrailTransition=false;keepTown();home()};
 content.querySelector('#openAccount').onclick=()=>{info.close();exitToRoster()};
 if(!info.open)info.showModal();
}
function showFarmZones(){
 const available=!!(town&&heroName&&scene==='home'&&world.classList.contains('city'));
 content.innerHTML='<div class="gameMenuView"><button class="dungeonBack" type="button">‹ Меню</button><h2>Фарм-зоны</h2><p class="dungeonRule">Открытые территории для охоты и добычи ресурсов</p><button class="gameMenuEntry" type="button" id="farmForest" '+(available?'':'disabled')+'><span>🌲 Лесная опушка · Ур. 10+</span></button><p class="dungeonStatus">'+(available?'Перейти в лесную опушку':'Для перехода вернись в Вальдхейм.')+'</p></div>';
 content.querySelector('.dungeonBack').onclick=gameMenu;
 content.querySelector('#farmForest').onclick=()=>{info.close();window.enterForestClearing()};
}
function canEnterAshCrypt(){
 return !!(town&&heroName&&townProgress().level>=10&&scene==='home'&&world.classList.contains('city'));
}
const catacombGateIcon='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 43V24C4 12 13 5 24 5s20 7 20 19v19H4Z" fill="#343a37" stroke="#b3a477" stroke-width="2"/><path d="M13 43V25a11 11 0 0 1 22 0v18Z" fill="#101e20" stroke="#869b90" stroke-width="2"/><path d="M4 28h9M4 36h9m22-8h9m-9 8h9M8 13l8 6M40 13l-8 6M24 5v9" stroke="#8d9589" stroke-width="1.5"/><path d="M24 19c7 7 7 13 0 17-7-4-7-10 0-17Z" fill="#9be4cb" stroke="#497f76"/><path d="M24 25c3 4 3 7 0 9-3-2-3-5 0-9Z" fill="#d1fff2"/></svg>';
function canEnterCatacombs(){return canEnterAshCrypt()}
function showDungeonMenu(){
 const level=town&&heroName?townProgress().level:0, available=canEnterAshCrypt(), current=scene==='ash-crypt'?0:scene==='forgotten-catacombs'?1:-1;
 const status=level<10?'Подземелья открываются на 10 уровне.':current>=0?'Ты находишься в подземелье.':available?'Выбери подземелье.':'Для входа вернись в город.';
 content.innerHTML='<div class="gameMenuView"><button class="dungeonBack" type="button">‹ Меню</button><div class="dungeonHeading">'+dungeonGateIcon+'<h2>Подземелья</h2></div><p class="dungeonRule">С 10 уровня · Возрождение боссов: 20 мин.</p><p class="dungeonStatus">'+status+'</p><div class="dungeonList">'+dungeonNames.map((name,i)=>{
  if(i<2){const icon=i===1?catacombGateIcon:dungeonGateIcon,id=i===1?'enterCatacombs':'enterAshCrypt';return '<button class="dungeonRow dungeonAvailable'+(i===1?' catacombAvailable':'')+'" id="'+id+'" type="button" '+(available?'':'disabled')+'>'+icon+'<div><strong>'+name+'</strong><small>Ур. 10 · '+(current===i?'Ты здесь':available?'Войти':'Вход закрыт')+'</small></div></button>'}
  return '<div class="dungeonRow">'+dungeonGateIcon+'<div><strong>'+name+'</strong><small>Ур. 10 · В разработке</small></div></div>'
 }).join('')+'</div></div>';
 content.querySelector('.dungeonBack').onclick=gameMenu;
 content.querySelector('#enterAshCrypt').onclick=enterAshCrypt;
 content.querySelector('#enterCatacombs').onclick=enterCatacombs;
}
function enterCatacombs(){
 if(!canEnterCatacombs())return;
 if(info.open)info.close();
 keepTown();sceneTo('forgotten-catacombs');world.classList.remove('temple');world.classList.add('forgotten-catacombs');
 miniBossActive=wolfHuntActive=wolfTrailTransition=false;
 chapter.textContent='Забытые катакомбы';hero.textContent=heroName+' · Ур. '+townProgress().level;
 play(65,.9,.08,'sine');catacombLobby();
}
let cryptBossActive=false,cryptCurse=0,cryptAttackStarted=-10,cryptAttackKind=0;
const cryptBossArt=new Image();cryptBossArt.src='morvein.webp?v=1';
const cryptBossHP=460,cryptBossCooldown=20*60*1000;
function cryptSeconds(){return Math.max(0,Math.ceil((Number(town.ashCryptBossRespawnAt||0)-Date.now())/1000))}
function cryptTime(){const s=cryptSeconds();return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function cryptPhase(){return enemy>0&&enemy<=maxBoss*.25}
function cryptDamage(st,kind=turn%3){
 const base=[25,20,34][kind],def=kind===0?st.def:st.res;
 return Math.max(1,Math.round(base*(cryptPhase()?1.3:1)*100/(100+def)))+(cryptCurse>0?5:0);
}
function enterAshCrypt(){
 if(!canEnterAshCrypt())return;
 info.close();keepTown();
 sceneTo('ash-crypt');world.classList.remove('temple');world.classList.add('ash-crypt');
 miniBossActive=false;wolfHuntActive=false;wolfTrailTransition=false;
 chapter.textContent='Склеп Пепла';hero.textContent=heroName+' · Ур. '+townProgress().level;
 play(82,.9,.10,'sine');cryptLobby();
}
function cryptLobby(message='',loot=null){
 if(scene!=='ash-crypt')return;
 cryptBossActive=false;events=[];lock=false;battleAuto=false;next=shot=Infinity;turn=burn=ward=charge=cryptCurse=0;used=[];cryptAttackStarted=-10;
 life=maxHP=stats().hp;mp=stats().mp;enemy=0;maxBoss=1;foe.textContent='';target.hidden=true;hud();
 actions.replaceChildren();
 say('Склеп Пепла',message||'Зал Морвейна. Воздух пахнет пеплом и древним железом.');
  if(loot)showCombatReward(loot);
 const fight=button('Вызвать Морвейна',startCryptBattle,'Хранитель склепа · Ур. 10');
 const label=fight.querySelector('small');
 function refresh(){
  if(scene!=='ash-crypt'||cryptBossActive||!fight.isConnected)return;
  const left=cryptSeconds();fight.disabled=left>0;label.textContent=left?'Возрождение через '+cryptTime():'Хранитель склепа · Ур. 10';
  if(left)later(1,refresh);
 }
 refresh();
 button('Вернуться в город',()=>{home()},'Покинуть подземелье');
}
function startCryptBattle(){
 if(scene!=='ash-crypt'||cryptBossActive||cryptSeconds()>0||townProgress().level<10)return;
 events=[];actions.replaceChildren();lock=false;next=shot=Infinity;cryptBossActive=true;cryptAttackStarted=-10;
 life=maxHP=stats().hp;mp=stats().mp;enemy=maxBoss=cryptBossHP;turn=burn=charge=ward=cryptCurse=0;used=[];battleAuto=true;
 foe.textContent='Морвейн · Ур. 10';target.hidden=false;hud();
 say('Морвейн — Хранитель пепельного склепа','«Триста лет я охранял покой мёртвых… Зачем ты принёс сюда пламя живых?»');
 lock=true;later(2.7,cryptMoves);
}
function cryptMoves(){
 if(scene!=='ash-crypt'||!cryptBossActive)return;
 actions.replaceChildren();lock=false;hud();
 if(!life||!enemy){
  battleAuto=false;cryptBossActive=false;
  if(life){
   town.ashCryptBossRespawnAt=Date.now()+cryptBossCooldown;town.gold+=100;gainTownXP(120);
   let loot={gold:100,xp:120},roll=Math.random(),id=roll<.05?25:roll<.35?24:null;
   if(id!==null&&!town.pack.includes(id)&&town.pack.length<60){town.pack.push(id);loot.item=id}
   keepTown();cryptLobby('Морвейн повержен!',loot);
  }else{
   say('Морвейн одержал победу','Попробуй снова или вернись в город.');
   button('Повторить бой',()=>cryptLobby());button('Вернуться в город',()=>home());
  }
  return;
 }
 const st=stats(),phase=cryptPhase(),kind=turn%3,danger=cryptDamage(st,kind),attacks=['Пепельный раскол','Проклятие склепа','Погребальное пламя'];
 say((phase?'Последняя клятва · ':'')+attacks[kind]+' · '+danger+' урона',(phase?'Морвейн в ярости: +30% урона и скорости. ':'')+(cryptCurse?'Проклятие: +5 урона, ещё '+cryptCurse+' хода. ':'')+'Используй умения, чтобы одолеть хранителя.');
 const autoBtn=button(battleAuto?'⚔ Автобой: ВКЛ':'⚔ Автобой: ВЫКЛ',()=>{battleAuto=!battleAuto;events=[];cryptMoves()});
 autoBtn.classList.add('battle-auto-toggle');autoBtn.dataset.active=battleAuto?'true':'false';
 const names=['Огненное копьё','Метеорит','Пламя феникса'],subs=[(38+st.boost)+' · Поджог · +20 МП',(burn?110+st.boost:55+st.boost)+' · 35 МП',(24+st.boost)+' · Лечение +48 · 35 МП'];
 names.forEach((name,i)=>{const cd=i===2&&ward>turn,el=button(name,()=>{battleAuto=false;act(i,danger)},cd?'Осталось ходов · '+(ward-turn):subs[i],3+i);el.dataset.fire='';el.disabled=cd||(i!==0&&mp<35)});
 if(battleAuto)later(.65,()=>{if(!cryptBossActive||!battleAuto||lock||info.open)return;let choice=life<maxHP*.48&&mp>=35&&ward<=turn?2:burn&&mp>=35?1:0;act(choice,danger)});
}
function drawMorvein(x,s){
 if((!cryptBossActive&&cryptSeconds()>0)||!cryptBossArt.complete||!cryptBossArt.naturalWidth)return;
 const ratio=cryptBossArt.naturalWidth/cryptBossArt.naturalHeight,h=s*1.40,w=h*ratio;
 const strike=t-cryptAttackStarted,attacking=strike>=0&&strike<1.05;
 const lunge=attacking?Math.sin(Math.PI*Math.min(1,strike/1.05)):0;
 const hurt=Math.max(0,1-(t-foeHit)/.31),rage=cryptPhase();
 const dx=-Math.min(R-L,s*.85)*lunge*(cryptAttackKind===0?1:.23)+s*.047* hurt;
 shadow(x+dx,s*.42);
 c.save();c.translate(x+dx,Y+Math.sin(t*2.1)*s*.013);c.rotate(-.13*lunge+.09*hurt);
 c.scale(1,1+.012*Math.sin(t*2.1));c.filter=hurt>.5?'brightness(1.32)':'none';
 c.drawImage(cryptBossArt,-w/2,-h,w,h);c.filter='none';
 if(rage){c.globalCompositeOperation='lighter';for(let i=0;i<12;i++){const k=(t*.85+i*.618)%1;c.globalAlpha=(1-k)*.48;glow(Math.sin(i*4.3+t)*s*.29,-h*(.2+k*.68),s*.035,'#fa5720')}}
 c.restore();
 if(attacking){
  c.save();c.globalCompositeOperation='lighter';const p=strike/1.05;
  if(cryptAttackKind===0){c.translate(x+dx-s*.20,Y-s*.56);c.strokeStyle='rgba(255,172,84,'+(1-p)*.85+')';c.lineWidth=s*.017;c.shadowColor='#ff5420';c.shadowBlur=15;c.beginPath();c.arc(0,0,s*.54,-2.4+p*2.1,-.9+p*2.1);c.stroke()}
  else{const col=cryptAttackKind===1?'#b059ff':'#ff5621';glow(x+dx-s*.22,Y-s*.59,s*(.10+.15*lunge),col)}
  c.restore();
 }
}
function ashCryptAtmosphere(){
 // Low drifting smoke plus warm braziers' ambient light. Render before the heroine.
 c.save();
 for(let i=0;i<5;i++){
  const x=W*(.12+i*.20)+Math.sin(t*.21+i*1.53)*W*.10,y=H*(.70+(i%2)*.065),rx=W*.24,ry=H*.075;
  c.save();c.translate(x,y);c.scale(1,ry/rx);
  const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,'rgba(158,171,179,.12)');g.addColorStop(1,'rgba(154,170,176,0)');
  c.fillStyle=g;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
 }
 c.restore();
}
function catacombAtmosphere(){
 c.save();
 for(let i=0;i<6;i++){
  const x=W*(.08+i*.17)+Math.sin(t*.18+i*1.7)*W*.12,y=H*(.70+(i%3)*.035),rx=W*.22,ry=H*.060;
  c.save();c.translate(x,y);c.scale(1,ry/rx);
  const fog=c.createRadialGradient(0,0,0,0,0,rx);fog.addColorStop(0,'rgba(121,189,172,.115)');fog.addColorStop(1,'rgba(121,189,172,0)');
  c.fillStyle=fog;c.fillRect(-rx,-rx,2*rx,2*rx);c.restore();
 }
 c.restore();
}
function catacombWisps(){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<24;i++){
  const phase=(i*.618+t*(.022+i%3*.005))%1,x=W*((i*.382)%1)+Math.sin(t*.45+i)*W*.014,y=H*(.85-phase*.55);
  c.globalAlpha=.10+.24*Math.sin(phase*Math.PI);c.fillStyle=i%3?'#8bdac6':'#d0eee1';
  c.beginPath();c.arc(x,y,Math.max(.6,Math.min(1.8,W*.0014))*(.7+i%3*.2),0,Math.PI*2);c.fill();
 }
 c.restore();
}
function ashCryptEmbers(){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<34;i++){
  const phase=(i*.618+t*(.035+i%4*.007))%1, x=W*((i*.382)%1)+Math.sin(t*.7+i)*W*.012,y=H*(.85-phase*.56);
  c.globalAlpha=(.12+.34*Math.sin(phase*Math.PI))*(.8+.2*Math.sin(i+t*3));c.fillStyle=i%3?'#ecab67':'#b5c4c9';
  c.beginPath();c.arc(x,y,Math.max(.65,Math.min(2.1,W*.0012))*(.7+i%3*.18),0,Math.PI*2);c.fill();
 }
 c.restore();
}
menu.onclick=gameMenu;
closeInfo.onclick=()=>info.close()
skip.onclick=wake
function start(){
 rig()
 // Tint only the mage's cloth and crystal. Preserve skin and metal highlights.
 for(let layer of [parts.sleeve,parts.dress,parts.hair]){
 let ctx=layer.getContext('2d'),pixels=ctx.getImageData(960,0,814,888),a=pixels.data
 for(let n=0;n<a.length;n+=4){
 let r=a[n],g=a[n+1],b=a[n+2]
 if(!a[n+3]||b<=g+3||b<r*.85)continue
 let lum=(r+g+b)/3,hot=Math.max(0,lum-55)
 a[n]=lum*.53+hot*1.95;a[n+1]=lum*.43+hot*.53;a[n+2]=lum*.48+hot*.13
 }
 ctx.putImageData(pixels,960,0)
 }
 symbols.push(...fireIcons);setClass(false)

 sceneTo('dark');town=null;heroName='';openAccountLogin();
}
function pyro(x,face=1,large=false){
 let s=S*(large?1:.93),castTime=next-t,charging=castTime<1?ease((.62-castTime)/.36):0
 let hurt=1-ease((t-hit)/.44),rise=Math.sin(t*2.4)
 let base=new DOMMatrix().translate(x,Y).scale(-face*s/444,s/444).translate(-683,-444)
 let root=joint(base.translate(0,-16+rise*9-20*charging),677,306,1.7*Math.sin(t*2)+7*hurt+4*charging)
 let hand=joint(root,638,109,4*Math.sin(t*2)-9*(1-ease((t-attack)/.45))+26*charging)
 let point=hand.transformPoint({x:501,y:90}),staff=root.transformPoint({x:823,y:36})
 shadow(x,s*.48)
 c.save()
 c.globalCompositeOperation='lighter'
 if(large){
 let cy=Y-s*.67
 for(let i=0;i<24;i++){
 c.beginPath();c.arc(x,cy,s*.46,t*.26+i*tau/24,t*.26+(i+.78)*tau/24)
 c.strokeStyle=i%2?'#ff9937':'#ffe09d';c.lineWidth=i%2?1:3;c.stroke()
 }
 }
 c.restore()
 piece(parts.hair,joint(root,804,107,6*Math.sin(t*3)+5*charging))
 piece(parts.dress,root);piece(parts.sleeve,hand)
 c.save();c.globalCompositeOperation='lighter'
 glow(staff.x,staff.y,s*.106,'#ff6310')
 let r=s*(.078+.04*charging)
 for(let i=0;i<24;i++){
 let k=(t*1.6+i*.618)%1;c.globalAlpha=(1-k)*.82
 glow(point.x+Math.sin(i*35+t*7)*r*.51*(1-k),point.y-k*r*2.1,r*(.4-k*.31),'#ff5007')
 }
 c.globalAlpha=1;glow(point.x,point.y,r,'#ff9e34')
 if(charging){
 let f=ease((.42-castTime)/.42)
 for(let j=0;j<18;j++){
 let k=Math.max(0,f-j*.018)
 c.globalAlpha=1-j/18
 if(skill===1){
 for(let h=-1;h<2;h++)glow(R+(1-k)*S*.44+h*.22*S,(Y-S*.5)*k,S*.105,'#ff470e')
 }else if(skill===0)glow(point.x+(R-point.x)*k,point.y+(Y-S*.55-point.y)*k,S*.078,'#ff5d18')
 else for(let dir of [-1,1])glow(point.x+(R-point.x)*k,point.y+(Y-S*.55-point.y)*k+dir*S*.31*Math.sin(k*Math.PI),S*.076,'#ffaf25')
 }
 }
 c.restore()
}
function emberRing(x,y,r){
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<32;i++){
 let k=i*tau/32+t*2
 glow(x+r*Math.cos(k),y+r*Math.sin(k),S*.054,i%2?'#ff8e23':'#ff3210')
 }
 c.restore()
}
function glow(x,y,r,col){
 if(!(r>0))return
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff4d9');g.addColorStop(.17,col);g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function strikeFX(x,n,col){
 play(123,.55,.17);play(520,.21,.052,'triangle');shake=t
 if(x===R)foeHit=t
 vfx.push({x,y:Y-S*.65,n,col,born:t})
}
function wings(x,y){
 c.save();c.translate(x,y);c.scale(S,S);c.rotate(.08*Math.sin(t*2))
 let flare=(skill===2?1:0)*(1-ease((t-attack)/1.1))
 for(let side of [-1,1]){
 c.save();c.scale(side===1?.62:1,1);c.rotate(side===1?.47:-.09)
 for(let j=0;j<23;j++){
 let k=j/22;c.save();c.rotate(-.52+k*1.25+flare*.32)
 let len=.76-k*.38+.025*Math.sin(j*5+t*3)
 let g=c.createLinearGradient(0,0,-len,0);g.addColorStop(0,'#50301c');g.addColorStop(.44,'#db9b47');g.addColorStop(.83,'#fff3c6');g.addColorStop(1,'#fffbea')
 c.fillStyle=g;c.strokeStyle='#edb65f';c.lineWidth=.002
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-len*.56,-.09,-len,-.39);c.quadraticCurveTo(-len*.6,-.005,0,.05);c.fill();c.stroke();c.restore()
 }
 c.restore()
 }
 c.restore()
}
function shadow(x,w){
 c.save();c.translate(x,Y);c.scale(1,.12)
 let g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#010106f5');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()
}
const wolfArt=new Image();wolfArt.src='young_wolf.svg?v=1';
function drawYoungWolf(x,s){
 if(!enemy&&t-foeHit>1)return;
 const fade=enemy?1:1-ease(t-foeHit),hurt=1-ease((t-foeHit)/.35),lunge=1-ease((t-hit)/.48);
 shadow(x,s*.58);
 c.save();c.globalAlpha=fade;x-=s*.18*lunge;c.translate(x,Y);c.translate(0,Math.sin(t*2.3)*s*.007);c.rotate(-hurt*.08);
 if(wolfArt.complete&&wolfArt.naturalWidth)c.drawImage(wolfArt,-s*.69,-s*.92,s*1.38,s*.95);
 else {c.fillStyle='#68766f';c.beginPath();c.ellipse(0,-s*.4,s*.48,s*.24,0,0,Math.PI*2);c.fill()}
 c.restore();
}
function demon(x,s,idx){
 let hurt=1-ease((t-foeHit)/.4),rush=1-ease((t-hit)/.56)
 if(!enemy&&t-foeHit>1)return
 c.save();c.globalAlpha=enemy?1:1-ease(t-foeHit)
 x+=s*.09*hurt-(x-L)*.38*rush
 shadow(x,s*.6);c.translate(x,Y);c.rotate(.025*Math.sin(2.2*t+idx)+.09*hurt-.09*rush)
 let h=s*(1+.012*Math.sin(3*t+idx))
 if(scene==='hunt'&&!miniBossActive){
  // Shadow Eater: translucent, blue-black spectral shape instead of the altar guardian.
  c.globalAlpha*=.70+.12*Math.sin(t*3);
  c.filter='grayscale(1) brightness(.40) sepia(1) hue-rotate(165deg) saturate(3)';
  c.drawImage(cast,747,0,925,941,-s*.49,-h,s*.98,h);
  c.filter='none';
  c.globalCompositeOperation='lighter';
  glow(-s*.17,-h*.59,s*(.19+.035*Math.sin(t*5)),'#40c8ed');
  for(let j=0;j<5;j++){let px=s*(Math.sin(t*1.7+j*2.3)*.3),py=-h*(.2+j*.13);glow(px,py,s*.035,'#5c6bff')}
 }else{
  c.drawImage(cast,747,0,925,941,-s*.49,-h,s*.98,h);
  c.globalCompositeOperation='lighter';glow(-s*.17,-h*.59,s*(.12+.03*Math.sin(t*6)),scene==='hunt'?'#ff9a40':'#f6450a');
 }
 c.restore()
}
function mortal(){
 let f=next<Infinity?ease(1-(next-t)/.34):1-ease((t-attack)/.55)
 let center=['hunt','select','forgotten-catacombs'].includes(scene)?L:W*.5
 let x=center+f*(R-L)*.41-S*.04*(1-ease((t-hit)/.32)),s=Math.min(S*.91,W*.4)
 shadow(x,s*.56);c.save();c.translate(x,Y);c.rotate(.018*Math.sin(t*2.45)+.1*f)
 c.drawImage(cast,0,340,740,600,-.5*s,-s,1.233*s,s)
 c.globalCompositeOperation='lighter';glow(-.03*s,-.71*s,s*(.052+.029*Math.sin(t*6)**6),bonus?amber:'#ee322a')
 c.restore()

}
function render(){
 c.clearRect(0,0,W,H);c.save();let q=1-ease((t-shake)/.28);c.translate(Math.sin(t*156)*q*6,Math.cos(t*197)*q*4)
 let epic=scene==='boss'||scene==='horde'
 if(scene==='opening'||scene==='select'){
 pyro(W*.5,1,scene==='opening')
 }else if(epic){
 if(scene==='boss')demon(R,Math.min(S*1.26,W*.485),1)
 else for(let j of [0,2,1])demon(W*(.594+j*.146),Math.min(S*(j===1?.81:.65),W*.26),j)
 let p=next<Infinity?ease(1-(next-t)/.18):1-ease((t-attack-.065)/.65)
 let fall=life?0:ease((t-hit)/1.3)
 c.save();c.globalAlpha=1-fall
 if(fall){c.translate(L,Y);c.rotate(-fall*1.28);c.translate(-L,-Y)}
 if(mage)pyro(L,1,true);else{
 wings(L+(R-L)*.61*p-S*.11,Y-S*.73)
 fighter(false,L)
 c.globalCompositeOperation='lighter'
 glow(blade.x,blade.y,S*.09,amber)}
 c.restore()
 }else if(scene==='forgotten-catacombs'){
 catacombAtmosphere();if(mage)pyro(L,1,false);else mortal();drawKsarven(R,Math.min(S,W*.39));if(catacombBossActive&&burn&&enemy)emberRing(R,Y-S*.42,S*.19);catacombWisps();
 }else if(scene==='ash-crypt'){
 ashCryptAtmosphere();
 if(mage)pyro(L,1,false);else mortal();
 drawMorvein(R,Math.min(S,W*.39));if(cryptBossActive&&burn&&enemy)emberRing(R,Y-S*.42,S*.19);
 ashCryptEmbers();
 }else if(scene!=='dark'){
 if(mage)pyro(scene==='hunt'?L:W*.5);else mortal()
 if(scene==='hunt'){
 if(wolfHuntActive){if(!window.renderWolf3D)drawYoungWolf(R,S*.93)}else demon(R,S*(miniBossActive?1.04:.85),2)
 if(mage&&burn&&enemy)emberRing(R,Y-S*.42,S*.21)
 if(!mage&&shield>t)emberRing(L,Y-S*.45,S*.44)
 }
 }
 c.globalCompositeOperation='lighter'
 for(let i=0;i<(['ash-crypt','forgotten-catacombs'].includes(scene)?0:60);i++){
 let k=(i*.618+t*(i%3+1)*.033)%1;c.globalAlpha=.19+.18*Math.cos(i*23+t*3)
 glow((i*.3187%1)*W+Math.sin(t+i)*16,H*(.8-.67*k),2+i%5,epic?'#ff6616':'#8cffe7')
 }
 c.globalAlpha=1
 let u=shot-t
 if(u>0&&u<3&&!wolfHuntActive&&(!cryptBossActive||cryptAttackKind!==0)){
 let f=ease(1-u/.45),x=R-S*.21+(L-R+S*.21)*f,y=Y-S*.62
 let r=S*(scene==='hunt'?.105:used.length===3?.32:.18)*(1+.12*Math.sin(t*17))
 glow(x,y,r,scene==='hunt'||(cryptBossActive&&cryptAttackKind===1)?'#b059ff':'#ff3911')
 for(let j=0;j<6;j++){c.strokeStyle='#ff9849';c.lineWidth=2;c.beginPath();c.arc(x,y,r*.7,t*5+j,t*5+j+.63);c.stroke()}
 }
 vfx=vfx.filter(v=>t-v.born<1.1)
 for(let v of vfx){
 let age=t-v.born,p=age/1.1
 c.globalAlpha=1-p
 for(let j=0;j<32;j++)glow(v.x+Math.cos(j*13)*S*p*(.38+(j%7)/11),v.y+S*(Math.sin(j*13)*p*.65+p*p*.5),3+j%6,v.col)
 if(v.x===R&&age<.7){
 let r=S*(.31+age*.49)
 if(mage){
 emberRing(R,Y-S*.49,r*.78)
 glow(R,Y-S*.48,r*.75,'#ff4b14')
 if(skill===2)emberRing(L,Y-S*.53,r*.72)
 }else if(skill===1){
 for(let j=-1;j<=1;j++){let x=R+j*S*.32,g=c.createLinearGradient(x-S*.12,0,x+S*.12,0)
 g.addColorStop(0,'#ffb74000');g.addColorStop(.5,'#fff4c1');g.addColorStop(1,'#ffb74000');c.fillStyle=g;c.fillRect(x-S*.12,0,S*.24,Y);glow(x,Y-S*.1,r*.6,amber)}
 }else{
 c.lineWidth=S*.012;c.strokeStyle='#ffe8aa';c.shadowColor=amber;c.shadowBlur=14
 for(let j=0;j<5;j++){c.beginPath();c.arc(R-S*.22,Y-S*.54,r+j*4,-1.65+age*2,1.17+age*2);c.stroke()}c.shadowBlur=0
 if(skill===2)glow(L,Y-S*.5,S*.59,amber)
 }}
 c.save();c.globalCompositeOperation='source-over';c.textAlign='center';c.font='bold '+Math.max(22,S*.105)+'px Georgia';c.fillStyle='#fff5d4';c.shadowBlur=5;c.shadowColor='#000';c.fillText('−'+v.n.toLocaleString('ru'),v.x,v.y-S*(.03+.4*p));c.restore()
 }
 c.restore()
}
function loop(now){
 let dt=Math.min(.75,(now-last)/1000);last=now
 if(!document.hidden&&!info.open){
 let until=t+dt
 while(events.some(e=>e.at<=until)){events.sort((a,b)=>a.at-b.at);let event=events.shift();t=event.at;event.call()}
 t=until;clock=t;render();if(window.renderWolf3D)window.renderWolf3D(scene==='hunt'&&wolfHuntActive,R,Y,S*.93,t,t-foeHit<.3,enemy>0,wolfHuntActive?t-wolfBiteAt:-1,L,wolfTrailStep)
 }
 requestAnimationFrame(loop)
}
Promise.all([art.decode(),cast.decode()]).then(()=>{start();requestAnimationFrame(loop)}).catch(err=>{say('Не удалось открыть главу','Обнови страницу, чтобы загрузить арену.');console.error(err)})
