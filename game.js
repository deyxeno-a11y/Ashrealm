import {goldAmount} from './currency.js?v=1';
import {affixValue,itemLevel,equipment,icon,gear,gearStats,equip,canEquip,delta,breakthrough,qualityPercent,canImprove,crystalCount,improveQuality,baseItemStats,dismantle,storeGear,exchangeAvailable,addPotion} from './equipment.js?v=gear45a';
const ACCOUNT_RPC='https://nizbpetjrupbiguovhnn.supabase.co/rest/v1/rpc/';
const ACCOUNT_KEY='sb_publishable_IZyQwP0YNjK74C90I0kx2A_rsrmaORI';
import {attributes,showSheet,setCharacterPortraitFactory,setCharacterEquipmentProvider,setCharacterNicknameProvider,combatPower} from './attributes.js?v=gear45a';
import {startCity} from './city.js?v=chapter9';
import {startCinematic} from './prologue.js?v=20261220-cinema1';
import mage from './mage.js?v=caster-range1';
import archer from './archer.js?v=caster-range1';
import warrior from './warrior.js?v=caster-range1';
import necromancerPortrait from './necromancer.js?v=20261220-walk1';
import necromancerArena from './necromancer-arena.js?v=caster-range1';
const $=id=>document.getElementById(id),classes={mage,archer,warrior,necromancer:necromancerArena},portraitsByClass={mage,archer,warrior,necromancer:necromancerPortrait};
const labels={mage:'Маг',archer:'Лучник',warrior:'Воин',necromancer:'Некромант'};
const specs={mage:'Цепная молния  ·  Три метеора  ·  Стужа',archer:'Веер стрел  ·  Дождь стрел  ·  Пробой',warrior:'Вихрь клинков  ·  Раскол земли  ·  Берсерк',necromancer:'Призыв скелетов  ·  Взрыв трупов  ·  Проклятие смерти  ·  Костяной голем'};
const cards=[...document.querySelectorAll('.card')];
let selected='mage',creating=true,user=null,battle=null,busy=false,pending=null,last='',active='',timer,serverReady=false;
const mobileArenaQuery=matchMedia('(max-width: 680px) and (orientation: portrait), (max-width: 950px) and (max-height: 510px) and (orientation: landscape)');
let mobileArenaCleanup=null;
const key='ash.arena.session.v1';
const rememberedKey='ash.arena.remembered.v1';
const monitor=document.createElement('div');
monitor.id='ash-performance';
monitor.setAttribute('aria-label','Производительность игры');
monitor.style.cssText='position:fixed;top:12px;right:12px;z-index:9999;display:none;pointer-events:none;background:rgba(9,16,28,.82);border:1px solid rgba(232,190,112,.4);border-radius:9px;padding:7px 11px;color:#e8d9b8;font:600 12px/1.5 system-ui,sans-serif;box-shadow:0 4px 18px #0006;backdrop-filter:blur(5px);font-variant-numeric:tabular-nums';
monitor.innerHTML='<span id="ash-fps">FPS: —</span>';
document.body.append(monitor);
let pingMs=null,frames=0,frameStart=performance.now();
function performanceTick(now){
 frames++;
 if(now-frameStart>=1000){
  const fps=Math.round(frames*1000/(now-frameStart));
  monitor.querySelector('#ash-fps').textContent='FPS: '+fps;
  frames=0;frameStart=now;
 }
 requestAnimationFrame(performanceTick);
}
requestAnimationFrame(performanceTick);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
function write(k,v){try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}catch{}}
const localKey=()=>key+'.'+user.name.toLowerCase()+'.'+active;
const hasHero=id=>Boolean(user?.heroes&&Object.prototype.hasOwnProperty.call(user.heroes,id));
const portraits=cards.map(b=>portraitsByClass[b.dataset.key](b.querySelector('canvas')));
setCharacterPortraitFactory((id,canvas)=>portraitsByClass[id](canvas));
const equippedProvider=id=>user?(battle?.loadout||gear(user.name,id)).worn:{};equippedProvider.icon=icon;setCharacterEquipmentProvider(equippedProvider);setCharacterNicknameProvider(()=>user?.name||$('nick')?.value.trim()||'');
function animate(t){
 if(battle||intro||city)return;
 portraits.forEach((draw,i)=>draw(t/1000,selected===cards[i].dataset.key));
 requestAnimationFrame(animate)
}
const messages={backend:'Сервер не предоставляет доступ к функциям арены. Требуется обновить схему API Supabase (SQL-исправление).',network:'Не удалось подключиться к серверу. Прогресс на устройстве сохранён.',exists:'Аккаунт уже существует. Переключись на вкладку «Вход».',invalid:'Неверный ник или пароль. Если персонаж создан в старой версии AshRealm, его сохранение не удалено — новая арена использует отдельный вход.',format:'Проверь ник и длину пароля.',auth:'Сессия закончилась. Войди снова.',wait:'Слишком много попыток. Подожди две минуты.',conflict:'Прогресс изменился в другой вкладке. Обнови страницу.'};
async function rpc(fn,body,keepalive=false){
 const requestStart=performance.now();
 const response=await fetch(ACCOUNT_RPC+fn,{method:'POST',headers:{apikey:ACCOUNT_KEY,'Content-Type':'application/json','Content-Profile':'public','Accept-Profile':'public'},body:JSON.stringify(body),keepalive,signal:AbortSignal.timeout(14000)});
 if(!response.ok){
  const details=await response.json().catch(()=>null);
  if(response.status===404||details?.code==='PGRST202'){console.error('RPC unavailable:',fn,details);throw Error('backend')}
  if(response.status===401||response.status===403){console.error('RPC permission denied:',fn,details);throw Error('backend')}
  if(details?.message)console.warn('AshRealm account RPC:',fn,response.status,details.message);
  throw Error('network');
 }
 pingMs=Math.round(performance.now()-requestStart);
 const result=await response.json();
 if(result?.error)throw Error(result.error);
 return result
}
function session(op,state=null){
 return rpc('arena_session',{p_name:user.name,p_token:user.token,p_op:op,p_rev:Number.isInteger(user.rev)?user.rev:0,p_class:active||null,p_state:state},op==='save')
}
function choose(k){
 selected=k;
 for(const b of cards){
  const id=b.dataset.key,h=user?.heroes?.[id];
  b.setAttribute('aria-pressed',String(id===k));
  const info=b.querySelector('small');if(user&&h){goldAmount(info,h.gold,'Ур. '+(h.level||1)+' · ',' · ⚔ БМ '+combatPower(gearStats(attributes(id,h.level||1,h.bonus||0),gear(user.name,id))).toLocaleString('ru-RU'))}else info.textContent=user?'Новый герой':''
 }
 $('spec').textContent=specs[k];
 $('play').textContent='Играть';
 $('play').disabled=busy;
 $('play').title=serverReady?'':'Нажми, чтобы повторить подключение к серверу';
 $('submit').textContent=creating?'Создать героя':'Войти';
 if(user)rememberAccount()
}
function mode(create){
 creating=create;$('message').textContent='';
 $('register').setAttribute('aria-pressed',String(create));$('enter').setAttribute('aria-pressed',String(!create));
 $('pass').autocomplete=create?'new-password':'current-password';choose(selected)
}
function rememberAccount(){
 if(!user?.token)return;
 write(key,{name:user.name,token:user.token,selected,heroes:user.heroes,rev:user.rev});
 write(rememberedKey,{name:user.name,selected});
}
function profile(){
 $('profile').hidden=!user;$('login').hidden=!!user;
 $('who').textContent=user?.name||'';
 $('who').setAttribute('aria-label',user?'Аккаунт '+user.name+'. Нажми, чтобы выбрать героя':'');
 $('accountHeroes').hidden=!user;
 $('accountHeroes').textContent=user?'Выбрать персонажа':'';
 $('who').title='Аккаунт '+(user?.name||'')+' — выбери героя на карточках выше';
 choose(selected)
}
function lock(value){
 busy=value;
 document.querySelectorAll('#hall button,#hall input').forEach(el=>el.disabled=value);
 if(!value&&user)choose(selected)
}
function problem(e){return messages[e.message]||'Сервер недоступен. Попробуй ещё раз.'}

