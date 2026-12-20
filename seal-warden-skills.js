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
  if(s.kind==='meteor'){
   // Real descending fireball, with acceleration, glowing tail and impact.
   const fall=Math.min(1,Math.pow(p,1.8));
   const height=260*(1-fall),mx=-105*(1-fall),my=-height;
   if(!s.done){
    c.save();c.translate(mx,my);
    const trail=70+95*p;
    const flame=c.createLinearGradient(0,-trail,0,12);
    flame.addColorStop(0,'#ff653000');flame.addColorStop(.55,'#ff762b77');flame.addColorStop(1,'#ffe4a8');
    c.fillStyle=flame;c.beginPath();c.moveTo(-16,0);c.lineTo(-25,-trail);c.lineTo(20,-trail*.68);c.lineTo(17,0);c.closePath();c.fill();
    for(let i=0;i<6;i++){const a=i*2.399+time*5,r=21+Math.sin(time*9+i)*6;c.fillStyle=i%2?'#ff9e46':'#ffdf96';c.fillRect(Math.cos(a)*r,Math.sin(a)*r,4,4)}
    c.shadowColor='#ff6a2c';c.shadowBlur=24;c.fillStyle='#f5a34b';c.beginPath();c.arc(0,0,22+Math.sin(time*13)*2,0,Math.PI*2);c.fill();
    c.fillStyle='#56303b';c.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI*2/9;c.lineTo(Math.cos(a)*(15+i%2*4),Math.sin(a)*(15+i%2*4))}c.closePath();c.fill();
    c.strokeStyle='#ffd5a1';c.lineWidth=3;c.beginPath();c.moveTo(-10,-7);c.lineTo(1,-2);c.lineTo(7,10);c.stroke();c.restore();
   }else{
    const impact=Math.min(1,(time-(s.at+s.duration))/.5);
    c.save();c.globalAlpha=1-impact;c.shadowColor='#ff8c43';c.shadowBlur=22;
    const ringRadius=18+radius*impact;c.strokeStyle='#ffd28b';c.lineWidth=12*(1-impact)+2;
    c.beginPath();c.arc(0,0,ringRadius,0,Math.PI*2);c.stroke();
    for(let i=0;i<14;i++){const a=i*Math.PI*2/14,r=18+impact*(50+i%4*12);c.fillStyle=i%2?'#ff7b3b':'#ffdaa0';c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,5*(1-impact)+1,0,Math.PI*2);c.fill()}
    c.restore();
   }
  }
  if(s.kind==='nova'){for(let k=0;k<8;k++){let a=k*Math.PI/4+time;c.strokeStyle='#ce8cff';c.lineWidth=2;c.beginPath();c.moveTo(Math.cos(a)*30,Math.sin(a)*30);c.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);c.stroke()}}
  c.restore();
 }
}
