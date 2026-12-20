import {necroActivePanel} from './necromancer-active-ui.js?v=passive45';
import {necroPassivePanel,necroPassiveBook,necroPassiveRank} from './necromancer-passive-ui.js?v=passive45';
export function necroProgress(nickname){
 const key='ash.skills.v1.'+String(nickname||'preview').toLowerCase()+'.necromancer';
 const data={ranks:[0,0,0,0],books:[0,0,0,0],passiveRanks:[0,0,0,0,0],passiveBooks:[0,0,0,0,0],ascension:-1,specialization:-1};
 try{const stored=JSON.parse(localStorage.getItem(key)||'null');if(stored&&typeof stored==='object')Object.assign(data,stored)}catch{}
 const save=()=>localStorage.setItem(key,JSON.stringify(data));
 return {data,save,rank:(level,i)=>level>=[1,10,20,30][i]?Math.max(0,Math.min(10,1+Math.floor(level/5),Number(data.ranks[i])||0)):0,passive:(level,i)=>necroPassiveRank(data,level,i),dropBook(level,boss){const book=necroPassiveBook(data,level,boss);if(book)save();return book}};
}
export function necroSkillMenu(progress,level,getGold,spend){
 const root=document.createElement('div'),tabs=document.createElement('div'),body=document.createElement('div');let active=0;
 const buttons=['Активные','Пассивные'].map((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{active=i;render()};tabs.append(b);return b});
 function render(){buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===active));b.style.borderColor=i===active?'#8ed3aa':''});body.replaceChildren((active?necroPassivePanel:necroActivePanel)(progress.data,level,getGold,spend,progress.save))}
 root.append(tabs,body);render();return root;
}
