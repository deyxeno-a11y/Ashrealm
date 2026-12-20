import {necroAscensions,necroSpecializations} from './necromancer-skills.js?v=3';
import {necroAscensionIcon} from './necromancer-ascension-art.js?v=1';
export function necroAscensionPanel(stage,onChoose){
 const options=stage===2?necroSpecializations:necroAscensions;
 const root=document.createElement('section');root.setAttribute('role','dialog');root.setAttribute('aria-label','Возвышение некроманта');
 Object.assign(root.style,{padding:'16px',background:'#101c1b',border:'1px solid #927b50',borderRadius:'10px',color:'#e8e3d1',maxWidth:'560px',margin:'auto'});
 const title=document.createElement('h2');title.textContent=stage===2?'Второе возвышение — 20 уровень':'Адепт смерти — 10 уровень';root.append(title);
 const note=document.createElement('p');note.textContent='Выберите один талант. Выбор постоянный.';root.append(note);
 let selected=-1,locked=false;const buttons=[];
 for(let i=0;i<options.length;i++){const o=options[i],b=document.createElement('button');b.type='button';Object.assign(b.style,{display:'flex',alignItems:'center',gap:'12px',width:'100%',padding:'8px',margin:'8px 0',background:'#172824',border:'1px solid #46584e',borderRadius:'6px',color:'inherit',textAlign:'left'});const art=necroAscensionIcon(stage,i);art.style.width='56px';art.style.height='56px';const info=document.createElement('span'),name=document.createElement('strong'),desc=document.createElement('span');name.textContent=o.name;desc.textContent=o.description;desc.style.display='block';info.append(name,desc);b.append(art,info);b.setAttribute('aria-pressed','false');b.onclick=()=>{if(locked)return;selected=i;buttons.forEach((x,j)=>{x.style.borderColor=j===i?'#d6b875':'#46584e';x.setAttribute('aria-pressed',String(j===i))});confirm.disabled=false};buttons.push(b);root.append(b)}
 const confirm=document.createElement('button');confirm.type='button';confirm.textContent='Подтвердить возвышение';confirm.disabled=true;confirm.onclick=()=>{if(selected<0||locked)return;locked=true;confirm.disabled=true;buttons.forEach(b=>b.disabled=true);onChoose(selected)};root.append(confirm);return root
}