let intro=null,city=null,cityState=null;
function introSeen(){return 'ash.arena.prologue.v3.'+user.name.toLowerCase()+'.'+active}
function startIntro(force=false){
 if(!user)return;
 closeCity();active=selected;
 if(!force&&localStorage.getItem(introSeen())==='yes'){openCity();return}
 $('hall').hidden=true;$('prologue').hidden=false;monitor.style.display='none';
 intro=startCinematic({onEnd:()=>{
  intro=null;
  try{localStorage.setItem(introSeen(),'yes')}catch{}
  openCity(force?cityState:null)
 }});
}
function closeCity(){
 if(city){city.stop();city=null}
 $('city').hidden=true;
}
function openCity(stateOverride=null){
 closeCity();
 active=selected;
 const state=stateOverride||user.heroes?.[active]||{};
 cityState=state;
 $('hall').hidden=true;$('arena').hidden=true;$('prologue').hidden=true;$('city').hidden=false;
 monitor.style.display='none';document.title='AshRealm · Эшгард';
 city=startCity({id:active,label:labels[active],nickname:user.name,state,classes:portraitsByClass,
  onFight:(floor)=>{closeCity();openFight(floor)},
  onExit:()=>{closeCity();cityState=null;$('hall').hidden=false;document.title='AshRealm · Выбор героя';profile();requestAnimationFrame(animate)},
  onReplay:()=>startIntro(true),
  onDetails:()=>showSheet(gearStats(attributes(active,state.level||1,state.bonus||0),gear(user.name,active)),state.xp||0,state.hp)
 });
}
let currentTowerFloor=null, towerInitialKills=0, towerClearTimer=null, towerCleared=false;
const towerFloorEnemyCount=floor=>10+Math.min(15,Math.floor((floor-1)/5)*2);
function openFight(floor=null){
 currentTowerFloor=floor;
 if(floor===2||floor===3){document.documentElement.dataset.ashTowerFloor=String(floor);document.documentElement.dataset.ashTowerBoss='waiting'}else{if(floor===1)document.documentElement.dataset.ashTowerFloor='1';else delete document.documentElement.dataset.ashTowerFloor;delete document.documentElement.dataset.ashTowerBoss;}
 towerCleared=false;clearInterval(towerClearTimer);
 closeCity();
 active=selected;const state=cityState||user.heroes?.[active]||{};cityState=null;
 $('hall').hidden=true;$('arena').hidden=false;monitor.style.display='block';
 try{
  if(floor!==null){const supplies=gear(user.name,active);addPotion(user.name,active,supplies,'hpPotion',10);addPotion(user.name,active,supplies,'mpPotion',10);}
  battle=classes[active](null,state,user.name);
  const towerStart=battle.snapshot();
  towerInitialKills=Number(towerStart.kills)||0;
  setupArenaMenu();
  if(currentTowerFloor!==null){
   const floorNumber=currentTowerFloor,needed=towerFloorEnemyCount(floorNumber);
   if(floorNumber===2){
    // Fixed viewport layers are deliberately above each class's combat canvas.
    const ashStyle=document.createElement('style');
    ashStyle.id='towerFloor2Style';
    ashStyle.textContent='@keyframes towerAshPulse{0%,100%{opacity:.65;transform:translate(-50%,-50%) scale(.96)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}}@keyframes towerAshEnter{from{opacity:0;transform:translate(-50%,-16px)}to{opacity:1;transform:translate(-50%,0)}}';
    document.head.append(ashStyle);
    const atmosphere=document.createElement('div');
    atmosphere.id='towerFloor2Atmosphere';
    atmosphere.setAttribute('aria-hidden','true');
    atmosphere.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:175;background:linear-gradient(90deg,#9b522c3b 0%,transparent 13%,transparent 87%,#9b522c3b 100%),linear-gradient(180deg,#27172e55 0%,transparent 28%,transparent 75%,#361a2355 100%);box-shadow:inset 0 0 65px 12px #5d2c38aa;border:5px solid #9f674c77;box-sizing:border-box';
    document.body.append(atmosphere);
    const sigil=document.createElement('div');
    sigil.id='towerFloor2Sigil';
    sigil.setAttribute('aria-hidden','true');
    sigil.textContent='⟡';
    sigil.style.cssText='position:fixed;left:50%;top:48%;transform:translate(-50%,-50%);pointer-events:none;z-index:176;font:clamp(110px,28vw,240px) Georgia,serif;color:#f2a85c38;text-shadow:0 0 24px #f39c5980,0 0 75px #b63c5466;animation:towerAshPulse 4s ease-in-out infinite';
    document.body.append(sigil);
    const title=document.createElement('div');
    title.id='towerFloor2Title';
    title.style.cssText='position:fixed;left:50%;top:max(104px,calc(env(safe-area-inset-top) + 104px));transform:translateX(-50%);z-index:195;pointer-events:none;text-align:center;white-space:nowrap;max-width:94vw;padding:10px 20px;background:linear-gradient(90deg,transparent,#1c1423ed 17%,#1c1423ed 83%,transparent);border-top:1px solid #d19c64;border-bottom:1px solid #d19c64;color:#ffe0ae;font:700 clamp(12px,3vw,17px) Georgia,serif;letter-spacing:1px;text-shadow:0 1px 8px #ff8c43;animation:towerAshEnter .6s ease-out both';
    title.textContent='II ЭТАЖ · ПЕПЕЛЬНАЯ ПЕЧАТЬ';
    document.body.append(title);
   }
   const banner=document.createElement('div');banner.id='towerClearStatus';banner.style.cssText='position:fixed;top:max(58px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:200;min-width:180px;max-width:90vw;text-align:center;padding:9px 14px;border:1px solid #bb9b63;border-radius:9px;background:#101b29ef;color:#ffe1a0;font:600 13px system-ui;pointer-events:none';$('arena').append(banner);
   const update=()=>{if(!battle||$('arena').hidden){clearInterval(towerClearTimer);return}const count=Math.max(0,(Number(battle.snapshot().kills)||0)-towerInitialKills);banner.textContent=floorNumber===2?'II этаж · Пепельная печать · '+Math.min(count,needed)+' / '+needed:'Этаж '+floorNumber+' · Зачистка '+Math.min(count,needed)+' / '+needed;if((floorNumber===2||floorNumber===3)&&count>=needed-1&&document.documentElement.dataset.ashTowerBoss==='waiting'){document.documentElement.dataset.ashTowerBoss='summon';banner.textContent=floorNumber===3?'Пробуждается Архивариус Морвейн!':'Печать разрушена · Пробуждается финальный страж!'}if((floorNumber===2||floorNumber===3)&&document.documentElement.dataset.ashTowerBoss==='fighting'&&count<needed)banner.textContent=floorNumber===3?'III этаж · Архивариус Морвейн':'II этаж · Финальный бой: Страж Печати';if(count>=needed&&!towerCleared){towerCleared=true;clearInterval(towerClearTimer);banner.textContent=floorNumber===2?'II этаж · Печать очищена!':'Этаж '+floorNumber+' полностью зачищен!';$('back').textContent='✓ Забрать награду и в город';const done=document.createElement('button');done.type='button';done.id='towerDesktopDone';done.textContent='✓ Этаж зачищен · Вернуться в город';done.style.cssText='position:fixed;left:50%;bottom:85px;transform:translateX(-50%);z-index:201;padding:14px 18px;border:1px solid #d6b77b;border-radius:10px;background:#264d40;color:#fff3cf;font:700 14px system-ui;max-width:90vw';done.onclick=leave;$('arena').append(done);showMobileTowerResult(floorNumber,needed,towerStart)}};
   towerClearTimer=setInterval(update,450);update();
  }
  installMobileArena();
 }catch(error){
  console.error('Arena entry failed:',active,error);
  battle=null;$('arena').replaceChildren();$('arena').hidden=true;monitor.style.display='none';
  $('message').textContent='Не удалось открыть испытание. Вернись к вратам и попробуй снова.';
  openCity(state);
  return;
 }
 document.title='AshRealm · '+labels[active];
 $('back').textContent='‹ В город';$('back').onclick=leave;
 last='';save();timer=setInterval(save,12000);
 // Elira's first combat lesson: five defeated enemies, then return to the guide.
 try{
  const quest='ash.elira.tutorial.v1.'+encodeURIComponent(user.name)+'-'+active;
  if(localStorage.getItem(quest)==='4'&&localStorage.getItem(quest+'.battle')==='started'){
   const initialKills=Number(battle.snapshot().kills)||0;
   const lessonTimer=setInterval(()=>{
    if(!battle||$('arena').hidden){clearInterval(lessonTimer);return}
    if((Number(battle.snapshot().kills)||0)-initialKills>=5){
     clearInterval(lessonTimer);
     try{localStorage.setItem(quest+'.battle','completed')}catch{}
     leave();
    }
   },700);
  }
 }catch{}
}
async function save(){
 if(!battle||!user)return;
 const state=battle.snapshot(),str=JSON.stringify(state);
 if(str===last||pending)return pending;
 const k=localKey();
 write(k,{rev:user.rev,state});
 $('sync').textContent='Сохраняю…';
 pending=session('save',state).then(data=>{
  Object.assign(user,data);rememberAccount();last=str;write(k,null);
  $('sync').textContent='Сохранено'
 }).catch(e=>{
  $('sync').textContent=messages[e.message]?'Нужен вход':'Нет связи';
  if(messages[e.message])$('message').textContent=problem(e)
 }).finally(()=>pending=null);
 return pending
}
async function leave(){
 if(!battle||$('back').disabled)return;
 $('back').disabled=true;clearInterval(timer);clearInterval(towerClearTimer);mobileArenaCleanup?.();mobileArenaCleanup=null;
 for(const id of ['towerFloor2Atmosphere','towerFloor2Sigil','towerFloor2Title','towerFloor2Style'])document.getElementById(id)?.remove();
 let finalState;
 try{finalState=battle.snapshot()}catch(e){console.error('Battle snapshot:',e);finalState=cityState||user.heroes?.[active]||{}}
 try{write(localKey(),{rev:user.rev,state:finalState})}catch{}
 try{const quest='ash.elira.tutorial.v1.'+encodeURIComponent(user.name)+'-'+active;if(towerCleared&&currentTowerFloor===1&&localStorage.getItem(quest)==='13')localStorage.setItem(quest+'.tower1','complete');if(towerCleared&&currentTowerFloor===2&&localStorage.getItem(quest)==='18')localStorage.setItem(quest+'.tower2','complete');if(towerCleared&&currentTowerFloor===3&&localStorage.getItem(quest)==='23')localStorage.setItem(quest+'.tower3','complete')}catch(e){console.warn('Tower quest tracking:',e)}
 currentTowerFloor=null;delete document.documentElement.dataset.ashTowerFloor;delete document.documentElement.dataset.ashTowerBoss;
 try{battle.stop()}catch(e){console.warn('Battle stop:',e)}
 battle=null;
 try{
  const quest='ash.elira.tutorial.v1.'+encodeURIComponent(user.name)+'-'+active;
  if(localStorage.getItem(quest+'.battle')==='completed')localStorage.setItem(quest+'.battle','returned');
 }catch{}
 // On mobile, reinitializing the city canvas in the same document can leave a black surface.
 // Reload into a fresh renderer; the local snapshot is retained until the save completes.
 try{sessionStorage.setItem('ash.resume.city.v1',JSON.stringify({name:user.name,selected:active,state:finalState}))}catch{}
 const cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#101e2d;color:#f0d5a2;display:grid;place-items:center;text-align:center;font:600 17px system-ui';cover.textContent='Возвращение в Эшгард…';document.body.append(cover);
 try{const prior=pending;if(prior)await Promise.race([Promise.resolve(prior).catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1200))]);const data=await Promise.race([session('save',finalState),new Promise((_,reject)=>setTimeout(()=>reject(Error('save timeout')),1800))]);Object.assign(user,data);rememberAccount()}catch(e){console.warn('City reload save deferred:',e)}
 location.reload();
}

