// Chapter III: Caer Veyl is its own saved town, not a reskin of Waldheim.
const caerPlaces=[
 ['Восточные врата','Рейнар','Гарнизон','gate'],
 ['Горнило','Дагран','Кузница','forge'],
 ['Обсерватория','Илария','Архив звёзд','archive'],
 ['Алхимическая башня','Нерис','Алхимия','alchemy'],
 ['Торговые ряды','Астрид','Торговые ряды','market']
];
const caerTasks=[
 {title:'Врата северной столицы',npc:'Восточные врата',who:'Рейнар',xp:30,gold:40,lore:'«Твоя печать… Значит, Первое Пламя ещё живо. Добро пожаловать в Каэр-Вейл, наследник. Триста лет мы охраняем перевал и следим за северным небом. Недавно звёзды начали исчезать — одна за другой. Илария следит за ними из обсерватории. Найди её. Пусть она увидит твою печать».'},
 {title:'Звёзды без света',npc:'Обсерватория',who:'Илария',xp:30,gold:30,lore:'«Я ждала кого-то с такой печатью. Смотри: северное созвездие погасло. Его звёзды связаны с древними путями магии. Вчера исчез последний свет на дороге к Серым высотам. Значит, колокол уже пробудился. Оставайся в городе, пока мы собираем сведения. Познакомься с Даграном, Нерис и Астрид — тебе предстоит дальняя дорога».'}
];
function enterCaerVeyl(){
 if(!town||town.quest<22||!town.flameLesson||townProgress().level<10){panel('Аэлира · Дорога на восток','«Сначала закончи обучение и прими клятву. Только после этого откроется дорога в Каэр-Вейл».');return}
 town.location='caer-veyl';town.caerQuest??=0;town.fireReturn=true;keepTown();home();
}
function leaveCaerVeyl(){
 town.location='waldheim';town.fireReturn=true;keepTown();home();
}
function caerQuestStage(){return Math.max(0,Math.min(caerTasks.length,Math.floor(Number(town.caerQuest)||0)))}
function caerJournal(){
 const q=caerQuestStage(),task=caerTasks[q];
 if(task)panel(task.who+' · Журнал заданий','<strong>'+task.title+'</strong><p>Поговори: '+task.who+' · '+task.npc+'.</p>'+noviceRewardBox(task),'Найти жителя',()=>caerTalk(task.npc));
 else panel('Илария · Архив звёзд','«Знакомство с Каэр-Вейлом завершено. Мы изучаем путь к Серым высотам. Пока ты можешь осмотреть город и поговорить с его жителями».','Продолжить',()=>{});
}
function caerTalk(place){
 const q=caerQuestStage(),task=caerTasks[q];
 if(task?.npc===place){
  panel(task.who+' · '+task.title,task.lore+'<br><br>'+noviceRewardBox(task),'Получить награду',()=>{
   if(caerQuestStage()!==q||town.location!=='caer-veyl')return;
   town.caerQuest=q+1;town.gold+=task.gold;gainTownXP(task.xp);keepTown();home();
   panel(task.who+' · Задание выполнено',rewardCard(task,{claimed:true})+'<p>'+(caerTasks[q+1]?'Следующее задание: '+caerTasks[q+1].title+'.':'Ты познакомился с северной столицей.')+'</p>','Продолжить',()=>{});
  });return;
 }
 if(place==='Торговые ряды'){openBotMarket();return}
 const lore={
 'Восточные врата':['Рейнар · Гарнизон','«Восточная дорога свяжет нас с Вальдхеймом. Наши дозорные ищут безопасный проход к Серым высотам».','Вернуться в Вальдхейм',leaveCaerVeyl],
 'Обсерватория':['Илария · Архив звёзд',q===0?'«Сначала познакомься с Рейнаром. Он знает, почему ты здесь».':'«Я читаю записи хранителей звёзд. В них есть упоминание о чёрном колоколе и древнем разломе. Следи за новостями архива».'],
 'Горнило':['Дагран · Кузница лунной стали','«В Вальдхейме куют железо, здесь — лунную сталь. Она хранит тепло даже в северных снегах. Из неё создают лучшие клинки и проводники пламени. Когда добудешь руду, поговорим о работе».'],
 'Алхимическая башня':['Нерис · Алхимическая башня','«Корни, кристаллы, пепел — у каждого вещества свой голос. Я изучаю эликсиры, которые могут навсегда усилить характеристики. Для них нужны редкие ингредиенты. Пока я восстанавливаю формулу».'],
 'Торговые ряды':['Астрид · Караванный двор','«Я вожу товары от Вальдхейма до ледяных перевалов. Сейчас караван задерживается: дорога стала опасной. Когда она откроется, здесь можно будет найти всё, что ты ищешь».']
 };
 const data=lore[place];if(data)panel(...data);
}
function renderCaerVeyl(){
 world.classList.add('city','caer-veyl');world.classList.remove('fire-sanctum','temple');
 if(!world.style.getPropertyValue('--caer-city-art'))world.style.setProperty('--caer-city-art','url("'+paintCaerVeyl()+'")');
 chapter.textContent='Каэр-Вейл';const d=document.createElement('div');d.id='district';d.className='caerDistrict';world.append(d);
 const q=caerQuestStage(),task=caerTasks[q];
 d.innerHTML='<div id="purse">'+goldCoinIcon+'<span>'+town.gold+' золота</span></div><button id="task" type="button">'+(task?task.title+'<small>'+task.who+' · '+task.npc+'</small>':'Знакомство завершено<small>Архив звёзд</small>')+'</button><div class="caerNPCs"></div><div class="caerTitle"><small>СЕВЕРНАЯ ЦИТАДЕЛЬ</small><strong>Каэр-Вейл</strong></div><div id="belt"></div><div id="xp"><span></span></div>';
 const area=d.querySelector('.caerNPCs');
 caerPlaces.forEach(([place,name,role,pos])=>{
  const b=document.createElement('button');b.className='caerNpc caer-'+pos+(task?.npc===place?' activeQuest':'');
  b.style.setProperty('--npc',residents[place][2]);
  b.innerHTML='<span class="caerPortrait">'+cameo(place)+'</span><span class="caerIdentity"><strong>'+name+'</strong><small>'+role+'</small></span>'+(task?.npc===place?'<span class="caerQuestMark">!</span>':'');
  b.title=residents[place][1];b.onclick=()=>{play(488,.2);caerTalk(place)};area.append(b)
 });
 d.querySelector('#task').onclick=caerJournal;
 const belt=d.querySelector('#belt');
 [['Герой',()=>showHero()],['Инвентарь',()=>bag()],['Охотничьи земли',openHuntingLands],['Вальдхейм',leaveCaerVeyl]].forEach(([name,fn])=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;belt.append(b)});
 refreshTownProgress();
}
// Original hand-painted-style backdrop drawn in the game, once per session. No external assets.
function paintCaerVeyl(){
 const art=document.createElement('canvas');art.width=1600;art.height=1000;const g=art.getContext('2d');
 const w=1600,h=1000;let seed=23081;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 const rect=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 function poly(points,col,stroke=null,sw=1){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
 function grad(x,y,x2,y2,colors){const z=g.createLinearGradient(x,y,x2,y2);colors.forEach(([p,col])=>z.addColorStop(p,col));return z}
 function radial(x,y,r,colors){const z=g.createRadialGradient(x,y,0,x,y,r);colors.forEach(([p,col])=>z.addColorStop(p,col));g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)}
 function arch(x,y,a,b,col){g.beginPath();g.moveTo(x,y+b);g.lineTo(x,y+a*.5);g.quadraticCurveTo(x,y+a*.2,x+a*.5,y-a*.1);g.quadraticCurveTo(x+a,y+a*.2,x+a,y+a*.5);g.lineTo(x+a,y+b);g.closePath();g.fillStyle=col;g.fill()}
 function stone(x,y,a,b,tone,rows=15){rect(x,y,a,b,grad(x,y,x+a,y+b,[[0,tone],[1,'#17252e']]));g.save();g.beginPath();g.rect(x,y,a,b);g.clip();for(let row=0;row<rows;row++){let yy=y+row*b/rows,colH=b/rows;const count=Math.max(2,Math.round(a/38));for(let j=-1;j<=count;j++){let xx=x+(j+(row%2)*.5)*a/count;rect(xx+1,yy+1,a/count-2,colH-2,'rgba(124,153,160,'+(rnd()*.105)+')');rect(xx,yy+colH-1,a/count,1,'#101c2888')}}g.restore()}
 function windowAt(x,y,a,b){arch(x-3,y-4,a+6,b+8,'#14232b');arch(x,y,a,b,grad(x,y,x,y+b,[[0,'#eac38b'],[.48,'#c67c43'],[1,'#463b34']]));rect(x+a*.45,y+a*.5,a*.11,b-a*.4,'#57422d');rect(x,y+b*.64,a,2,'#57422d')}
 function tower(x,y,a,b,roof,front='#506777'){
  const side=a*.25;poly([[x+a,y],[x+a+side,y+side*.55],[x+a+side,y+b],[x+a,y+b]],'#22333e');
  stone(x,y,a,b,front,Math.floor(b/21));rect(x-5,y+b*.76,a+10,8,'#91a1aa66');
  poly([[x-13,y+7],[x+a*.45,y-roof],[x+a+side+10,y+8]],grad(x,y-roof,x+a,y+10,[[0,'#99b0b7'],[.3,'#3c5263'],[1,'#142531']]),'#182c37',2);
  rect(x+a*.45,y-roof-15,2,16,'#8297a3');
  for(let k=0;k<Math.floor(b/70);k++){windowAt(x+a*.34,y+30+k*67,a*.27,28)}
 }
 rect(0,0,w,h,grad(0,0,0,670,[[0,'#102231'],[.42,'#41697c'],[.76,'#83949d'],[1,'#3b4c55']]));
 radial(1160,160,180,[[0,'#e0eddfbb'],[.25,'#98bfcc66'],[1,'#9bc5d200']]);
 g.beginPath();g.arc(1160,160,49,0,Math.PI*2);g.fillStyle='#dce6d7';g.fill();
 for(let k=0;k<140;k++){rect(rnd()*w,rnd()*290,1+rnd()*1.5,1+rnd()*1.5,'rgba(216,231,220,'+(rnd()*.55)+')')}
 for(let j=0;j<4;j++){
  let pts=[[0,590]];for(let x=-100;x<w+150;x+=100){let y=190+j*65+rnd()*150+(1-Math.abs(x-800)/800)*90;pts.push([x,y])}pts.push([w,650],[0,650]);
  poly(pts,['#5c7e8d','#3c596b','#304b5a','#213a45'][j])
 }
 for(let j=0;j<18;j++){let x=j*103-50+rnd()*50,a=38+rnd()*78,b=100+rnd()*160;tower(x,510-b,a,b,30+rnd()*65,'#425a66')}
 radial(800,460,550,[[0,'#b3ccd23a'],[1,'#8eaecc00']]);
 // Fortified ramparts and the silver observatory behind the plaza.
 stone(190,420,1220,170,'#526b77',8);
 for(let x=195;x<1410;x+=42){rect(x,406,22,18,'#506b77');rect(x,406,22,3,'#91a9b1')}
 arch(660,414,280,180,'#162633');arch(695,445,210,149,'#101b21');
 for(let k=0;k<8;k++){rect(697+k*30,480,3,121,'#485760')}
 tower(495,255,145,350,145,'#68828b');tower(950,245,134,365,155,'#627c87');
 tower(100,320,180,300,120,'#60737c');tower(1300,305,180,315,115,'#55707c');
 // Stately cathedral/observatory and high rose-window.
 stone(688,272,224,168,'#738990',10);
 poly([[668,280],[800,167],[933,280]],'#213d4f','#63818c',3);
 radial(800,292,75,[[0,'#8ee9ff66'],[1,'#73c9ef00']]);
 g.beginPath();g.arc(800,302,34,0,Math.PI*2);g.fillStyle='#205d7c';g.fill();g.strokeStyle='#bad7d8';g.lineWidth=5;g.stroke();
 for(let j=0;j<8;j++){let a=j*Math.PI/4;g.beginPath();g.moveTo(800,302);g.lineTo(800+Math.cos(a)*32,302+Math.sin(a)*32);g.strokeStyle='#b3e5e7';g.lineWidth=1.5;g.stroke()}
 // Buildings enclose the foreground, leaving an open plaza.
 function house(x,y,a,b,roof,side){stone(x,y,a,b,'#61727a',Math.floor(b/24));poly([[x-12,y],[x+a*.55,y-roof],[x+a+16,y]],grad(x,y-roof,x+a,y,[[0,'#677d86'],[.6,'#34434b'],[1,'#202c35']]),'#39505b',2);for(let z=0;z<3;z++)windowAt(x+a*(.12+z*.28),y+b*.2,a*.16,50);arch(x+a*.4,y+b*.65,a*.25,b*.36,'#19292f');poly([[x+a,y],[x+a+side,y+side*.34],[x+a+side,y+b],[x+a,y+b]],'#293e49')}
 house(-30,495,295,199,95,35);house(1350,490,290,211,115,35);
 house(270,540,190,154,72,20);house(1140,530,190,164,75,20);
 // Stone plaza: perspective-sorted paving with soft reflected light.
 poly([[470,588],[1130,588],[1600,1000],[0,1000]],grad(0,585,0,1000,[[0,'#61747b'],[.45,'#465761'],[1,'#27353c']]));
 for(let y=595;y<h;){let depth=(y-590)/410,row=10+depth*31,step=28+depth*93,off=(Math.floor(y/row)%2)*step*.5;for(let x=-step;x<w;x+=step){let xx=x+off;poly([[xx,y],[xx+step-2,y],[xx+step-2+depth*3,y+row-2],[xx-depth*3,y+row-2]],'rgba(135,156,158,'+(.025+rnd()*.13)+')','#17283166',.9)}y+=row}
 // Warm pools of lamplight, brazier glow and distant fog; no moving background work.
 [[120,660],[380,610],[1220,610],[1480,660]].forEach(([x,y])=>{
  radial(x,y+40,105,[[0,'#efbd693e'],[1,'#e5a74c00']]);rect(x-3,y-80,6,80,'#18242d');rect(x-8,y-81,16,5,'#a98251');rect(x-6,y-97,12,17,'#ffc477');radial(x,y-90,36,[[0,'#fff2aeaa'],[.3,'#f9b74955'],[1,'#f59f3800']]);
 });
 // Crystal fountain, the city's visual landmark.
 g.fillStyle='#1e313a';g.beginPath();g.ellipse(800,665,124,33,0,0,Math.PI*2);g.fill();
 g.strokeStyle='#819caa';g.lineWidth=8;g.stroke();g.beginPath();g.ellipse(800,657,111,23,0,0,Math.PI*2);g.fillStyle='#3c8795';g.fill();
 radial(800,628,125,[[0,'#73d8ff75'],[.35,'#50c2e952'],[1,'#6eceff00']]);
 poly([[800,533],[834,598],[800,650],[766,598]],grad(766,566,835,630,[[0,'#d4f9ff'],[.45,'#4baacb'],[1,'#24688f']]),'#b2e7ff',2);
 poly([[800,533],[805,600],[800,650],[766,598]],'#82dcee78');
 // Haze and edge vignette unify the hand-painted geometry.
 radial(800,505,740,[[0,'#d8e4da00'],[.7,'#172e4109'],[1,'#070d19a0']]);
 rect(0,0,w,h,grad(0,0,0,h,[[0,'#07101c48'],[.3,'#0a172200'],[.65,'#0b182300'],[1,'#05090f78']]));
 return art.toDataURL('image/webp',.9);
}


