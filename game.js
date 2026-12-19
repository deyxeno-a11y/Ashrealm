const ACCOUNT_RPC='https://nizbpetjrupbiguovhnn.supabase.co/rest/v1/rpc/';
const ACCOUNT_KEY='sb_publishable_IZyQwP0YNjK74C90I0kx2A_rsrmaORI';
import {attributes,showSheet,setCharacterPortraitFactory} from './attributes.js';
import {startCity} from './city.js?v=20261219-city1';
import mage from './mage.js?v=20261219-city1';
import archer from './archer.js?v=20261219-city1';
import warrior from './warrior.js?v=20261219-city1';
const $=id=>document.getElementById(id),classes={mage,archer,warrior};
const labels={mage:'Маг',archer:'Лучник',warrior:'Воин'};
const specs={mage:'Цепная молния  ·  Три метеора  ·  Стужа',archer:'Веер стрел  ·  Дождь стрел  ·  Пробой',warrior:'Вихрь клинков  ·  Раскол земли  ·  Берсерк'};
const cards=[...document.querySelectorAll('.card')];
let selected='mage',creating=true,user=null,battle=null,busy=false,pending=null,last='',active='',timer,serverReady=false;
const key='ash.arena.session.v1';
const rememberedKey='ash.arena.remembered.v1';
const monitor=document.createElement('div');
monitor.id='ash-performance';
monitor.setAttribute('aria-label','Производительность игры');
monitor.style.cssText='position:fixed;top:12px;right:12px;z-index:9999;display:none;pointer-events:none;background:rgba(9,16,28,.82);border:1px solid rgba(232,190,112,.4);border-radius:9px;padding:7px 11px;color:#e8d9b8;font:600 12px/1.5 system-ui,sans-serif;box-shadow:0 4px 18px #0006;backdrop-filter:blur(5px);font-variant-numeric:tabular-nums';
monitor.innerHTML='<span id="ash-fps">FPS: —</span> &nbsp; <span id="ash-ping">Пинг: —</span>';
document.body.append(monitor);
let pingMs=null,frames=0,frameStart=performance.now();
function performanceTick(now){
 frames++;
 if(now-frameStart>=1000){
  const fps=Math.round(frames*1000/(now-frameStart));
  monitor.querySelector('#ash-fps').textContent='FPS: '+fps;
  monitor.querySelector('#ash-ping').textContent='Пинг: '+(pingMs===null?'—':pingMs+' мс');
  frames=0;frameStart=now;
 }
 requestAnimationFrame(performanceTick);
}
requestAnimationFrame(performanceTick);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
function write(k,v){try{if(v)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k)}catch{}}
const localKey=()=>key+'.'+user.name.toLowerCase()+'.'+active;
const hasHero=id=>Boolean(user?.heroes&&Object.prototype.hasOwnProperty.call(user.heroes,id));
const portraits=cards.map(b=>classes[b.dataset.key](b.querySelector('canvas')));
setCharacterPortraitFactory((id,canvas)=>classes[id](canvas));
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
  b.querySelector('small').textContent=user?h?'Ур. '+(h.level||1)+' · ◆ '+(h.gold||0):'Новый герой':''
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

