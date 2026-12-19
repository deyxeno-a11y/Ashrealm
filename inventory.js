// IDs 0–11 correspond to the original equipment catalogue.
function migratePack(){
 if(Array.isArray(town.pack))return
 town.pack=[];town.worn={};town.scrap=0
 slotNames.forEach((_,i)=>{if(town[gearKey(i)]){town.pack.push(i);if(!town['off'+i])town.worn[i]=i}})
 // Starter items are earned through introductory quests.
 keepTown()
}
function itemData(id){
 let [name,cost,k,n,slot=id,rarity=(id===5||id===9?2:1)]=id<12?gear()[id]:[
 [mage?'Посох ученика':'Клинок ополченца',10,mage?3:2,2,5,0],
 ['Льняная рубаха',8,0,8,1,0],
 ['Перстень путника',14,9,1,8,1],
 ['Плащ изгнанника',18,6,6,11,2]
 ][id-12]
 return {id,name,cost,k,n,slot,rarity,bonus:labels[k]+' +'+n+unit(k)}
}
function purchase(id){
 const {slot,cost}=itemData(id)
 if(town.pack.includes(id)||town.pack.length>=60||town.gold<cost)return
 town.gold-=cost;town.pack.push(id);town.worn[slot]=id;town[gearKey(slot)]=1;keepTown();home()
}
function wear(id){
 const {slot}=itemData(id)
 if(!town.pack.includes(id))return
 if(town.worn[slot]===id)delete town.worn[slot]
 else town.worn[slot]=id
 keepTown();home();play(640)
}
function profileLine(i){
 let line=field('#gearLine'),on=equipped(i),owned=town.pack.includes(i),id=town.worn[i]??i
 let {name,cost,bonus}=itemData(id)
 line.innerHTML='<div><small>'+slotNames[i]+' · '+(on?'Надето':owned?'В сумке':'В продаже')+'</small><h2>'+name+'</h2><span>'+bonus+'</span></div><div><small>'+goldCoinIcon+town.gold+' золота</small><button>Инвентарь</button> <button>'+(on?'Снять':owned?'Надеть':'Купить · '+cost)+'</button></div>'
 let [open,action]=line.querySelectorAll('button')
 open.onclick=()=>{sheet.close();bag(id)}
 action.disabled=!on&&!owned&&(town.gold<cost||town.pack.length>=60)
 action.onclick=()=>{if(on||owned)wear(id);else purchase(id);showHero(i)}
}
const packUI=document.createElement('dialog')
packUI.id='inventory'
packUI.innerHTML='<div class="packHead"><div><small>ВАЛЬДХЕЙМ　 /　 СНАРЯЖЕНИЕ</small><h2>Инвентарь <span id="capacity"></span></h2></div><div id="wallet"></div><button aria-label="Закрыть">×</button></div><div class="tools"><select aria-label="Тип предмета"><option>Все предметы</option><option>Оружие</option><option>Броня</option><option>Украшения</option><option>Надето</option><option>В сумке</option></select><select aria-label="Сортировка"><option>По получению</option><option>По редкости</option><option>По цене</option><option>По названию</option></select><button>Надеть лучшее</button></div><div class="packView"><div id="cells"></div><div id="inspect"></div></div><div class="packFoot"><span role="status"></span><button>Герой ›</button></div>'
document.body.append(packUI)
const boxSel=q=>packUI.querySelector(q)
const [category,sortBy]=packUI.querySelectorAll('select')
const colors=['#ddd6c7','#77da9a','#70bcff','#fa6958','#be88ff','#ffd557']
const rarityNames=['Обычный','Необычный','Редкий','Героический','Легендарный','Мифический']
let chosen
function bag(id){
 category.selectedIndex=sortBy.selectedIndex=0;chosen=id;drawBag()
 if(!packUI.open)packUI.showModal()
}
boxSel('.packHead button').onclick=()=>packUI.close()
boxSel('.packFoot button').onclick=()=>{packUI.close();showHero(chosen==null?5:itemData(chosen).slot)}
category.onchange=sortBy.onchange=()=>drawBag()
boxSel('.tools button').onclick=()=>{
 let before=stats().power
 for(let id of town.pack){
 let test={...town.worn,[itemData(id).slot]:id}
 if(stats(test).power>stats().power)town.worn=test
 }
 keepTown();home();drawBag(stats().power===before?'Лучшее уже надето':'Мощь +'+(stats().power-before))
}
function symbolFor(i,id){
 // Named item illustrations, with slot-specific fallbacks.
 const name=id==null?'':itemData(id).name.toLowerCase();
 if(id===14){
  return '<span class="item-art starter-ring-art" aria-label="Перстень путника"><img src="ring_starter.svg" alt="Перстень путника" loading="lazy"></span>';
 }
 if(id===13){
  return '<span class="item-art gambeson-art" aria-label="Льняная рубаха"><img src="data:image/webp;base64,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" alt="Льняная рубаха" loading="lazy"></span>';
 }
 if(id===12){
  return '<span class="item-art apprentice-staff-art" aria-label="Посох ученика"><svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="staffWood" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#4b2c23"/><stop offset=".45" stop-color="#c38a53"/><stop offset="1" stop-color="#563126"/></linearGradient><radialGradient id="staffCrystal"><stop stop-color="#fffde0"/><stop offset=".38" stop-color="#a8ecff"/><stop offset=".8" stop-color="#388fd3"/><stop offset="1" stop-color="#193f8e"/></radialGradient></defs><g transform="rotate(23 50 60)"><path d="M47 37 Q44 66 47 111 L53 116 Q56 66 53 37Z" fill="url(#staffWood)" stroke="#efc28a" stroke-width="2"/><path d="M47 78 L54 80 M47 86 L54 88 M48 94 L54 96" stroke="#f3d397" stroke-width="2"/><path d="M48 42 Q30 31 35 16 Q39 8 44 14 Q39 25 50 29 Q61 25 56 14 Q64 7 67 18 Q70 33 53 43" fill="#b8874e" stroke="#f4d19b" stroke-width="2.4"/><path d="M50 6 L63 23 L50 43 L37 23Z" fill="url(#staffCrystal)" stroke="#c6f5ff" stroke-width="2.5"/><path d="M50 6 L50 43 L37 23Z" fill="#d9fbff" opacity=".42"/><path d="M50 6 L63 23 L50 43" fill="none" stroke="#f7ffff" stroke-width="1.5"/><circle cx="50" cy="23" r="3.2" fill="#fff"/><path d="M25 19 L28 12 L31 19 L38 22 L31 25 L28 32 L25 25 L18 22Z M70 44 L72 39 L74 44 L79 46 L74 48 L72 53 L70 48 L65 46Z" fill="#ffe5a0"/></g></svg></span>';
 }
 if(/плащ|накидк/.test(name)){
  // Dedicated hooded cloak illustration (no sleeves or breastplate).
  return '<span class="item-art cloak-art" aria-label="Плащ"><svg viewBox="0 0 96 112" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="cloakFabric" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d6ad71"/><stop offset=".43" stop-color="#93643f"/><stop offset="1" stop-color="#49332c"/></linearGradient><linearGradient id="cloakHood" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e4bf87"/><stop offset="1" stop-color="#765039"/></linearGradient></defs><path d="M31 27 Q17 34 15 53 L4 101 Q23 110 45 101 Q65 113 91 101 L78 51 Q75 33 64 27 L49 37Z" fill="url(#cloakFabric)" stroke="#e3bd83" stroke-width="2.5"/><path d="M31 28 Q23 48 16 97 Q31 104 44 99 L47 43Z" fill="#b98a5a" opacity=".65"/><path d="M65 29 Q76 53 83 98 Q68 106 52 100 L49 43Z" fill="#5d4033" opacity=".85"/><path d="M30 29 Q25 11 40 5 Q48 0 57 6 Q72 13 66 30 L54 42 Q49 30 47 29 Q43 34 41 43Z" fill="url(#cloakHood)" stroke="#f0ca91" stroke-width="2.5"/><path d="M39 13 Q48 8 57 14 L60 27 L49 36 L37 27Z" fill="#171923"/><path d="M31 29 Q43 38 48 41 Q57 35 65 29" fill="none" stroke="#f1ce97" stroke-width="3"/><circle cx="48" cy="39" r="4" fill="#e8bd62" stroke="#68451e" stroke-width="1.5"/><path d="M27 49 Q23 73 17 97 M69 49 Q75 74 81 98" stroke="#f0c28a" stroke-width="2" fill="none" opacity=".65"/></svg></span>';
 }
 const named=[
 [/посох|жезл|скипетр/, '🪄'],[/меч|клинок|сабл|кинжал/, '🗡️'],
 [/лук|арбалет/, '🏹'],[/щит/, '🛡️'],[/шлем|шапк|капюшон/, '🪖'],
 [/рубах|доспех|брон|кирас|мант|роб/, '🥋'],[/сапог|ботин/, '🥾'],
 [/перчат|рукавиц/, '🧤'],[/кольц|перстень/, '💍'],[/ожерель|амулет|кулон/, '📿'],
 [/плащ|накидк/, '🧥'],[/пояс|ремень/, '🪢'],[/книг|фолиант/, '📖']
 ];
 const match=named.find(([pattern])=>pattern.test(name));
 const fallback=['🪖','🥋','🧤','🥾','🛡️','🪄','📿','📿','💍','💍','🧥','🧥'];
 const art=match?match[1]:fallback[i]||'💎';
 return '<span class="item-art" aria-hidden="true">'+art+'</span>';
}
function drawBag(message=''){
 let list=town.pack.map(itemData).filter(({slot,id})=>[true,slot===5,slot<5||slot>=10,slot>=6&&slot<=9,town.worn[slot]===id,town.worn[slot]!==id][category.selectedIndex])
 let compare=[null,(a,b)=>b.rarity-a.rarity,(a,b)=>b.cost-a.cost,(a,b)=>a.name.localeCompare(b.name,'ru')][sortBy.selectedIndex]
 if(compare)list.sort(compare)
 if(!list.some(x=>x.id===chosen))chosen=list[0]?.id
 boxSel('#capacity').textContent=town.pack.length+' / 60'
 boxSel('#wallet').innerHTML=''+goldCoinIcon+town.gold+' золота<br><small>Материалы · '+town.scrap+'</small>'
 boxSel('.packFoot span').textContent=message||'Боевая мощь · '+stats().power
 let grid=boxSel('#cells'),side=boxSel('#inspect');grid.replaceChildren()
 for(let n=0;n<60;n++){
 let x=list[n],cell=document.createElement(x?'button':'div');grid.append(cell)
 if(!x)continue
 let on=town.worn[x.slot]===x.id
 cell.style.setProperty('--edge',colors[x.rarity]);cell.title=x.name+' · '+x.bonus
 cell.setAttribute('aria-label',x.name+(on?' · Надето':''));cell.setAttribute('aria-pressed',x.id===chosen)
 cell.innerHTML=symbolFor(x.slot,x.id)+(on?'<b>✓</b>':'')
 cell.onclick=()=>{chosen=x.id;drawBag()}
 }
 if(chosen==null){side.textContent=town.pack.length?'В этой категории нет вещей.':'Инвентарь пуст. Загляни к кузнецу или на рынок.';return}
 let x=itemData(chosen),{id,slot,rarity}=x,old=town.worn[slot],on=old===id
 let test={...town.worn,[slot]:id};if(on)delete test[slot]
 let diff=stats(test).power-stats().power
 side.style.setProperty('--edge',colors[rarity])
 side.innerHTML='<div class="badge">'+symbolFor(slot,id)+'</div><small>'+rarityNames[rarity]+' · '+slotNames[slot]+'</small><h2>'+x.name+'</h2><div>'+x.bonus+'</div><p>'+(on?'Сейчас надето':old==null?'Ячейка свободна':'Сейчас надето<br>'+itemData(old).name+' · '+itemData(old).bonus)+'</p><div class="diff">'+(on?'При снятии':'При замене')+' · мощь '+(diff>0?'+':'')+diff+'</div><button class="primary">'+(on?'Снять':'Надеть')+'</button><div class="disposal"><button>Продать</button><button>Разобрать</button></div><small class="notice">'+(on?'Перед продажей или разбором сними предмет.':'')+'</small>'
 side.querySelector('.primary').onclick=()=>{wear(id);drawBag(on?'Снято · '+x.name:'Надето · '+x.name)}
 side.querySelectorAll('.disposal button').forEach((el,i)=>{
 el.disabled=on
 el.onclick=()=>{
 let num=i?rarity+1:Math.floor(x.cost/2)
 let reward=num+(i?' ед. материалов':' золота')
 side.querySelector('.notice').textContent=''
 let area=side.querySelector('.disposal')
 area.innerHTML='<span>'+(i?'Разобрать':'Продать')+' «'+x.name+'» за '+reward+'?</span><button>Подтвердить</button><button>Отмена</button>'
 area.lastChild.onclick=()=>drawBag()
 area.querySelector('button').onclick=()=>{
 if(town.worn[slot]===id||!town.pack.includes(id))return
 town.pack=town.pack.filter(j=>j!==id)
 if(id<12)town[gearKey(id)]=0
 if(i)town.scrap+=num;else town.gold+=num
 keepTown();home();drawBag('Получено · '+reward)
 }
 }
 })
}

