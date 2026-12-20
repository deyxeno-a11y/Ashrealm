import {necroPassives,necroPassiveIcon} from './necromancer-passive-art.js?v=1';
export function necroPassiveRank(data,level,i){return level>=necroPassives[i].level?Math.max(1,Math.min(10,data.passiveRanks?.[i]||1)):0}
export function necroPassivePanel(data,level){
const root=document.createElement('div');
necroPassives.forEach((s,i)=>{const rank=necroPassiveRank(data,level,i),row=document.createElement('div');Object.assign(row.style,{display:'flex',alignItems:'center',gap:'8px',padding:'8px',borderBottom:'1px solid #365047'});
const art=necroPassiveIcon(i);art.style.width=art.style.height='44px';art.style.opacity=rank?'1':'.45';
const info=document.createElement('div');info.style.flex='1';const title=document.createElement('strong');title.style.color='#b7dfc5';title.textContent=s.name+' · '+(rank?rank+'/10':'Ур. '+s.level);const desc=document.createElement('div');desc.textContent=s.description;const bonus=document.createElement('small');bonus.textContent=rank?'Текущий бонус: '+([2,3,.2,5,3][i]*rank).toFixed(i===2?1:0)+'%':'Недоступно';info.append(title,desc,bonus);row.append(art,info);root.append(row)});return root}