async function play(){
 if(!user||busy)return;
 active=selected;lock(true);$('message').textContent='';
 try{
  Object.assign(user,await session('read'));
  serverReady=true;rememberAccount();$('retry').hidden=true;
  const cached=read(localKey());
  if(cached?.rev===user.rev)Object.assign(user,await session('save',cached.state));
  write(localKey(),null);
  rememberAccount();startIntro()
 }catch(e){
  $('message').textContent=problem(e);
  if(e.message==='auth'){serverReady=false;user=null;write(key,null);profile();mode(false)}else{serverReady=false;$('retry').hidden=false;profile()}
 }finally{lock(false)}
}
cards.forEach(b=>b.onclick=()=>choose(b.dataset.key));
$('enter').onclick=()=>mode(false);$('register').onclick=()=>mode(true);
$('play').onclick=play;
$('who').onclick=()=>{if(!user)return;$('message').textContent='Выбери класс выше и нажми золотую кнопку «Играть».';document.getElementById('classes').scrollIntoView({behavior:'smooth',block:'center'});};
$('accountHeroes').onclick=()=>$('who').click();
$('retry').onclick=async()=>{if(!user||busy)return;lock(true);$('message').textContent='Проверяем соединение…';try{Object.assign(user,await session('read'));serverReady=true;rememberAccount();profile();$('message').textContent='Соединение восстановлено.';$('retry').hidden=true}catch(e){serverReady=false;$('message').textContent=problem(e);$('retry').hidden=e.message==='auth';profile()}finally{lock(false)}};
$('credentials').onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const nick=$('nick').value.trim(),pw=$('pass').value;
 if(!/^[а-яёіїєґa-z0-9_-]{3,18}$/iu.test(nick)){$('message').textContent='Ник от 3 до 18 символов. Буквы, цифры, дефис и нижнее подчёркивание.';return}
 if([...pw].length<8||new TextEncoder().encode(pw).length>72){$('message').textContent='Пароль от 8 символов до 72 байт.';return}
 lock(true);$('message').textContent='Подключение…';
 try{
  user=await rpc('arena_enter',{p_name:nick,p_password:pw,p_create:creating,p_class:selected});
  serverReady=true;$('pass').value='';$('message').textContent='';rememberAccount();profile();
  if(creating)startIntro()
 }catch(e){
  $('message').textContent=problem(e);
  if(e.message==='exists'){mode(false);$('message').textContent=problem(e)}
 }finally{lock(false)}
};
$('logout').onclick=async()=>{
 if(!user||busy)return;lock(true);
 try{await session('logout')}catch(e){if(e.message!=='auth'){$('message').textContent=problem(e);lock(false);return}}
 if(read(key)?.token===user.token)write(key,null);
 write(rememberedKey,null);
 user=null;profile();mode(false);lock(false)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
addEventListener('pagehide',()=>save());
$('inspect').onclick=()=>{
 const h=user?.heroes[selected]||{};
 showSheet(gearStats(attributes(selected,h.level||1,h.bonus||0),gear(user?.name,selected)),h.xp||0,h.hp)
};
$('dismiss').onclick=()=>$('sheet').close();
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').close()};
mode(false);requestAnimationFrame(animate);
// One-time account-specific reset after the server wipe. Clear only Deyxeno's browser progress.
(function resetDeyxenoProgress(){
 const marker='ash.reset.deyxeno.20261220.v2';
 try{
  if(localStorage.getItem(marker))return;
  const saved=read(rememberedKey),session=read(key);
  const current=String(saved?.name||session?.name||'').toLowerCase();
  if(current!=='deyxeno')return;
  for(const k of Object.keys(localStorage)){
   const lower=k.toLowerCase();
   if(lower.includes('deyxeno')&&lower.startsWith('ash.'))localStorage.removeItem(k);
  }
  localStorage.removeItem(key);
  localStorage.removeItem(rememberedKey);
  localStorage.setItem(marker,'1');
 }catch(e){console.warn('Account reset:',e)}
})();
const remembered=read(rememberedKey);
if(remembered?.name)$('nick').value=remembered.name;
const cached=read(key);
let cityResume=null;
try{const raw=sessionStorage.getItem('ash.resume.city.v1');if(raw){const candidate=JSON.parse(raw);if(candidate.name===cached?.name&&Object.hasOwn(classes,candidate.selected))cityResume=candidate}}catch{}
if(cityResume)$('hall').hidden=true;
if(cached?.token&&cached?.name){
 selected=Object.hasOwn(classes,cached.selected)?cached.selected:'mage';
 user=cached;
 // Immediately show the hero selector without requiring credentials again.
 profile();
 $('message').textContent='Восстанавливаем сессию…';
 lock(true);
 try{
  Object.assign(user,await session('read'));
  serverReady=true;rememberAccount();
  $('message').textContent='';$('retry').hidden=true;
  profile();
  if(cityResume){selected=cityResume.selected;active=selected;openCity(cityResume.state);sessionStorage.removeItem('ash.resume.city.v1')}
 }catch(e){
  if(e.message==='auth'){
   serverReady=false;write(key,null);user=null;profile();mode(false);
   $('message').textContent='Срок входа истёк. Войди один раз, чтобы продолжить.';
  }else{
   // A temporary server outage must never erase a valid remembered session.
   serverReady=false;$('message').textContent=problem(e)+' Нажми «Повторить подключение».';
   profile();$('retry').hidden=false;
  }
 }finally{lock(false);document.documentElement.classList.remove('ash-city-resuming');if($('city').hidden)$('hall').hidden=false}
}else{
 mode(false);
 if(remembered?.selected&&Object.hasOwn(classes,remembered.selected))choose(remembered.selected);
}

// Inventory uses the same module-bound click handlers as the character sheet.
let bagSort='power',qualityMode=false,dismantleMode=false;
$('cityBag').onclick=()=>{const o=$('bagOverlay'),g=$('bagGrid'),id=active||selected,loadout=battle?.loadout||gear(user.name,id),stats=attributes(id,battle?.snapshot().level||cityState?.level||1,cityState?.bonus||0),meta=o.querySelector('.bagMeta'),detail=o.querySelector('footer');
let sort=meta.querySelector('select');if(!sort){sort=document.createElement('select');sort.style.cssText='background:#182638;color:#e9d4ad;border:1px solid #776647;border-radius:4px;padding:5px;max-width:45%';for(const [v,t] of [['power','По БМ'],['slot','По типу'],['name','По названию']])sort.add(new Option(t,v));meta.insertBefore(sort,meta.lastElementChild)}
let tools=o.querySelector('.dismantleTools');if(!tools){tools=document.createElement('div');tools.className='dismantleTools';meta.after(tools)}for(const duplicate of o.querySelectorAll('.dismantleTools'))if(duplicate!==tools)duplicate.remove();tools.replaceChildren();const hammer=document.createElement('button');hammer.textContent='⚒ Разобрать';hammer.onclick=()=>{dismantleMode=!dismantleMode;$('cityBag').onclick()};hammer.setAttribute('aria-pressed',String(dismantleMode));const settings=document.createElement('button');settings.textContent='⚙ Авторазбор';settings.onclick=()=>{const d=document.createElement('dialog');d.style.cssText='background:#14202c;color:#eed9b0;border:1px solid #a68b55;border-radius:8px;padding:15px;max-width:90vw';const h=document.createElement('h3');h.textContent='Авторазбор новой добычи';d.append(h);for(const [v,t] of [['white','Обычная'],['green','Улучшенная'],['blue','Редкая'],['red','Героическая'],['gold','Золотая'],['unique','Уникальная']]){const l=document.createElement('label');l.style.cssText='display:flex;gap:8px;padding:6px';const c=document.createElement('input');c.type='checkbox';c.checked=(loadout.autoDismantle||[]).includes(v);c.onchange=()=>{loadout.autoDismantle=(loadout.autoDismantle||[]).filter(x=>x!==v);if(c.checked)loadout.autoDismantle.push(v);storeGear(user.name,id,loadout)};l.append(c,t);d.append(l)}const close=document.createElement('button');close.textContent='Готово';close.onclick=()=>d.close();d.append(close);d.onclose=()=>d.remove();document.body.append(d);d.showModal()};const scrap=document.createElement('span');scrap.textContent='Осколки: '+(loadout.scrap||0);tools.append(hammer,settings,scrap);sort.value=bagSort;sort.onchange=()=>{bagSort=sort.value;$('cityBag').onclick()};
const items=[...loadout.items].sort((a,b)=>bagSort==='power'?delta(stats,loadout,b,combatPower)-delta(stats,loadout,a,combatPower):bagSort==='slot'?a.slot.localeCompare(b.slot,'ru'):a.name.localeCompare(b.name,'ru'));
g.replaceChildren();meta.querySelector('span:last-child').textContent=items.length+' / 120';detail.textContent=qualityMode?'Выбери подсвеченную экипировку для улучшения.':'Выбери предмет для просмотра.';$('bagItemPanel').hidden=true;
for(let i=0;i<120;i++){const item=items[i],e=document.createElement(item?'button':'div');e.className='bagSlot';e.style.cssText='padding:2px;min-height:0;overflow:hidden;';if(item){e.type='button';e.dataset.uid=item.uid;e.title=item.name;e.style.borderColor=loadout.worn[item.slot]?.uid===item.uid?'#7adba1':item.rarity==='unique'?'#f28b39':item.rarity==='gold'?'#e4ba58':item.rarity==='red'?'#e16b68':item.rarity==='blue'?'#609de8':item.rarity==='green'?'#58b878':'#c8d0d8';e.append(icon(item,id));e.style.position='relative';if(['qualityCrystal','hpPotion','mpPotion'].includes(item.icon)){const count=document.createElement('span');count.textContent='×'+(item.count||1);count.style.cssText='position:absolute;right:3px;bottom:2px;color:#e8ffff;background:#10283cdd;padding:1px 3px;border-radius:3px;font:700 11px system-ui';e.append(count)}if(qualityMode){e.style.opacity=canImprove(item)||item.icon==='qualityCrystal'?'1':'.35';if(canImprove(item))e.style.boxShadow='inset 0 0 0 2px #72e6ef,0 0 7px #72e6ef88';}if(loadout.worn[item.slot]?.uid===item.uid){e.style.position='relative';e.style.boxShadow='inset 0 0 0 1px #7adba1,0 0 5px #65ce7955';const mark=document.createElement('span');mark.textContent='✓';mark.title='Надето';mark.setAttribute('aria-label','Надето');mark.style.cssText='position:absolute;right:2px;top:2px;display:grid;place-items:center;width:15px;height:15px;border-radius:50%;background:#235b39;color:#c6ffce;border:1px solid #8ae5a3;font:700 11px system-ui;pointer-events:none;z-index:2';e.append(mark);e.title=item.name+' · Надето'}e.onclick=()=>{if(dismantleMode){if(!exchangeAvailable(loadout,item))return;if(confirm('Разобрать «'+item.name+'»? Предмет будет уничтожен.')){dismantle(user.name,id,loadout,item);$('cityBag').onclick()}return}if(['hpPotion','mpPotion'].includes(item.icon)){const panel=$('bagItemPanel');panel.hidden=false;panel.textContent=item.name+' ×'+(item.count||1)+' · Автоматически используется в бою при 80%';return}if(item.icon==='qualityCrystal'){qualityMode=!qualityMode;$('cityBag').onclick();return}if(qualityMode&&!canImprove(item))return;const gain=delta(stats,loadout,item,combatPower);let panel=$('bagItemPanel');panel.hidden=false;panel.replaceChildren();const head=document.createElement('div');head.className='itemPanelHead';const art=icon(item,id);art.style.cssText='width:58px!important;height:58px!important;flex:none';const title=document.createElement('div');const name=document.createElement('strong');name.textContent=item.name;const sub=document.createElement('small');sub.textContent=(item.rarity==='unique'?'Уникальный':item.rarity==='gold'?'Золотой':item.rarity==='red'?'Героический':item.rarity==='blue'?'Редкий':item.rarity==='green'?'Улучшенный':'Обычный')+' · '+item.slot;if(item.rarity==='unique')name.style.color='#ff9b45';else if(item.rarity==='gold')name.style.color='#ffd477';else if(item.rarity==='red')name.style.color='#ff8a87';else if(item.rarity==='blue')name.style.color='#83baff';else if(item.rarity==='green')name.style.color='#8de5a0';title.append(name,sub);const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','Закрыть характеристики');close.onclick=()=>panel.hidden=true;head.append(art,title,close);panel.append(head);
if(item.icon==='breakthrough'){const p=document.createElement('p');p.textContent=item.rarity==='unique'?'Шанс открыть 1–2 характеристики или 1–2 умения уникального предмета.':item.rarity==='gold'?'Даёт один шанс открыть до двух умений золотой экипировки. Характеристики не добавляет.':'Открывает один случайный дополнительный стат '+(item.rarity==='red'?'героической':item.rarity==='blue'?'редкой':item.rarity==='green'?'улучшенной':'обычной')+' экипировки. Выбери вещь и нажми «Прорыв». Материал расходуется.';panel.append(p);return}
if(item.rarity!=='unique'){const q=document.createElement('div');q.className='itemComparison';q.textContent='Качество: '+qualityPercent(item)+' / 25%';panel.append(q);if(canImprove(item)){const max=Math.min(25-qualityPercent(item),crystalCount(loadout));const upgrade=document.createElement('button');upgrade.className='itemEquip';upgrade.textContent='Повысить качество · '+crystalCount(loadout)+' крист.';upgrade.disabled=!max;panel.append(upgrade);const showUpgrade=()=>{if(!max)return;const area=document.createElement('div');area.style.cssText='display:grid;gap:6px;padding:8px;border:1px solid #65cbd5;border-radius:6px';const input=document.createElement('input');input.type='number';input.min='1';input.max=String(max);input.value='1';input.style.cssText='width:100%;background:#182638;color:#e9faff';const preview=document.createElement('div');const fmt=v=>Object.entries(v).map(([k,n])=>['chance','skillDamage','cooldownReduction'].includes(k)?(n*100).toFixed(2)+'%':n.toFixed(2)).join(' / ');const refresh=()=>{const n=Math.max(1,Math.min(max,Math.floor(Number(input.value)||1)));preview.textContent='Качество '+qualityPercent(item)+'% → '+(qualityPercent(item)+n)+'% · основной стат '+fmt(baseItemStats(item))+' → '+fmt(baseItemStats({...item,qualityPct:qualityPercent(item)+n}))};input.oninput=refresh;const all=document.createElement('button');all.textContent='До максимума';all.onclick=()=>{input.value=String(max);refresh()};const ok=document.createElement('button');ok.textContent='Улучшить · 100%';ok.onclick=()=>{const n=Math.max(1,Math.min(max,Math.floor(Number(input.value)||1)));if(improveQuality(user.name,id,loadout,item,n)){qualityMode=false;$('cityPower').textContent='⚔ БМ '+combatPower(gearStats(stats,loadout));$('cityBag').onclick();[...g.children].find(x=>x.dataset.uid===item.uid)?.click()}};const cancel=document.createElement('button');cancel.textContent='Отмена';cancel.onclick=()=>{qualityMode=false;$('cityBag').onclick()};area.append(preview,input,all,ok,cancel);upgrade.replaceWith(area);refresh()};upgrade.onclick=showUpgrade;if(qualityMode)showUpgrade()}}const own=gearStats(stats,{worn:{[item.slot]:item}});for(const [label,key] of [[id==='mage'?'Магическая атака':'Физическая атака','attack'],['Физическая защита','defense'],['Здоровье','health'],['Сокращение отката','cooldownReduction'],['Урон умений','skillDamage'],['Шанс крита','chance'],['Критический урон','multiplier']]){const value=own[key]-stats[key];if(value){const row=document.createElement('div');row.className='itemStat';const l=document.createElement('span');l.textContent=label;const v=document.createElement('strong');v.textContent='+'+(['chance','skillDamage','cooldownReduction','multiplier'].includes(key)?Math.round(value*100)+'%':Math.round(value));row.append(l,v);panel.append(row)}}
const il=document.createElement('div');il.className='itemComparison';il.textContent='Уровень предмета: '+itemLevel(item);panel.append(il);const current=loadout.worn[item.slot];const comparison=document.createElement('div');comparison.className='itemComparison';comparison.textContent='Сейчас: '+(current?.name||'Пустой слот');panel.append(comparison);const power=document.createElement('div');power.className='itemStat';power.textContent='Изменение БМ';const val=document.createElement('strong');val.style.color=gain>0?'#8ee6a6':gain<0?'#f28e8e':'#c5cbd1';val.textContent=canEquip(id,item,stats.level)?(gain>0?'+':'')+gain:'Недоступно';power.append(val);panel.append(power);const btn=document.createElement('button');btn.className='itemEquip';btn.textContent=itemLevel(item)>stats.level?'Требуется уровень '+itemLevel(item):!canEquip(id,item,stats.level)?'Только '+({staff:'для мага',bow:'для лучника',sword:'для воина'}[item.icon]||'для экипировки'):current?.uid===item.uid?'Надето':'Надеть';btn.disabled=!canEquip(id,item,stats.level)||current?.uid===item.uid;btn.onclick=()=>{equip(user.name,id,loadout,item,stats.level);$('cityPower').textContent='⚔ БМ '+combatPower(gearStats(stats,loadout));$('cityBag').onclick()};panel.append(btn);const affixLabels={passiveHaste:'Пассивка: скорость атаки',passiveVitality:'Пассивка: максимум здоровья',passiveMight:'Пассивка: сила атаки',attack:id==='mage'?'Магическая атака':'Физическая атака',defense:'Физическая защита',health:'Здоровье',chance:'Шанс крита',skillDamage:'Урон умений',cooldownReduction:'Сокращение отката',multiplier:'Критический урон'};for(const [label,affix] of (item.rarity==='unique'?[...(item.chaosStats||[]).map((f,i)=>['Хаос '+(i+1),f]),...(item.chaosBonus||[]).map((f,i)=>['Прорыв '+(i+1),f])]:[['Случайный стат 1',item.randomStat],...(['green','blue','red','gold'].includes(item.rarity)?[['Случайный стат 2',item.randomStat2]]:[]),...(['blue','red','gold'].includes(item.rarity)?[['Случайный стат 3',item.randomStat3]]:[]),...(['red','gold'].includes(item.rarity)?[['Случайный стат 4',item.randomStat4]]:[]),...(item.rarity==='gold'?[['Случайный стат 5',item.randomStat5]]:[['Стат прорыва',item.extraStat]])])){const note=document.createElement('div');note.className='itemComparison';note.style.color=affix?'#9ae3b4':'#a9b5c3';note.textContent=label+': '+(affix?affixLabels[affix.key]+' +'+(['chance','skillDamage','cooldownReduction','multiplier','passiveHaste','passiveVitality','passiveMight'].includes(affix.key)?Number((affixValue(item,affix)*100).toFixed(2))+'%':affixValue(item,affix)):'Закрыт');panel.append(note)}const br=document.createElement('button');br.className='itemEquip';const count=loadout.items.filter(x=>x.icon==='breakthrough'&&(x.rarity||'white')===(item.rarity||'white')).length;br.textContent=(item.extraStat||item.goldBreakthroughDone||item.uniqueBreakthroughDone)?'Прорыв выполнен':'Прорыв ('+count+')';br.disabled=!!item.extraStat||!!item.goldBreakthroughDone||!!item.uniqueBreakthroughDone||!count;br.onclick=()=>{if(!confirm(item.rarity==='unique'?'Потратить уникальный камень? 20% один стат, 5% два, 20% одно умение, 5% два, 50% неудача.':item.rarity==='gold'?'Потратить золотой камень? Шанс: 20% одно умение, 5% два, 75% ни одного. Повтор невозможен.':'Потратить 1 Прорыв '+(item.rarity==='red'?'героического':item.rarity==='blue'?'редкого':item.rarity==='green'?'улучшенного':'белого')+' качества и открыть случайный дополнительный стат?'))return;if(breakthrough(user.name,id,loadout,item)){$('cityPower').textContent='⚔ БМ '+combatPower(gearStats(stats,loadout));$('cityBag').onclick();const cell=[...g.children].find(x=>x.dataset.uid===item.uid);cell?.click()}};panel.append(br);if(item.rarity==='unique'){const p=document.createElement('div');p.className='itemComparison';p.textContent=item.uniqueBreakthroughDone?'Прорыв: '+(item.chaosBonus||[]).length+' статов, '+(item.uniqueSkillCount||0)+' умений':'Хаотический прорыв · одна попытка';panel.append(p)}if(item.rarity==='gold'){const skill=document.createElement('div');skill.className='itemComparison';skill.style.color='#ffd477';skill.textContent=item.goldBreakthroughDone?'Открыто умений: '+(item.goldSkillCount||0)+' / 2 · умения появятся позже':'Прорыв умений: 20% — одно, 5% — два';panel.append(skill)}if(item.rarity==='red'){const skill=document.createElement('div');skill.className='itemComparison';skill.style.color='#ff9b91';skill.textContent=item.heroicSkillUnlocked?'Героический навык открыт · появится в будущем обновлении':item.extraStat?'Героический навык не открыт':'Героический навык · шанс открытия при прорыве 10%';panel.append(skill)}if(item.extraStat){const note=document.createElement('div');note.className='itemComparison';note.style.color='#9ae3b4';note.textContent='Дополнительный стат открыт';panel.append(note)}for(const n of g.children)n.style.outline='';e.style.outline='2px solid #e9c783'}}g.append(e)}o.hidden=false;o.style.display='flex';};
$('bagClose').onclick=()=>{qualityMode=false;dismantleMode=false;const o=$('bagOverlay');o.hidden=true;o.style.display='none';};


// Reuse the live HUD controls on mobile; restore their original positions on desktop.
function installMobileArena(){
 mobileArenaCleanup?.();
 const arena=$('arena'),header=arena.querySelector('header'),skill=$('skillUpgrade');
 const status=document.createElement('div');status.className='mobileArenaStatus';
 const nodes=[$('wave'),$('towerClearStatus'),$('loot')].filter(Boolean);
 const markers=nodes.map(node=>{const marker=document.createComment('arena HUD position');node.before(marker);return [node,marker]});
 let dismissedItem=null,gearObserver=null,skillObserver=null,gearNode=null,skillNode=null;
 const gearKey=toast=>toast?.dataset.signature?.split('|')[0]?.split(':')[0]||null;
 function renderGear(){
  if(!gearNode)return;
  const key=gearKey(gearNode);
  gearNode.classList.toggle('mobileGearDismissed',!!key&&key===dismissedItem);
  if(!gearNode.querySelector('.mobileGearClose')){
   const close=document.createElement('button');close.type='button';close.className='mobileGearClose';close.textContent='×';close.setAttribute('aria-label','Скрыть предложение экипировки');
   close.onclick=()=>{dismissedItem=gearKey(gearNode);renderGear()};
   gearNode.append(close);
  }
 }
 function renderSkills(){
  if(!skill)return;
  const subtitle=skillNode?.querySelector('strong')?.nextElementSibling?.textContent||'';
  const count=skillNode?(Number(subtitle.match(/улучшений:\s*(\d+)/i)?.[1])||1):0;
  if(count){skill.dataset.mobileUpgradeCount=String(count);skill.setAttribute('aria-label','Умения: доступно улучшений '+count)}
  else{delete skill.dataset.mobileUpgradeCount;skill.setAttribute('aria-label','Умения')}
 }
 function watchToasts(){
  const nextGear=$('gearToast'),nextSkill=$('skillUpgradeToast')||$('necroSkillToast');
  if(gearNode!==nextGear){gearObserver?.disconnect();gearNode=nextGear;if(gearNode){gearObserver=new MutationObserver(renderGear);gearObserver.observe(gearNode,{childList:true,attributes:true,attributeFilter:['data-signature']});renderGear()}}
  if(skillNode!==nextSkill){skillObserver?.disconnect();skillNode=nextSkill;if(skillNode){skillObserver=new MutationObserver(renderSkills);skillObserver.observe(skillNode,{childList:true,subtree:true,attributes:true,attributeFilter:['data-signature']})}renderSkills()}
 }
 function layout(){
  arena.classList.toggle('mobileArena',mobileArenaQuery.matches);
  if(mobileArenaQuery.matches){header.append(status);nodes.forEach(node=>status.append(node))}
  else{markers.forEach(([node,marker])=>marker.after(node));status.remove()}
 }
 const observer=new MutationObserver(watchToasts);observer.observe(document.body,{childList:true});
 mobileArenaQuery.addEventListener('change',layout);layout();watchToasts();
 mobileArenaCleanup=()=>{observer.disconnect();gearObserver?.disconnect();skillObserver?.disconnect();mobileArenaQuery.removeEventListener('change',layout);markers.forEach(([node,marker])=>{marker.after(node);marker.remove()});status.remove();arena.classList.remove('mobileArena')};
}
function showMobileTowerResult(floor,needed,start){
 const arena=$('arena'),panel=document.createElement('section');panel.id='mobileTowerResult';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','mobileTowerResultTitle');
 const end=battle.snapshot(),totalXP=s=>(Number(s.xp)||0)+95*(Math.max(1,Number(s.level)||1)-1)*Math.max(1,Number(s.level)||1)/2;
 const amount=n=>Math.max(0,Math.round(n)).toLocaleString('ru-RU');
 const gold=Number(end.gold||0)-Number(start.gold||0);
 panel.innerHTML='<div class="mobileTowerCard"><span class="mobileTowerSeal" aria-hidden="true">✦</span><h2 id="mobileTowerResultTitle">Испытание пройдено</h2><p>Этаж '+floor+' · '+needed+' / '+needed+' противников</p><div class="mobileTowerRewards"><div><span>◈ Опыт</span><strong>+'+amount(totalXP(end)-totalXP(start))+'</strong></div><div><span>● Золото (баланс)</span><strong>'+(gold>=0?'+':'−')+amount(Math.abs(gold))+'</strong></div></div><button type="button">Вернуться в город</button></div>';
 panel.querySelector('button').onclick=leave;arena.append(panel);
 // These are the gains at victory, not an additional reward.
}
function setupArenaMenu(){
 const h=$('arena').querySelector('h1'),row=document.createElement('div');row.className='arenaQuickMenu';h.before(row);row.append(h);
 const icons=[['details','cityDetails','Персонаж'],['bag','cityBag','Инвентарь'],['skills','citySkills','Умения'],['quests','cityQuests','Задания']];
 for(const [key,source,label] of icons){
  const b=key==='details'?$('details'):key==='skills'?$('skillUpgrade'):document.createElement('button');
  b.type='button';b.className='arenaQuickIcon';b.title=label;b.setAttribute('aria-label',label);
  const svg=document.querySelector('#'+source+' svg')?.cloneNode(true);
  if(svg){svg.setAttribute('width','25');svg.setAttribute('height','25');b.replaceChildren(svg)}else b.textContent=label;
  row.append(b);
  if(key==='bag')b.onclick=()=>$('cityBag').click();
  if(key==='quests')b.onclick=()=>{const q=$('cityQuests');if(q?.onclick)q.onclick();else q?.click()};
 }
}