const prologueLines=[
 'Тысячу лет Печать удерживала Бездну. Сегодня она дала трещину.',
 'Забытое святилище пробуждается. Древние стражи всё ещё охраняют врата.',
 'В сердце храма пульсирует последняя Печать. Она зовёт того, кто сможет её защитить.',
 'За этими вратами начинается твой путь. Хранительница Элира уже ждёт тебя.'
];
let intro=null,city=null,cityState=null;
function introSeen(){return 'ash.arena.prologue.v2.'+user.name.toLowerCase()+'.'+active}
function startIntro(force=false){
 if(!user)return;
 closeCity();active=selected;
 if(!force&&localStorage.getItem(introSeen())==='yes'){openCity();return}
 $('hall').hidden=true;$('prologue').hidden=false;monitor.style.display='none';
 let step=0,alive=true,raf=0,started=performance.now(),stepAt=started;const sceneDuration=14000;
 const canvas=$('prologueCanvas'),ctx=canvas.getContext('2d',{alpha:false});
 function setStep(n){step=n;stepAt=performance.now();$('prologueText').textContent=prologueLines[n];$('prologueStep').textContent=String(n+1).padStart(2,'0')+' / 04';$('prologueNext').textContent=n===3?'Войти в Эшгард ›':'Следующий кадр ›';$('prologueText').style.opacity='0';$('prologueText').style.transform='translateY(10px)';requestAnimationFrame(()=>{if(!alive)return;$('prologueText').style.opacity='1';$('prologueText').style.transform='translateY(0)'})}
 function finish(){
  if(!alive)return;alive=false;cancelAnimationFrame(raf);intro=null;
  localStorage.setItem(introSeen(),'yes');$('prologue').hidden=true;openCity(force?cityState:null)
 }
 $('prologueNext').onclick=()=>step===3?finish():setStep(step+1);
 $('prologueSkip').onclick=finish;
 intro={stop(){alive=false;cancelAnimationFrame(raf);$('prologue').hidden=true}};
 setStep(0);
 function draw(ms){
  if(!alive)return;
  if(ms-stepAt>=sceneDuration){if(step<prologueLines.length-1)setStep(step+1);else{finish();return}}
  const d=Math.min(devicePixelRatio||1,1.6),w=canvas.clientWidth,h=canvas.clientHeight;
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  ctx.setTransform(d,0,0,d,0,0);
  const t=ms*.001,unit=Math.min(w/1000,h/720),X=w/2,Y=h*.52;
  ctx.fillStyle='#061b2c';ctx.fillRect(0,0,w,h);
  const sky=ctx.createRadialGradient(X,Y-110,10,X,Y,Math.max(w,h)*.8);
  sky.addColorStop(0,'#3a8eb6');sky.addColorStop(.34,'#174562');sky.addColorStop(1,'#030d1c');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  ctx.save();
  // Film-like slow push-in and camera drift across the vast sanctuary.
  const shot=step===0?0:step===1?1:step===2?2:3;
  const progress=Math.max(0,Math.min(1,(ms-stepAt)/sceneDuration));
  $('prologueProgress').style.width=((step+progress)/prologueLines.length*100)+'%';
  const zoom=1+shot*.09+progress*.045;
  ctx.translate(X+Math.sin(t*.31)*5,Y+shot*15+Math.sin(t*.2)*3);
  ctx.scale(unit*zoom,unit*zoom);
  const poly=(pts,fill)=>{ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
  const stroke=(pts,color,width)=>{ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()};
  // Cathedral ruins in atmospheric perspective.
  for(let depth=0;depth<5;depth++){
   const z=1-depth*.12,side=190+depth*90,top=-290+depth*24;
   ctx.globalAlpha=.25+depth*.09;
   poly([-side,top,-side+34,top-45,-side+80,top,-side+80,150,-side,150],depth%2?'#162d40':'#0c2235');
   poly([side,top,side-34,top-45,side-80,top,side-80,150,side,150],depth%2?'#162d40':'#0c2235');
   stroke([-side+20,top+30,-side+20,145],'#6092a8',2);
   stroke([side-20,top+30,side-20,145],'#6092a8',2);
  }
  ctx.globalAlpha=1;
  // Back wall and luminous portal.
  poly([-145,-230,145,-230,160,125,-160,125],'#10293d');
  for(let i=0;i<9;i++){let x=-142+i*36;stroke([x,-230,x+12,125],'#35556a',1.5)}
  const pulse=1+.08*Math.sin(t*2.2);
  const aura=ctx.createRadialGradient(0,-28,4,0,-28,150*pulse);
  aura.addColorStop(0,'#c6ffff');aura.addColorStop(.2,'#65e5ffcc');aura.addColorStop(.55,'#217ab188');aura.addColorStop(1,'#15557700');
  ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,-28,150,0,Math.PI*2);ctx.fill();
  for(let i=0;i<6;i++){ctx.save();ctx.translate(0,-28);ctx.rotate(t*(i%2?.13:-.09)+i*.85);ctx.beginPath();ctx.ellipse(0,0,75+i*6,54+i*4,.3,0,Math.PI*2);ctx.strokeStyle=i%2?'#80e7ff66':'#c1f7ff88';ctx.lineWidth=2;ctx.stroke();ctx.restore()}
  const orb=ctx.createRadialGradient(-20,-48,8,0,-28,75);
  orb.addColorStop(0,'#f0ffff');orb.addColorStop(.22,'#a8f7ff');orb.addColorStop(.5,'#1e8fcb');orb.addColorStop(.82,'#0a3c71');orb.addColorStop(1,'#06142e');
  ctx.fillStyle=orb;ctx.beginPath();ctx.arc(0,-28,70*pulse,0,Math.PI*2);ctx.fill();
  // Animated arcs of lightning, radiating from the cracked seal.
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let k=0;k<7;k++){
   const angle=k*Math.PI*2/7+t*.11;
   ctx.beginPath();let x=Math.cos(angle)*62,y=-28+Math.sin(angle)*62;ctx.moveTo(x,y);
   for(let j=1;j<=7;j++){let rr=62+j*9,aa=angle+Math.sin(t*4+k*9+j*3)*.09;ctx.lineTo(Math.cos(aa)*rr, -28+Math.sin(aa)*rr)}
   ctx.strokeStyle=k%2?'#a8f6ff99':'#48bfffaa';ctx.lineWidth=1.5+Math.sin(t*8+k)*.6;ctx.shadowBlur=15;ctx.shadowColor='#5cddff';ctx.stroke();
  }
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(0,-28,69,0,Math.PI*2);ctx.clip();
  for(let i=0;i<17;i++){let yy=-90+i*8;stroke([-90+Math.sin(i*9+t*.3)*45,yy,90+Math.cos(i*7+t*.3)*35,yy+Math.sin(i)*30],'#c4faff88',i%3+1)}
  ctx.restore();
  // Giant guardian statues flanking the sacred approach.
  for(const side of [-1,1]){
   ctx.save();ctx.scale(side,1);
   poly([185,-430,390,-430,415,-270,360,-175,380,250,180,250,202,-170,170,-260],'#071725');
   poly([196,-410,362,-410,382,-265,345,-200,358,226,201,226,219,-200,187,-270],'#142b3a');
   poly([220,-352,332,-352,343,-235,316,-199,318,-55,240,-55,243,-199,213,-235],'#203949');
   poly([235,-332,319,-332,322,-258,302,-236,300,-185,254,-185,252,-236,231,-258],'#0b1d2c');
   poly([222,-171,335,-171,351,-48,327,28,240,28,210,-48],'#203443');
   poly([234,-164,322,-164,333,-55,313,-10,247,-10,223,-55],'#344958');
   poly([254,-240,300,-240,304,-216,288,-204,267,-204,251,-216],'#344858');
   poly([258,-226,296,-226,288,-218,266,-218],'#061624');
   poly([205,-75,241,-95,254,45,226,135,201,112],'#102635');
   poly([321,-95,352,-75,351,112,328,135,305,45],'#102635');
   poly([245,14,310,14,325,230,224,230],'#0a1d2c');
   stroke([209,-268,227,-369,342,-369],'#547387',3);
   stroke([224,-167,243,-143,310,-143,330,-167],'#688092',2);
   ctx.restore();
  }
  // Monumental stone floor, steps, cracks and wet reflections.
  poly([-520,310,520,310,170,110,-170,110],'#0b2436');
  for(let i=0;i<13;i++){let y=115+i*i*1.45;stroke([-175-i*24,y,175+i*24,y],'#5a829077',2+i*.25)}
  for(let i=-7;i<=7;i++){stroke([i*18,115,i*55,320],'#40637855',1.5)}
  for(let i=0;i<14;i++){let x=Math.sin(i*47)*450,y=180+Math.cos(i*13)*120;stroke([x,y,x+18,y+6,x+30,y-3],'#6c9aa566',1)}
  const refl=ctx.createLinearGradient(0,100,0,320);refl.addColorStop(0,'#58d9ff77');refl.addColorStop(1,'#58d9ff00');poly([-15,120,15,120,65,320,-65,320],refl);
  // Tiny lone hero silhouette emphasizes scale.
  ctx.save();ctx.translate(0,125+Math.sin(t*2)*1.5);ctx.fillStyle='#06101c';
  poly([-7,-22,7,-22,10,1,-10,1],'#0b1421');poly([-6,-35,6,-35,8,-22,-8,-22],'#101927');
  ctx.beginPath();ctx.arc(0,-40,7,0,Math.PI*2);ctx.fill();
  stroke([-5,0,-9,20],'#07101a',5);stroke([5,0,9,20],'#07101a',5);
  stroke([10,-18,19,-6,26,-9],'#0b1421',4);stroke([26,-9,31,-28],'#b4d8e1',2);ctx.restore();
  // Floating dust motes and gentle mist.
  for(let i=0;i<72;i++){let x=Math.sin(i*49.7)*480,y=((i*79-t*(7+i%5))%680+680)%680-350;ctx.fillStyle=i%4?'#b1e7ff55':'#ffffff88';ctx.beginPath();ctx.arc(x,y, i%3===0?1.6:.8,0,Math.PI*2);ctx.fill()}
  ctx.restore();
  raf=requestAnimationFrame(draw)
 }
 raf=requestAnimationFrame(draw);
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
 city=startCity({id:active,label:labels[active],nickname:user.name,state,classes,
  onFight:()=>{closeCity();openFight()},
  onExit:()=>{closeCity();cityState=null;$('hall').hidden=false;document.title='AshRealm · Выбор героя';profile();requestAnimationFrame(animate)},
  onReplay:()=>startIntro(true),
  onDetails:()=>showSheet(attributes(active,state.level||1,state.bonus||0),state.xp||0,state.hp)
 });
}
function openFight(){
 closeCity();
 active=selected;const state=cityState||user.heroes?.[active]||{};cityState=null;
 $('hall').hidden=true;$('arena').hidden=false;monitor.style.display='block';
 battle=classes[active](null,state,user.name);
 document.title='AshRealm · '+labels[active];
 $('back').textContent='‹ В город';$('back').onclick=leave;
 last='';save();timer=setInterval(save,12000)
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
 $('back').disabled=true;clearInterval(timer);battle.stop();
 await pending;await save();
 if(last!==JSON.stringify(battle.snapshot())&&!$('message').textContent)$('message').textContent='Нет связи. Прогресс сохранён на устройстве.';
 const finalState=battle.snapshot();
 monitor.style.display='none';battle=null;$('arena').replaceChildren();$('arena').hidden=true;openCity(finalState)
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
 showSheet(attributes(selected,h.level||1,h.bonus||0),h.xp||0,h.hp)
};
$('dismiss').onclick=()=>$('sheet').close();
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').close()};
mode(false);requestAnimationFrame(animate);
const remembered=read(rememberedKey);
if(remembered?.name)$('nick').value=remembered.name;
const cached=read(key);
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
 }catch(e){
  if(e.message==='auth'){
   serverReady=false;write(key,null);user=null;profile();mode(false);
   $('message').textContent='Срок входа истёк. Войди один раз, чтобы продолжить.';
  }else{
   // A temporary server outage must never erase a valid remembered session.
   serverReady=false;$('message').textContent=problem(e)+' Нажми «Повторить подключение».';
   profile();$('retry').hidden=false;
  }
 }finally{lock(false)}
}else{
 mode(false);
 if(remembered?.selected&&Object.hasOwn(classes,remembered.selected))choose(remembered.selected);
}
