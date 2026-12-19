import {gear,icon,qualityPercent,exchangeAvailable,exchangeOdds,exchangeGear,exchangeRarities,exchangeItemLevel} from './equipment.js?v=20';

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
 filter.onchange=render;
 submit.onclick=()=>{
  if(busy||chosen.length!==6)return;
  if(!confirm('Обменять эти 6 предметов? Они исчезнут безвозвратно.'))return;
  busy=true;submit.disabled=true;
  const reward=exchangeGear(nick,id,chosen);
  loadout=gear(nick,id);busy=false;
  result.hidden=false;result.replaceChildren();
  if(reward){chosen=[];result.classList.remove('error');result.style.setProperty('--rarity',colors[rank(reward)]);const art=icon(reward,id),msg=make('div');msg.append(make('small',null,'Получено · '+labels[rank(reward)]),make('strong',null,reward.name),make('small',null,'Ур. '+(reward.minLevel||1)+' · В инвентаре'));result.append(art,msg)}
  else{result.classList.add('error');result.textContent='Не удалось провести обмен. Предметы не списаны. Проверь инвентарь.'}
  render();
 };
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 render();dialog.showModal();
}
