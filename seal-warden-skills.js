// Shared telegraphed abilities for the final boss of Tower floor II.
export function updateSealWardenSkills(mobs,time,hero,damage){
 for(const m of mobs){
  if(m.type!=='sealwarden'||m.hp<=0)continue;
  if(!m.skillNext)m.skillNext=time+2.2;
  if(!m.skill&&time>=m.skillNext){
   const phase=m.hp/m.max<.5?2:1;
   const turn=(m.skillTurn=(m.skillTurn||0)+1);
   const kind=turn%3===1?'cleave':turn%3===2?'meteor':'nova';
   m.skill={kind,phase,at:time,duration:kind==='meteor'?1.45:kind==='nova'?1.65:1.15,targetX:hero.x,targetY:hero.y,done:false};
   m.skillNext=time+(phase===2?3.5:4.6);
  }
  const s=m.skill;if(!s)continue;
  if(!s.done&&time>=s.at+s.duration){
   s.done=true;
   const d=Math.hypot(hero.x-(s.kind==='meteor'?s.targetX:m.x),hero.y-(s.kind==='meteor'?s.targetY:m.y));
   const radius=s.kind==='cleave'?110:s.kind==='meteor'?75:145;
   if(d<radius)damage(Math.round((s.kind==='nova'?19:s.kind==='meteor'?23:26)*(s.phase===2?1.3:1)),s.kind);
  }
  if(time>=s.at+s.duration+.5)m.skill=null;
 }
}
export function drawSealWardenSkills(c,mobs,time){
 for(const m of mobs){if(m.type!=='sealwarden'||!m.skill)continue;
  const s=m.skill,p=Math.min(1,(time-s.at)/s.duration),x=s.kind==='meteor'?s.targetX:m.x,y=s.kind==='meteor'?s.targetY:m.y;
  const radius=s.kind==='cleave'?110:s.kind==='meteor'?75:145;
  c.save();c.translate(x,y);c.fillStyle=s.done?'#e88e3d24':'#d6485440';c.strokeStyle=s.done?'#ffc078':'#ff6666';c.lineWidth=3;c.setLineDash(s.done?[]:[8,5]);
  c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fill();c.stroke();c.setLineDash([]);
  c.strokeStyle='#ffd6aa';c.lineWidth=4;c.beginPath();c.arc(0,0,radius+4,-Math.PI/2,-Math.PI/2+Math.PI*2*p);c.stroke();
  if(s.kind==='meteor'){c.strokeStyle='#ff9b62';c.lineWidth=7;c.beginPath();c.moveTo(-35,-130*(1-p));c.lineTo(12,-40*(1-p));c.stroke()}
  if(s.kind==='nova'){for(let k=0;k<8;k++){let a=k*Math.PI/4+time;c.strokeStyle='#ce8cff';c.lineWidth=2;c.beginPath();c.moveTo(Math.cos(a)*30,Math.sin(a)*30);c.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);c.stroke()}}
  c.restore();
 }
}
