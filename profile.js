const labels=['Здоровье','Мана','Физ. атака','Маг. атака','Физ. защита','Маг. защита','Скорость атаки','Шанс крита','Крит. урон','Точность','Уклонение']
const slotNames=['Шлем','Доспех','Перчатки','Поножи','Сапоги','Оружие','Ожерелье','Серьги','Кольцо I','Кольцо II','Пояс','Плащ']
const marks=[
'M5 25V14A11 11 0 0 1 27 14V25L20 29V18L26 14L16 16L6 14L12 18V29ZM16 4V14',
'M3 10L9 4L13 8H19L23 4L29 10L24 13L23 27L16 30L9 27L8 13ZM9 14L16 18L23 14M16 18V27',
'M10 28L8 21L3 14L6 12L11 16V6L14 5L15 13V3H18L19 13L20 5H23V14L25 8H28L26 19L22 24V28ZM9 22H23',
'M7 4H25L27 28H19L16 14L13 28H5ZM7 9H25M6 21H13M19 21H26',
'M9 4H23L20 18L28 23V27H7V22L11 16ZM10 9H22M10 15L20 17M7 24H27',
'M4 28L11 21M5 16L16 27M9 18L23 4L29 3L28 10L14 23ZM13 19L25 7',
'M3 4Q6 16 16 17Q26 16 29 4M16 14L22 21L16 29L10 21Z',
'M9 11A4 4 0 1 1 9 3A4 4 0 1 1 9 11L14 21L9 27L4 21ZM23 11A4 4 0 1 1 23 3A4 4 0 1 1 23 11L28 21L23 27L18 21Z',
'M10 11A10 10 0 1 0 22 11M9 7L13 3H19L23 7L16 14ZM10 7H22',
'M10 11A10 10 0 1 0 22 11M16 2L22 8L16 14L10 8Z',
'M3 11H29V22H3ZM10 9H22V24H10ZM17 16H25',
'M9 11Q16 -4 23 11L29 28L16 25L3 28ZM9 11L16 15L23 11M16 15L11 26']
function gear(){
 return [
 ['Шлем дозорного',25,4,4],['Кожаный нагрудник',30,0,20],['Перчатки ловчего',25,7,4],['Стальные поножи',25,4,3],['Сапоги разведчика',20,10,4],[mage?'Янтарный посох':'Стальной меч',50,mage?3:2,5],['Кулон прилива',20,1,30],['Серьги провидца',20,5,4],['Перстень сокола',20,9,2],['Перстень пламени',25,8,20],['Пояс великана',20,0,15],['Плащ странника',25,6,12]]
}
function gearKey(i){return i===1?'armor':i===5?'weapon':'item'+i}
function equipped(i){return town.worn[i]!=null}
// Primary attributes are allocated per character. Earned points are derived from level,
 // so reconnects, repeat dialogs and old saves cannot duplicate the reward.
