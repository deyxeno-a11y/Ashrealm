// Second-floor Tower environment, drawn behind combatants on the battle canvas.
export function drawTowerSecondFloor(c,w,h){
 if(document.documentElement.dataset.ashTowerFloor!=='2')return;
 c.save();c.setTransform(1,0,0,1,0,0);
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#111421');g.addColorStop(.55,'#322333');g.addColorStop(1,'#4c3330');c.fillStyle=g;c.fillRect(0,0,w,h);
 const horizon=h*.55;
 // Massive rear wall and vaulted stone arch.
 c.fillStyle='#1c1c2b';c.fillRect(0,h*.10,w,h*.48);
 for(let j=0;j<6;j++){const yy=h*(.13+j*.071);c.strokeStyle='#4c3c4a';c.lineWidth=2;c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke()}
 c.strokeStyle='#8b6759';c.lineWidth=Math.max(5,w*.012);c.beginPath();c.ellipse(w*.5,h*.52,w*.27,h*.47,0,Math.PI,Math.PI*2);c.stroke();
 c.fillStyle='#080f1c';c.beginPath();c.ellipse(w*.5,h*.54,w*.235,h*.405,0,Math.PI,Math.PI*2);c.fill();
 // Glowing fractured seal at the back of the hall.
 const x=w*.5,y=h*.35,r=Math.min(w,h)*.12;
 c.shadowColor='#f59c62';c.shadowBlur=25;c.strokeStyle='#d58c65';c.lineWidth=4;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();c.beginPath();for(let k=0;k<6;k++){let a=k*Math.PI/3;c.moveTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);c.lineTo(x+Math.cos(a+2.1)*r*.38,y+Math.sin(a+2.1)*r*.38)}c.stroke();c.shadowBlur=0;
 // Tall broken pillars, with capitals and hanging fire bowls.
 for(const side of [0,1])for(let i=0;i<3;i++){let px=side?w*(.73+i*.115):w*(.27-i*.115),pw=w*(.033+i*.014),top=h*(.13-i*.06);c.fillStyle=i%2?'#55505a':'#494652';c.fillRect(px-pw/2,top,pw,h*.53-top);c.fillStyle='#82717a';c.fillRect(px-pw*.68,top-8,pw*1.36,13);c.fillRect(px-pw*.7,h*.52,pw*1.4,13);c.fillStyle='#302b38';c.fillRect(px-pw*.32,top+9,pw*.18,h*.46-top);c.fillStyle='#ad7048';c.beginPath();c.ellipse(px,h*.52,pw*.62,5,0,0,Math.PI*2);c.fill()}
 // Distinctive tiled floor converging toward the seal.
 const floor=c.createLinearGradient(0,horizon,0,h);floor.addColorStop(0,'#54434b');floor.addColorStop(1,'#29252e');c.fillStyle=floor;c.beginPath();c.moveTo(w*.34,horizon);c.lineTo(w*.66,horizon);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.fill();
 c.strokeStyle='#a77b6a66';c.lineWidth=2;for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(w*.5+i*w*.023,horizon);c.lineTo(w*.5+i*w*.11,h);c.stroke()}for(let i=1;i<=7;i++){let yy=horizon+(h-horizon)*(i/7)**1.6;c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke()}
 // Cracks, runic embers and a distinctive central stone dais.
 c.strokeStyle='#d58a6088';c.lineWidth=3;c.beginPath();c.ellipse(w*.5,h*.79,w*.19,h*.06,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<18;i++){let px=w*(.09+((i*47)%83)/100),py=h*(.61+((i*19)%34)/100);c.fillStyle=i%3?'#f0a26c99':'#f7d1a8';c.fillRect(px,py,2+i%3,2+i%3)}
 c.restore();
}
