// Shared telegraphed abilities for the final boss of Tower floor II.
export function updateSealWardenSkills(mobs,time,hero,damage,onImpact){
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
   if(s.kind==='meteor')onImpact?.(s);
   const d=Math.hypot(hero.x-(s.kind==='meteor'?s.targetX:m.x),hero.y-(s.kind==='meteor'?s.targetY:m.y));
   const radius=s.kind==='cleave'?110:s.kind==='meteor'?75:145;
   if(d<radius)damage(Math.round((s.kind==='nova'?15:s.kind==='meteor'?18:20)*(s.phase===2?1.3:1)),s.kind);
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
  if(s.kind==='cleave'){
   const charge=Math.min(1,p/.78),burst=s.done?Math.min(1,(time-s.at-s.duration)/.5):0;
   c.save();
   // Cracks and burning runes grow across the ground while the blade charges.
   for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9+.24,len=radius*(.25+.7*charge),start=15+charge*10;
    c.strokeStyle=i%2?'#ffab55':'#e84930';c.lineWidth=1.5+charge*2.5;c.globalAlpha=s.done?1-burst:.3+.65*charge;
    c.shadowColor='#ff702e';c.shadowBlur=8+charge*10;
    c.beginPath();c.moveTo(Math.cos(a)*start,Math.sin(a)*start);
    c.lineTo(Math.cos(a+.08)*len*.47,Math.sin(a+.08)*len*.47);
    c.lineTo(Math.cos(a-.05)*len*.72,Math.sin(a-.05)*len*.72);
    c.lineTo(Math.cos(a)*len,Math.sin(a)*len);c.stroke();
    const runeR=radius*.77;
    c.save();c.translate(Math.cos(a)*runeR,Math.sin(a)*runeR);c.rotate(a);
    c.strokeStyle='#ffca7a';c.lineWidth=2;c.beginPath();c.moveTo(-6,-7);c.lineTo(0,7);c.lineTo(6,-7);c.stroke();c.restore();
   }
   // Directional blade eruption: three layered, jagged flaming cuts rather than just a circle.
   if(p>.62){
    const sweep=s.done?1:Math.min(1,(p-.62)/.38);
    c.save();c.rotate(-.55+sweep*.85);c.globalAlpha=s.done?Math.max(0,1-burst):.45+.5*sweep;
    for(let layer=0;layer<3;layer++){
     const length=radius*(.68+layer*.12),thick=12+layer*7;
     c.shadowColor=layer?'#ff552c':'#fff2ba';c.shadowBlur=layer?20:10;
     c.strokeStyle=['#fff5c5','#ffb54c','#d93d30'][layer];c.lineWidth=thick;c.lineCap='round';
     c.beginPath();c.moveTo(-length*.7,-38+layer*8);
     c.quadraticCurveTo(0,-length*.7-layer*5,length*.8,16+layer*8);c.stroke();
    }
    for(let i=0;i<16;i++){
     const a=-2.6+i*.27,dist=30+sweep*(40+i%4*14);
     c.fillStyle=i%3?'#ff9d4d':'#fff2b8';c.fillRect(Math.cos(a)*dist,Math.sin(a)*dist-20,3+i%4,3+i%4);
    }
    c.restore();
   }
   // Rising embers and jets of flame in the charging ground fissures.
   if(!s.done){
    for(let i=0;i<18;i++){
     const a=i*2.399,rad=25+(i%5)*16,jet=(time*42+i*17)%38;
     c.globalAlpha=(.25+.7*charge)*(1-jet/45);
     c.fillStyle=i%3?'#ff8c39':'#ffe6a3';
     c.beginPath();c.ellipse(Math.cos(a)*rad,Math.sin(a)*rad-jet,2+charge*2,5+charge*5,0,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
   }
   if(s.done){
    c.globalAlpha=Math.max(0,1-burst);
    const flash=c.createRadialGradient(0,0,4,0,0,90+burst*55);
    flash.addColorStop(0,'#fff4c0ee');flash.addColorStop(.25,'#ffb54faa');flash.addColorStop(1,'#fa4c2900');
    c.fillStyle=flash;c.beginPath();c.arc(0,0,90+burst*55,0,Math.PI*2);c.fill();
    c.strokeStyle='#ffe0a0';c.lineWidth=16*(1-burst)+2;c.beginPath();c.arc(0,0,25+burst*radius,0,Math.PI*2);c.stroke();
    for(let i=0;i<20;i++){
     const a=i*2.399,r=20+burst*(65+i%4*17),sz=(4+i%3*2)*(1-burst);
     c.fillStyle=i%3?'#ff8d36':'#fff0a6';c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r,Math.max(.5,sz),0,Math.PI*2);c.fill();
    }
   }
   c.restore();
  }
  if(s.kind==='meteor'){
   // Heavy volcanic projectile: layered fire, rock, sparks, heat and shockwave.
   const fall=Math.min(1,Math.pow(p,2.1));
   const mx=-115*(1-fall),my=-305*(1-fall);
   if(!s.done){
    c.save();c.translate(mx,my);
    const size=25+15*p,trail=100+160*p;
    const heat=c.createRadialGradient(0,0,4,0,0,76);
    heat.addColorStop(0,'#fff2bbdd');heat.addColorStop(.25,'#ffb347aa');heat.addColorStop(.65,'#ff4b3155');heat.addColorStop(1,'#ff382000');
    c.fillStyle=heat;c.beginPath();c.arc(0,0,76,0,Math.PI*2);c.fill();
    for(let layer=0;layer<3;layer++){
     const w=22+layer*12,tail=trail*(1-layer*.2),wiggle=Math.sin(time*18+layer)*12;
     const grad=c.createLinearGradient(0,-tail,0,12);
     grad.addColorStop(0,'#ff4c1900');grad.addColorStop(.4,layer===0?'#df392d88':'#ff6b2477');grad.addColorStop(1,layer===2?'#fff1af':'#ff9b3d');
     c.fillStyle=grad;c.beginPath();c.moveTo(-w*.65,4);c.quadraticCurveTo(-w+wiggle,-tail*.48,-wiggle,-tail);
     c.quadraticCurveTo(w+wiggle,-tail*.55,w*.8,4);c.closePath();c.fill();
    }
    for(let i=0;i<15;i++){
     const a=i*2.399+time*(2+i%3),dist=18+((time*26+i*17)%75),sz=2+i%4;
     c.fillStyle=i%3?'#ffad46':'#ffe8aa';c.fillRect(Math.cos(a)*dist,Math.sin(a)*dist-((i*13+time*30)%35),sz,sz);
    }
    c.shadowColor='#ff6d28';c.shadowBlur=20;
    c.fillStyle='#ff7a32';c.beginPath();c.arc(0,0,size+6,0,Math.PI*2);c.fill();
    c.shadowBlur=0;c.fillStyle='#3a2730';c.beginPath();
    for(let i=0;i<12;i++){const a=i*Math.PI/6,r=size*(i%3===0?1.1:i%2===0?.9:1);i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
    c.closePath();c.fill();
    c.strokeStyle='#ffb65e';c.lineWidth=3.8;c.beginPath();c.moveTo(-size*.75,-size*.3);c.lineTo(-size*.2,-size*.15);c.lineTo(size*.12,size*.55);c.lineTo(size*.65,size*.2);c.stroke();
    c.strokeStyle='#fff2b2';c.lineWidth=2;c.beginPath();c.moveTo(-size*.1,-size*.8);c.lineTo(size*.25,-size*.3);c.lineTo(size*.55,-size*.55);c.stroke();
    c.restore();
   }else{
    const impact=Math.min(1,(time-(s.at+s.duration))/.5);
    const fade=1-impact;
    c.save();c.globalAlpha=fade;
    const blast=c.createRadialGradient(0,0,0,0,0,115*impact+25);
    blast.addColorStop(0,'#fff1b8cc');blast.addColorStop(.25,'#ffad57bb');blast.addColorStop(.65,'#e84b3a55');blast.addColorStop(1,'#e84b3a00');
    c.fillStyle=blast;c.beginPath();c.arc(0,0,115*impact+25,0,Math.PI*2);c.fill();
    for(let j=0;j<2;j++){
     c.strokeStyle=j?'#ff8b42':'#ffe5a1';c.lineWidth=(j?16:7)*fade+2;
     c.beginPath();c.arc(0,0,16+(radius+18)*Math.min(1,impact*(j?1.05:1.35)),0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<22;i++){
     const a=i*2.399,r=14+impact*(50+i%5*17),size=(3+i%4*2)*fade+1;
     c.fillStyle=i%3?'#ff913d':'#ffe6aa';c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r*.67,size,0,Math.PI*2);c.fill();
    }
    for(let i=0;i<7;i++){
     const a=i*Math.PI*2/7+time*.3,r=18+impact*(65+i%3*12);
     c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r*.55);c.rotate(a+impact*3);
     c.fillStyle='#4c3234';c.beginPath();c.moveTo(-8*fade,-5*fade);c.lineTo(10*fade,-3*fade);c.lineTo(5*fade,9*fade);c.closePath();c.fill();c.restore();
    }
    c.restore();
   }
  }
  if(s.kind==='nova'){
   const charge=Math.min(1,p),impact=s.done?Math.min(1,(time-s.at-s.duration)/.5):0;
   c.save();
   if(!s.done){
    const glow=c.createRadialGradient(0,0,0,0,0,95);
    glow.addColorStop(0,'#f7d5ff'+Math.round(80+charge*120).toString(16).padStart(2,'0'));
    glow.addColorStop(.3,'#ad49f077');glow.addColorStop(1,'#5b1c9900');
    c.fillStyle=glow;c.beginPath();c.arc(0,0,95,0,Math.PI*2);c.fill();
    for(let j=0;j<3;j++){
     c.save();c.rotate(time*(j%2?-.9:1.1)+j*2);
     c.strokeStyle=['#f1baff','#b964fa','#ee75e4'][j];c.lineWidth=2+j;c.shadowColor='#b763ff';c.shadowBlur=13;
     c.beginPath();c.ellipse(0,0,28+charge*40+j*13,13+charge*26+j*7,j*.5,0,Math.PI*2);c.stroke();c.restore();
    }
    for(let k=0;k<16;k++){
     const a=k*Math.PI/8+time*.45,outer=radius*(.25+.7*charge);
     c.strokeStyle=k%2?'#bc5af5':'#f5b4ff';c.lineWidth=2+charge*2;c.globalAlpha=.35+.6*charge;
     c.beginPath();c.moveTo(Math.cos(a)*22,Math.sin(a)*22);
     c.lineTo(Math.cos(a+.08)*outer*.62,Math.sin(a+.08)*outer*.62);
     c.lineTo(Math.cos(a)*outer,Math.sin(a)*outer);c.stroke();
    }
    for(let k=0;k<28;k++){
     const a=k*2.399+time*(k%2?1:-1),rad=18+((k*19+time*38)%100);
     c.fillStyle=k%3?'#c07bff':'#fff0ff';c.globalAlpha=.35+charge*.6;
     c.fillRect(Math.cos(a)*rad,Math.sin(a)*rad,2+k%3,2+k%3);
    }
   }else{
    const fade=1-impact;
    const blast=c.createRadialGradient(0,0,0,0,0,145*impact+20);
    blast.addColorStop(0,'#fff3ffcc');blast.addColorStop(.22,'#d38effbb');blast.addColorStop(.6,'#913ee177');blast.addColorStop(1,'#61239b00');
    c.globalAlpha=fade;c.fillStyle=blast;c.beginPath();c.arc(0,0,145*impact+20,0,Math.PI*2);c.fill();
    for(let j=0;j<3;j++){
     c.strokeStyle=['#fff2ff','#d98dff','#8437d9'][j];c.lineWidth=(16-j*4)*fade+2;
     c.shadowColor='#bc67ff';c.shadowBlur=18;
     c.beginPath();c.arc(0,0,18+Math.min(1,impact*(1.55-j*.2))*radius,0,Math.PI*2);c.stroke();
    }
    for(let k=0;k<30;k++){
     const a=k*2.399,rad=18+impact*(65+k%5*21),sz=(3+k%4*2)*fade+1;
     c.fillStyle=k%3?'#b65cff':'#ffe6ff';c.beginPath();c.arc(Math.cos(a)*rad,Math.sin(a)*rad,sz,0,Math.PI*2);c.fill();
    }
    for(let k=0;k<9;k++){
     const a=k*Math.PI*2/9+time*.2,r=25+impact*(70+k%3*13);
     c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r);c.rotate(a+impact*3);
     c.fillStyle='#65358c';c.beginPath();c.moveTo(-9*fade,-5*fade);c.lineTo(8*fade,-4*fade);c.lineTo(3*fade,10*fade);c.closePath();c.fill();c.restore();
    }
   }
   c.restore();
  }
  c.restore();
 }
}
