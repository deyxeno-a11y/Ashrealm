import {skillDetails} from './skill-catalog.js?v=1';
import {necroSkills} from './necromancer-skills.js?v=skillrank45';
import {necroSkillIcon} from './necromancer-skill-art.js?v=1';
export function necroActivePanel(data,level,getGold,spend,save){
const root=document.createElement('div');data.ranks??=[0,0,0,0];data.books??=[0,0,0,0];
const descriptions=['Призывает скелетов на 20 секунд.','Взрывает до трёх трупов, нанося урон по области.','Проклинает до восьми врагов на 8 секунд.','Призывает костяного голема на 15 секунд.'];
function render(){root.replaceChildren();necroSkills.forEach((s,i)=>{const unlocked=level>=s.level,r=unlocked?Math.min(10,1+Math.floor(level/5),Math.max(0,data.ranks[i]||0)):0,cost=100*r*r,books=data.books[i]||0;
const row=document.createElement('div');Object.assign(row.style,{display:'flex',alignItems:'center',gap:'8px',padding:'8px',borderBottom:'1px solid #365047',flexWrap:'wrap'});
const art=necroSkillIcon(i);art.style.width=art.style.height='44px';art.style.opacity=unlocked?'1':'.45';
const info=document.createElement('div');info.style.flex='1';info.style.minWidth='120px';const title=document.createElement('strong');title.textContent=s.name+' · '+(unlocked?r+'/10':'Ур. '+s.level);title.style.color='#b7dfc5';const desc=document.createElement('div');desc.textContent=skillDetails('necromancer',i)[1]+' · Откат '+s.cooldown+' сек. / '+s.mana+' MP';const bonus=document.createElement('small');bonus.textContent=unlocked?'Базовый эффект: '+(100+7*Math.max(0,r-1))+'% · Книг: '+books:'Недоступно';info.append(title,desc,bonus);row.append(art,info);
function button(label,disabled,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;row.append(b)}
if(unlocked&&r===0){button('Изучить · 100 зол.',getGold()<100,()=>{if(getGold()<100)return;spend(100);data.ranks[i]=1;save();render()})}else if(unlocked&&r<10&&r<1+Math.floor(level/5)){button(cost+' зол.',getGold()<cost,()=>{if(getGold()<cost)return;spend(cost);data.ranks[i]=r+1;save();render()});button('Книга',books<1,()=>{if((data.books[i]||0)<1)return;data.books[i]--;data.ranks[i]=r+1;save();render()})}root.append(row)})}render();return root}
