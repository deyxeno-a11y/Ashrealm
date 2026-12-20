import mage from './mage.js?v=balancetest1';
import archer from './archer.js?v=balancetest1';
import warrior from './warrior.js?v=balancetest1';
import necromancer from './necromancer-arena.js?v=balancetest1';
import {equipment,storeGear,equip,addPotion} from './equipment.js?v=gear45a';
const classes={mage,archer,warrior,necromancer};
const report=document.getElementById('report');
const run=document.getElementById('run');
function trial(id,floor,seed,previous){
 const nick='__ash_balance_test_'+crypto.randomUUID(),level=previous?.level??3;
 const original=Math.random;let x=seed>>>0;Math.random=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296};
 let battle;
 try{
  document.documentElement.dataset.ashTowerFloor=String(floor);
  document.documentElement.dataset.ashTowerBoss=floor>=2?'waiting':'';
  localStorage.setItem('ash.skills.v1.'+nick+'.'+id,JSON.stringify({ranks:[1,0,0,0],books:[0,0,0,0],passiveRanks:[1,0,0,0,0],passiveBooks:[0,0,0,0,0],ascension:-1,specialization:-1}));
  const g=previous?.gear??{items:[],worn:{}};
  storeGear(nick,id,g);addPotion(nick,id,g,'hpPotion',10);addPotion(nick,id,g,'mpPotion',10);
  battle=classes[id](null,{level,xp:previous?.xp??0,gold:previous?.gold??0,kills:0,wave:1,balanceTest:true},nick);
  let s;
  for(let i=0;i<30*360;i++){
   s=battle.testStep();
   if(floor>=2&&s.kills>=9&&document.documentElement.dataset.ashTowerBoss==='waiting')document.documentElement.dataset.ashTowerBoss='summon';
   if(s.dead||s.blocked||s.kills>=10)break;
  }
  for(const a of battle.loadout.items){if(a.slot!=='Материал'&&!Object.values(battle.loadout.worn).some(w=>w?.slot===a.slot))equip(nick,id,battle.loadout,a,s.level)}
  return {...s,gear:structuredClone(battle.loadout),win:s.kills>=10&&!s.dead};
 }finally{
  try{battle?.stop()}finally{Math.random=original;for(const k of Object.keys(localStorage))if(k.toLowerCase().includes(nick))localStorage.removeItem(k);delete document.documentElement.dataset.ashTowerFloor;delete document.documentElement.dataset.ashTowerBoss;}
 }
}
window.runBalance=async(count=10)=>{
 const rows=[],first=new Map();
 for(const floor of [1,2,3])for(const id of Object.keys(classes)){
  const samples=[];
  for(let i=0;i<count;i++){const key=id+':'+i;const prior=first.get(key);if(floor>1&&!prior?.win){samples.push({win:false,blocked:true});continue}const result=trial(id,floor,12345+i*7919+floor*100003,prior);first.set(key,result);samples.push(result);await new Promise(r=>setTimeout(r,0))}
  const wins=samples.filter(s=>s.win);
  rows.push({floor,id,runs:count,wins:wins.length,seconds:wins.length?Math.round(wins.reduce((n,s)=>n+s.time,0)/wins.length):null,deaths:samples.filter(s=>s.dead).length,blocked:samples.filter(s=>s.blocked).length,averageHP:wins.length?Math.round(wins.reduce((n,s)=>n+100*s.hp/s.maxHP,0)/wins.length):null});
  report.textContent=JSON.stringify(rows,null,2);
 }
 return rows;
};
run.onclick=async()=>{run.disabled=true;report.textContent='Тестирование…';try{await window.runBalance(Math.max(1,Math.min(100,Number(document.getElementById('runs').value)||10)))}catch(e){report.textContent+='\nОшибка: '+e.stack}finally{run.disabled=false}};