function openBotMarket(){
 if(!town)return;
 town.diamonds??=100;
 town.market??={lots:[],sold:[],bought:[]};
 const m=town.market;
 m.lots??=[];m.sold??=[];m.bought??=[];
 let tab='buy',query='',rarity='all',sort='asc',notice='';
 function settle(){
  for(const l of m.lots.filter(l=>l.until<=Date.now())){
   m.sold.push({...l,claimed:false});
  }
  m.lots=m.lots.filter(l=>l.until>Date.now());
  keepTown();
 }
 settle();
 function render(){
  if(info.open)info.close();
  panel('Астрид · Рынок','<div id="botMarket"></div>');
  const root=content.querySelector('#botMarket');
  root.style.cssText='display:grid;gap:8px;text-align:left;font:14px Arial,sans-serif';
  function el(tag,txt,parent=root){const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e}
  function btn(txt,fn,parent=root){const b=el('button',txt,parent);b.type='button';b.style.cssText='float:none;padding:7px;margin:2px';b.onclick=fn;return b}
  el('strong','💎 '+town.diamonds+' алмазов  ·  🪙 '+town.gold+' золота');
  el('small','Тестовый рынок ботов · продажа 5% · выставление 2% золотом (округление вверх)');
  const tabs=el('div','');for(const [key,label] of [['buy','Купить'],['sell','Продать'],['mine','Мои лоты / выручка']]){const b=btn(label,()=>{tab=key;notice='';settle();render()},tabs);b.disabled=tab===key}
  if(notice)el('p',notice);
  const list=el('div','');list.style.cssText='max-height:36vh;overflow:auto;display:grid;gap:6px';
  function row(id,detail){const x=itemData(id),box=el('div','',list);box.style.cssText='display:flex;align-items:center;gap:8px;border:1px solid #a88a5966;padding:6px;border-radius:7px';const art=el('span','',box);art.style.cssText='width:38px;height:38px;flex:0 0 38px';art.innerHTML=symbolFor(x.slot,id);const desc=el('div','',box);desc.style.flex='1';el('strong',x.name,desc);el('div',detail,desc);return box}
  function confirmTrade(title,details,action){
   const overlay=el('div','');overlay.style.cssText='position:fixed;inset:0;z-index:999;background:#05080de8;display:grid;place-items:center;padding:16px';
   const card=el('div','',overlay);card.style.cssText='width:min(100%,340px);padding:18px;border:1px solid #c4a36a;border-radius:12px;background:#182128;display:grid;gap:10px;box-shadow:0 12px 50px #000';
   el('strong',title,card);for(const line of details)el('div',line,card);
   const buttons=el('div','',card);btn('Отмена',()=>overlay.remove(),buttons);btn('Подтвердить',()=>{overlay.remove();action()},buttons);
  }
  function refresh(msg){notice=msg;keepTown();render()}
  if(tab==='buy'){
   const search=el('input','');search.placeholder='Поиск предмета';search.value=query;search.style.width='100%';root.insertBefore(search,list);search.onchange=()=>{query=search.value;render()};
   const controls=el('div','');root.insertBefore(controls,list);
   for(const [key,label] of [['all','Все'],['0','Обычные'],['1','Необычные'],['2','Редкие'],['3','Героические']])btn(label,()=>{rarity=key;render()},controls).disabled=rarity===key;
   btn(sort==='asc'?'Цена ↑':'Цена ↓',()=>{sort=sort==='asc'?'desc':'asc';render()},controls);
   const bots=['Рейвен','Мираэль','Торн','Вельд'];
   const offers=Array.from({length:24},(_,id)=>({id,price:Math.max(10,Math.ceil(itemData(id).cost/2))})).filter(l=>!m.bought.includes(l.id)&&!town.pack.includes(l.id)&&!m.lots.some(a=>a.id===l.id)&&itemData(l.id).name.toLowerCase().includes(query.toLowerCase())&&(rarity==='all'||String(itemData(l.id).rarity)===rarity)).sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);
   for(const l of offers){const b=row(l.id,bots[l.id%4]+' · 💎 '+l.price);btn('Купить',()=>{if(town.diamonds<l.price||town.pack.length>=60||town.pack.includes(l.id)||m.bought.includes(l.id))return refresh('Недостаточно алмазов или места.');confirmTrade('Подтверждение покупки',[itemData(l.id).name,'Стоимость: 💎 '+l.price,'Остаток: 💎 '+(town.diamonds-l.price)],()=>{if(town.diamonds<l.price||town.pack.length>=60||town.pack.includes(l.id)||m.bought.includes(l.id))return refresh('Покупка недоступна.');town.diamonds-=l.price;town.pack.push(l.id);m.bought.push(l.id);refresh('Предмет куплен.');});},b)}
   if(!offers.length)el('p','Нет подходящих лотов.',list);
  }else if(tab==='sell'){
   for(const id of town.pack.filter(id=>town.worn[itemData(id).slot]!==id)){
    const b=row(id,'Цена в алмазах');const p=el('input','',b);p.type='number';p.min='10';p.max='100000';p.value=String(Math.max(10,Math.ceil(itemData(id).cost/2)));p.style.width='65px';
    btn('Продать',()=>{const price=Number(p.value),fee=Math.ceil(price*.02);if(!Number.isSafeInteger(price)||price<10||price>100000||town.gold<fee||!town.pack.includes(id)||town.worn[itemData(id).slot]===id)return refresh('Проверь цену, золото и экипировку.');confirmTrade('Подтверждение выставления',[itemData(id).name,'Цена: 💎 '+price,'Комиссия продажи: 💎 '+(price-Math.floor(price*.95)),'Вы получите: 💎 '+Math.floor(price*.95),'Сбор за выставление: 🪙 '+fee,'Остаток золота: 🪙 '+(town.gold-fee)],()=>{if(town.gold<fee||!town.pack.includes(id)||town.worn[itemData(id).slot]===id)return refresh('Выставление недоступно.');town.gold-=fee;town.pack=town.pack.filter(x=>x!==id);m.lots.push({id,price,until:Date.now()+60000});refresh('Лот выставлен. Сбор: '+fee+' золота.');});},b);
   }
   if(!list.children.length)el('p','Нет свободных предметов.',list);
  }else{
   for(const l of m.lots){const b=row(l.id,'💎 '+l.price+' · ожидает покупателя');btn('Снять',()=>{if(town.pack.length>=60||town.pack.includes(l.id))return refresh('Освободи место в инвентаре.');m.lots=m.lots.filter(x=>x!==l);town.pack.push(l.id);refresh('Лот снят.');},b)}
   const pending=m.sold.filter(l=>l.claimed===false);
   const total=pending.reduce((sum,l)=>sum+Math.floor(l.price*.95),0);
   if(total)btn('Забрать всю выручку · 💎 '+total,()=>{const unpaid=m.sold.filter(l=>l.claimed===false);for(const l of unpaid){l.claimed=true;town.diamonds+=Math.floor(l.price*.95)}refresh('Выручка получена.');});
   for(const l of m.sold.filter(l=>l.claimed===false).concat(m.sold.filter(l=>l.claimed!==false).slice(-10).reverse())){
    const amount=Math.floor(l.price*.95),b=row(l.id,l.claimed===false?'Продано · к получению 💎 '+amount:'Продано · получено 💎 '+amount);
    if(l.claimed===false)btn('Забрать',()=>{if(l.claimed!==false)return;l.claimed=true;town.diamonds+=amount;refresh('Получено 💎 '+amount);},b);
   }
   if(!list.children.length)el('p','Лотов пока нет.',list);
   btn('Обновить',()=>{settle();render()});
  }
 }
 render();
}

