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
  // Real Gambeson FBX thumbnail, generated once in-browser from the uploaded mesh.
  requestGambesonThumbnail();
  return '<span class="item-art gambeson-art" aria-label="Стёганая куртка странника"><img class="gambeson-thumbnail" src="'+(window.ashrealmGambesonThumbnail||'')+'" alt="" loading="lazy" onerror="this.style.display=\'none\'"><span class="gambeson-loading">◈</span></span>';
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

// Render the uploaded FBX with its original fabric texture, without any fake SVG artwork.
let gambesonThumbnailRequested=false;
function requestGambesonThumbnail(){
 if(gambesonThumbnailRequested)return;
 gambesonThumbnailRequested=true;
 const loadScript=src=>new Promise((resolve,reject)=>{let e=document.createElement('script');e.src=src;e.onload=resolve;e.onerror=reject;document.head.append(e)});
 (async()=>{
  if(!window.THREE)await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js');
  if(!THREE.FBXLoader)await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js');
  const loader=new THREE.FBXLoader();
  const mesh=await new Promise((resolve,reject)=>loader.load('gambesonMesh.fbx',resolve,undefined,reject));
  const fabric=await new Promise((resolve,reject)=>new THREE.TextureLoader().load('gambeson_Gambeson_BaseColor.png',resolve,undefined,reject));
  fabric.flipY=true;
  mesh.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({map:fabric,roughness:0.92,metalness:0,side:THREE.DoubleSide});o.castShadow=true}});
  const bounds=new THREE.Box3().setFromObject(mesh),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
  if(!isFinite(size.length())||size.length()===0)throw Error('Invalid FBX bounds');
  mesh.position.sub(center);
  const scale=2.15/Math.max(size.x,size.y,size.z);mesh.scale.multiplyScalar(scale);
  const scene=new THREE.Scene();scene.add(mesh);
  scene.add(new THREE.AmbientLight(0xffffff,0.85));
  const key=new THREE.DirectionalLight(0xffe7c5,2.3);key.position.set(-2,4,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xaac9e5,1.0);rim.position.set(3,2,-3);scene.add(rim);
  const camera=new THREE.PerspectiveCamera(34,1,0.01,100);camera.position.set(0,0.12,4.5);camera.lookAt(0,0,0);
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(384,384);renderer.setPixelRatio(1);renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.render(scene,camera);
  window.ashrealmGambesonThumbnail=renderer.domElement.toDataURL('image/png');renderer.dispose();
  document.querySelectorAll('.gambeson-thumbnail').forEach(img=>{img.src=window.ashrealmGambesonThumbnail;img.style.display='block';const mark=img.parentElement.querySelector('.gambeson-loading');if(mark)mark.remove()});
 })().catch(err=>console.warn('Gambeson 3D preview unavailable:',err));
}
