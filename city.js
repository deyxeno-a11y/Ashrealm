import {passiveIcon} from './passive-icons.js?v=1';
import {passives} from './passives.js?v=passive45';
import {necroPassives,necroPassiveIcon} from './necromancer-passive-art.js?v=passive45';
import {skillDetails} from './skill-catalog.js?v=1';
import {skillArt} from './skill-art.js?v=2';
import {necroSkillIcon} from './necromancer-skill-art.js?v=1';
import {gear,gearStats,storeGear,catalog,refreshGearAlerts} from './equipment.js?v=questalchemy25';
import {openAlchemy} from './alchemy.js?v=notestgrant9';
import {goldAmount} from './currency.js?v=1';
import {attributes,combatPower} from './attributes.js?v=hud4';
const BW=1672,BH=941;
const background=new Image();
background.src=new URL('./assets/eshgard.webp',import.meta.url).href;
const el=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

export function startCity({id,label,nickname,state,classes,onFight,onExit,onReplay,onDetails}){
 const canvas=el('cityCanvas'),c=canvas.getContext('2d',{alpha:false});
 const sprite=document.createElement('canvas');sprite.width=420;sprite.height=380;
 const drawHero=classes[id](sprite);
 const alchemyUnlocked=()=>Number(state.level)>=45;
 const guide={x:836,y:540},gate={x:890,y:361},alchemist={x:390,y:605},archivist={x:1140,y:640};
 const merchant={x:1270,y:715};
 const asterion={x:635,y:425};
 const marketLessonKey='ash.market.lesson.v1.'+encodeURIComponent(nickname)+'-'+id;
 const marketLessonDone=()=>localStorage.getItem(marketLessonKey)==='complete';
 const marketLessonStage=()=>localStorage.getItem(marketLessonKey)||'new';
 const storyFinished=()=>tutorialStep===24&&localStorage.getItem(tutorialKey+'.chapter9.final')==='complete';
 function grantAlchemyQuestItems(){
  const key='ash.alchemy.quest.v1.'+String(nickname).toLowerCase()+'.'+id;
  if(localStorage.getItem(key))return false;
  const g=gear(nickname,id),pool=catalog(id),free=Math.max(0,120-g.items.length);
  if(free<6)return false;
  const now=Date.now();
  for(let i=0;i<6;i++){const base=pool[i%pool.length];g.items.push({...base,uid:'alchemy-quest-'+now+'-'+i,quality:1,minLevel:1,alchemyQuest:true})}
  storeGear(nickname,id,g);localStorage.setItem(key,'1');return true;
 }

 const hero={x:836,y:700},target={...hero};
 let raf,last=0,scale=1,ox=0,oy=0,camX=hero.x,camY=BH/2,width=1,height=1,ratio=1;
 let walking=false,face=1,motion=0,arrival=null,dialogue=null,stopped=false,metGuide=false;
 const classPrimary={
  warrior:{name:'Сила',effects:'физическую атаку, урон умений и физическую защиту'},
  archer:{name:'Ловкость',effects:'физическую атаку, скорость атаки и шанс критического удара'},
  mage:{name:'Интеллект',effects:'магическую атаку, урон умений и сокращение отката'},
  necromancer:{name:'Интеллект',effects:'магическую атаку, силу призванных существ и урон умений'}
 }[id]||{name:'Сила',effects:'боевые параметры'};
 const starterNames={mage:'Цепная молния',archer:'Веер стрел',warrior:'Вихрь клинков',necromancer:'Призыв скелетов'};
 const skillStorageKey='ash.skills.v1.'+String(nickname).toLowerCase()+'.'+id;
 function starterSkillData(){let d={ranks:[0,0,0,0],books:[0,0,0,0]};try{const saved=JSON.parse(localStorage.getItem(skillStorageKey)||'null');if(saved&&typeof saved==='object')d={...d,...saved}}catch{}return d}
 function openCitySkills(){
  el('citySkillDialog')?.remove();
  const d=document.createElement('dialog');d.id='citySkillDialog';
  d.style.cssText='width:min(540px,94vw);max-height:86dvh;overflow:auto;padding:20px;background:linear-gradient(145deg,#263445,#101924);color:#f0e0bd;border:1px solid #bd985b;border-radius:12px;box-shadow:0 18px 65px #000b';
  const h=document.createElement('h2');h.textContent='Умения · '+label;h.style.cssText='font:26px Georgia;margin:0 0 8px;color:#f4d49a';
  const intro=document.createElement('p');intro.textContent='Изучай способности, чтобы использовать их в испытаниях. Недоступные умения можно посмотреть заранее.';intro.style.cssText='color:#bdc9d0;line-height:1.5;font-size:13px';
  const tabs=document.createElement('div');tabs.style.cssText='display:flex;gap:8px;margin:12px 0';let activeTab=0;
  const list=document.createElement('div');
  const close=document.createElement('button');close.type='button';close.textContent='Закрыть';close.style.cssText='min-height:44px;padding:10px 18px;margin-top:15px';close.onclick=()=>d.close();
  const render=()=>{
   list.replaceChildren();
   const data=starterSkillData(),ranks=data.ranks||[];
   tabs.replaceChildren();
   ['Активные','Пассивные'].forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.type='button';b.style.cssText='padding:9px 13px;border:1px solid #bd985b;border-radius:7px;background:'+(activeTab===i?'#5b4932':'#192736')+';color:#f2d8a4';b.onclick=()=>{activeTab=i;render()};tabs.append(b)});
   if(activeTab===1){
    const entries=id==='necromancer'?necroPassives.map(x=>[x.name,x.description]):passives[id].map(x=>[x[0],x[1]]);
    entries.forEach(([name,desc],i)=>{
     const rank=Number(data.passiveRanks?.[i])||0,required=i===0?1:(i+1)*5;
     const row=document.createElement('div');row.style.cssText='display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #8f825744';
     const icon=id==='necromancer'?necroPassiveIcon(i):passiveIcon(id,i);
     icon.style.width='50px';icon.style.height='50px';icon.style.flex='none';
     const info=document.createElement('div');info.style.cssText='flex:1;min-width:0';
     const title=document.createElement('strong');title.textContent=name+' · '+(rank?'Ранг '+rank+'/10':'Не изучено')+' · '+(rank>=10?'Максимум':rank?'След. ранг: ур. '+Math.max([1,10,20,30][i],rank*5):'Открытие: ур. '+[1,10,20,30][i]);title.style.color='#f2d49b';
     const details=document.createElement('div');details.textContent=id==='necromancer'?desc:'Усиливает «'+desc+'». За ранг: +'+passives[id][i][2]+'%.';details.style.cssText='font-size:13px;color:#c9d4d6;line-height:1.5;margin-top:5px';
     info.append(title,details);row.append(icon,info);
     if(i===0){const button=document.createElement('button');button.type='button';button.className='city-primary';button.textContent=rank?'Изучено':tutorialStep<9?'По заданию':'Изучить';button.disabled=!!rank||tutorialStep<9;button.style.cssText='padding:9px;min-height:42px;flex:none;font-size:12px';
      button.onclick=()=>{const fresh=starterSkillData();fresh.passiveRanks=Array.isArray(fresh.passiveRanks)?fresh.passiveRanks:[0,0,0,0,0];if(fresh.passiveRanks[0]>0||tutorialStep<9)return;fresh.passiveRanks[0]=1;try{localStorage.setItem(skillStorageKey,JSON.stringify(fresh))}catch{}d.close();d.remove();if(tutorialStep===9)advanceTutorial(10);showQuestCompletion('Первое пассивное умение изучено.',()=>approach(guide,'guide'))};row.append(button)}
     else{const lock=document.createElement('small');lock.textContent='Ур. '+required;lock.style.color='#aeb7b9';row.append(lock)}
     list.append(row);
    });
    return;
   }

   for(let i=0;i<4;i++){
    const [name,description,category]=skillDetails(id,i),rank=Number(ranks[i])||0;
    const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #8f825744';
    const icon=id==='necromancer'?necroSkillIcon(i):skillArt(id,i,'#cba8ff');
    icon.style.cssText='width:54px;height:54px;flex:0 0 54px;border:1px solid #bc995c;border-radius:8px;background:#172331';
    const info=document.createElement('div');info.style.cssText='flex:1;min-width:0';
    const title=document.createElement('strong');title.textContent=name+' · '+(rank?'Ранг '+rank:'Не изучено');title.style.color='#f2d49b';
    const desc=document.createElement('div');desc.textContent=description;desc.style.cssText='font-size:13px;line-height:1.5;color:#d0d9db;margin:5px 0';
    const tag=document.createElement('small');tag.textContent=category;tag.style.color='#bba67c';
    info.append(title,desc,tag);
    row.append(icon,info);
    if(i===0){
     const action=document.createElement('button');action.type='button';action.className='city-primary';action.style.cssText='padding:9px;min-height:42px;flex:none;font-size:12px';
     action.textContent=rank?'Изучено':tutorialStep<6?'После испытания':'Изучить';
     action.disabled=!!rank||tutorialStep<6;
     action.onclick=()=>{
      const updated=starterSkillData();updated.ranks=Array.isArray(updated.ranks)?updated.ranks:[0,0,0,0];
      if(updated.ranks[0]>0||tutorialStep<6)return;
      updated.ranks[0]=1;try{localStorage.setItem(skillStorageKey,JSON.stringify(updated))}catch{}
      const completed=tutorialStep===6||tutorialStep===7;
      if(completed){
       // Close the skill modal first, then show the quest reward and next objective.
       d.close();d.remove();
       if(tutorialStep===6)advanceTutorial(7);
       advanceTutorial(8);
       return;
      }
      render();tutorialObjective();
     };
     row.append(action);
    }
    list.append(row);
   }
  };
  d.append(h,intro,tabs,list,close);document.body.append(d);
  d.addEventListener('close',()=>d.remove(),{once:true});
  if(tutorialStep===9)activeTab=1;
  render();d.showModal();
 }
 el('citySkills').onclick=openCitySkills;
 // City notifications share the combat equipment-upgrade card and add a learnable-skill reminder.
 let cityAlertTimer;
 function updateCityAlerts(){
  if(stopped)return;
  const loadout=gear(nickname,id);
  const stats=attributes(id,state.level||1,state.bonus||0);
  const power=gearStats(stats,loadout);
  refreshGearAlerts(nickname,id,loadout,stats,power);
  const learned=starterSkillData();
  const available=Number(learned.ranks?.[0]||0)===0&&tutorialStep>=6;
  let note=el('cityLearnToast');
  if(!available){note?.remove();return}
  if(!note){note=document.createElement('aside');note.id='cityLearnToast';note.style.cssText='position:fixed;left:12px;bottom:108px;z-index:1000;display:flex;align-items:center;gap:9px;width:min(280px,calc(100vw - 24px));box-sizing:border-box;min-height:68px;padding:10px;background:#101b29f2;border:1px solid #68bb94;border-radius:9px;color:#e0fbe8;font:12px system-ui;box-shadow:0 5px 20px #0009';document.body.append(note)}
  note.style.bottom=(12+(el('gearToast')?.offsetHeight||0)+(el('gearToast')?10:0))+'px';
  if(note.dataset.ready==='1')return;
  note.dataset.ready='1';
  const info=document.createElement('div');info.style.flex='1';
  const heading=document.createElement('strong');heading.textContent='Доступно изучение умения';
  const description=document.createElement('div');description.textContent=starterNames[id]||'Первое умение';description.style.cssText='margin:4px 0;color:#c4dfd0';
  const button=document.createElement('button');button.type='button';button.textContent='Изучить';button.style.cssText='padding:9px 12px;min-height:40px;color:#eaffed;background:#285343;border:1px solid #79bb92;border-radius:7px';button.onclick=openCitySkills;
  info.append(heading,description);note.append(info,button);
 }
 // Start alerts only after tutorialStep and all city state are initialized.

 const tutorialKey='ash.elira.tutorial.v1.'+encodeURIComponent(nickname)+'-'+id;
 const chapterFinalKey=tutorialKey+'.chapter5.final';
 let tutorialStep=0;
 const battleQuestKey=tutorialKey+'.battle';
 cityAlertTimer=setInterval(()=>{try{updateCityAlerts()}catch(error){console.warn('City alerts:',error)}},1300);
 try{tutorialStep=Math.max(0,Math.min(24,Number(localStorage.getItem(tutorialKey))||0));if(tutorialStep===16&&localStorage.getItem(tutorialKey+'.chapter6.final')==='complete'){tutorialStep=17;localStorage.setItem(tutorialKey,'17')}if(tutorialStep===14&&localStorage.getItem(chapterFinalKey)==='complete'){tutorialStep=marketLessonDone()?16:15;localStorage.setItem(tutorialKey,String(tutorialStep))}else if(tutorialStep===15&&marketLessonDone()){tutorialStep=16;localStorage.setItem(tutorialKey,'16')}}catch{}
 if(tutorialStep===19&&localStorage.getItem(tutorialKey+'.chapter7.final')==='complete'){tutorialStep=20;localStorage.setItem(tutorialKey,'20')}
 const tutorialObjectives=[
  'Обучение · поговори с Элирой',
  'Обучение · открой характеристики героя',
  'Глава I · узнай о добыче и открой инвентарь',
  'Глава I · поговори с летописцем о Затмении',
  'Пролог · пройди инструктаж у стража Врат',
  'Обучение · поговори с Элирой после испытания',
  'Глава II · открой умения в меню города',
  'Глава II · изучи первое умение',
  'Глава II · возвращайся к Элире',
  'Глава III · изучи пассивные умения',
  'Глава III · возвращайся к Элире',
  'Глава IV · подготовка к Башне',
  'Глава IV · возвращайся к Элире',
  'Глава V · исследуй первый этаж Башни',
  'Глава V · расследуй следы Печати',
  'Глава VI · познакомься с рынком Риана',
  'Глава VI · узнай у Сайры о пропавших караванах',
  'Глава VII · поговори с Астерионом у Башни',
  'Глава VII · полностью зачисти второй этаж Башни',
  'Глава VII · передай Астериону осколок Печати',
  'Глава VIII · Память пепла: изучи осколок у Сайры',
  'Глава VIII · Тайный груз: расспроси Риана',
  'Глава VIII · Цена молчания: вернись к Астериону','Глава IX · зачисти третий этаж Башни','Глава IX · вернись к Астериону'
 ];
 const questIcons={
  scroll:'<path d="M8 5h13v19H8q-4 0-4-4V9q0-4 4-4zm0 0q-4 0-4 4t4 4h13M9 17h8m-8 4h6"/>',
  hero:'<path d="M12 5l5 2v6l-5 4-5-4V7zM4 26v-4q0-4 8-4t8 4v4M21 8l4 4-4 4"/>',
  bag:'<path d="M5 12h22l-2 15H7zM10 12V9a6 6 0 0 1 12 0v3M12 19h8"/>',
  gate:'<path d="M5 27V10l11-6 11 6v17M11 27V14h10v13M4 27h24M16 8v4"/>',
  skill:'<path d="M5 5h9c3 0 5 2 5 5v17c-2-2-4-3-7-3H5zM19 10c1-3 3-5 8-5v19c-3 0-6 1-8 3M11 11l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>',
  passive:'<path d="M16 3l4 8 9 2-6 6 1 10-8-5-8 5 1-10-6-6 9-2zM16 11v9m-4-5h8"/>',
  done:'<path d="M6 16l7 7 13-15M4 4h24v24H4z"/>'
 };
 function questIcon(type,size=23){
  const wrap=document.createElement('span');
  wrap.setAttribute('aria-hidden','true');
  wrap.style.cssText='display:inline-grid;place-items:center;flex:none;width:'+size+'px;height:'+size+'px;border:1px solid #b79557;border-radius:5px;background:linear-gradient(145deg,#263d48,#101b2c);box-shadow:inset 0 0 7px #b69b4a33;vertical-align:middle';
  wrap.innerHTML='<svg width="'+Math.round(size*.76)+'" height="'+Math.round(size*.76)+'" viewBox="0 0 32 32" fill="none" stroke="#edcf91" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(questIcons[type]||questIcons.scroll)+'</svg>';
  return wrap;
 }
 const questKinds=['scroll','hero','bag','gate','gate','skill','skill','skill','skill','passive','passive','bag','done','scroll','done','bag','scroll','scroll','gate','done','scroll','bag','done'];
 const shortQuests=['Поговорить с Элирой','Открыть характеристики','Изучить добычу в инвентаре','Узнать тайну Печати у Сайры','Пройти инструктаж у стража','Вернуться к Элире','Открыть активные умения','Изучить первый навык','Вернуться к Элире','Изучить пассивное умение','Вернуться к Элире','Поговорить с Меридом','Вернуться к Элире','Исследовать 1-й этаж Башни','Сообщить Сайре о находке','Познакомиться с рынком Риана','Узнать о пропавших караванах','Поговорить с Астерионом','Зачистить второй этаж Башни','Вернуться к Астериону','Изучить память осколка','Расспросить Риана о грузе','Узнать правду у Астериона','Зачистить третий этаж Башни','Вернуться к Астериону'];
 let autoPath=false,autoQuest=false,lastAutoStep=-1;
 function questDestination(){
  if(storyFinished())return null;
  if([0,5,8,10,12].includes(tutorialStep))return [guide,'guide'];
  if(tutorialStep===23)return localStorage.getItem(tutorialKey+'.tower3')==='complete'?[asterion,'asterion']:[gate,'gate'];
  if(tutorialStep===24)return [asterion,'asterion'];
  if(tutorialStep===3)return [archivist,'archivist'];
  if(tutorialStep===11)return [alchemist,'alchemist'];
  if(tutorialStep===13)return [localStorage.getItem(tutorialKey+'.tower1')==='complete'?archivist:gate,localStorage.getItem(tutorialKey+'.tower1')==='complete'?'archivist':'gate'];
  if(tutorialStep===14)return [guide,'guide'];
  if(tutorialStep===15)return marketLessonStage()==='practice'?null:[merchant,'merchant'];
  if(tutorialStep===16)return [archivist,'archivist'];
  if(tutorialStep===20)return [archivist,'archivist'];
  if(tutorialStep===21)return [merchant,'merchant'];
  if(tutorialStep===17||tutorialStep===19||tutorialStep===22)return [asterion,'asterion'];
  if(tutorialStep===18)return [localStorage.getItem(tutorialKey+'.tower2')==='complete'?asterion:gate,localStorage.getItem(tutorialKey+'.tower2')==='complete'?'asterion':'gate'];
  if(tutorialStep===4)return [gateGuards[0], 'guardLeft'];
  return null;
 }
 function updateQuestTracker(){
  if(storyFinished()){el('cityQuestTrack').hidden=true;el('cityQuestTrack').style.display='none';el('cityObjective').style.display='none';autoPath=false;autoQuest=false;return}
  el('cityQuestShort').textContent=tutorialStep===15&&!marketLessonDone()?(marketLessonStage()==='practice'?'Рынок · рассчитай цену предмета':marketLessonStage()==='priced'?'Рынок · вернись к Риану':'Сюжет · поручение торговца Риана'):shortQuests[tutorialStep]||'Сюжетное задание';
  el('cityQuestProgress').textContent=(tutorialStep+1-(tutorialStep>11?1:0))+' / '+(tutorialObjectives.length-1);
  el('cityQuestRoute').textContent=questDestination()?'Нажми для пути к цели →':'Нажми для открытия меню →';
  for(const [key,enabled] of [['cityAutoPath',autoPath],['cityAutoQuest',autoQuest]])el(key).setAttribute('aria-pressed',String(enabled));
 }
 function navigateQuest(){
  if(storyFinished())return;
  const destination=questDestination();
  if(destination){approach(...destination);return}
  if(tutorialStep===1)el('cityDetails').click();
  else if(tutorialStep===2)el('cityBag').click();
  else if(tutorialStep===15&&marketLessonStage()==='practice')openMarket();
  else if([6,7,9].includes(tutorialStep))openCitySkills();
 }
 el('cityQuestTrack').onclick=()=>navigateQuest();
 el('cityAutoPath').onclick=()=>{autoPath=!autoPath;if(autoPath)autoQuest=false;updateQuestTracker();if(autoPath)navigateQuest()};
 el('cityAutoQuest').onclick=()=>{autoQuest=!autoQuest;if(autoQuest)autoPath=false;lastAutoStep=-1;updateQuestTracker();if(autoQuest)navigateQuest()};
 function openQuestJournal(){
  el('cityQuestJournal')?.remove();
  const d=document.createElement('dialog');d.id='cityQuestJournal';d.style.cssText='width:min(530px,94vw);max-height:85dvh;overflow:auto;padding:20px;background:linear-gradient(145deg,#263746,#101923);color:#ecd8b0;border:1px solid #c2a06c;border-radius:12px;box-shadow:0 18px 65px #000b';
  const h=document.createElement('h2');h.textContent='Журнал заданий';h.style.cssText='font:27px Georgia;margin:0 0 12px;color:#f1d28c';d.append(h);
  tutorialObjectives.forEach((title,i)=>{if(i===11)return;const row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:11px;padding:10px 0;border-bottom:1px solid #b59a5944';row.append(questIcon(i<tutorialStep||(i===tutorialStep&&storyFinished())?'done':questKinds[i],30));const body=document.createElement('div');body.style.flex='1';const heading=document.createElement('strong');heading.textContent=(i+1-(i>11?1:0))+'. '+title;const status=document.createElement('div');status.textContent=i<tutorialStep||(i===tutorialStep&&storyFinished())?'✓ Выполнено':i===tutorialStep?'● Текущее задание':'○ Не выполнено';status.style.cssText='font-size:12px;margin-top:4px;color:'+(i<tutorialStep||(i===tutorialStep&&storyFinished())?'#a6dbaf':i===tutorialStep?'#f5d58e':'#9baab4');body.append(heading,status);row.append(body);d.append(row)});
  const close=document.createElement('button');close.type='button';close.textContent='Закрыть';close.style.cssText='margin-top:14px;padding:10px 20px';close.onclick=()=>d.close();d.append(close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
 }
 el('cityQuests').onclick=openQuestJournal;
 function tutorialObjective(){
  const node=el('cityObjective');
  if(storyFinished()){node.style.display='none';updateQuestTracker();return}
  node.replaceChildren(questIcon(questKinds[tutorialStep],22),document.createTextNode(' '+tutorialObjectives[tutorialStep]));
  node.style.display='flex';node.style.alignItems='center';node.style.gap='7px';
  updateQuestTracker();
 }
 // Quest directions are delivered through the same modal as quest rewards.
 function refreshPointer(){}
 function decorateDialogueAction(){
  const button=el('cityDialogAction');
  const type=({1:'hero',2:'bag',5:'skill',6:'skill',7:'skill',8:'passive',9:'passive',10:'bag',11:'bag'})[tutorialStep];
  if(dialogue!=='guide'||!type)return;
  const icon=questIcon(type,25);
  icon.style.marginRight='7px';
  button.prepend(icon);
  button.style.display='inline-flex';button.style.alignItems='center';button.style.justifyContent='center';
 }
 function decorateQuestDialogue(){
  const name=el('cityDialogName');
  name.querySelector('.ashQuestIcon')?.remove();
  if(dialogue!=='guide')return;
  const icon=questIcon(questKinds[tutorialStep],24);icon.classList.add('ashQuestIcon');
  name.prepend(icon);
  name.style.display='flex';name.style.alignItems='center';name.style.gap='9px';
 }
 function showQuestCompletion(title,next){
  closeDialogue();
  el('cityQuestReward')?.remove();
  const d=document.createElement('dialog');d.id='cityQuestReward';
  d.style.cssText='width:min(440px,92vw);padding:24px;background:linear-gradient(150deg,#283c46,#101923);color:#f6e3bd;border:1px solid #d5ad69;border-radius:14px;box-shadow:0 15px 70px #000c;text-align:center';
  const emblem=questIcon('done',54);emblem.style.margin='0 auto 12px';
  const h=document.createElement('h2');h.textContent='Задание выполнено!';h.style.cssText='font:28px Georgia;color:#f4d28d;margin:8px 0';
  const t=document.createElement('p');t.textContent=title;t.style.cssText='font:16px Georgia;line-height:1.5';
  const reward=document.createElement('p');reward.textContent='Награда: открыта следующая глава обучения';reward.style.cssText='color:#bfe5cb;font-size:13px';
  const nextTitle=document.createElement('p');nextTitle.textContent='Следующее задание: '+tutorialObjectives[tutorialStep];nextTitle.style.cssText='color:#e6c789;line-height:1.5';
  const btn=document.createElement('button');btn.type='button';btn.textContent='Продолжить →';btn.className='city-primary';btn.style.cssText='min-height:44px;padding:10px 24px;margin-top:10px';
  btn.onclick=()=>{d.close();d.remove();next?.()};
  d.append(emblem,h,t,reward,nextTitle,btn);document.body.append(d);d.showModal();
 }
 function advanceTutorial(step){
  if(tutorialStep!==step-1)return;
  tutorialStep=step===11?12:step;
  try{localStorage.setItem(tutorialKey,String(tutorialStep))}catch{}
  tutorialObjective();refreshPointer();
  if(step===8){showQuestCompletion('Первое активное умение изучено.',()=>approach(guide,'guide'));}
  if(step===2)showQuestCompletion('Основная характеристика изучена. Теперь узнай, как хранить добычу, сравнивать оружие и использовать снаряжение.',()=>approach(guide,'guide'));
  if(step===3)showQuestCompletion('Инвентарь открыт. Здесь будут храниться трофеи, экипировка и материалы для алхимии.',()=>approach(guide,'guide'));
 }
 function tutorialSheetClosed(){if(!stopped&&tutorialStep===1)advanceTutorial(2)}
 el('sheet').addEventListener('close',tutorialSheetClosed);
 function tutorialClick(e){
  if(stopped)return;
  if(tutorialStep===1&&e.target.closest('#cityDetails'))advanceTutorial(2);
  else if(tutorialStep===2&&e.target.closest('#cityBag'))advanceTutorial(3);
 }
 document.addEventListener('click',tutorialClick,true);
 const keys=new Set();
 if(tutorialStep===11){tutorialStep=12;localStorage.setItem(tutorialKey,'12')}
 if(tutorialStep===13&&localStorage.getItem(tutorialKey+'.tower1')==='complete'){tutorialStep=14;localStorage.setItem(tutorialKey,'14')}
 if(tutorialStep===4){try{if(localStorage.getItem(battleQuestKey)==='returned'){localStorage.removeItem(battleQuestKey)}}catch{}}
 try{const action=localStorage.getItem(tutorialKey+'.action');if((tutorialStep===6&&action==='skills')||(tutorialStep===7&&action==='upgraded')||(tutorialStep===9&&action==='passives')){tutorialStep++;localStorage.setItem(tutorialKey,String(tutorialStep));localStorage.removeItem(tutorialKey+'.action')}}catch{}
 el('cityHeroName').textContent=nickname;
 el('cityHeroClass').textContent=label+' · Ур. '+(state.level||1);
 el('cityMobileLevel').textContent='Ур. '+(state.level||1);
 const cityStats=gearStats(attributes(id,state.level||1,state.bonus||0),gear(nickname,id));
 goldAmount(el('cityGold'),state.gold);el('cityPower').textContent='⚔ БМ '+combatPower(cityStats).toLocaleString('ru-RU');
 const hp=Math.max(0,Math.min(cityStats.health,Number(state.hp??cityStats.health)));
 const mp=Math.max(0,Math.min(cityStats.mana,Number(state.mp??cityStats.mana)));
 const xp=Math.max(0,Number(state.xp)||0),xpNeed=(state.level||1)*95;
 for(const [kind,value,max] of [['HP',hp,cityStats.health],['MP',mp,cityStats.mana],['XP',xp,xpNeed]]){
  el('city'+kind+'Text').textContent=Math.round(value).toLocaleString('ru-RU')+' / '+Math.round(max).toLocaleString('ru-RU');
  el('city'+kind+'Fill').style.width=Math.min(100,Math.max(0,100*value/Math.max(1,max)))+'%';
 }
 el('cityDialog').hidden=true;
 tutorialObjective();
 if([5,8,10,12,14].includes(tutorialStep))setTimeout(()=>{if(!stopped)approach(guide,'guide')},450);
 el('cityDetails').onclick=onDetails;
 el('cityExit').onclick=e=>{e.preventDefault();e.stopPropagation();onExit()};
 el('cityExit').onpointerdown=e=>e.stopPropagation();
 el('cityReplay').onclick=onReplay;
 el('cityTalk').onclick=()=>approach(guide,'guide');
 el('cityGate').onclick=()=>approach(gate,'gate');const shortcut=document.createElement('button');shortcut.id='cityAlchemist';shortcut.className=el('cityTalk').className;shortcut.textContent='⚗ К алхимику';shortcut.onclick=()=>approach(alchemist,'alchemist');if(alchemyUnlocked())el('cityTalk').after(shortcut);
 el('cityDialogClose').onclick=closeDialogue;
 function closeDialogue(){el('alchemyLesson')?.remove();el('trialChain')?.remove();dialogue=null;el('cityDialog').hidden=true}
 function walkable(x,y){
  y=clamp(y,355,810);
  const m=(y-355)/455;
  return {x:clamp(x,510-280*m,1220+190*m),y};
 }
 function move(x,y,then=null){
  Object.assign(target,walkable(x,y));arrival=then;closeDialogue();
 }
 function approach(p,kind){
  if(kind==='guide'){move(p.x-76,p.y+39,()=>showDialogue('guide'))}
  else if(kind==='archivist')move(p.x-70,p.y+36,()=>showDialogue('archivist'));
  else if(kind==='alchemist'&&alchemyUnlocked())move(p.x+65,p.y+40,()=>showDialogue('alchemist'));
  else if(kind==='merchant')move(p.x-65,p.y+36,()=>showDialogue('merchant'));
  else if(kind==='asterion')move(p.x+70,p.y+50,()=>showDialogue('asterion'));
  else if(kind==='guardLeft'||kind==='guardRight')move(p.x,p.y+100,()=>showDialogue(kind));
  else move(p.x,p.y+23,()=>showDialogue('gate'));
 }
 function storyPages(lines,action,done){let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?action:'Продолжить · '+(page+1)+'/'+lines.length;el('cityDialogAction').onclick=()=>{if(++page<lines.length)next();else done()}};next()}
 function showDialogue(kind){
  dialogue=kind;
  el('trialChain')?.remove();
  if(kind==='asterion'){
   el('cityDialogName').textContent='Астерион · Бывший смотритель Башни';
   if(tutorialStep===17){const lines=['Ты видел руну первого этажа. Я узнаю её: она принадлежала смотрителям, которые удерживали Печать до Затмения.','Второй этаж хранит отклик той же силы. Не поднимайся выше, пока не очистишь его полностью. Я останусь у Врат и дождусь тебя.'];let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Принять испытание':'Продолжить';el('cityDialogAction').onclick=()=>{if(++page<lines.length)next();else{advanceTutorial(18);showQuestCompletion('Астерион поручил зачистить второй этаж Башни.',()=>approach(gate,'gate'))}}};next()}
   else if((tutorialStep===18&&localStorage.getItem(tutorialKey+'.tower2')==='complete')||tutorialStep===19){
    if(tutorialStep===18)advanceTutorial(19);
    storyPages(['Ты уничтожил Стража Печати. Но этот осколок... он тёплый. Страж не защищал сокровище. Он удерживал нечто внутри Башни.','Слышишь шёпот? Осколок хранит память о ночи Затмения. Отнеси его Сайре. Только она сможет прочесть её.'],'Передать осколок',()=>{localStorage.setItem(tutorialKey+'.chapter7.final','complete');advanceTutorial(20);showQuestCompletion('Глава VII завершена. Осколок хранит чужую память.',()=>approach(archivist,'archivist'))});
   }else if(tutorialStep===22){
    storyPages(['Да. Это моя подпись. Я разрешил перевозку осколков, думая, что смогу восстановить Печать. Но приказ был подменён.','В ту ночь Стражи получили приказ запереть людей внутри Башни. Я покинул свой пост. С тех пор слышу их голоса каждую ночь.','Третий этаж — бывшее хранилище ордена. Там должны остаться подлинные приказы. Если найдём их, узнаем, кто направил караваны в ловушку. Я открою тебе путь. Отправляйся к Вратам и зачисти третий этаж.'],'Завершить главу VIII',()=>{localStorage.setItem(tutorialKey+'.chapter8.final','complete');advanceTutorial(23);showQuestCompletion('Глава VIII завершена. Зачисти третий этаж Башни.',()=>approach(gate,'gate'))});
   }
   else if(tutorialStep===23&&localStorage.getItem(tutorialKey+'.tower3')==='complete'||tutorialStep===24&&!storyFinished()){advanceTutorial(24);storyPages(['Ты вернулся из хранилища. Теперь мы можем продолжить расследование подлинных приказов.'],'Завершить поручение',()=>{localStorage.setItem(tutorialKey+'.chapter9.final','complete');closeDialogue();tutorialObjective()})}
   else{el('cityDialogText').textContent='Я Астерион, бывший смотритель Башни. Заверши текущие поручения, и мы поговорим о её этажах.';el('cityDialogAction').textContent='Закрыть';el('cityDialogAction').onclick=closeDialogue}
  }else if(kind==='merchant'){
   el('cityDialogName').textContent='Риан · Хранитель торговых рядов';
   if(tutorialStep===21){storyPages(['Я помню тот груз. Ящик был опечатан знаком смотрителей. Но каравану приказали свернуть с торгового пути прямо к Башне.','В накладной стояла подпись Астериона. Я сохранил её копию. Возьми её и спроси, почему он отправил людей туда.'],'Забрать копию накладной',()=>{advanceTutorial(22);showQuestCompletion('Найдена подпись смотрителя.',()=>approach(asterion,'asterion'))});}
   else if(tutorialStep===15&&marketLessonStage()==='priced'){
    el('cityDialogText').textContent='Отличная работа! Ты рассчитал цену, сбор за размещение и будущую выручку. Помни: даже обычная добыча может оказаться нужной другому хранителю. Пока торговые пути между героями закрыты, но ты уже знаешь правила рынка. Теперь отправляйся к Сайре — ей нужны сведения о старых караванах.';
    el('cityDialogAction').textContent='Завершить поручение';
    el('cityDialogAction').onclick=()=>{localStorage.setItem(marketLessonKey,'complete');advanceTutorial(16);showQuestCompletion('Поручение Риана выполнено. Теперь Сайра расскажет о пропавших караванах.',()=>approach(archivist,'archivist'))};
   }else{
    const lines=['Слушай внимательно, хранитель. После Затмения караваны исчезли, а наши склады опустели. Теперь Эшгард живёт тем, что приносят из опасных земель такие, как ты.','Каждый добытый меч, доспех или материал может пригодиться другому герою. На рынке можно будет выставить находку за золото и получить выручку, когда её купят.','За размещение берут 2% цены золотом, а после продажи — ещё 5%. Покупатель видит предмет и его стоимость. Твоя задача: открыть рынок, выбрать добычу и рассчитать цену. Ничего продавать по-настоящему пока не придётся.'];
    let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Принять поручение':'Продолжить';el('cityDialogAction').onclick=()=>{if(page<lines.length-1){page++;next()}else{closeDialogue();if(tutorialStep===15&&!marketLessonDone()){localStorage.setItem(marketLessonKey,'practice');updateQuestTracker()}openMarket()}}};next();
   }
  }else if((kind==='guardLeft'||kind==='guardRight')&&tutorialStep===4){
   el('cityDialogName').textContent='Страж Врат · Наставник новобранцев';
   const lines=['Стой, новобранец. Врата Башни запечатаны. До первого похода каждый хранитель проходит инструктаж.','Внутри Башни нельзя полагаться только на силу. Следи за здоровьем, применяй способности вовремя и проверяй экипировку после каждого сражения.','Впереди тебя ждёт подготовка у Элиры, изучение умений. Только после её разрешения мы снимем печать с Врат.'];let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Завершить инструктаж':'Продолжить';el('cityDialogAction').onclick=()=>{if(page<lines.length-1){page++;next()}else{advanceTutorial(5);showQuestCompletion('Инструктаж пройден. Башня остаётся закрытой до разрешения Элиры.',()=>approach(guide,'guide'))}}};next();
  }else if(kind==='archivist'&&tutorialStep===20){
   el('cityDialogName').textContent='Сайра · Летописец Эшгарда';
   storyPages(['Положи осколок на стол. Не двигайся... Я вижу обрывки воспоминаний: караван, закрытые Врата, людей в одеждах ордена.','Страж Печати когда-то был человеком. Его последняя память — приказ не выпускать никого из Башни. Кто-то использовал Печать против самих хранителей.','На ящике из видения знак торговой гильдии. Риан может узнать, кто заказал перевозку.'],'Отправиться к Риану',()=>{advanceTutorial(21);showQuestCompletion('Память осколка раскрыта. Найди заказчика груза.',()=>approach(merchant,'merchant'))});
  }else if(kind==='archivist'&&tutorialStep===16){
   el('cityDialogName').textContent='Сайра · Летописец Эшгарда';
   const lines=['Риан отправил тебя ко мне? Пропавшие караваны перевозили не только припасы. Один из них вёз ящик с печатью старого ордена.','В последней записи караванщик упоминает пепельную руну — такую же, как та, что ты нашёл в Башне. Похоже, исчезновения связаны.','Я отмечу последний известный путь каравана. Пока это только след, но теперь у нас есть направление для следующей главы.'];let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Завершить главу VI':'Продолжить';el('cityDialogAction').onclick=()=>{if(page<lines.length-1){page++;next()}else{localStorage.setItem(tutorialKey+'.chapter6.final','complete');advanceTutorial(17);showQuestCompletion('Сайра нашла связь с Башней. Поговори с бывшим смотрителем Астерионом.',()=>approach(asterion,'asterion'))}}};next();
  }else if(kind==='archivist'&&tutorialStep===14){
   el('cityDialogName').textContent='Сайра · Летописец Эшгарда';
   const lines=['Ты вернулся с первого этажа Башни? На найденных следах проступает древняя руна. Теперь я могу прочесть повреждённые строки. Вчера из-под выцветших строк хроники проступила новая запись. Печать не просто раскололи — её осколки кто-то намеренно рассеял за Вратами.','Я смогла разобрать только три слова: «Пепел помнит имя». Внизу — знак хранителей, но его перечёркивает чужая руна. Это похоже на предупреждение, оставленное до Затмения.','Возьми расшифровку и отнеси Элире. Не спеши за Врата: прежде нам нужно понять, кто оставил эту метку.'];
   let page=0;const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Забрать расшифровку':'Продолжить · '+(page+1)+'/'+lines.length;el('cityDialogAction').onclick=()=>{if(page<lines.length-1){page++;next()}else{try{localStorage.setItem(tutorialKey+'.chapter5','complete')}catch{}closeDialogue();showQuestCompletion('Сайра расшифровала запись: «Пепел помнит имя». Теперь изучи торговлю добычей у Риана.',()=>approach(merchant,'merchant'))}}};next();
  }else if(kind==='archivist'){
   el('cityDialogName').textContent='Сайра · Летописец Эшгарда';
   const lines=[
    'Ты пришёл от Элиры? Тогда послушай. В ночь Пепельного Затмения город лишился не только защитников. Из хроник исчезло имя того, кто расколол Печать.',
    'Но вчера в архиве проявился знак, которого не было сотню лет. Он похож на искру, что я вижу вокруг тебя. Это не случайность.',
    'Элира должна узнать об этом. Я передам ей запись. А тебе предстоит проверить, отзывается ли твоя сила на разлом у Врат. Не ради добычи — ради ответа.'
   ];
   let page=0;
   const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Принять поручение':'Продолжить · '+(page+1)+'/'+lines.length;el('cityDialogAction').onclick=()=>{if(page<lines.length-1){page++;next()}else{if(tutorialStep===3){advanceTutorial(4);showQuestCompletion('Сайра раскрыла тайну исчезнувшего имени.',()=>approach(guide,'guide'))}else closeDialogue()}}};
   next();
  }else if(kind==='guardLeft'||kind==='guardRight'){
   const left=kind==='guardLeft';
   const lines=left?[
    'Остановись, путник. Перед тобой Врата ада. Когда-то они были дорогой между мирами, пока Затмение не разорвало древнюю Печать.',
    'Из разлома хлынули создания, которых не знали даже старейшие летописи. Хранители Эшгарда отдали свои жизни, чтобы удержать врата закрытыми.',
    'Теперь Печать слабеет. Каждый, кто проходит сквозь врата, приближает нас либо к спасению, либо к новой катастрофе. Помни об этом.'
   ]:[
    'Будь осторожен, воин. За этими вратами не существует безопасных дорог. Даже тишина там может быть ловушкой.',
    'Не полагайся только на силу. Проверь снаряжение, подготовь умения и не забывай возвращаться в Эшгард, когда раны станут слишком глубокими.',
    'Если увидишь свет, похожий на нашу Печать, не спеши к нему. Тьма умеет подражать надежде. Пусть твой путь приведёт тебя обратно.'
   ];
   let page=0;
   el('cityDialogName').textContent=left?'Страж врат · Летописец':'Страж врат · Дозорный';
   const next=()=>{el('cityDialogText').textContent=lines[page];el('cityDialogAction').textContent=page===lines.length-1?'Завершить разговор':'Далее · '+(page+1)+'/'+lines.length;el('cityDialogAction').onclick=()=>{if(page===lines.length-1)closeDialogue();else{page++;next()}}};
   next();
  }else if(kind==='guide'){
   metGuide=true;
   el('trialChain')?.remove();
   el('cityDialogName').textContent='Элира · Хранительница';
   decorateDialogueAction();decorateQuestDialogue();
   if(tutorialStep===0){
    el('cityDialogText').textContent='Добро пожаловать в Эшгард, '+nickname+'. Печать ослабла, но её свет ещё защищает нас. Прежде чем идти к вратам, узнай главное: у каждого класса своя основная характеристика. Твоя — '+classPrimary.name+'. Она влияет на '+classPrimary.effects+'. Открой окно героя и найди её значок над боевыми параметрами.';
    el('cityDialogAction').textContent='Понятно · открыть героя';
    el('cityDialogAction').onclick=()=>{advanceTutorial(1);closeDialogue();onDetails()};
   }else if(tutorialStep===1){
    el('cityDialogText').textContent='Не все герои получают силу одинаково. Твоя основная характеристика — '+classPrimary.name+'. Она усиливает '+classPrimary.effects+'. Найди её золотой значок в меню персонажа, прежде чем продолжить путь.';
    el('cityDialogAction').textContent='Открыть характеристики';
    el('cityDialogAction').onclick=()=>{closeDialogue();onDetails()};
   }else if(tutorialStep===2){
    el('cityDialogText').textContent='Теперь ты знаешь, что '+classPrimary.name+' — основа силы твоего класса. Но одной врождённой силы недостаточно. После сражений враги оставляют добычу: оружие, доспехи, украшения, материалы и другие трофеи. Всё найденное попадает в твой инвентарь. Там можно рассмотреть предмет, сравнить его с надетым снаряжением и экипировать подходящую вещь. Не спеши избавляться от лишнего: некоторые предметы пригодятся для улучшений и алхимии. Открой сумку и познакомься с будущей добычей.';
    el('cityDialogAction').textContent='Открыть инвентарь';
    el('cityDialogAction').onclick=()=>{closeDialogue();el('cityBag').click()};
   }else if(tutorialStep===3){
    el('cityDialogText').textContent='Прежде чем приблизиться к Вратам, найди Сайру, хранительницу городских хроник. После Затмения она обнаружила странную запись о твоей искре. Узнай, что ей известно об исчезнувшем имени.';
    el('cityDialogAction').textContent='Найти летописца Сайру';
    el('cityDialogAction').onclick=()=>approach(archivist,'archivist');
   }else if(tutorialStep===4){
    el('cityDialogText').textContent='Сайра передала мне запись. Значит, твоя искра действительно связана с расколотой Печатью. Прежде чем исследовать разлом, пройди инструктаж у стража. Пока я не разрешу, Башня останется запечатанной.';
    el('cityDialogAction').textContent='К стражу на инструктаж';
    el('cityDialogAction').onclick=()=>approach(gateGuards[0],'guardLeft');
   }else if(tutorialStep===5){
    el('cityDialogText').textContent="Страж подтвердил твою готовность продолжать обучение. В хрониках сохранились свидетельства о чёрной пыли Бездны. После Пепельного Затмения древняя сила хранителей рассеялась среди людей. Теперь открой значок «Умения» в меню города. Там ты впервые пробудишь свою классовую способность.";
    el('cityDialogAction').textContent="Открыть умения";
    el('cityDialogAction').onclick=()=>{advanceTutorial(6);showQuestCompletion('Инструктаж у Врат пройден.',()=>openCitySkills())};
   }else if(tutorialStep===6){
    el('cityDialogText').textContent="Древняя Печать защищала Эшгард сотни лет. Теперь её сила живёт в твоих способностях. Нажми значок «Умения» рядом с инвентарём и изучи свой первый приём.";
    el('cityDialogAction').textContent="Открыть умения";
    el('cityDialogAction').onclick=()=>{closeDialogue();openCitySkills()};
   }else if(tutorialStep===7){
    el('cityDialogText').textContent="Умения становятся сильнее от тренировки и древних книг. Изучи первое активное умение в меню города, затем возвращайся ко мне.";
    el('cityDialogAction').textContent="Изучить умение";
    el('cityDialogAction').onclick=()=>{closeDialogue();openCitySkills()};
   }else if(tutorialStep===8){
    el('cityDialogText').textContent="Ты усилил свою искру. Но у первых хранителей были и скрытые дары — пассивные умения, которые укрепляют героя без отдельного заклинания. Открой вкладку «Пассивные» в меню умений города.";
    el('cityDialogAction').textContent="Глава III · наследие";
    el('cityDialogAction').onclick=()=>{advanceTutorial(9);showQuestCompletion('Открыта глава пассивных способностей.',()=>openCitySkills())};
   }else if(tutorialStep===9){
    el('cityDialogText').textContent="Не все силы требуют приказа. Изучи вкладку «Пассивные» в меню умений и узнай, что пробуждается с ростом уровня.";
    el('cityDialogAction').textContent="Открыть пассивные";
    el('cityDialogAction').onclick=()=>{closeDialogue();openCitySkills()};
   }else if(tutorialStep===10){
    el('cityDialogText').textContent="Теперь ты знаешь о наследии хранителей. Настало время подготовиться к первому походу в Башню.";
    el('cityDialogAction').textContent="Глава IV · подготовка к Башне";
    el('cityDialogAction').onclick=()=>{advanceTutorial(11);showQuestCompletion('Обучение пассивным умениям завершено.',()=>approach(guide,'guide'))};
   }else if(tutorialStep===11){
    el('cityDialogText').textContent="Мерид ждёт у мастерской. Расспроси его о переплавке трофеев.";
    el('cityDialogAction').textContent="Найти Мерида";
    el('cityDialogAction').onclick=()=>{approach(alchemist,'alchemist')};
   }else if(tutorialStep===12){
    el('cityDialogText').textContent='Сайра заметила странные изменения в хрониках, но ей нужны следы энергии из Башни. Войди на первый этаж, полностью зачисти этаж и вернись с наблюдениями. Это начало расследования Затмения.';
    el('cityDialogAction').textContent='Глава V · След Пепельного Затмения';
    el('cityDialogAction').onclick=()=>{advanceTutorial(13);showQuestCompletion('Глава IV завершена. Начато расследование Пепельного Затмения.',()=>approach(gate,'gate'))};
   }else if(tutorialStep===13){
    const cleared=localStorage.getItem(tutorialKey+'.tower1')==='complete';
    el('cityDialogText').textContent=cleared?'Ты вернулся с первого этажа и собрал достаточно следов. Теперь отнеси наблюдения Сайре.':'Исследуй первый этаж Башни: полностью зачисти этаж и возвращайся в город. Только тогда Сайра сможет прочесть запись.';
    el('cityDialogAction').textContent=cleared?'К Сайре':'К первому этажу';
    el('cityDialogAction').onclick=()=>approach(cleared?archivist:gate,cleared?'archivist':'gate');
   }else if(tutorialStep===14){
    el('cityDialogText').textContent='«Пепел помнит имя»… Так говорили хранители перед падением Печати. Значит, кто-то заранее знал о расколе. Мы не отправим тебя в разлом вслепую. Я соберу сведения о перечёркнутой руне, а ты пока укрепляй снаряжение и изучай испытания. Следующая часть истории откроет путь к поиску осколков.';
    el('cityDialogAction').textContent='Завершить главу V';
    el('cityDialogAction').onclick=()=>{const done=localStorage.getItem(chapterFinalKey)==='complete';try{localStorage.setItem(tutorialKey+'.chapter5','complete');localStorage.setItem(chapterFinalKey,'complete')}catch{}closeDialogue();if(tutorialStep===14)advanceTutorial(15);if(!done)showQuestCompletion('Глава V завершена. Следующее задание — познакомиться с рынком Риана.',()=>approach(merchant,'merchant'))};
   }else{
    el('cityDialogText').textContent='С возвращением, '+nickname+'. Врата испытаний ждут тебя. Помни: после боя проверяй экипировку, улучшай умения и распределяй характеристики.';
    el('cityDialogAction').textContent='К порталу ›';
    el('cityDialogAction').onclick=()=>approach(gate,'gate');
   }
  }else if(kind==='alchemist'){if(!alchemyUnlocked()){closeDialogue();return;}el('trialChain')?.remove();el('cityDialogName').textContent='Мерид · Алхимик';const firstLesson=false;const granted=false;
   el('cityDialogText').textContent='«Шесть осколков прошлого — одна новая судьба», — произносит Мерид, зажигая алхимическую печать.';
   el('alchemyLesson')?.remove();
   const lesson=document.createElement('div');lesson.id='alchemyLesson';lesson.style.cssText='margin:12px 0;padding:15px;border:1px solid #cba76d;border-radius:13px;background:radial-gradient(circle at top,#57432977,#101b2de8);box-shadow:inset 0 0 25px #b18a3b33;color:#f5e6c9;line-height:1.6;max-height:33vh;overflow:auto';
   lesson.innerHTML='<div style="font:700 19px Georgia;color:#f8d995;text-align:center;margin-bottom:8px">✧ ТАИНСТВО ПРЕОБРАЖЕНИЯ ✧</div><div>⚗ <b>Шаг I.</b> Положи в круг <b>6 предметов экипировки</b>. Надетые вещи и материалы не подходят.</div><div>✦ <b>Шаг II.</b> Изучи шансы. Уровень, редкость и качество (+%) вложенных вещей влияют на вероятность ценной награды.</div><div>✺ <b>Шаг III.</b> Подтверди обмен. Шесть вещей исчезнут навсегда, а круг создаст <b>один случайный предмет</b>. Результат может оказаться и хуже ожидаемого.</div><div style="margin-top:9px;color:#b6dfc7">🎁 '+(granted?'Для первого опыта я передал тебе шесть учебных вещей. Они уже в инвентаре.':firstLesson?'Освободи шесть мест в инвентаре, чтобы получить учебные вещи.':'Алхимия не требует золота.')+'</div>';
   el('cityDialogText').after(lesson);
   if(tutorialStep===11&&granted)advanceTutorial(12);el('cityDialogAction').textContent='Обмен экипировки';el('cityDialogAction').onclick=()=>{if(firstLesson&&!localStorage.getItem('ash.alchemy.quest.v1.'+String(nickname).toLowerCase()+'.'+id)){if(grantAlchemyQuestItems())advanceTutorial(12);else{alert('Освободи 6 мест в инвентаре для учебной экипировки.');return}}keys.clear();closeDialogue();openAlchemy(nickname,id)};
  }else if(tutorialStep<13){
   el('cityDialogName').textContent='Запечатанные Врата';
   el('cityDialogText').textContent='Печать Элиры удерживает вход в Башню. Сначала заверши подготовку в городе. Башня откроется по сюжетному заданию №14.';
   el('cityDialogAction').textContent='Вернуться к подготовке';
   el('cityDialogAction').onclick=()=>{if(tutorialStep===4)approach(gateGuards[0],'guardLeft');else approach(guide,'guide')};
  }else{
   el('cityDialogName').textContent='Башня испытаний';
   el('cityDialogText').textContent='Восхождение начинается снизу. Выбирай доступный этаж и поднимайся к вершине башни.';
   el('trialChain')?.remove();
   const tower=document.createElement('div');tower.id='trialChain';tower.className='ash-trial-tower';
   tower.style.cssText='max-height:min(48dvh,420px);overflow-y:auto;overscroll-behavior:contain;padding:12px 10px;margin:10px 0;border:1px solid #7e694a;border-radius:12px;background:radial-gradient(ellipse at top,#254d59,#101a2a 70%);box-shadow:inset 0 0 35px #02070b';
   const level=Math.max(1,Number(state.level)||1);let selectedFloor=tutorialStep===23?3:tutorialStep===18?2:tutorialStep===13?1:Math.min(45,level);
   const roof=document.createElement('div');roof.textContent='✦  ВЕРШИНА БАШНИ  ✦';roof.style.cssText='text-align:center;color:#d8b978;letter-spacing:.15em;font:700 12px system-ui;padding:8px';tower.append(roof);
   const floorButtons=new Map();
   function chooseFloor(n){selectedFloor=n;for(const [floor,button] of floorButtons){const chosen=floor===n;button.style.borderColor=chosen?'#f5d18b':floor<=level?'#527e80':'#334656';button.style.background=chosen?'linear-gradient(110deg,#72532d,#324e55)':'linear-gradient(110deg,#142535,#1c2b38)';button.setAttribute('aria-pressed',String(chosen))}el('cityDialogAction').textContent='Войти · этаж '+n}
   for(let n=45;n>=1;n--){const unlocked=n<=level;const node=document.createElement('button');node.type='button';node.disabled=!unlocked;node.textContent=(unlocked?'✦':'🔒')+'   '+String(n).padStart(2,'0')+' ЭТАЖ'+(n%5===0?'   ◆ Рубеж':'');node.title=unlocked?'Выбрать этаж '+n:'Откроется на уровне '+n;node.style.cssText='display:block;width:100%;min-height:38px;margin:4px 0;padding:8px 12px;text-align:left;border:1px solid #334656;border-radius:7px;color:'+(unlocked?'#f3e0b9':'#7d8995')+';font:600 12px system-ui;letter-spacing:.06em;cursor:'+(unlocked?'pointer':'not-allowed')+';opacity:'+(unlocked?'1':'.55');node.onclick=()=>{if(!unlocked)return;chooseFloor(n);enterSelectedFloor()};floorButtons.set(n,node);tower.append(node)}
   el('cityDialogAction').before(tower);
   chooseFloor(selectedFloor);
   requestAnimationFrame(()=>floorButtons.get(selectedFloor)?.scrollIntoView({block:'nearest',behavior:'instant'}));
   let enteringFloor=false;
   function enterSelectedFloor(){if(enteringFloor||selectedFloor>level)return;enteringFloor=true;if(tutorialStep===4){try{localStorage.setItem(battleQuestKey,'started')}catch{}}if(tutorialStep===13&&selectedFloor!==1){enteringFloor=false;el('cityDialogText').textContent='Для сюжетного задания выбери 1-й этаж Башни.';return}onFight(selectedFloor)}
   el('cityDialogAction').onclick=enterSelectedFloor;

  }
  el('cityDialog').hidden=false;
  decorateDialogueAction();
 }
 function openMarket(){
  el('cityMarketWindow')?.remove();
  const d=document.createElement('dialog');d.id='cityMarketWindow';
  d.style.cssText='box-sizing:border-box;width:min(560px,94vw);max-height:86dvh;overflow:auto;padding:20px;background:linear-gradient(145deg,#263746,#101923);color:#f2e1bf;border:1px solid #c7a46b;border-radius:13px';
  const heading=document.createElement('h2');heading.textContent='⚖ Рынок Эшгарда';heading.style.cssText='margin:0 0 12px;font:24px Georgia';
  const notice=document.createElement('p');notice.textContent='Ознакомительный режим. Торговля между аккаунтами ещё не подключена, реальные предметы и валюты не списываются.';notice.style.cssText='font:13px system-ui;color:#e2bb87;line-height:1.5';
  const rules=document.createElement('p');rules.textContent='Продажа добычи игрокам: цена в золоте · размещение 2% в золоте · комиссия при продаже 5% в золоте. Выручка — в «Мои продажи».';
  const inventory=document.createElement('div');inventory.style.cssText='display:grid;gap:8px;margin:12px 0';
  const items=gear(nickname,id).items||[];
  const title=document.createElement('h3');title.textContent='Твои предметы · '+items.length;inventory.append(title);
  if(!items.length){const empty=document.createElement('p');empty.textContent='Добытых предметов пока нет. Для обучения Риан предлагает оценить учебный образец — он не добавится в инвентарь.';inventory.append(empty)}
  for(const item of (items.length?items.slice(0,30):[{name:'Учебный железный меч'}])){const line=document.createElement('div');line.style.cssText='padding:9px;border:1px solid #576274;border-radius:8px;display:flex;gap:8px;align-items:center;justify-content:space-between';const name=document.createElement('span');name.textContent=String(item.name||item.title||'Предмет');const btn=document.createElement('button');btn.textContent='Оценить';btn.style.cssText='padding:8px;color:#fbe2b0;background:#345064;border:1px solid #9b835d;border-radius:6px';btn.onclick=()=>{
   d.querySelector('#marketValuation')?.remove();
   const panel=document.createElement('section');panel.id='marketValuation';panel.style.cssText='padding:14px;margin:12px 0;border:1px solid #bd9a61;border-radius:9px;background:#182b36;display:grid;gap:10px';
   const caption=document.createElement('strong');caption.textContent='Учебная оценка: '+name.textContent;
   const field=document.createElement('input');field.type='number';field.min='10';field.step='1';field.value='100';field.setAttribute('aria-label','Цена в золоте');field.style.cssText='box-sizing:border-box;width:100%;padding:12px;background:#101b25;color:#fff;border:1px solid #a98b59;border-radius:7px;font-size:16px';
   const estimate=document.createElement('p');estimate.style.cssText='margin:0;line-height:1.6;color:#e8d7ae';
   const calculate=()=>{const p=Number(field.value);estimate.textContent=Number.isSafeInteger(p)&&p>=10?'Цена: '+p+' золота · Размещение: '+Math.ceil(p*.02)+' · Комиссия продажи: '+Math.ceil(p*.05)+' · Выручка: '+(p-Math.ceil(p*.05))+' золота':'Укажи целую цену не меньше 10 золота.'};
   field.addEventListener('input',calculate);calculate();
   const approve=document.createElement('button');approve.textContent='Подтвердить учебное выставление';approve.style.cssText='padding:12px;background:#527455;color:#fff;border:1px solid #b4ce91;border-radius:8px;font-size:15px';
   approve.onclick=()=>{
    const p=Number(field.value);if(!Number.isSafeInteger(p)||p<10){calculate();return}
    const inQuest=tutorialStep===15&&!marketLessonDone();
    if(inQuest){localStorage.setItem(marketLessonKey,'priced');updateQuestTracker()}
    d.close();
    if(inQuest)showQuestCompletion('Учебное выставление подтверждено. Реальные предметы и золото не списаны. Вернись к Риану за следующим заданием.',()=>approach(merchant,'merchant'));
    else showQuestCompletion('Учебная оценка подтверждена. Настоящая торговля пока не подключена.',null);
   };
   panel.append(caption,field,estimate,approve);d.insertBefore(panel,close);panel.scrollIntoView({block:'nearest'});
  };line.append(name,btn);inventory.append(line)}
  const close=document.createElement('button');close.textContent='Закрыть рынок';close.style.cssText='width:100%;padding:12px;background:#3d594f;color:#fff;border:1px solid #9eac83;border-radius:8px';close.onclick=()=>d.close();
  d.append(heading,notice,rules,inventory,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
 }
 function nearestInteraction(x,y){
  if(Math.hypot(x-asterion.x,y-(asterion.y-65))<95){approach(asterion,'asterion');return true}
  if(Math.hypot(x-merchant.x,y-(merchant.y-65))<95){approach(merchant,'merchant');return true}
  for(const g of gateGuards){if(Math.hypot(x-g.x,y-(g.y-65))<66){approach(g,g.side<0?'guardLeft':'guardRight');return true}}
  if(Math.hypot(x-archivist.x,y-(archivist.y-65))<95){approach(archivist,'archivist');return true}
  if(alchemyUnlocked()&&Math.hypot(x-alchemist.x,y-(alchemist.y-65))<95){approach(alchemist,'alchemist');return true}
  if(Math.hypot(x-guide.x,y-(guide.y-65))<100){approach(guide,'guide');return true}
  if(Math.abs(x-gate.x)<170&&y<410){target.x=hero.x;target.y=hero.y;arrival=null;showDialogue('gate');return true}
  return false;
 }
 function click(e){
  if(stopped)return;
  const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left-ox)/scale,y=(e.clientY-b.top-oy)/scale;
  if(!nearestInteraction(x,y))move(x,y);
 }
 function keyDown(e){
  if(el('alchemyWindow')?.open||e.target instanceof HTMLInputElement)return;
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','ц','ф','ы','в'].includes(k)){e.preventDefault();keys.add(k)}
  if(k==='e'||k==='у'){
   e.preventDefault();
   const nearGuard=gateGuards.find(g=>Math.hypot(hero.x-g.x,hero.y-g.y)<155);
   if(nearGuard)approach(nearGuard,nearGuard.side<0?'guardLeft':'guardRight');
   else if(Math.hypot(hero.x-archivist.x,hero.y-archivist.y)<140)approach(archivist,'archivist');
   else if(Math.hypot(hero.x-guide.x,hero.y-guide.y)<140)approach(guide,'guide');
   else if(alchemyUnlocked()&&Math.hypot(hero.x-alchemist.x,hero.y-alchemist.y)<140)approach(alchemist,'alchemist');else if(Math.hypot(hero.x-gate.x,hero.y-gate.y)<120)approach(gate,'gate');
  }
 }
 function keyUp(e){keys.delete(e.key.toLowerCase())}
 function clearKeys(){keys.clear()}
 function resize(){
  width=Math.max(1,canvas.clientWidth);height=Math.max(1,canvas.clientHeight);
  ratio=Math.min(devicePixelRatio||1,1.65,1920/Math.max(width,height));
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  // Portrait camera framing only; desktop world coordinates and guards stay untouched.
  scale=Math.max(width/BW,height/BH)*(width<=650&&height>width?1.10:1);
 }
 function poly(points,fill,edge=null,line=1.3){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
 }
 function line(points,color,w=1){
  c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=w;c.stroke();
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#00000000');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function oval(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
 function questMarker(npc,kind,height,t){
  const destination=questDestination();
  if(!destination||destination[1]!==kind)return;
  const x=npc.x,y=npc.y-height-25+Math.sin(t*3)*4;
  poly([x,y-13,x+9,y,x,y+13,x-9,y],'#ffe29c','#956a36',1.7);
 }
 function labelAt(x,y,name,sub,color){
  c.save();c.textAlign='center';c.lineJoin='round';c.font='600 10px system-ui';c.strokeStyle='#071019';c.lineWidth=2.5;c.strokeText(name,x,y);c.fillStyle=color;c.fillText(name,x,y);
  if(sub){c.font='8px system-ui';c.lineWidth=2;c.strokeText(sub,x,y+11);c.fillStyle='#e9e1c7';c.fillText(sub,x,y+11)}
  c.restore()
 }
 // Keeper uses layered armor, hood, cloth shading and magical accents like the player models.
 function keeper(t){
  c.save();c.translate(guide.x,guide.y);c.scale(1.45,1.45);c.lineJoin='round';c.lineCap='round';
  oval(0,0,32,8,'#050b154f');oval(0,0,20,5,'#030a1580');
  c.translate(0,Math.sin(t*2.1)*1.1);
  const hem=Math.sin(t*2.3)*3,g=c.createLinearGradient(-22,-60,24,0);
  g.addColorStop(0,'#102a37');g.addColorStop(.42,'#4c8794');g.addColorStop(1,'#19303d');
  const gold='#cda76a',edge='#142431',ivory='#e8d7b0';
  poly([-12,-54,-25,-40,-27,-12,-33+hem,2,-14,-2,0,2,22,-2,26,2,17,-35,11,-54],g,edge,2);
  poly([-12,-48,-15,-22,-24+hem,-1,-12,-4,-4,-10,-4,-42],'#709e9b');
  poly([4,-45,9,-25,21,-4,11,-2,3,-5,-1,-42],'#335d69');
  line([-22,-7,-12,-3,-3,-8,6,-5,18,-4,24,-7],gold,1.8);
  poly([-12,-48,-21,-44,-17,-32,-9,-22,-3,-28,1,-23,11,-32,20,-44,11,-48],'#143241',edge);
  poly([-16,-44,-10,-38,-2,-34,9,-39,16,-44,11,-32,0,-27,-11,-32],'#c8bd94',edge);
  line([-15,-44,-10,-36,0,-31,12,-36,17,-44],'#f3dfaf',1.5);
  poly([-7,-26,0,-22,7,-26,5,-17,0,-12,-5,-17],gold,edge);
  glow(0,-22,8,'#70eddf60');poly([-3,-25,0,-29,3,-25,0,-21],'#bdfcf2');
  // Hands, layered sleeves and ceremonial staff.
  line([-16,-43,-23,-28,-17,-20],edge,10);line([-16,-43,-23,-28,-17,-20],'#5a8691',6);oval(-17,-20,3.5,4,'#d2af8d');
  line([16,-43,24,-29,31,-35],edge,10);line([16,-43,24,-29,31,-35],'#648f95',6);oval(31,-35,3.5,4,'#d2af8d');
  line([33,-1,33,-70],'#162731',5);line([33,-1,33,-70],gold,2.7);
  poly([33,-77,42,-69,33,-56,24,-69],gold,edge);
  glow(33,-69,17,'#40d9ceaa');poly([33,-76,38,-68,33,-61,28,-68],'#adfff2','#fff1c4');
  // Pale face inside an ivory and teal hood.
  poly([-16,-48,-17,-62,-10,-74,1,-80,12,-72,19,-60,15,-48,5,-43,-8,-44],edge,'#0d1721',2);
  poly([-15,-49,-15,-62,-9,-72,1,-77,11,-71,16,-60,11,-50,3,-64,-6,-57,-8,-47],ivory);
  poly([-6,-60,0,-66,9,-62,10,-53,6,-47,-1,-46,-7,-51],'#c5a487','#7b7163');
  poly([-7,-59,-2,-63,2,-60,-1,-48,-6,-51],'#a48473');
  line([-4,-56,-1,-55],'#392f39',1.3);line([5,-55,8,-56],'#392f39',1.3);
  line([2,-52,4,-51,2,-50],'#b18c75',1);line([-1,-48,4,-48],'#81655c',1.4);
  line([-15,-62,-9,-72,1,-77,11,-71,16,-60],gold,1.6);
  c.restore();
  questMarker(guide,'guide',119,t);
  labelAt(guide.x,guide.y-119,'Элира','Хранительница','#f4dca2');
 }
 function drawAlchemist(t){
 c.save();c.translate(alchemist.x,alchemist.y);c.scale(1.45,1.45);c.lineJoin='round';c.lineCap='round';
 oval(0,0,32,8,'#050b1580');c.translate(0,Math.sin(t*2)*.8);
 const robe=c.createLinearGradient(-25,-55,24,0);robe.addColorStop(0,'#273a27');robe.addColorStop(.45,'#788b53');robe.addColorStop(1,'#26392d');
 poly([-13,-52,-24,-40,-22,-15,-28,0,-8,-3,0,1,23,-2,26,0,17,-36,12,-52],robe,'#17271e',2);
 poly([-10,-46,12,-46,16,-7,0,-2,-15,-7],'#8c6c48','#47392c');line([-10,-43,-8,-12,0,-8,9,-12,12,-43],'#c2a775',1.5);
 line([-20,-24,19,-24],'#473022',5);poly([-5,-28,5,-28,5,-20,-5,-20],'#d4b16c','#503b29');
 for(let i=0;i<3;i++){const x=-13+i*12;poly([x-3,-23,x+3,-23,x+4,-13,x-4,-13],['#8cdd8a','#cfb2ff','#f0b66a'][i],'#2c3834');line([x-2,-25,x+2,-25],'#e1d2b4',2)}
 line([-16,-43,-25,-30,-20,-19],'#17271e',11);line([-16,-43,-25,-30,-20,-19],'#647d4c',7);oval(-20,-19,4,4,'#c9a17b');
 line([15,-43,25,-33,32,-39],'#17271e',11);line([15,-43,25,-33,32,-39],'#647d4c',7);oval(32,-39,4,4,'#c9a17b');
 glow(34,-48,15,'#7afca955');poly([30,-57,37,-57,37,-51,43,-42,39,-37,29,-37,25,-42,30,-51],'#72cfa6','#d1f6d6',1);line([29,-43,39,-43],'#d7ff9d',2);line([29,-58,38,-58],'#d9b98b',3);
 for(let j=0;j<3;j++)oval(34+Math.sin(t*2+j)*3,-46-((t*8+j*5)%15),1.2,1.2,'#d6ffbd');
 oval(0,-59,12,15,'#bd9876');poly([-13,-60,-12,-72,0,-79,13,-71,15,-59,7,-65,-7,-65],'#d4d1ba','#4a5044');poly([-10,-55,-5,-51,0,-54,6,-51,11,-56,9,-44,0,-37,-9,-44],'#c7c6b5','#777c70');line([-9,-59,-2,-59,2,-59,9,-59],'#473b2b',1.5);oval(-5,-59,3,3,'#c6e8cb');oval(6,-59,3,3,'#c6e8cb');line([-10,-59,10,-59],'#b99857',.8);
 c.restore();questMarker(alchemist,'alchemist',119,t);labelAt(alchemist.x,alchemist.y-119,'Мерид','Алхимик','#bce6a2');
 }
 function drawArchivist(t){
  c.save();c.translate(archivist.x,archivist.y);c.scale(1.15,1.15);c.translate(0,Math.sin(t*1.7)*1.2);
  oval(0,1,29,7,'#050b1688');
  poly([-16,-63,16,-63,23,-10,29,0,-27,0,-23,-10],'#35334e','#141c31',2);
  poly([-12,-60,12,-60,15,-8,0,-4,-15,-8],'#68617e','#b69b6a',1.5);
  poly([-15,-70,15,-70,21,-52,10,-43,-11,-43,-21,-52],'#242d46','#bd9c67',2);
  oval(0,-82,13,16,'#c6a18a');poly([-17,-90,-9,-108,10,-108,18,-90,12,-96,-12,-96],'#34354f','#bca478',2);
  line([-8,-84,-3,-84], '#342d38',1.5);line([3,-84,8,-84],'#342d38',1.5);
  poly([17,-51,39,-59,48,-24,24,-19],'#e0caa0','#69573f',1.5);
  line([29,-51,37,-29],'#89653b',2);
  c.restore();questMarker(archivist,'archivist',124,t);labelAt(archivist.x,archivist.y-124,'Сайра','Летописец','#e6d0f3');
 }
 // The two silent wardens flank the infernal portal; they are decorative NPCs.
 const gateGuards=[{x:gate.x-155,y:gate.y+13,side:-1},{x:gate.x+155,y:gate.y+13,side:1}];
 function drawGateGuard(t,g){
  // Compact, readable human silhouette matching the city's painted fantasy NPCs.
  c.save();c.translate(g.x,g.y);c.scale(.96,.96);c.lineJoin='round';c.lineCap='round';
  const ink='#18212c',shadow='#303c48',metal='#8194a2',shine='#d0d9d8',trim='#bd9960',cloth='#3d5261';
  oval(0,2,24,6,'#07101a85');
  c.translate(0,Math.sin(t*1.5+g.side)*.5);
  // Spear held at the outer shoulder, away from the face.
  const sx=g.side*29;
  line([sx,0,sx,-111],ink,6);line([sx,0,sx,-111],trim,2.6);
  poly([sx,-125,sx-6,-111,sx,-98,sx+6,-111],shine,shadow,1.5);
  // Separate legs, boots and knee plates.
  for(const x of [-10,10]){
   poly([x-7,-30,x+7,-30,x+6,-7,x-6,-7],cloth,ink,1.7);
   poly([x-7,-17,x+7,-17,x+6,-7,x-6,-7],metal,shadow,1.3);
   poly([x-8,-8,x+7,-8,x+11,2,x-10,2],ink,trim,1.2);
  }
  // Tunic, waist belt, distinct chest armor and shoulder pads.
  poly([-19,-68,19,-68,22,-27,14,-19,-14,-19,-22,-27],cloth,ink,2);
  poly([-17,-64,17,-64,14,-36,0,-30,-14,-36],metal,ink,2);
  poly([-8,-62,0,-66,8,-62,6,-41,0,-37,-6,-41],shadow,trim,1);
  line([-19,-33,19,-33],ink,6);line([-19,-33,19,-33],trim,2);
  poly([-26,-68,-17,-76,-9,-66,-13,-57,-23,-56],metal,ink,1.7);
  poly([26,-68,17,-76,9,-66,13,-57,23,-56],metal,ink,1.7);
  // Clearly articulated arms and gauntlets.
  line([-21,-57,-19,-35],cloth,11);line([21,-57,19,-35],cloth,11);
  oval(-19,-32,5,6,metal);oval(19,-32,5,6,metal);
  // Neck and recognizable helmet with visible face instead of a featureless block.
  poly([-7,-79,7,-79,6,-69,-6,-69],'#b99578',ink,1);
  oval(0,-87,12,15,'#b99578');
  poly([-15,-92,-13,-105,-6,-112,7,-112,14,-105,15,-92,9,-96,-9,-96],metal,ink,2);
  poly([-15,-92,-18,-84,-11,-82,-9,-95],shadow,ink,1);
  poly([15,-92,18,-84,11,-82,9,-95],shadow,ink,1);
  poly([-9,-102,0,-109,9,-102,7,-98,-7,-98],shine,trim,1);
  line([-7,-88,-3,-88],ink,1.5);line([3,-88,7,-88],ink,1.5);
  line([-3,-80,3,-80],shadow,1.5);
  c.restore();
  questMarker(g,g.side===-1?'guardLeft':'guardRight',119,t);labelAt(g.x,g.y-119,'Страж врат',null,'#c8d9e0');
 }
 function drawPlayer(t){
  drawHero(t,false,{moving:walking,stride:motion});
  const k=.52+(hero.y-355)/455*.12,bob=walking?Math.sin(motion*2)*2.6:0;
  c.save();c.translate(hero.x,hero.y+bob);c.scale(face,1);
  c.drawImage(sprite,-186*k,-318*k,420*k,380*k);c.restore();
  labelAt(hero.x,hero.y-160,nickname,null,'#e4f7ff');
 }
 function draw(now){
  if(stopped)return;
  if(canvas.clientWidth>1&&canvas.clientHeight>1&&(width!==canvas.clientWidth||height!==canvas.clientHeight))resize();
  const dt=last?Math.min(.05,(now-last)/1000):0;last=now;const t=now/1000;
  let dx=0,dy=0;
  if(keys.has('w')||keys.has('ц')||keys.has('arrowup'))dy--;
  if(keys.has('s')||keys.has('ы')||keys.has('arrowdown'))dy++;
  if(keys.has('a')||keys.has('ф')||keys.has('arrowleft'))dx--;
  if(keys.has('d')||keys.has('в')||keys.has('arrowright'))dx++;
  if(dx||dy){const n=Math.hypot(dx,dy);move(hero.x+dx/n*65,hero.y+dy/n*65)}
  const vx=target.x-hero.x,vy=target.y-hero.y,d=Math.hypot(vx,vy),step=205*dt;
  walking=d>3;
  if(walking){
   const a=Math.min(1,step/d);hero.x+=vx*a;hero.y+=vy*a;
   if(Math.abs(vx)>4)face=vx<0?-1:1;motion+=dt*9;
  }else{
   Object.assign(hero,target);
   if(arrival){const done=arrival;arrival=null;done()}
  }
  const camRate=Math.min(1,dt*7);
  camX+=(hero.x-camX)*camRate;
  const portraitPhone=width<=650&&height>width;
  camY+=(hero.y*.62+BH*.19+(portraitPhone?85:0)-camY)*camRate;
  const vw=width/scale,vh=height/scale;
  ox=-clamp(camX-vw/2,0,Math.max(0,BW-vw))*scale;
  oy=-clamp(camY-vh*.55,0,Math.max(0,BH-vh))*scale;
  c.setTransform(ratio*scale,0,0,ratio*scale,ratio*ox,ratio*oy);
  c.fillStyle='#152b3c';c.fillRect(0,0,BW,BH);
  if(background.complete&&background.naturalWidth)c.drawImage(background,0,0,BW,BH);
  else{
   c.fillStyle='#30465b';c.fillRect(0,337,BW,BH-337);
   for(let y=350;y<BH;y+=33)for(let x=-45;x<BW;x+=90){c.strokeStyle='#70839945';c.strokeRect(x+((y/33|0)%2)*45,y,88,31)}
   c.font='23px Georgia';c.textAlign='center';c.fillStyle='#d7e7e8';c.fillText(background.complete?'Не удалось загрузить фон города':'Загрузка города…',BW/2,180)
  }
  // Moving portal light, warm lamp halos and fireflies; the detailed city art is static.
  c.save();c.globalCompositeOperation='screen';
  glow(897,241,85,'#12bbb23a');
  for(let k=0;k<13;k++){
   const a=t*.73+k*2.4,x=895+Math.sin(a)*43,y=252-((k*21+t*26)%122);
   oval(x,y,1.3+k%2*.8,2.2,'#82ffeaa6')
  }
  for(const [x,y,r] of [[174,273,37],[250,372,40],[441,237,26],[1372,209,30],[1515,352,33],[1563,657,50],[83,606,43]]){
   glow(x,y,r+Math.sin(t*5+x)*3,'#edaa5d55')
  }
  for(let i=0;i<25;i++){
   const x=(i*263+t*(5+i%4))%BW,y=350+((i*163+Math.sin(t*.7+i)*30)%550);
   oval(x,y,1.2,1.2,i%3?'#f8daa790':'#9de8e5a0')
  }
  c.restore();
  if(walking){
   c.strokeStyle='#f6cf8690';c.lineWidth=1.7;c.beginPath();c.ellipse(target.x,target.y,18+Math.sin(t*6)*3,8,0,0,Math.PI*2);c.stroke();
  }
  labelAt(gate.x,gate.y-64,'Врата испытаний',null,'#a0f6ed');
  // Rian: animated traveling merchant with layered coat, satchel, ledgers and gold scales.
  c.save();c.translate(merchant.x,merchant.y+Math.sin(t*1.7)*.8);c.lineJoin='round';c.lineCap='round';
  oval(0,2,31,9,'#050e19a8');
  for(const side of [-1,1]){
   poly([side*7,-39,side*20,-38,side*21,-5,side*7,-5],'#303746','#101c2a',2);
   poly([side*5,-8,side*24,-8,side*25,1,side*5,1],'#1c202a','#9c7951',1.5);
  }
  poly([-23,-91,23,-91,29,-36,19,-15,0,-26,-19,-15,-29,-36],'#2f5555','#17272f',2.5);
  poly([-24,-87,-8,-85,-3,-32,-20,-19,-31,-34],'#3b6c65','#17252c',1.5);
  poly([24,-87,8,-85,3,-32,20,-19,31,-34],'#25494c','#17252c',1.5);
  poly([-7,-83,7,-83,13,-36,0,-30,-13,-36],'#a88b62','#513f36',1.5);
  line([-22,-40,22,-40],'#1a232c',9);line([-22,-40,22,-40],'#c8a060',3);
  c.strokeStyle='#ead6a3';c.lineWidth=2;c.strokeRect(-6,-45,12,10);
  // Leather strap and coin pouch.
  line([-21,-91,15,-40],'#241b1d',9);line([-21,-91,15,-40],'#b98d57',4);
  poly([17,-52,37,-49,39,-24,18,-21,12,-31],'#77523c','#291e23',2);
  oval(27,-42,8,3,'#e1bb76');
  // Arms: one holding a trading ledger, one a small balance.
  poly([-22,-86,-38,-78,-38,-51,-25,-51],'#345e5b','#152832',2);
  oval(-35,-50,8,8,'#d1a27b');
  poly([-51,-65,-27,-69,-23,-47,-47,-43],'#664a35','#d4ae70',2);
  line([-47,-60,-29,-64],'#e6c892',1.5);
  poly([22,-85,38,-78,42,-55,32,-49,24,-59],'#345e5b','#152832',2);
  oval(36,-51,7,8,'#d1a27b');
  const sway=Math.sin(t*1.9)*2;
  line([37,-54,37+sway,-103],'#d9b66c',2.5);
  line([21+sway,-91,53+sway,-91],'#e6c78d',2);
  line([27+sway,-91,27+sway,-80],'#c5a36d',1.5);line([47+sway,-91,47+sway,-80],'#c5a36d',1.5);
  poly([19+sway,-80,35+sway,-80,31+sway,-75,23+sway,-75],'#d7ae63','#5d442f',1);
  poly([39+sway,-80,55+sway,-80,51+sway,-75,43+sway,-75],'#d7ae63','#5d442f',1);
  // Face, beard, swept hair and distinctive broad-brimmed merchant hat.
  poly([-11,-98,11,-98,12,-81,0,-74,-12,-81],'#b97e58','#392b2c',1.5);
  oval(0,-101,15,20,'#d8aa83');
  poly([-12,-94,-7,-86,0,-81,7,-86,12,-94,7,-79,0,-74,-7,-79],'#554137','#302a2b',1);
  oval(-5,-103,1.7,2,'#25303a');oval(5,-103,1.7,2,'#25303a');
  poly([-15,-112,-8,-124,8,-124,15,-112,10,-107,-10,-107],'#3a4a4d','#1b2b35',2);
  poly([-32,-111,-20,-117,20,-117,32,-111,24,-105,-24,-105],'#344c50','#c3a36b',2);
  poly([-3,-123,3,-123,6,-115,-6,-115],'#c39b56','#71512f',1);
  c.restore();questMarker(merchant,'merchant',145,t);labelAt(merchant.x,merchant.y-145,'Риан · Торговец',null,'#f2cf91');
  c.save();c.translate(asterion.x,asterion.y+Math.sin(t*1.25)*1.3);c.scale(.72,.72);c.lineJoin='round';c.lineCap='round';
  const pulse=.5+.5*Math.sin(t*2.4),flutter=Math.sin(t*1.7)*3;
  oval(0,3,37,10,'#030b16b0');
  // Torn indigo cloak, separated from the armored silhouette.
  poly([-17,-91,-36,-82,-44+flutter,-10,-30+flutter,0,-17,-25,0,-34,18,-25,31-flutter,-1,41-flutter,-10,33,-82,18,-91],'#25283e','#101724',2.5);
  poly([-31,-68,-39+flutter,-14,-24+flutter,-5,-17,-35],'#42405c','#131726',1.5);
  poly([26,-68,38-flutter,-16,27-flutter,-4,18,-31],'#34344c','#131726',1.5);
  // Heavy greaves and distinct feet.
  for(const x of [-12,12]){
   poly([x-9,-42,x+8,-42,x+9,-14,x-8,-14],'#39485a','#111b2b',2);
   poly([x-10,-28,x+10,-28,x+9,-12,x-10,-12],'#8393a0','#293849',2);
   poly([x-9,-14,x+10,-14,x+13,2,x-12,2],'#263342','#a08c68',1.5);
   line([x-7,-20,x+7,-20],'#bca87c',2);
  }
  // Segmented cuirass, asymmetrical broken shoulder armor.
  poly([-23,-90,22,-90,26,-43,14,-32,-15,-32,-28,-43],'#39495b','#111b2a',3);
  poly([-18,-84,18,-84,15,-54,0,-44,-16,-54],'#87939c','#263444',2);
  poly([-12,-78,12,-78,10,-63,0,-57,-11,-63],'#526477','#b5a17b',1.5);
  poly([-4,-77,4,-77,6,-65,0,-60,-6,-65],'#c6a36e','#3d3740',1.3);
  line([-19,-44,19,-44],'#192535',8);line([-19,-44,19,-44],'#b6a078',3);
  // Left oversized cracked pauldron and articulated gauntlet.
  poly([-20,-88,-37,-91,-44,-79,-38,-64,-23,-65,-17,-75],'#77818c','#192536',2.5);
  line([-36,-68,-39,-48],'#3c4a5e',13);line([-36,-68,-39,-48],'#788491',6);
  oval(-40,-44,8,10,'#7d8896');line([-41,-48,-44,-36],'#b9a378',2);
  // Right arm gripping a separate, clearly visible rune staff.
  poly([20,-85,35,-79,40,-63,28,-59,19,-70],'#67778b','#172334',2);
  line([34,-64,40,-41],'#39485a',13);line([34,-64,40,-41],'#8794a2',6);
  oval(40,-41,8,9,'#b7a58c');
  // Staff rises beside, not through, the body.
  line([45,2,45,-150],'#1b2634',8);line([45,2,45,-150],'#8f806b',3);
  for(const y of [-21,-45,-72,-103])line([42,y,48,y-5],'#c3ab80',2);
  poly([45,-163,32,-148,36,-130,45,-124,54,-130,58,-148],'#778b9b','#263649',2.5);
  poly([45,-159,38,-144,45,-133,52,-144],'#65b7c2','#d7e7e4',1.5);
  oval(45,-144,5+pulse*2,7+pulse*2,'#9adbe2');
  // Neck, uncovered older face and short silver beard.
  poly([-9,-105,9,-105,8,-89,-8,-89],'#a38c7d','#273140',1.5);
  oval(0,-112,15,20,'#bca48f');
  // Aged face: heavy eyebrows, crow's feet, deep wrinkles and a long white beard.
  line([-12,-117,-5,-120],'#e3e0d4',3);line([5,-120,12,-117],'#e3e0d4',3);
  line([-14,-111,-10,-107],'#826f65',1.5);line([10,-107,14,-111],'#826f65',1.5);
  line([-8,-103,-3,-105],'#8b7769',1.2);line([3,-105,8,-103],'#8b7769',1.2);
  poly([-12,-106,-10,-91,-4,-77,0,-72,5,-79,11,-92,12,-106,5,-99,0,-96,-5,-99],'#e0ded2','#6c737a',1.6);
  line([-5,-96,-2,-82],'#aeb5b3',1.3);line([5,-96,2,-82],'#aeb5b3',1.3);
  
  oval(-6,-113,2,2,'#2a343d');oval(6,-113,2,2,'#2a343d');
  line([-10,-119,-3,-121],'#666c71',2);line([3,-121,10,-119],'#666c71',2);
  // Ancient hood with an open face, crowned by a fractured golden crest.
  poly([-19,-115,-21,-131,-10,-142,10,-142,21,-131,19,-115,14,-123,0,-130,-14,-123],'#3a4057','#141e2e',2.5);
  poly([-8,-140,-2,-152,5,-143,11,-149,9,-133,-9,-133],'#b9a477','#4d4851',1.5);
  line([-18,-127,-13,-133],'#8993a1',2);line([13,-133,18,-127],'#8993a1',2);
  c.restore();questMarker(asterion,'asterion',131,t);labelAt(asterion.x,asterion.y-131,'Астерион · Смотритель',null,'#d7d0ba');
  [{y:hero.y,draw:drawPlayer},{y:guide.y,draw:keeper},...(alchemyUnlocked()?[{y:alchemist.y,draw:drawAlchemist}]:[]),{y:archivist.y,draw:drawArchivist},...gateGuards.map(g=>({y:g.y,draw:t=>drawGateGuard(t,g)}))].sort((a,b)=>a.y-b.y).forEach(o=>o.draw(t));
  if(autoQuest&&lastAutoStep!==tutorialStep&&el('cityDialog').hidden&&!el('cityQuestReward')?.open&&!el('citySkillDialog')?.open){lastAutoStep=tutorialStep;navigateQuest()}
 }
 let lastRenderError='';
 function frame(now){if(stopped)return;try{draw(now);lastRenderError=''}catch(error){const message=String(error);if(message!==lastRenderError){console.error('AshRealm city render:',error);lastRenderError=message}c.reset?.();}finally{if(!stopped)raf=requestAnimationFrame(frame)}}
 canvas.addEventListener('pointerdown',click);
 addEventListener('keydown',keyDown);addEventListener('keyup',keyUp);addEventListener('blur',clearKeys);addEventListener('resize',resize);
 resize();raf=requestAnimationFrame(frame);
 return {stop(){
  clearInterval(cityAlertTimer);el('cityLearnToast')?.remove();el('gearToast')?.remove();el('alchemyWindow')?.remove();el('cityAlchemist')?.remove();el('citySkillDialog')?.remove();el('cityQuestJournal')?.remove();el('cityMarketWindow')?.remove();stopped=true;cancelAnimationFrame(raf);keys.clear();canvas.removeEventListener('pointerdown',click);removeEventListener('keydown',keyDown);removeEventListener('keyup',keyUp);removeEventListener('blur',clearKeys);removeEventListener('resize',resize);
  document.removeEventListener('click',tutorialClick,true);
  el('sheet').removeEventListener('close',tutorialSheetClosed);
  el('cityDialog').hidden=true;
  // Removed stale tutorial pointer cleanup: these helpers no longer exist.
 }}
}

