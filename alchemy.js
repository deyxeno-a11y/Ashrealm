import {gear,icon,qualityPercent,exchangeAvailable,exchangeOdds,exchangeGear,exchangeRarities,exchangeItemLevel,storeGear,catalog,greenCatalog,blueCatalog,redCatalog,goldCatalog} from './equipment.js?v=24';

const colors=['#d8dce4','#87d99b','#82baff','#f38a88','#f0cf72','#ff9f50'];
const labels=['Обычная','Улучшенная','Редкая','Героическая','Золотая','Уникальная'];
const rank=a=>Math.max(0,exchangeRarities.indexOf(a.rarity||'white'));
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
export function openAlchemy(nick,id){
 document.getElementById('alchemyWindow')?.remove();
 document.getElementById('gearToast')?.remove();
 const dialog=make('dialog','alchemyWindow');dialog.id='alchemyWindow';dialog.setAttribute('aria-labelledby','alchemyTitle');
 const head=make('header','alchemyHead'),title=make('h2',null,'Алхимический обмен');title.id='alchemyTitle';
 const close=make('button','alchemyClose','×');close.type='button';close.setAttribute('aria-label','Закрыть');close.onclick=()=>dialog.close();head.append(title,close);
 const info=make('p','alchemyInfo','Мерид превращает 6 предметов в один случайный. Уровень, редкость и качество (+%) повышают шанс лучшей награды. Золото не требуется.');
 const layout=make('div','alchemyLayout'),left=make('section','alchemySection'),right=make('section','alchemySection');
 const count=make('h3'),slots=make('div','alchemySlots'),chanceTitle=make('h3',null,'Шансы результата'),odds=make('div','alchemyOdds');
 const note=make('p','alchemyInfo','Награда может оказаться ниже редкостью. Вложенные вещи исчезнут.');
 const submit=make('button','alchemySubmit','Обменять 6 предметов');submit.type='button';
 const result=make('div','alchemyResult');result.setAttribute('aria-live','polite');result.hidden=true;
 left.append(count,slots,chanceTitle,odds,note,submit,result);
 const invHead=make('div','alchemyInvHead'),invTitle=make('h3',null,'Доступная экипировка');
 const filter=make('select');filter.setAttribute('aria-label','Фильтр редкости');filter.add(new Option('Все редкости','all'));labels.forEach((label,i)=>filter.add(new Option(label,exchangeRarities[i])));invHead.append(invTitle,filter);
 const inventory=make('div','alchemyInventory'),empty=make('p','alchemyInfo');
 right.append(invHead,make('p','alchemyInfo','Нажми на предмет, чтобы добавить его. Надетые вещи и материалы защищены.'),inventory,empty);
 layout.append(left,right);dialog.append(head,info,layout);document.body.append(dialog);
 let loadout=gear(nick,id),chosen=[],busy=false;
 function tile(item,selected){
  const b=make('button','alchemyTile');b.type='button';b.style.setProperty('--rarity',colors[rank(item)]);b.title=item.name+' · Ур. '+exchangeItemLevel(item);
  const img=icon(item,id);b.append(img);
  const name=make('span','alchemyItemName',item.name);b.append(name);const lv=make('span','alchemyLevel','Ур. '+exchangeItemLevel(item));lv.style.cssText='font:9px system-ui;color:#c6d4d2';b.append(lv);
  const q=qualityPercent(item);if(q)b.append(make('span','alchemyQuality','+'+q+'%'));
  if(selected)b.classList.add('chosen');
  b.setAttribute('aria-pressed',String(selected));
  return b;
 }
 function render(){
  const selectedItems=chosen.map(uid=>loadout.items.find(a=>a.uid===uid)).filter(a=>exchangeAvailable(loadout,a));
  chosen=selectedItems.map(a=>a.uid);count.textContent='Вложение · '+chosen.length+' / 6'+(chosen.length?' · Ср. ур. '+(selectedItems.reduce((n,a)=>n+exchangeItemLevel(a),0)/chosen.length).toFixed(1):'');
  slots.replaceChildren();for(let i=0;i<6;i++){const a=selectedItems[i];if(a){const b=tile(a,true);b.onclick=()=>{chosen=chosen.filter(uid=>uid!==a.uid);render()};slots.append(b)}else slots.append(make('div','alchemyEmptySlot','+'))}
  odds.replaceChildren();exchangeOdds(selectedItems).forEach((p,i)=>{const row=make('div','alchemyOdd');row.style.color=colors[i];row.append(make('span',null,labels[i]),make('strong',null,p.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+'%'));odds.append(row)});
  submit.disabled=chosen.length!==6||busy;
  const visible=loadout.items.filter(a=>exchangeAvailable(loadout,a)&&(filter.value==='all'||(a.rarity||'white')===filter.value)).sort((a,b)=>rank(a)-rank(b)||qualityPercent(a)-qualityPercent(b)||a.name.localeCompare(b.name,'ru'));
  const top=inventory.scrollTop;inventory.replaceChildren();
  for(const a of visible){const active=chosen.includes(a.uid),b=tile(a,active);b.disabled=!active&&chosen.length>=6;b.onclick=()=>{if(active)chosen=chosen.filter(uid=>uid!==a.uid);else if(chosen.length<6)chosen.push(a.uid);render()};inventory.append(b)}
  inventory.scrollTop=top;empty.textContent=visible.length?'':'Нет доступных предметов этой редкости.';
 }

 const fxStyle=document.createElement('style');
 fxStyle.textContent=`@keyframes ashAlchemyOrbit{0%{transform:translate(var(--sx),var(--sy)) rotate(0deg) scale(1);opacity:1}55%{opacity:1;filter:brightness(1.7)}100%{transform:translate(-50%,-50%) rotate(620deg) scale(.07);opacity:0}}@keyframes ashAlchemyCore{0%{transform:translate(-50%,-50%) scale(.1);opacity:0}35%{opacity:1}75%{transform:translate(-50%,-50%) scale(1.4);opacity:1}100%{transform:translate(-50%,-50%) scale(.1);opacity:0}}@keyframes ashAlchemyFlash{0%,35%{opacity:0}52%{opacity:.96}100%{opacity:0}}@keyframes ashAlchemyReveal{0%{opacity:0;transform:translateY(24px) scale(.55);filter:brightness(3)}65%{opacity:1;transform:translateY(-7px) scale(1.09);filter:brightness(1.8)}100%{opacity:1;transform:none;filter:none}}.ashAlchemyCinematic{position:fixed;inset:0;z-index:25000;background:#050c16e8;display:grid;place-items:center;overflow:hidden;pointer-events:auto}.ashAlchemyStage{position:relative;width:min(420px,90vw);height:min(420px,75vh);border:1px solid #a28d584d;border-radius:50%;background:radial-gradient(circle,#6a5a3a5e 0%,#14283988 34%,transparent 70%);box-shadow:0 0 95px #c7a16633,inset 0 0 60px #c6a56e33}.ashAlchemySacrifice{position:absolute;left:50%;top:50%;width:65px;height:65px;display:grid;place-items:center;border:2px solid #d9b779;border-radius:11px;background:#162432;box-shadow:0 0 20px #e8c06e66;animation:ashAlchemyOrbit 1.8s cubic-bezier(.38,.01,.8,.6) both}.ashAlchemySacrifice canvas,.ashAlchemyPrize canvas{width:100%!important;height:100%!important;object-fit:contain}.ashAlchemyCore{position:absolute;left:50%;top:50%;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,#fffbe3,#f6d67d 18%,#ac65d1 48%,transparent 72%);filter:blur(8px);animation:ashAlchemyCore 2.3s ease both}.ashAlchemyFlash{position:absolute;inset:0;background:radial-gradient(circle,#fff,#ffe7a0 23%,#b88cff66 48%,transparent 75%);animation:ashAlchemyFlash 1.9s ease 1.15s both;pointer-events:none}.ashAlchemyPrize{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:112px;height:112px;display:grid;place-items:center;border:3px solid var(--rarity,#f1d088);border-radius:16px;background:radial-gradient(circle,#394d5e,#0c1521);box-shadow:0 0 35px var(--rarity,#f1d088);animation:ashAlchemyReveal .9s ease both}.ashAlchemyCaption{position:absolute;left:5%;right:5%;bottom:10%;text-align:center;color:#fbe5b0;font:22px Georgia;text-shadow:0 2px 10px #000}.ashAlchemySkip{position:absolute;right:20px;top:20px;z-index:3;padding:10px 16px;background:#192a38;color:#ffe3ac;border:1px solid #d2b476;border-radius:8px;cursor:pointer}@media(prefers-reduced-motion:reduce){.ashAlchemySacrifice,.ashAlchemyCore,.ashAlchemyFlash,.ashAlchemyPrize{animation-duration:.01ms!important}}`;
 document.head.append(fxStyle);
 function exchangeAnimation(items,reward,done){
  const overlay=make('div','ashAlchemyCinematic'),stage=make('div','ashAlchemyStage'),caption=make('div','ashAlchemyCaption','Алхимический круг поглощает предметы…'),skip=make('button','ashAlchemySkip','Пропустить');
  const core=make('div','ashAlchemyCore'),flash=make('div','ashAlchemyFlash');
  let finished=false,timers=[];
  function later(fn,ms){timers.push(setTimeout(fn,ms))}
  function finish(){if(finished)return;finished=true;timers.forEach(clearTimeout);overlay.remove();done()}
  skip.onclick=finish;overlay.append(stage,flash,caption,skip);
  items.forEach((item,i)=>{const tile=make('div','ashAlchemySacrifice');const angle=i*Math.PI/3;tile.style.setProperty('--sx',Math.round(Math.cos(angle)*140-32)+'px');tile.style.setProperty('--sy',Math.round(Math.sin(angle)*140-32)+'px');tile.style.animationDelay=(i*.1)+'s';tile.append(icon(item,id));stage.append(tile)});
  stage.append(core);
  later(()=>{caption.textContent='Печать вспыхивает…'},1350);
  later(()=>{if(!reward)return;const prize=make('div','ashAlchemyPrize');prize.style.setProperty('--rarity',colors[rank(reward)]);prize.append(icon(reward,id));stage.append(prize);caption.textContent='✦ '+reward.name+' ✦'},2050);
  later(finish,3550);
  document.body.append(overlay);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)later(finish,200);
 }
 const testGrant=make('button','alchemySubmit','🎁 Получить 60 предметов для теста');testGrant.type='button';testGrant.style.cssText='margin-top:9px;background:linear-gradient(110deg,#384b68,#735b35);border:1px solid #c7a369';
 testGrant.onclick=()=>{
  if(busy)return;
  loadout=gear(nick,id);
  const pools=[catalog(id),greenCatalog(id),blueCatalog(id),redCatalog(id),goldCatalog(id)];
  const available=Math.max(0,120-loadout.items.length),amount=Math.min(60,available);
  if(!amount){result.hidden=false;result.textContent='Инвентарь заполнен. Освободи место для тестовых предметов.';return}
  const stamp=Date.now();
  for(let i=0;i<amount;i++){
   const pool=pools[Math.floor(i/12)%pools.length],base=pool[i%pool.length];
   loadout.items.push({...base,uid:'alchemy-test-'+stamp+'-'+i+'-'+Math.random().toString(36).slice(2,7),quality:1+(i%5)*3});
  }
  storeGear(nick,id,loadout);chosen=[];render();
  result.hidden=false;result.classList.remove('error');result.textContent='✓ Добавлено '+amount+' тестовых предметов разной редкости. Выбирай любые шесть для обмена.';
 };
 left.append(testGrant);
 filter.onchange=render;
 submit.onclick=()=>{
  if(busy||chosen.length!==6)return;
  if(!confirm('Обменять эти 6 предметов? Они исчезнут безвозвратно.'))return;
  busy=true;submit.disabled=true;
  const consumed=chosen.map(uid=>loadout.items.find(a=>a.uid===uid)).filter(Boolean);
  const reward=exchangeGear(nick,id,chosen);
  loadout=gear(nick,id);
  const showResult=()=>{busy=false;result.hidden=false;result.replaceChildren();
  if(reward){chosen=[];result.classList.remove('error');result.style.setProperty('--rarity',colors[rank(reward)]);const art=icon(reward,id),msg=make('div');msg.append(make('small',null,'Получено · '+labels[rank(reward)]),make('strong',null,reward.name),make('small',null,'Ур. '+(reward.minLevel||1)+' · В инвентаре'));result.append(art,msg)}
  else{result.classList.add('error');result.textContent='Не удалось провести обмен. Предметы не списаны. Проверь инвентарь.'}
  render();};
  if(reward)exchangeAnimation(consumed,reward,showResult);else showResult();
 };
 dialog.addEventListener('close',()=>{dialog.remove();fxStyle.remove()},{once:true});
 render();dialog.showModal();
}
