// Attacks lock onto a point, so moving out of the warning circle avoids the hit.
export const rangedEnemy=m=>!m.boss&&(m.type==='cultist'||m.type==='frost');
export const enemyHoldRange=(m,meleeRange)=>rangedEnemy(m)?175:meleeRange;
export const enemyAttackRange=m=>rangedEnemy(m)?210:(document.documentElement.dataset.ashTowerFloor==='3'&&m.type==='corruptedkeeper'?105:m.boss?106:78);
export const enemyWindup=m=>m.boss?.77:rangedEnemy(m)?.66:.39;
export function incoming(wave,boss,defense){
 const firstFloor=typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='1';const power=firstFloor?(boss?24:9):typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='2'?(boss?10:5):typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='3'?(boss?12:4):(boss?78:19)*(1+.065*(wave-1));
 return Math.max(1,Math.round(power*100/(100+defense)))
}
export function attacks(mobs,hero,time,wave,defense){
 let total=0;
 for(const m of mobs){
  if(m.hp<=0||m.frozen>time){m.swing=null;continue}
  const third=document.documentElement.dataset.ashTowerFloor==='3';if(third&&m.type==='morvain')continue;const reach=enemyAttackRange(m),d=Math.hypot(m.x-hero.x,m.y-hero.y);
  if(m.swing){
   const a=m.swing;
   if(!a.done&&time>=a.impact){
    a.done=true;
    if(d<=reach+12&&Math.hypot(hero.x-a.x,hero.y-a.y)<=a.radius){
     total+=incoming(wave,m.boss,defense);a.hit=true
    }
   }
   if(time>=a.impact+.23)m.swing=null;
  }else if(d<=reach&&!(time<m.ready)){
   const impact=time+enemyWindup(m);
   m.swing={x:hero.x,y:hero.y,start:time,impact,radius:third&&m.type==='corruptedkeeper'?65:m.boss?51:31};
   m.ready=impact+(m.boss?2.65:2.15)+m.phase*.09
  }
 }
 return total
}
export function attackingPose(c,m,time){
 const a=m.swing;if(!a)return;
 const dx=a.x-m.x,dy=a.y-m.y,d=Math.hypot(dx,dy)||1;
 const progress=(time-a.start)/(a.impact-a.start);
 if(rangedEnemy(m)){const lean=Math.sin(Math.PI*Math.min(1,Math.max(0,progress)))*5;c.translate(dx/d*lean,dy/d*lean);return;}
 const lean=progress<1?Math.max(-9,(progress-.72)/.28*(d-14)):Math.max(0,1-(time-a.impact)/.23)*(d-14);
 c.translate(dx/d*lean,dy/d*lean)
}
export function warnings(c,mobs,time){
 c.save();
 for(const m of mobs){
  const a=m.swing;if(!a)continue;
  const p=Math.min(1,(time-a.start)/(a.impact-a.start));
  c.globalAlpha=a.done?Math.max(0,1-(time-a.impact)/.23):.55+p*.4;
  c.beginPath();c.moveTo(m.x,m.y);c.lineTo(a.x,a.y);
  c.strokeStyle=rangedEnemy(m)?(m.type==='frost'?'#8eeaff66':'#bd70ff66'):'#ff77587a';c.lineWidth=m.boss?6:2;c.stroke();
  if(rangedEnemy(m)){
   const color=m.type==='frost'?'#8defff':'#c275ff',flight=Math.max(0,Math.min(1,(p-.38)/.62));
   const x=m.x+(a.x-m.x)*flight,y=m.y+(a.y-m.y)*flight-20*(1-flight);
   c.save();c.shadowColor=color;c.shadowBlur=15;c.strokeStyle=color;c.fillStyle=color;
   if(!a.done){c.lineWidth=2.5;c.beginPath();c.moveTo(x-(a.x-m.x)*flight*.14,y-(a.y-m.y)*flight*.14);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y,4+2*Math.sin(p*Math.PI),0,Math.PI*2);c.fill();c.fillStyle='#f5edff';c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill();}
   else if(a.hit){const q=Math.min(1,Math.max(0,(time-a.impact)/.23));c.lineWidth=3;c.beginPath();c.arc(a.x,a.y,8+24*q,0,Math.PI*2);c.stroke();}
   c.restore();
  }
  c.beginPath();c.arc(a.x,a.y,a.radius,0,Math.PI*2);
  c.fillStyle=a.hit?'#ff2d2580':'#ff473416';c.fill();
  c.lineWidth=m.boss?3:1.6;c.strokeStyle=m.boss?'#ff953e':'#ff5050';c.stroke();
  c.beginPath();c.arc(a.x,a.y,a.radius*(1-p),0,Math.PI*2);
  c.strokeStyle='#ffdc9aa6';c.stroke()
 }
 c.restore()
}