function openHuntingLands(){
 if(townProgress().level<10){panel('Рейнар · Охотничьи земли','Доступно с 10 уровня.');return}
 if(info.open)info.close();
 panel('Рейнар · Охотничьи земли','<div id="huntingMap"></div>');
 const root=content.querySelector('#huntingMap');
 root.innerHTML='<div style="position:relative;min-height:230px;border:1px solid #88764d;border-radius:12px;overflow:hidden;background:radial-gradient(ellipse at 30% 35%,#45553c,transparent 45%),radial-gradient(ellipse at 75% 70%,#374c40,transparent 45%),linear-gradient(145deg,#142b26,#28382a,#111e1d);padding:16px"><div style="color:#e7d4a2;font-size:11px;letter-spacing:3px">СЕВЕРНЫЕ ЗЕМЛИ</div><h2 style="color:#e7d4a2">Пепельный лес</h2><p>Уровни 10–15</p><p>За стенами Каэр-Вейла лежит древний лес, где пепел Первого Пламени оседает на корнях деревьев.</p><button type="button" id="enterAshForest">Войти в локацию</button></div>';
 root.querySelector('#enterAshForest').onclick=()=>{info.close();renderAshForest()};
}

const ashForestSpots=[
 ['Лесная опушка','Молодые волки',10,11,18,72,'#a7c08b'],
 ['Заросшая тропа','Пепельные волки',11,12,38,48,'#b5b99a'],
 ['Древняя роща','Лесные духи',12,13,65,29,'#8fc6ad'],
 ['Мёртвый овраг','Проклятые звери',13,14,79,57,'#c29b82'],
 ['Логово вожака','Элитные волки',14,15,60,81,'#d8ad72']
];
let ashForestArt;
function paintAshForest(){
 const a=document.createElement('canvas');a.width=1000;a.height=1400;const g=a.getContext('2d');let seed=419;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sky=g.createLinearGradient(0,0,0,1400);sky.addColorStop(0,'#111b23');sky.addColorStop(.42,'#53665e');sky.addColorStop(.75,'#26332e');sky.addColorStop(1,'#0b1417');g.fillStyle=sky;g.fillRect(0,0,1000,1400);
 function glow(x,y,r,col){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(1,'#00000000');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)}
 glow(520,420,500,'#c3d5ad77');glow(580,780,340,'#8b9f7755');
 function tree(x,y,h,w,layer){
 const lean=(rnd()-.5)*h*.24;const bark=g.createLinearGradient(x-w,y,x+w,y);bark.addColorStop(0,layer===0?'#344944':'#080f13');bark.addColorStop(.48,layer===0?'#53665c':'#343b32');bark.addColorStop(1,'#101b1b');
 g.fillStyle=bark;g.beginPath();g.moveTo(x-w,y);g.bezierCurveTo(x-w*.45,y-h*.2,x+lean-w*.4,y-h*.7,x+lean-w*.12,y-h);g.lineTo(x+lean+w*.12,y-h);g.bezierCurveTo(x+lean+w*.5,y-h*.6,x+w*.45,y-h*.2,x+w,y);g.fill();
 for(let j=0;j<7;j++){let yy=y-h*(.35+rnd()*.55),xx=x+lean*(y-yy)/h,dir=j%2?1:-1;g.strokeStyle=layer===0?'#354943':'#17221f';g.lineWidth=w*(.12+rnd()*.15);g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+dir*h*.12,yy-h*.08,xx+dir*h*(.13+rnd()*.18),yy-h*.23);g.stroke();}
 for(let j=0;j<12;j++){let xx=x+lean+(rnd()-.5)*h*.48,yy=y-h+rnd()*h*.35;glow(xx,yy,h*(.08+rnd()*.13),layer===0?'#526d5855':'#142a22aa')}
 }
 for(let l=0;l<3;l++){for(let i=0;i<24;i++){let x=rnd()*1000,y=520+l*220+rnd()*200,h=350+l*210+rnd()*350;tree(x,y,h,7+l*10+rnd()*12,l?1:0)}glow(500,650+l*180,480,'#a4b8a12b')}
 g.beginPath();g.moveTo(330,1400);g.bezierCurveTo(700,1100,290,930,540,690);g.bezierCurveTo(660,560,480,470,520,410);g.bezierCurveTo(470,530,570,620,440,720);g.bezierCurveTo(160,980,510,1130,50,1400);g.closePath();g.fillStyle='#77745a55';g.fill();
 for(let i=0;i<1500;i++){let x=rnd()*1000,y=750+rnd()*650;g.strokeStyle=rnd()<.5?'#75856844':'#0b181a88';g.lineWidth=1+rnd()*2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd()-.5)*12,y-3-rnd()*16);g.stroke()}
 tree(25,1400,1450,65,1);tree(990,1400,1350,85,1);glow(490,810,600,'#a9b5a322');
 const v=g.createRadialGradient(500,700,260,500,700,850);v.addColorStop(0,'#00000000');v.addColorStop(1,'#05090dcc');g.fillStyle=v;g.fillRect(0,0,1000,1400);
 for(let i=0;i<90;i++){let x=rnd()*1000,y=rnd()*1400;glow(x,y,2+rnd()*5,'#e6c38a88')}
 return a.toDataURL();
}
function renderAshForest(){
 sceneTo('home');world.classList.add('city');world.classList.remove('caer-veyl','fire-sanctum','temple');
 chapter.textContent='Пепельный лес';
 const d=document.createElement('div');d.id='district';world.append(d);
 ashForestArt??=paintAshForest();
 d.style.cssText='background:#172820 url("'+ashForestArt+'") center/cover no-repeat;';
 d.innerHTML='<div id="purse">'+goldCoinIcon+'<span>'+town.gold+' золота · 💎 '+(town.diamonds??100)+'</span></div><div id="title">Пепельный лес · 10–15 ур.</div><div id="ashSpots" style="position:absolute;inset:14% 3% 17%;"></div><div id="belt"></div>';
 const area=d.querySelector('#ashSpots');
 for(const [name,mob,min,max,x,y,color] of ashForestSpots){
 const b=document.createElement('button');b.type='button';b.style.cssText='position:absolute;left:'+x+'%;top:'+y+'%;transform:translate(-50%,-50%);width:clamp(78px,19vw,155px);padding:7px 3px;border:1px solid #a68a55;border-radius:4px;background:linear-gradient(145deg,#28302beF,#0b1018f5);color:#eee1c4;box-shadow:inset 0 0 0 2px #12191d,0 5px 22px #000c;line-height:1.2;white-space:normal;font-size:clamp(10px,1.5vw,14px);';
 b.innerHTML='<span style="color:'+color+';font-size:18px">'+(min===12?'♧':min===13?'☠':min===14?'♛':'◆')+'</span><br><strong>'+name+'</strong><br><small>Ур. '+min+'–'+max+'</small>';
 b.onclick=()=>{panel('Рейнар · '+name,'<strong>'+mob+'</strong><p>Рекомендуемый уровень: '+min+'–'+max+'</p><p>Охотничий участок подготовлен. Боевая механика и автоохота будут подключены следующим этапом.</p>')};area.append(b);
 }
 const belt=d.querySelector('#belt');for(const [name,fn] of [['Герой',()=>showHero()],['Инвентарь',()=>bag()],['Каэр-Вейл',()=>home()]]){const b=document.createElement('button');b.textContent=name;b.onclick=fn;belt.append(b)}
}
