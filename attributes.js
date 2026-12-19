// Base hit and full basic attack cycle in seconds, including recovery.
const profiles={
 mage:{name:'Маг',hit:69,cycle:.445},
 archer:{name:'Лучник',hit:64,cycle:.405},
 warrior:{name:'Воин',hit:98,cycle:.46}
};
export function attributes(id,level=1,bonus=0,rage=false){
 const base=profiles[id],steps=level-1;
 const speed=(1+Math.min(.25,steps*.005))/(rage?.68:1);
 return {
  name:base.name,level,base:base.hit,rage,
  health:1000+steps*75,mana:Infinity,defense:20+steps*2,
  attack:base.hit*(1+steps*.15+bonus)*(rage?1.5:1),
  speed,rate:speed/base.cycle,chance:.18,multiplier:1.7
 }
}
export function hit(stats,power,roll){
 const crit=roll<stats.chance;
 return {crit,value:Math.round(power/stats.base*stats.attack*(crit?stats.multiplier:1))}
}
const $=id=>document.getElementById(id);
const manaText=stats=>stats.mana===Infinity?'∞':String(stats.mana);
export function showSheet(stats,xp=0){
 const dialog=$('sheet');
 $('sheetTitle').textContent=stats.name+' · Ур. '+stats.level;
 $('sheetXP').textContent='Опыт  '+xp+' / '+stats.level*95+(stats.rage?'   ·   Берсерк':'');
 const rows=[
  ['Здоровье',stats.health+' / '+stats.health],
  ['Мана',manaText(stats)],
  ['Атака',Math.round(stats.attack)],
  ['Защита',stats.defense],
  ['Шанс крита',Math.round(stats.chance*100)+'%'],
  ['Критический урон',Math.round(stats.multiplier*100)+'%'],
  ['Скорость атаки',stats.rate.toFixed(2).replace('.',',')+' уд/с']
 ];
 const html=rows.map(([label,n])=>'<dt>'+label+'</dt><dd>'+n+'</dd>').join('');
 if($('sheetRows').innerHTML!==html)$('sheetRows').innerHTML=html;
 if(!dialog.open)dialog.showModal()
}
export function updateVitals(stats,xp){
 $('vitals').textContent='♥ '+stats.health+' / '+stats.health;
 $('mana').textContent='Мана '+manaText(stats);
 if($('sheet').open)showSheet(stats,xp)
}
