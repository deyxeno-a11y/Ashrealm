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
 ['Доспех путника',8,0,8,1,0],
 ['Перстень путника',14,9,1,8,0],
 ['Плащ путника',18,6,6,11,0],
 ['Капюшон путника',9,4,2,0,0],
 ['Перчатки путника',8,4,2,2,0],
 ['Поножи путника',10,4,2,3,0],
 ['Сапоги путника',9,10,1,4,0],
 ['Шнурок с оберегом',8,1,5,6,0],
 ['Серьги из меди',7,5,1,7,0],
 ['Медное кольцо',8,9,1,9,0],
 ['Пояс путника',9,0,6,10,0],
 ['Перстень пепельной клятвы',90,7,7,8,2],
 ['Посох Морвейна',180,3,16,5,3],
 ['Медальон забытых душ',90,5,9,6,2]
 ][id-12]
 return {id,name,cost,k,n,slot,rarity,bonus:labels[k]+' +'+n+unit(k)}
}
function betterGear(){
 if(!town||!Array.isArray(town.pack))return [];
 const base=stats().power;
 return town.pack.map(itemData).filter(x=>town.worn[x.slot]!==x.id&&stats({...town.worn,[x.slot]:x.id}).power>base).sort((a,b)=>{
  const da=stats({...town.worn,[a.slot]:a.id}).power-base,db=stats({...town.worn,[b.slot]:b.id}).power-base;
  return db-da;
 });
}
function equipBetter(id){
 if(!town.pack.includes(id))return;
 const x=itemData(id),gain=stats({...town.worn,[x.slot]:id}).power-stats().power;
 if(gain<=0)return;
 town.worn[x.slot]=id;keepTown();home();play(640);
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
 if(mage&&i===5&&on){line.innerHTML='<div><small>Оружие · Надето</small><h2>'+itemData(id).name+'</h2></div><div><small>'+goldCoinIcon+town.gold+' золота</small><button type="button">Инвентарь</button></div>';line.querySelector('button').onclick=()=>{sheet.close();bag(id)};return}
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
 if(id===24||id===25)return rewardGearArt(id);
 if(id===26){
  const a='soulMedal'+(++rewardArtSequence);
  return '<span class="item-art" aria-label="Медальон забытых душ"><svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+a+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d6c598"/><stop offset=".43" stop-color="#6c7056"/><stop offset="1" stop-color="#343d35"/></linearGradient><radialGradient id="'+a+'g"><stop stop-color="#dbfff0"/><stop offset=".42" stop-color="#6bd4b7"/><stop offset="1" stop-color="#194940"/></radialGradient></defs><path d="M29 5Q21 22 43 37M67 5Q75 22 53 37" stroke="url(#'+a+')" stroke-width="5" fill="none" stroke-dasharray="5 2"/><path d="M48 28 71 47 65 74 48 91 31 74 25 47Z" fill="url(#'+a+')" stroke="#d3be8c" stroke-width="2"/><path d="M48 38 62 51 59 70 48 81 37 70 34 51Z" fill="url(#'+a+'g)" stroke="#b5e5cc" stroke-width="2"/><path d="M48 38V81M34 51H62M37 70 48 51 59 70" fill="none" stroke="#b7ead9" opacity=".65"/><circle cx="48" cy="33" r="3" fill="#dfd4a2"/></svg></span>';
 }
 // Named item illustrations, with slot-specific fallbacks.
 const name=id==null?'':itemData(id).name.toLowerCase();
 if(id===23){return '<span class="item-art traveler-belt-art" aria-label="Пояс путника"><svg viewBox="0 0 180 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Пояс путника"><defs><linearGradient id="beltHide" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b38a5a"/><stop offset=".22" stop-color="#795135"/><stop offset=".65" stop-color="#4b3025"/><stop offset="1" stop-color="#261d1b"/></linearGradient><linearGradient id="beltSteel" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f3d9a4"/><stop offset=".3" stop-color="#b39a6b"/><stop offset=".6" stop-color="#665d51"/><stop offset="1" stop-color="#d3b981"/></linearGradient></defs><ellipse cx="90" cy="147" rx="73" ry="13" fill="#090d10" opacity=".5"/><g transform="rotate(-18 90 90)"><path d="M18 69Q13 67 12 77L12 106Q12 115 20 115L158 115Q170 114 170 103L170 81Q170 70 160 69Z" fill="url(#beltHide)" stroke="#211a16" stroke-width="4"/><path d="M20 77L158 77M20 107L158 107" stroke="#c9a06d" stroke-width="2.5" stroke-dasharray="5 4" opacity=".85"/><path d="M107 68L107 117M125 68L125 117" stroke="#2c241f" stroke-width="5" opacity=".6"/><path d="M28 63L84 63Q90 63 90 69L90 114Q90 121 83 121L29 121Q22 121 22 114L22 70Q22 63 28 63Z" fill="#272b2b" stroke="url(#beltSteel)" stroke-width="9"/><path d="M34 75L77 75L77 109L34 109Z" fill="#66523a" stroke="#d8bc83" stroke-width="2"/><path d="M48 90L108 90" stroke="#cbb586" stroke-width="6" stroke-linecap="round"/><path d="M99 83L112 83L112 99L99 99Z" fill="#b99c6a" stroke="#514535" stroke-width="2"/><circle cx="133" cy="92" r="3.2" fill="#241b16" stroke="#bd9564" stroke-width="1.5"/><circle cx="145" cy="92" r="3.2" fill="#241b16" stroke="#bd9564" stroke-width="1.5"/><circle cx="157" cy="92" r="3.2" fill="#241b16" stroke="#bd9564" stroke-width="1.5"/><path d="M124 113L124 140Q138 149 146 135L145 115" fill="url(#beltHide)" stroke="#2b201b" stroke-width="3"/><path d="M130 122L141 123" stroke="#c5a277" stroke-width="2" stroke-dasharray="3 3"/></g></svg></span>';}
 if(id===17){return '<span class="item-art traveler-gloves-art" aria-label="Перчатки путника"><svg viewBox="0 0 256 256" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Перчатки путника"><defs><linearGradient id="glLeather" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b2a086"/><stop offset=".25" stop-color="#817663"/><stop offset=".58" stop-color="#504b42"/><stop offset=".85" stop-color="#353c3a"/><stop offset="1" stop-color="#1d292b"/></linearGradient><linearGradient id="glPalm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c0a98a"/><stop offset=".5" stop-color="#756957"/><stop offset="1" stop-color="#393d38"/></linearGradient><linearGradient id="glCuff" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9d8869"/><stop offset=".5" stop-color="#574d3d"/><stop offset="1" stop-color="#302c28"/></linearGradient></defs><ellipse cx="127" cy="231" rx="98" ry="12" fill="#070b0d" opacity=".52"/><g transform="translate(6 8) rotate(-14 74 123)"><path d="M52 210L40 166 23 132Q15 119 23 110Q33 103 42 116L55 136 44 62Q42 49 53 46Q65 43 68 58L80 112 74 42Q74 28 86 27Q99 28 99 43L103 108 105 49Q107 36 119 38Q131 41 129 55L125 119 137 76Q141 65 152 70Q162 75 157 88L146 157Q143 184 126 205L123 222Z" fill="url(#glLeather)" stroke="#202b2b" stroke-width="5" stroke-linejoin="round"/><path d="M48 151Q79 137 117 147L134 167Q120 194 121 217L56 211Z" fill="url(#glPalm)" opacity=".74"/><path d="M51 188L126 194 130 226 49 222Z" fill="url(#glCuff)" stroke="#2b2b29" stroke-width="4"/><path d="M55 195L125 201M55 212L125 218M62 155L116 160" stroke="#c7b394" stroke-width="3" stroke-dasharray="6 5" opacity=".8"/><path d="M68 69L81 134M96 58L100 127M119 70L114 131" stroke="#d4c0a0" stroke-width="3" opacity=".48"/><path d="M56 175Q87 184 118 174" fill="none" stroke="#443c33" stroke-width="5"/><circle cx="85" cy="205" r="5" fill="#ba9b65" stroke="#4b3c2c" stroke-width="2"/></g><g transform="translate(118 6) rotate(15 62 130) scale(.88)"><path d="M38 210L30 168 13 133Q6 120 16 114Q26 109 35 123L49 140 37 63Q35 49 46 46Q58 44 62 60L74 113 70 43Q70 29 82 28Q94 29 95 45L99 110 101 53Q103 40 115 42Q127 45 125 59L121 121 133 79Q137 67 148 72Q158 78 153 91L142 159Q139 187 122 207L119 224Z" fill="url(#glLeather)" stroke="#242c2b" stroke-width="5" stroke-linejoin="round"/><path d="M46 153Q77 142 114 150L130 170Q116 195 117 216L50 213Z" fill="url(#glPalm)" opacity=".78"/><path d="M47 191L123 197 126 228 45 224Z" fill="url(#glCuff)" stroke="#292c29" stroke-width="4"/><path d="M51 198L119 204M52 215L120 220M56 159L110 164" stroke="#d5bf99" stroke-width="3" stroke-dasharray="6 5" opacity=".85"/><path d="M63 71L75 134M92 59L96 129M115 73L110 133" stroke="#d3c2a7" stroke-width="3" opacity=".5"/><circle cx="82" cy="208" r="5" fill="#bd9e68" stroke="#4b3c2c" stroke-width="2"/></g></svg></span>';}
 if(id===16){return '<span class="item-art starter-hood-art" aria-label="Капюшон путника"><svg role="img" aria-label="Капюшон путника" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><radialGradient id="bg"><stop stop-color="#374347"/><stop offset="1" stop-color="#10161d"/></radialGradient><linearGradient id="cloth" x1=".15" y1=".15" x2=".88" y2=".92"><stop stop-color="#9a9381"/><stop offset=".25" stop-color="#5b6059"/><stop offset=".56" stop-color="#343e3d"/><stop offset=".83" stop-color="#242b30"/><stop offset="1" stop-color="#12191e"/></linearGradient><linearGradient id="rim" x1="0" x2="1" y2=".7"><stop stop-color="#b9aa8a"/><stop offset=".5" stop-color="#756f61"/><stop offset="1" stop-color="#3b4341"/></linearGradient><radialGradient id="inside"><stop stop-color="#070b10"/><stop offset=".75" stop-color="#12171c"/><stop offset="1" stop-color="#292f31"/></radialGradient><filter id="shadow"><feGaussianBlur stdDeviation="7"/></filter></defs><ellipse cx="130" cy="222" rx="82" ry="13" fill="#020609" opacity=".55" filter="url(#shadow)"/><path d="M53 208Q65 170 76 133Q62 98 80 64Q98 34 129 31Q166 33 182 66Q195 100 182 134Q195 168 207 210Q173 236 128 231Q83 233 53 208Z" fill="url(#cloth)" stroke="#1c2426" stroke-width="5"/><path d="M64 208Q79 161 87 128L96 139Q89 177 89 221Q76 218 64 208Z" fill="#8c8b7c" opacity=".55"/><path d="M189 132Q197 176 205 210Q190 223 173 226Q180 177 170 141Z" fill="#1b2529" opacity=".9"/><path d="M84 75Q99 46 128 43Q157 43 172 75Q188 112 167 144Q151 160 128 161Q103 157 88 141Q71 111 84 75Z" fill="url(#rim)" stroke="#2c3332" stroke-width="3"/><path d="M99 79Q110 59 129 57Q152 59 161 83Q171 112 155 134Q146 143 129 146Q109 144 100 133Q87 112 99 79Z" fill="url(#inside)"/><path d="M97 81Q100 67 111 61Q97 89 102 120Q107 139 119 144Q99 140 92 119Q87 100 97 81Z" fill="#b5a78c" opacity=".62"/><path d="M161 79Q171 112 154 133Q145 143 130 145Q160 117 151 65Z" fill="#454b47" opacity=".8"/><path d="M88 145Q107 162 128 164Q151 162 171 145L185 191Q157 210 129 209Q97 210 74 190Z" fill="#515b57"/><path d="M89 152Q107 171 129 174Q153 171 169 152" fill="none" stroke="#b1a186" stroke-width="5" opacity=".75"/><path d="M92 169Q107 200 110 224M161 167Q147 200 149 226" fill="none" stroke="#1e292b" stroke-width="7" opacity=".8"/><path d="M98 173Q111 197 116 222M156 175Q144 197 143 225" fill="none" stroke="#999587" stroke-width="2" opacity=".5"/><path d="M75 195Q101 216 127 218Q158 216 186 193" fill="none" stroke="#222b2b" stroke-width="4"/><path d="M76 201Q101 223 128 224Q163 221 187 201" fill="none" stroke="#b3a487" stroke-width="2" opacity=".5"/><path d="M112 170L110 185M144 170L146 185" stroke="#b6a587" stroke-width="3"/><circle cx="110" cy="188" r="3" fill="#b8a88c"/><circle cx="146" cy="188" r="3" fill="#b8a88c"/></svg></span>';}
 if(id===18){return '<span class="item-art starter-leggings-art" aria-label="Поножи путника"><svg role="img" aria-label="Поножи путника" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#aca18b"/><stop offset=".35" stop-color="#73776d"/><stop offset=".7" stop-color="#434c4a"/><stop offset="1" stop-color="#222a2c"/></linearGradient></defs><ellipse cx="127" cy="230" rx="81" ry="10" fill="#050a0b" opacity=".4"/><path d="M71 37Q128 28 185 37L193 107 180 221Q162 230 142 215L127 121 111 215Q91 230 69 219L61 108Z" fill="url(#f)" stroke="#222b2d" stroke-width="5"/><path d="M76 46L65 109 75 212Q89 223 102 213L117 112 112 49Z" fill="#c1b59c" opacity=".26"/><path d="M179 47L190 110 178 215Q162 222 151 212L136 112 140 49Z" fill="#1d292b" opacity=".48"/><path d="M72 42Q127 35 184 42L180 64Q127 58 76 64Z" fill="#5c5243" stroke="#a89b80" stroke-width="4"/><path d="M82 51H174" stroke="#c5b89a" stroke-width="2" stroke-dasharray="5 5"/><path d="M125 65V115M81 77L69 113M175 77L188 112" stroke="#d3c5a5" stroke-width="3" opacity=".35"/><path d="M72 198Q90 205 108 198L106 218Q88 229 68 217ZM145 198Q163 205 183 198L181 219Q161 229 143 216Z" fill="#544b3e" stroke="#ab9c80" stroke-width="3"/><path d="M77 209L103 211M149 210L177 209" stroke="#d2bd95" stroke-width="2"/><path d="M123 71Q126 79 129 71" fill="none" stroke="#c0a778" stroke-width="3"/></svg></span>';}
 if(id===19){return '<span class="item-art traveler-boots-art" aria-label="Сапоги путника"><svg viewBox="0 0 256 256" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Сапоги путника"><defs><linearGradient id="travBoot" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9b947e"/><stop offset=".38" stop-color="#62695e"/><stop offset=".75" stop-color="#343c3a"/><stop offset="1" stop-color="#1c2529"/></linearGradient><linearGradient id="travSole" x1="0" x2="1" y2="1"><stop stop-color="#b3a084"/><stop offset="1" stop-color="#4b443a"/></linearGradient></defs><ellipse cx="129" cy="226" rx="105" ry="13" fill="#080e10" opacity=".5"/><path d="M47 42L103 37 113 153 133 169 146 195 139 215 25 216 20 193 41 172Z" fill="url(#travBoot)" stroke="#1b2325" stroke-width="5"/><path d="M133 33L184 42 185 153 224 181 232 207 220 218 124 216 118 195 143 166Z" fill="url(#travBoot)" stroke="#22282a" stroke-width="5"/><path d="M43 49L100 45M135 42L181 50" stroke="#c0b396" stroke-width="7"/><path d="M49 71L102 68M140 70L183 78M48 144L108 139M139 141L185 148" stroke="#b0a58c" opacity=".55" stroke-width="5"/><path d="M48 83L95 82 104 153 79 173 41 160Z" fill="#262e30" opacity=".55"/><path d="M145 85L180 90 180 154 154 169 136 151Z" fill="#242b2b" opacity=".6"/><path d="M24 197Q67 210 140 196L138 218Q77 229 24 217ZM121 201Q181 210 230 204L226 220Q170 231 125 218Z" fill="url(#travSole)" stroke="#242724" stroke-width="4"/><path d="M56 96L95 99M53 112L99 115M51 128L103 131M146 101L176 106M144 119L178 125" stroke="#d0bc9a" stroke-width="3" stroke-dasharray="7 5"/><path d="M45 174Q72 190 106 177M148 175Q179 186 208 187" fill="none" stroke="#c4b596" stroke-width="4"/></svg></span>';}
 if(id===21){return '<span class="item-art traveler-earrings-art" aria-label="Серьги из меди"><svg viewBox="0 0 256 256" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Серьги из меди"><defs><linearGradient id="earCopper" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffe0a0"/><stop offset=".22" stop-color="#cf8b4b"/><stop offset=".52" stop-color="#864a30"/><stop offset=".8" stop-color="#e0a66a"/><stop offset="1" stop-color="#613522"/></linearGradient><radialGradient id="earGem"><stop stop-color="#b6ded2"/><stop offset=".5" stop-color="#458f83"/><stop offset="1" stop-color="#193e43"/></radialGradient></defs><ellipse cx="130" cy="226" rx="87" ry="12" fill="#060c10" opacity=".35"/><g transform="rotate(-13 78 119)"><path d="M77 43C39 44 39 105 48 139C55 165 66 178 80 178C102 178 111 149 112 120" fill="none" stroke="#45291f" stroke-width="17"/><path d="M77 43C39 44 39 105 48 139C55 165 66 178 80 178C102 178 111 149 112 120" fill="none" stroke="url(#earCopper)" stroke-width="11"/><path d="M79 174L94 197 80 218 65 197Z" fill="url(#earCopper)" stroke="#623e2c" stroke-width="4"/><path d="M80 181L89 197 80 208 72 197Z" fill="url(#earGem)" stroke="#e8c28b" stroke-width="2"/><circle cx="78" cy="45" r="9" fill="#d9a16b" stroke="#663d2a" stroke-width="3"/></g><g transform="translate(100 4) rotate(12 78 119)"><path d="M77 43C39 44 39 105 48 139C55 165 66 178 80 178C102 178 111 149 112 120" fill="none" stroke="#45291f" stroke-width="17"/><path d="M77 43C39 44 39 105 48 139C55 165 66 178 80 178C102 178 111 149 112 120" fill="none" stroke="url(#earCopper)" stroke-width="11"/><path d="M79 174L94 197 80 218 65 197Z" fill="url(#earCopper)" stroke="#623e2c" stroke-width="4"/><path d="M80 181L89 197 80 208 72 197Z" fill="url(#earGem)" stroke="#e8c28b" stroke-width="2"/><circle cx="78" cy="45" r="9" fill="#d9a16b" stroke="#663d2a" stroke-width="3"/></g><path d="M44 95Q49 62 61 57M144 98Q149 65 161 60" fill="none" stroke="#ffe6ac" stroke-width="3" opacity=".7"/></svg></span>';}
 if(id===22){return '<span class="item-art copper-ring-art" aria-label="Медное кольцо"><svg viewBox="0 0 256 256" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Медное кольцо"><defs><linearGradient id="copperBand" x1=".1" y1=".1" x2=".9" y2=".9"><stop stop-color="#f5d39b"/><stop offset=".18" stop-color="#ba7747"/><stop offset=".42" stop-color="#6c3b2b"/><stop offset=".66" stop-color="#d99b62"/><stop offset=".85" stop-color="#96542f"/><stop offset="1" stop-color="#422c25"/></linearGradient><linearGradient id="copperFace" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2c78e"/><stop offset=".45" stop-color="#9b5c38"/><stop offset="1" stop-color="#59382b"/></linearGradient></defs><ellipse cx="131" cy="219" rx="80" ry="14" fill="#03080a" opacity=".43"/><g transform="rotate(-17 128 129)"><ellipse cx="128" cy="134" rx="74" ry="86" fill="#3b2926" stroke="#513529" stroke-width="3"/><ellipse cx="128" cy="130" rx="74" ry="86" fill="none" stroke="url(#copperBand)" stroke-width="28"/><ellipse cx="128" cy="130" rx="52" ry="65" fill="#101a20" stroke="#4b3027" stroke-width="4"/><path d="M74 86Q125 55 184 86" fill="none" stroke="#f2c38a" stroke-width="5" opacity=".65"/><path d="M69 157Q125 209 188 159" fill="none" stroke="#5c3429" stroke-width="7" opacity=".85"/><path d="M98 47Q129 37 158 48L169 65Q129 75 88 65Z" fill="url(#copperFace)" stroke="#71432f" stroke-width="4"/><path d="M102 55Q128 48 154 55" stroke="#ffe1a3" stroke-width="3" opacity=".75"/><path d="M93 72L99 84M160 72L156 84" stroke="#d9a36b" stroke-width="3"/></g></svg></span>';}
 if(id>=17&&id<=23){
  const icons=['🪖','🧤','🩳','🥾','📿','🔸','💍','🪢'];
  return '<span class="item-art starter-set-art" aria-label="'+itemData(id).name+'">'+icons[id-16]+'</span>';
 }
 if(id===14){
  return '<span class="item-art starter-ring-art" aria-label="Перстень путника"><img src="ring_starter.svg" alt="Перстень путника" loading="lazy"></span>';
 }
 if(id===13){
  return '<span class="item-art gambeson-art" aria-label="Доспех путника"><img src="data:image/webp;base64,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" alt="Доспех путника" loading="lazy"></span>';
 }
 if(id===12){
  return '<span class="item-art starter-staff-art" aria-label="Посох ученика"><img src="staff_starter.svg" alt="Посох ученика" loading="lazy"></span>';
 }
 if(/плащ|накидк/.test(name)){
  return '<span class="item-art starter-cloak-art" aria-label="Плащ путника"><img src="cloak_starter.svg" alt="Плащ путника" loading="lazy"></span>';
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
function drawBag(message='',receipt=null){
 let list=town.pack.map(itemData).filter(({slot,id})=>[true,slot===5,slot<5||slot>=10,slot>=6&&slot<=9,town.worn[slot]===id,town.worn[slot]!==id][category.selectedIndex])
 let compare=[null,(a,b)=>b.rarity-a.rarity,(a,b)=>b.cost-a.cost,(a,b)=>a.name.localeCompare(b.name,'ru')][sortBy.selectedIndex]
 if(compare)list.sort(compare)
 if(!list.some(x=>x.id===chosen))chosen=list[0]?.id
 boxSel('#capacity').textContent=town.pack.length+' / 60'
 boxSel('#wallet').innerHTML=''+goldCoinIcon+town.gold+' золота<br><small>Материалы · '+town.scrap+'</small>'
 const footer=boxSel('.packFoot > span');footer.textContent=message||'Боевая мощь · '+stats().power;if(receipt)footer.innerHTML=rewardCard(receipt,{claimed:true,compact:true,title:''})
 let grid=boxSel('#cells'),side=boxSel('#inspect');grid.replaceChildren()
 for(let n=0;n<60;n++){
 let x=list[n],cell=document.createElement(x?'button':'div');grid.append(cell)
 if(!x)continue
 let on=town.worn[x.slot]===x.id
 cell.style.setProperty('--edge',colors[x.rarity]);cell.title=x.name+' · '+x.bonus
 cell.setAttribute('aria-label',x.name+(on?' · Надето':''));cell.setAttribute('aria-pressed',x.id===chosen)
 cell.innerHTML=symbolFor(x.slot,x.id)+(on?'<b>✓</b>':stats({...town.worn,[x.slot]:x.id}).power>stats().power?'<b title="Улучшение">↑</b>':'')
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
 keepTown();home();drawBag('',i?{scrap:num}:{gold:num})
 }
 }
 })
}

