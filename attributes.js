// Unit power is the existing basic strike coefficient in each combat module.
const profiles={
 mage:{name:'Маг',unit:69,health:100,attack:12,defense:4,chance:.05,multiplier:1.5,rate:.62},
 archer:{name:'Лучник',unit:64,health:110,attack:10,defense:5,chance:.05,multiplier:1.5,rate:.75},
 necromancer:{name:'Некромант',unit:69,health:115,attack:10,defense:5,chance:.05,multiplier:1.5,rate:.65},
 warrior:{name:'Воин',unit:98,health:150,attack:11,defense:8,chance:.05,multiplier:1.5,rate:.65}
};
export function attributes(id,level=1,bonus=0,rage=false){
 const base=profiles[id],steps=Math.max(0,Math.min(44,level-1)),progress=steps/44;
 const speed=(1+1.15*Math.pow(progress,1.25))/(rage?.68:1);
 const rate=base.rate*speed;
 // Ranged attacks include a short recovery between releases.
 const recovery=id==='warrior'?0:.115/speed;
 const primary=Math.max(1,level); // One class stat at level 1, +1 per level.
 const effects={
  warrior:{attack:.0025,skillDamage:.0015,defense:.001},
  archer:{attack:.002,rate:.0015,chance:.00025},
  mage:{attack:.0025,skillDamage:.0015,cooldownReduction:.00025},
  necromancer:{attack:.002,skillDamage:.0015,summonPower:.002}
 }[id];
 return {
  name:base.name,level,base:base.unit,rage,primaryStat:primary,primaryStatName:id==='warrior'?'Сила':id==='archer'?'Ловкость':'Интеллект',summonPower:primary*(effects.summonPower||0),
  health:Math.round(base.health*(1+10*Math.pow(progress,1.35))),mana:({mage:70,archer:50,warrior:50,necromancer:80}[id]+Math.round(steps*5)),defense:(base.defense+steps*.8)*(1+primary*(effects.defense||0)),
  attack:base.attack*(1+7*Math.pow(progress,1.45))*(rage?1.5:1)*(1+primary*effects.attack),
  skillDamage:primary*(effects.skillDamage||0),cooldownReduction:primary*(effects.cooldownReduction||0),speed,rate:rate*(1+primary*(effects.rate||0)),recovery,windup:1/(rate*(1+primary*(effects.rate||0)))-recovery,chance:base.chance+primary*(effects.chance||0),multiplier:base.multiplier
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
const emptyEquipmentArt={
 'Голова':'<path d="M7 18V14a9 9 0 0 1 18 0v4l-4 7H11zM7 17h18M12 10l4-4 4 4M12 21h8"/>',
 'Тело':'<path d="m10 5-6 5 3 8 4-2v11h10V16l4 2 3-8-6-5-6 4zM11 16h10M16 9v17"/>',
 'Руки':'<path d="M7 5h7l2 8-3 4 1 10H5L4 15zM18 5h7l3 10-1 12h-9l1-10-3-4z"/>',
 'Ноги':'<path d="M8 4h16l-1 12-4 4-1 8h-7l-1-8-4-4zM8 16h16M11 27h7"/>',
 'Пояс':'<path d="M4 11h24v10H4zM12 8h8v16h-8zM15 13h4v6h-4M6 16h5m10 0h5"/>',
 'Оружие':'<path d="M6 26 24 8l-3-3 5-1-1 5-3-3M5 21l6 6M4 28l4-4"/>',
 'Амулет':'<path d="M8 5q8 13 16 0M16 13l7 6-7 9-7-9zM13 19h6M16 15v10"/>',
 'Кольцо':'<ellipse cx="16" cy="20" rx="9" ry="7"/><path d="M10 14l3-5h6l3 5-6 5zM13 9l3-4 3 4M10 14l6 5 6-5M13 9l3 10 3-10"/>',
 'Серьги':'<path d="M9 4a3 3 0 1 0 0 6v4m14-10a3 3 0 1 0 0 6v4M9 14l-5 7 5 8 5-8zM23 14l-5 7 5 8 5-8zM4 21h10m4 0h10M9 17v9m14-9v9"/>'
};
function emptySlotIcon(slot){
 const art=document.createElement('span');
 art.className='emptyEquipmentArt';
 art.style.cssText='display:grid;place-items:center;width:42px;height:42px;margin:0 auto 2px;border-radius:9px;background:radial-gradient(circle,#b99a5545,transparent 72%);filter:drop-shadow(0 1px 3px #0008)';
 art.innerHTML='<svg aria-hidden="true" width="35" height="35" viewBox="0 0 32 32" fill="none" stroke="#cdbb90" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+(emptyEquipmentArt[slot]||emptyEquipmentArt['Оружие'])+'</svg>';
 return art;
}
function renderEquipped(id){
 const worn=equipmentProvider?.(id)||{};
 for(const b of document.querySelectorAll('#sheet [data-equip-slot]')){
 const slot=b.dataset.equipSlot,a=worn[slot],key=a?JSON.stringify(a):'empty';
 if(b.dataset.renderKey===key)continue;else{
 b.dataset.renderKey=key;b.replaceChildren();
 const label=document.createElement('small');label.textContent=a?a.name:slot.replace(' 2','');
 const art=a?equipmentProvider.icon(a,id):document.createElement('span');
 if(!a){const placeholder=emptySlotIcon(slot.replace(' 2',''));art.replaceWith?.(placeholder);b.append(placeholder,label);b.style.borderColor='';b.title=slot+' · Пусто';continue;}
 b.append(art,label);b.style.borderColor=a?({unique:'#ff943c',gold:'#e4ba58',red:'#e16b68',blue:'#609de8',green:'#58b878'}[a.rarity]||'#c8d0d8'):'';
 b.title=a?a.name+' · Ур. '+(a.minLevel||1)+' · Качество '+(a.qualityPct||0)+'%':slot+' · Пусто';
 if(a?.qualityPct){const q=document.createElement('i');q.textContent='+'+a.qualityPct+'%';q.className='equippedQuality';b.append(q)}
 }
 }
}
const manaText=stats=>String(Math.round(stats.currentMana??stats.mana))+' / '+stats.mana;
const primaryStats={
 warrior:{name:'Сила',code:'STR',effects:['Физическая атака','Урон умений','Физическая защита'],icon:'<path d="M7 25 25 7m-7-2 9 0v9M5 18l9 9M4 28l5-5"/>'},
 archer:{name:'Ловкость',code:'DEX',effects:['Физическая атака','Скорость атаки','Шанс критического удара'],icon:'<path d="M6 27Q3 15 17 4M6 27Q20 30 28 14M5 27l23-23M20 4h8v8"/>'},
 mage:{name:'Интеллект',code:'INT',effects:['Магическая атака','Урон умений','Сокращение отката умений'],icon:'<path d="m16 3 4 9 9 4-9 4-4 9-4-9-9-4 9-4zM16 9v14M9 16h14"/>'},
 necromancer:{name:'Интеллект',code:'INT',effects:['Магическая атака','Сила призванных существ','Урон умений'],icon:'<path d="M9 23V12a7 7 0 0 1 14 0v11M7 23h18M11 17h10M12 12h2m4 0h2M12 23v5m8-5v5"/>'}
};
function renderPrimaryStat(id,stats){
 const host=$('characterPrimaryStat');if(!host)return;
 const stat=primaryStats[id];if(!stat)return;
 host.innerHTML='<span class="primary-stat-icon" aria-hidden="true"><svg viewBox="0 0 32 32" width="35" height="35" fill="none" stroke="#efcd87" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+stat.icon+'</svg></span><span class="primary-stat-info"><small>ОСНОВНАЯ ХАРАКТЕРИСТИКА</small><strong>'+stat.name+' <em>'+stat.code+' · '+(stats.primaryStat||1)+' очк.</em></strong><span>Влияет на: '+stat.effects.join(' · ')+'</span></span>';
}
export function showSheet(stats,xp=0,hp=stats.health){
 const dialog=$('sheet');
 $('sheetTitle').textContent=(nicknameProvider?.()?nicknameProvider()+' · ':'')+stats.name+' · Ур. '+stats.level;
 $('characterName').textContent=nicknameProvider?.()||stats.name;
 $('characterLevel').textContent='Уровень '+stats.level;
 $('characterPower').textContent=combatPower(stats).toLocaleString('ru-RU');
 const id=stats.name==='Некромант'?'necromancer':stats.name==='Маг'?'mage':stats.name==='Лучник'?'archer':'warrior';characterPortrait(id);renderEquipped(id);renderPrimaryStat(id,stats);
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
 const health=$('vitals');if(!health.querySelector('canvas')){const icon=document.createElement('canvas');icon.width=40;icon.height=40;icon.style.cssText='width:19px;height:19px;vertical-align:middle;margin-right:5px;flex-shrink:0';const c=icon.getContext('2d');const g=c.createLinearGradient(8,4,32,36);g.addColorStop(0,'#ffe0df');g.addColorStop(.42,'#ff656d');g.addColorStop(1,'#8c163b');c.beginPath();c.moveTo(20,36);c.bezierCurveTo(14,30,3,22,3,13);c.bezierCurveTo(3,2,15,0,20,10);c.bezierCurveTo(25,0,37,2,37,13);c.bezierCurveTo(37,22,26,30,20,36);c.fillStyle=g;c.fill();c.strokeStyle='#ffc4bb';c.lineWidth=1.5;c.stroke();health.replaceChildren(icon,document.createElement('span'))}health.querySelector('span').textContent=Math.round(hp)+' / '+Math.round(stats.health);
 const mana=$('mana');if(!mana.querySelector('canvas')){const icon=document.createElement('canvas');icon.width=40;icon.height=40;icon.style.cssText='width:19px;height:19px;vertical-align:middle;margin-right:5px';const c=icon.getContext('2d');const g=c.createLinearGradient(8,4,32,36);g.addColorStop(0,'#d8ffff');g.addColorStop(.45,'#49baff');g.addColorStop(1,'#193cba');c.beginPath();c.moveTo(20,2);c.bezierCurveTo(15,12,5,21,8,29);c.bezierCurveTo(12,42,34,40,33,26);c.bezierCurveTo(32,17,24,10,20,2);c.fillStyle=g;c.fill();c.strokeStyle='#b5e8ff';c.stroke();mana.replaceChildren(icon,document.createElement('span'));mana.style.display='flex';mana.style.alignItems='center';mana.style.justifyContent='center'}mana.querySelector('span').textContent=manaText(stats);$('mana').style.background='linear-gradient(90deg,#2469b5 '+(100*(stats.currentMana??stats.mana)/stats.mana)+'%,#15263f 0%)';
 for(const el of [health,mana]){el.style.display='flex';el.style.alignItems='center';el.style.justifyContent='center';el.style.height='24px';el.style.width='100%';el.style.boxSizing='border-box';el.style.borderRadius='5px';el.style.border='1px solid #76654e';el.style.font='600 12px system-ui';el.style.color='#fff1df';el.style.textShadow='0 1px 3px #000';el.style.margin='3px 0';el.style.padding='0 5px'}const hpPct=Math.max(0,Math.min(100,100*hp/stats.health));health.style.background='linear-gradient(90deg,#a32640 0%,#df5962 '+hpPct+'%,#341723 '+hpPct+'%,#341723 100%)';const mpPct=Math.max(0,Math.min(100,100*(stats.currentMana??stats.mana)/stats.mana));mana.style.background='linear-gradient(90deg,#2055a5 0%,#469de5 '+mpPct+'%,#15263f '+mpPct+'%,#15263f 100%)';
 const bar=$('bar'),fill=$('xp');if(bar&&fill){const pct=Math.max(0,Math.min(100,xp/(stats.level*95)*100));if(!bar.querySelector('[data-xp-label]')){bar.style.cssText='position:relative;display:block;width:100%;height:18px;margin:5px 0 7px;border:1px solid #a38a54;border-radius:5px;background:#191b23;overflow:hidden;box-sizing:border-box';fill.style.cssText='position:absolute;inset:0 auto 0 0;height:100%;background:linear-gradient(90deg,#78501e,#e7bc60,#ffe7a1);box-shadow:0 0 8px #e7bc60;transition:width .2s ease';const label=document.createElement('span');label.dataset.xpLabel='';label.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff4d7;font:600 10px system-ui;text-shadow:0 1px 3px #000,0 0 3px #000;pointer-events:none';bar.append(label)}fill.style.width=pct+'%';bar.querySelector('[data-xp-label]').textContent='EXP '+xp+' / '+stats.level*95+' · '+pct.toFixed(1)+'%'}
 if($('sheet').open)showSheet(stats,xp,hp)
}