const attributePointsPerLevel=1;
const primaryAttributes=[
 {key:'intellect',name:'Интеллект',description:'+1 маг. атака',bonuses:[[3,1]]},
 {key:'strength',name:'Сила',description:'+1 физ. атака',bonuses:[[2,1]]},
 {key:'dexterity',name:'Ловкость',description:'+1% шанс крита · +1% точность',bonuses:[[7,1],[9,1]]},
 {key:'wisdom',name:'Мудрость',description:'+4 маны · +1 маг. защита',bonuses:[[1,4],[5,1]]},
 {key:'agility',name:'Проворность',description:'+2% скорость атаки · +1% уклонение',bonuses:[[6,2],[10,1]]},
 {key:'endurance',name:'Выносливость',description:'+5 здоровья · +1 физ. защита',bonuses:[[0,5],[4,1]]}
];
function primaryAttributeValue(key){return Math.max(0,Math.floor(Number(town.primaryAttributes?.[key])||0))}
function levelAttributePoints(){return Math.max(0,townProgress().level-1)*attributePointsPerLevel}
// Reserved for permanent bonuses from crafted attribute elixirs.
function elixirAttributePoints(){return Math.max(0,Math.floor(Number(town.elixirAttributePoints)||0))}
function earnedAttributePoints(){return levelAttributePoints()+elixirAttributePoints()}
function spentAttributePoints(){return primaryAttributes.reduce((sum,a)=>sum+primaryAttributeValue(a.key),0)}
function availableAttributePoints(){return Math.max(0,earnedAttributePoints()-spentAttributePoints())}
function migrateAttributeBudget(){
 if(town.attributeBudgetVersion===1)return;
 // Reallocate only characters who already spent more than the new allowance.
 if(spentAttributePoints()>earnedAttributePoints()){
  town.primaryAttributes={};
  town.attributeBudgetReset=true;
 }
 town.attributeBudgetVersion=1;
 keepTown();
}
function assignAttribute(key,index){
 if(!primaryAttributes.some(a=>a.key===key)||availableAttributePoints()<1)return false;
 const before=stats().hp;
 town.primaryAttributes??={};
 town.primaryAttributes[key]=primaryAttributeValue(key)+1;
 delete town.attributeBudgetReset;
 keepTown();
 // Reflect the new maximum HP and combat power immediately.
 if(scene==='home'){maxHP=stats().hp;life=Math.min(maxHP,life+Math.max(0,maxHP-before));hud()}
 showHero(index);
 return true;
}
function primaryAttributePanel(){
 const available=availableAttributePoints();
 return '<section class="primaryAttributes"><div class="primaryHeading"><div><h3>Характеристики</h3><small>+1 очко за уровень</small></div><div class="pointBalance'+(available?' hasPoints':'')+'"><strong>'+available+'</strong><small>Свободно</small></div></div>'+(town.attributeBudgetReset?'<p class="attributeBudgetNotice">Баланс изменён: распределите доступные очки заново.</p>':'')+'<div class="primaryRows">'+primaryAttributes.map(a=>'<div class="primaryRow"><div><strong>'+a.name+'</strong><small>'+a.description+'</small></div><b>'+primaryAttributeValue(a.key)+'</b><button type="button" data-attribute="'+a.key+'" aria-label="Повысить: '+a.name+'" '+(available?'':'disabled')+'>+</button></div>').join('')+'</div></section>';
}
function stats(worn=town.worn){
 const base=mage?[120,140,12,38,5,15,100,8,150,97,5]:[180,60,44,8,15,5,100,5,150,98,3]
 const values=base.slice()
 for(const a of primaryAttributes)for(const [i,bonus] of a.bonuses)values[i]+=primaryAttributeValue(a.key)*bonus;
 for(const id of Object.values(worn)){let {k,n}=itemData(id);values[k]+=n}
 values[9]=Math.min(100,values[9]);values[7]=Math.min(100,values[7]);values[10]=Math.min(100,values[10])
 let [hp,mp,atk,magic,def,res,speed,crit,mult,acc,dodge]=values
 let power=Math.round(hp+mp*.4+(def+res)*3+dodge*4+(mage?magic:atk)*5*speed/100*(1+crit*(mult-100)/10000)*acc/100)
 return {base,values,hp,mp,def,res,speed,crit,mult,acc,dodge,power,boost:values[mage?3:2]-base[mage?3:2]}
}
const sheet=document.createElement('dialog')
sheet.id='sheet'
sheet.innerHTML='<div class="sheetHead"><div><small>ВАЛЬДХЕЙМ　 /　 ГЕРОЙ</small><h2 id="playerName"></h2></div><div id="might"></div><button aria-label="Закрыть">×</button></div><div class="sheetGrid"><div class="model"><canvas></canvas><div class="slots"></div></div><div class="attributes"></div></div>'
document.body.append(sheet)
const field=sel=>sheet.querySelector(sel)
field('button').onclick=()=>sheet.close()
const unit=i=>i>=6?'%':''
function showHero(index=5){
 const s=stats(), progress=townProgress()
 field('#playerName').textContent=heroName+' · '+classes[+mage]
 field('#might').innerHTML='<small>Боевая мощь</small>✦ '+s.power
 field('.attributes').innerHTML='<div class="lvl">Уровень '+progress.level+' <small>'+progress.current+' / '+progress.needed+' опыта</small></div><div class="progress"><i style="width:'+progress.percent+'%"></i></div>'+primaryAttributePanel()+'<h3 class="combatStatHeading">Боевые параметры</h3>'+labels.map((l,i)=>({l,i})).filter(({i})=>!(mage&&i===2)).map(({l,i})=>'<div class="stat"><span>'+l+'</span><b>'+(s.values[i]>s.base[i]?'<em>+'+(s.values[i]-s.base[i])+unit(i)+'</em> ':'')+s.values[i]+unit(i)+'</b></div>').join('')
 field('.attributes').querySelectorAll('[data-attribute]').forEach(b=>b.onclick=()=>assignAttribute(b.dataset.attribute,index));
 let slots=field('.slots');slots.replaceChildren()
 slotNames.forEach((name,i)=>{
 let b=document.createElement('button'),active=equipped(i)
 b.className='gear'+(active?' worn':'')+(index===i?' selected':'')
 let path=i===5&&mage?'M5 29L21 13M14 7L23 2L30 8L25 17L18 14ZM22 5L26 9L22 13L18 9Z':marks[i]
 b.innerHTML=(active?'<span class="gearItemIcon">'+symbolFor(i,town.worn[i])+'</span>':'<svg viewBox="0 0 32 32"><path d="'+path+'"/></svg>')+'<span>'+name+'</span>'
 b.title=active?itemData(town.worn[i]).name:name;b.onclick=()=>showHero(i);slots.append(b)
 })
 if(!sheet.open){sheet.showModal();portrait()}
}
function portrait(){
 if(!sheet.open)return
 let el=field('canvas'),z=el.getContext('2d'),scale=canvas.width/W
 if(el.width!==800){el.width=800;el.height=800}
 z.clearRect(0,0,800,800)
 let size=S*1.38
 z.drawImage(canvas,(W/2-size/2+(mage?0:S*.09))*scale,(Y-S*1.19)*scale,size*scale,size*scale,0,0,800,800)
 requestAnimationFrame(portrait)
}
