import {drawAshGuard} from './ash-guard-model.js?v=2';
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
 c.save();c.translate(m.x,m.y);c.font='bold 15px Georgia,serif';c.textAlign='center';c.strokeStyle='#130d19';c.lineWidth=4;c.strokeText('СТРАЖ ПЕЧАТИ',0,-160);c.fillStyle='#ffce91';c.fillText('СТРАЖ ПЕЧАТИ',0,-160);c.restore();
}
