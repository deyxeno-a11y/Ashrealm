// Unit power is the existing basic strike coefficient in each combat module.
const profiles={
 mage:{name:'Маг',unit:69,health:700,attack:120,defense:10,chance:.15,multiplier:1.7,rate:1.5},
 archer:{name:'Лучник',unit:64,health:900,attack:85,defense:20,chance:.30,multiplier:2,rate:2.5},
 warrior:{name:'Воин',unit:98,health:1500,attack:100,defense:45,chance:.10,multiplier:1.5,rate:1.8}
};
export function attributes(id,level=1,bonus=0,rage=false){
 const base=profiles[id],steps=level-1;
 const speed=(1+Math.min(.25,steps*.005))/(rage?.68:1);
 const rate=base.rate*speed;
 // Ranged attacks include a short recovery between releases.
 const recovery=id==='warrior'?0:.115/speed;
 return {
  name:base.name,level,base:base.unit,rage,
  health:base.health+steps*75,mana:({mage:350,archer:250,warrior:200}[id]+steps*15),defense:base.defense+steps*2,
  attack:base.attack*(1+steps*.15+bonus)*(rage?1.5:1),
  skillDamage:0,cooldownReduction:0,speed,rate,recovery,windup:1/rate-recovery,chance:base.chance,multiplier:base.multiplier
 }
}
// Permanent power: expected basic DPS plus effective survivability.
export function combatPower(stats){
 const stable=stats.rage?{...stats,attack:stats.attack/1.5,rate:stats.rate*.68}:stats;
 const dps=stable.attack*stable.rate*(1+stable.chance*(stable.multiplier-1));
 return Math.round(dps*2+stable.health*.35+stable.defense*5+(stable.skillDamage||0)*1000+(stable.cooldownReduction||0)*1200);
}
export function hit(stats,power,roll,skill=false){
 const crit=roll<stats.chance;
 return {crit,value:Math.round(power/stats.base*stats.attack*(skill?1+(stats.skillDamage||0):1)*(crit?stats.multiplier:1))}
}
const $=id=>document.getElementById(id);
let portraitFactory=null,portraitFrame=0,portraitDraw=null,portraitClass='';
export function setCharacterPortraitFactory(factory){portraitFactory=factory}
function animatePortrait(now){
 const dialog=$('sheet');
 if(!dialog?.open){portraitFrame=0;return}
 if(portraitDraw)portraitDraw(now/1000,true);
 portraitFrame=requestAnimationFrame(animatePortrait)
}
function characterPortrait(id){
 const canvas=$('characterPortrait');
 if(!canvas||!portraitFactory)return;
 if(portraitClass!==id||!portraitDraw){
  portraitClass=id;
  portraitDraw=portraitFactory(id,canvas);
 }
 if(!portraitFrame)portraitFrame=requestAnimationFrame(animatePortrait)
}

let equipmentProvider=null,nicknameProvider=null;
export function setCharacterNicknameProvider(provider){nicknameProvider=provider}
export function setCharacterEquipmentProvider(provider){equipmentProvider=provider}
function renderEquipped(id){
 const worn=equipmentProvider?.(id)||{};
 for(const b of document.querySelectorAll('#sheet [data-equip-slot]')){
 const slot=b.dataset.equipSlot,a=worn[slot],key=a?JSON.stringify(a):'empty';
 if(b.dataset.renderKey===key)continue;else{
 b.dataset.renderKey=key;b.replaceChildren();
 const label=document.createElement('small');label.textContent=a?a.name:slot;
 const art=a?equipmentProvider.icon(a,id):document.createElement('span');
 if(!a)art.textContent='◇';
 b.append(art,label);b.style.borderColor=a?({unique:'#ff943c',gold:'#e4ba58',red:'#e16b68',blue:'#609de8',green:'#58b878'}[a.rarity]||'#c8d0d8'):'';
 b.title=a?a.name+' · Ур. '+(a.minLevel||1)+' · Качество '+(a.qualityPct||0)+'%':slot+' · Пусто';
 if(a?.qualityPct){const q=document.createElement('i');q.textContent='+'+a.qualityPct+'%';q.className='equippedQuality';b.append(q)}
 }
 }
}
const manaText=stats=>String(Math.round(stats.currentMana??stats.mana))+' / '+stats.mana;
export function showSheet(stats,xp=0,hp=stats.health){
 const dialog=$('sheet');
 $('sheetTitle').textContent=(nicknameProvider?.()?nicknameProvider()+' · ':'')+stats.name+' · Ур. '+stats.level;
 $('characterName').textContent=nicknameProvider?.()||stats.name;
 $('characterLevel').textContent='Уровень '+stats.level;
 $('characterPower').textContent=combatPower(stats).toLocaleString('ru-RU');
 const id=stats.name==='Маг'?'mage':stats.name==='Лучник'?'archer':'warrior';characterPortrait(id);renderEquipped(id);
 $('sheetXP').textContent='Опыт  '+xp+' / '+stats.level*95+(stats.rage?'   ·   Берсерк':'');
 const rows=[
  ['Здоровье',hp+' / '+stats.health],
  ['Мана',manaText(stats)],
  [stats.name==='Маг'?'Магическая атака':'Физическая атака',Math.round(stats.attack)],
  ['Физическая защита',stats.defense],['Урон умений','+'+Math.round((stats.skillDamage||0)*100)+'%'],['Сокращение отката',Math.round((stats.cooldownReduction||0)*100)+'%'],
  ['Шанс крита',Math.round(stats.chance*100)+'%'],
  ['Критический урон',Math.round(stats.multiplier*100)+'%'],
  ['Скорость атаки',stats.rate.toFixed(2).replace('.',',')+' уд/с']
 ];
 const html=rows.map(([label,n])=>'<dt>'+label+'</dt><dd>'+n+'</dd>').join('');
 if($('sheetRows').innerHTML!==html)$('sheetRows').innerHTML=html;
 if(!dialog.open)dialog.showModal()
}
export function updateVitals(stats,xp,hp=stats.health){
 $('vitals').textContent='♥ '+hp+' / '+stats.health;
 $('mana').textContent='Мана '+manaText(stats);$('mana').style.background='linear-gradient(90deg,#2469b5 '+(100*(stats.currentMana??stats.mana)/stats.mana)+'%,#15263f 0%)';
 $('vitals').style.background='linear-gradient(90deg,#b42a39 '+(100*hp/stats.health)+'%,#341723 0%)';
 if($('sheet').open)showSheet(stats,xp,hp)
}
