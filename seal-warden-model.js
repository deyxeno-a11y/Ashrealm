import {drawAshGuard} from './ash-guard-model.js?v=cleave1';
export function drawSealWarden(c,m,time){
 c.save();c.translate(m.x,m.y);
 const pulse=Math.sin(time*2.4+m.phase);
 c.save();c.rotate(time*.35);c.strokeStyle='#f4ae73';c.lineWidth=3;c.shadowColor='#ef7657';c.shadowBlur=16;
 for(let k=0;k<3;k++){c.beginPath();c.arc(0,-42,75+k*8,k*2.1,k*2.1+Math.PI*1.45);c.stroke()}
 c.restore();
 c.fillStyle='#180b1a99';c.beginPath();c.ellipse(0,30,43,10,0,0,Math.PI*2);c.fill();
 for(let k=0;k<9;k++){let a=time*.6+k*Math.PI*2/9,r=70+Math.sin(time*2+k)*8;c.fillStyle=k%2?'#ffb16b':'#e16c9d';c.fillRect(Math.cos(a)*r-2,-42+Math.sin(a)*r*.5,4,4)}
 c.restore();
 // A colossal ancient armored guardian, animated using the Ash Guard skeleton.
 drawAshGuard(c,{...m,boss:true,phase:m.phase+time*.12},time);
 // Skill 1: the blade charges, then releases a broad fiery arc.
 const skill=m.skill;
 if(skill?.kind==='cleave'){
  const p=Math.max(0,Math.min(1,(time-skill.at)/skill.duration));
  c.save();c.translate(m.x,m.y-28);
  if(p<.72){
   const charge=p/.72;c.strokeStyle='#ffb46b';c.lineWidth=2+charge*4;c.globalAlpha=.35+charge*.6;
   for(let i=0;i<5;i++){let a=time*5+i*Math.PI*2/5;c.beginPath();c.moveTo(Math.cos(a)*55,Math.sin(a)*36);c.lineTo(Math.cos(a)*25,Math.sin(a)*15);c.stroke()}
  }else{
   const hit=(p-.72)/.28;c.globalAlpha=1-hit*.6;c.strokeStyle='#ffca85';c.lineWidth=15*(1-hit)+3;c.shadowColor='#ff743a';c.shadowBlur=18;
   c.beginPath();c.arc(0,8,85,-Math.PI*.9+hit*.4,Math.PI*.3+hit*.7);c.stroke();
   c.strokeStyle='#fff2c5';c.lineWidth=3;c.beginPath();c.arc(0,8,88,-Math.PI*.9+hit*.4,Math.PI*.3+hit*.7);c.stroke();
  }
  c.restore();
 }
 if(skill?.kind==='nova'){
  const p=Math.min(1,(time-skill.at)/skill.duration);
  c.save();c.translate(m.x,m.y-75);c.globalAlpha=skill.done?.4:1;
  c.shadowColor='#c26dff';c.shadowBlur=24;
  for(let i=0;i<7;i++){
   const a=time*(i%2?2:-2)+i*Math.PI*2/7,r=18+45*p;
   const x=Math.cos(a)*r,y=Math.sin(a)*r*.55;
   c.fillStyle=i%2?'#e7aaff':'#a44ce8';c.beginPath();c.arc(x,y,4+3*p,0,Math.PI*2);c.fill();
   c.strokeStyle='#df9dff';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x*.35,y*.35);c.stroke();
  }
  const orb=c.createRadialGradient(0,0,0,0,0,23+22*p);
  orb.addColorStop(0,'#fff3ff');orb.addColorStop(.3,'#d99bff');orb.addColorStop(1,'#7834cb00');
  c.fillStyle=orb;c.beginPath();c.arc(0,0,23+22*p,0,Math.PI*2);c.fill();
  c.restore();
 }
 c.save();c.translate(m.x,m.y);c.font='bold 15px Georgia,serif';c.textAlign='center';c.strokeStyle='#130d19';c.lineWidth=4;c.strokeText('СТРАЖ ПЕЧАТИ',0,-160);c.fillStyle='#ffce91';c.fillText('СТРАЖ ПЕЧАТИ',0,-160);c.restore();
}
