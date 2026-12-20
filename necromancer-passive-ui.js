import {necroPassives,necroPassiveIcon} from './necromancer-passive-art.js?v=1';
const bonuses=[1.2,2,.1,2.5,1.5];
const integer=n=>Math.max(0,Math.floor(Number(n)||0));
export function necroPassiveRank(data,level,i){
 const skill=necroPassives[i];
 return skill&&level>=(i===0?1:skill.level)?Math.max(0,Math.min(10,1+Math.floor(level/5),integer(data.passiveRanks?.[i]))):0;
}
export function necroPassiveBook(data,level,boss=false,random=Math.random){
 const eligible=necroPassives.map((s,i)=>({s,i})).filter(({s,i})=>level>=s.level&&necroPassiveRank(data,level,i)<10);
 if(!eligible.length||random()>=(boss?.18:.006))return null;
 const {s,i}=eligible[Math.min(eligible.length-1,Math.floor(random()*eligible.length))];
 data.passiveBooks??=[];
 data.passiveBooks[i]=integer(data.passiveBooks[i])+1;
 return {index:i,name:'Книга: '+s.name};
}
export function necroPassivePanel(data,level,getGold,spend,save){
 const root=document.createElement('div');
 function render(){
  root.replaceChildren();
  const enabled=typeof getGold==='function'&&typeof spend==='function'&&typeof save==='function';
  if(enabled){
   const balance=document.createElement('small');balance.style.color='#edca85';balance.textContent='Золото: '+integer(getGold()).toLocaleString('ru-RU');root.append(balance);
  }
  necroPassives.forEach((s,i)=>{
   const rank=necroPassiveRank(data,level,i),books=integer(data.passiveBooks?.[i]),cost=100*rank*rank,row=document.createElement('div');
   Object.assign(row.style,{display:'flex',alignItems:'center',gap:'8px',padding:'8px',borderBottom:'1px solid #365047',flexWrap:'wrap'});
   const art=necroPassiveIcon(i);art.style.width=art.style.height='44px';art.style.opacity=rank?'1':'.45';
   const info=document.createElement('div');info.style.flex='1';info.style.minWidth='120px';
   const title=document.createElement('strong');title.style.color='#b7dfc5';title.textContent=s.name+' · '+(rank?rank+'/10':'Ур. '+(i===0?1:s.level));
   const desc=document.createElement('div');desc.textContent=s.description;
   const bonus=document.createElement('small');bonus.textContent=rank?'Текущий бонус: '+(bonuses[i]*rank).toFixed(1)+'%'+(rank===10?' · Максимум':' · Книг: '+books):'Недоступно';
   const req=document.createElement('div');req.textContent=rank&&rank<10?'След. ранг: ур. '+Math.max(i===0?1:s.level,rank*5):'';info.append(title,desc,bonus,req);row.append(art,info);
   function button(label,disabled,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;row.append(b)}
   function upgrade(byBook){
    const current=necroPassiveRank(data,level,i);
    if(!enabled||!current||current>=Math.min(10,1+Math.floor(level/5))){render();return;}
    if(byBook){
     if(integer(data.passiveBooks?.[i])<1){render();return;}
     data.passiveBooks[i]--;
    }else{
     const price=100*current*current;
     if(!(Number(getGold())>=price)||spend(price)===false){render();return;}
    }
    data.passiveRanks??=[];
    data.passiveRanks[i]=current+1;
    save();render();
   }
   if(rank&&rank<10){const locked=rank>=1+Math.floor(level/5);
    button(cost.toLocaleString('ru-RU')+' зол.',locked||!enabled||!(Number(getGold())>=cost),()=>upgrade(false));
    button('Книга',locked||!enabled||books<1,()=>upgrade(true));
   }
   root.append(row);
  });
 }
 render();return root;
}
