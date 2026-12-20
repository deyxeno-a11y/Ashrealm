// Attacks lock onto a point, so moving out of the warning circle avoids the hit.
export function incoming(wave,boss,defense){
 const firstFloor=typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='1';const power=firstFloor?(boss?24:9):typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='2'?(boss?10:5):typeof document!=='undefined'&&document.documentElement.dataset.ashTowerFloor==='3'?(boss?12:4):(boss?78:19)*(1+.065*(wave-1));
 return Math.max(1,Math.round(power*100/(100+defense)))
}
export function attacks(mobs,hero,time,wave,defense){
 let total=0;
 for(const m of mobs){
  if(m.hp<=0||m.frozen>time){m.swing=null;continue}
  const third=document.documentElement.dataset.ashTowerFloor==='3';if(third&&m.type==='morvain')continue;const reach=third&&m.type==='cultist'?210:third&&m.type==='corruptedkeeper'?105:m.boss?106:78,d=Math.hypot(m.x-hero.x,m.y-hero.y);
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
   const impact=time+(m.boss?.77:.39);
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
  c.strokeStyle='#ff77587a';c.lineWidth=m.boss?6:2;c.stroke();
  c.beginPath();c.arc(a.x,a.y,a.radius,0,Math.PI*2);
  c.fillStyle=a.hit?'#ff2d2580':'#ff473416';c.fill();
  c.lineWidth=m.boss?3:1.6;c.strokeStyle=m.boss?'#ff953e':'#ff5050';c.stroke();
  c.beginPath();c.arc(a.x,a.y,a.radius*(1-p),0,Math.PI*2);
  c.strokeStyle='#ffdc9aa6';c.stroke()
 }
 c.restore()
}
