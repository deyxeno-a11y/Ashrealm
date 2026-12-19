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
 if(id===13){
  // Layered isometric equipment render shared by quest cards and inventory.
  return '<span class="item-art linen-armor-art" aria-label="Льняная броня путника"><svg viewBox="0 0 160 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="armorFront" x1=".05" y1=".02" x2=".92" y2="1"><stop stop-color="#f9e6bd"/><stop offset=".24" stop-color="#bca17c"/><stop offset=".54" stop-color="#735b49"/><stop offset=".78" stop-color="#9c7857"/><stop offset="1" stop-color="#382b2c"/></linearGradient><linearGradient id="armorSide" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#8c6345"/><stop offset=".55" stop-color="#3b2d2b"/><stop offset="1" stop-color="#1b1b25"/></linearGradient><linearGradient id="armorGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff2b9"/><stop offset=".35" stop-color="#c99a50"/><stop offset=".7" stop-color="#6e4929"/><stop offset="1" stop-color="#d9ae6b"/></linearGradient><radialGradient id="armorLight"><stop stop-color="#f8d9a0" stop-opacity=".3"/><stop offset="1" stop-color="#f8d9a0" stop-opacity="0"/></radialGradient><filter id="armorShadow" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="5"/></filter></defs><ellipse cx="81" cy="146" rx="48" ry="13" fill="#000" opacity=".55" filter="url(#armorShadow)"/><ellipse cx="74" cy="65" rx="70" ry="60" fill="url(#armorLight)"/><g transform="translate(5 1) rotate(-8 80 80)"><path d="M45 29 L23 38 5 77 27 95 43 75 48 128 88 148 127 122 118 71 136 86 151 61 130 28 105 21 91 35 63 34Z" fill="url(#armorSide)" stroke="#3d2a24" stroke-width="4"/><path d="M45 29 L23 38 8 73 27 86 42 63 50 47Z" fill="#a78461" stroke="#f3d29c" stroke-width="2"/><path d="M108 23 L131 29 148 61 133 80 116 61 110 47Z" fill="#3b2b2a" stroke="#9b7855" stroke-width="2"/><path d="M49 27 L64 37 91 38 106 22 117 48 123 118 89 141 48 123 43 51Z" fill="url(#armorFront)" stroke="#e8c58c" stroke-width="3"/><path d="M51 36 L72 48 93 47 109 31 108 53 93 68 69 67 51 53Z" fill="#463431" stroke="url(#armorGold)" stroke-width="3"/><path d="M63 28 L73 38 91 38 101 25 94 19 82 27 71 20Z" fill="#1d2029" stroke="#e0b779" stroke-width="3"/><path d="M49 60 Q77 77 114 57 L119 105 Q88 126 48 106Z" fill="#76604e" opacity=".75" stroke="#d4b285" stroke-width="2"/><path d="M53 62 Q73 77 85 78 L84 116 Q67 114 49 103Z" fill="#d2b18a" opacity=".5"/><path d="M89 77 Q107 72 115 63 L118 106 88 120Z" fill="#302b2c" opacity=".48"/><path d="M46 109 Q81 128 122 108 L124 121 Q90 146 47 125Z" fill="#46312c" stroke="#d1a363" stroke-width="3"/><path d="M57 115 Q84 127 112 116" fill="none" stroke="#edc787" stroke-width="2"/><path d="M70 47 L82 60 94 47 M80 65 L83 115" fill="none" stroke="url(#armorGold)" stroke-width="3"/><path d="M82 73 L94 86 82 101 70 86Z" fill="#563d31" stroke="#e6bc74" stroke-width="3"/><path d="M82 78 L88 86 82 94 76 86Z" fill="url(#armorGold)"/><path d="M24 43 L12 72 26 82 M130 36 L142 60 132 70" fill="none" stroke="#f2d29a" stroke-width="3" opacity=".65"/><path d="M49 31 L44 52 M108 28 L115 47" stroke="#fff0c4" stroke-width="3" opacity=".6"/></g></svg></span>';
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
