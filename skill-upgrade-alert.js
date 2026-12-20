import {passiveRank,passives} from './passives.js?v=1';
import {skillArt} from './skill-art.js?v=1';
export function refreshSkillAlert(id,data,level,gold,names,onOpen){
 const choices=[];
 for(let i=0;i<names.length;i++){const rank=i===3?(level>=30?Math.max(1,Number(data.ranks?.[i])||1):0):i===0?Math.max(1,Number(data.ranks?.[i])||1):Number(data.ranks?.[i])||0;
 if(level>=[1,10,20,30][i]&&rank>0&&rank<Math.min(10,1+Math.floor(level/5))&&(gold>=100*rank*rank||(i!==3&&(Number(data.books?.[i])||0)>0)))choices.push({name:names[i],i});
 else if(i===0&&rank===0&&(Number(data.books?.[i])||0)>0)choices.push({name:names[i],i})}
 for(let i=0;i<5;i++){const r=passiveRank(data,level,i);if(r>0&&r<Math.min(10,1+Math.floor(level/5))&&(gold>=100*r*r||(Number(data.passiveBooks?.[i])||0)>0))choices.push({name:passives[id][i][0],i})}
 let toast=document.getElementById('skillUpgradeToast');if(!choices.length){if(toast?.dataset.owner===id)toast.remove();return}
 const signature=choices.map(x=>x.name).join('|');if(toast?.dataset.owner===id&&toast.dataset.signature===signature){toast.style.bottom=(12+(document.getElementById('gearToast')?.offsetHeight||0)+(document.getElementById('gearToast')?10:0))+'px';return;}
 if(!toast){toast=document.createElement('aside');toast.id='skillUpgradeToast';toast.style.cssText='position:fixed;left:12px;bottom:110px;z-index:1000;display:flex;align-items:center;gap:8px;width:min(280px,calc(100vw - 24px));box-sizing:border-box;min-height:84px;padding:8px 10px;background:#101b29ed;border:1px solid #68bb94;border-radius:7px;color:#e0fbe8;font:12px system-ui;box-shadow:0 0 18px #44d69a22';document.body.append(toast)}
 toast.dataset.owner=id;toast.dataset.signature=signature;
 toast.style.bottom=(12+(document.getElementById('gearToast')?.offsetHeight||0)+(document.getElementById('gearToast')?10:0))+'px';
 const art=skillArt(id,choices[0].i,'#8dddb7');art.style.cssText='width:42px;height:42px;flex:none';
 const info=document.createElement('div'),title=document.createElement('strong');title.textContent='Доступно улучшение умения';title.style.color='#9df0be';
 const sub=document.createElement('div');sub.textContent=choices.length===1?choices[0].name:'Доступно улучшений: '+choices.length;
 const btn=document.createElement('button');btn.type='button';btn.textContent='Улучшить';btn.style.cssText='margin-top:4px;padding:5px 8px;color:#eaffed;background:#285343;border:1px solid #79bb92;border-radius:4px;cursor:pointer';btn.onclick=onOpen;
 info.append(title,sub,btn);toast.replaceChildren(art,info)
}