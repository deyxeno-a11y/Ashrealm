// Shared battle ground anchor for the perspective-style tower floors.
// All four hero models have feet at about 33 world units below the body origin.
const towerFloor=()=>document.documentElement.dataset.ashTowerFloor;
const RUNE_CENTER_Y=495/650, HERO_FEET=33;
const groundTop=floor=>floor==='2'?.55:350/650;
export function towerHeroOrigin(height,scale){
 const floor=towerFloor();
 return floor==='2'||floor==='3'?height*RUNE_CENTER_Y-HERO_FEET*scale:height*.504;
}
// Restrict only to the walkable floor, never to the decorative circle.
export function towerArenaBounds(actor,w,h,s,originY,isHero){
 const floor=towerFloor();if(floor!=='2'&&floor!=='3')return false;
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
 const horizontal=Math.max(0,w/s*.5-(isHero?12:36));
 const feet=isHero?HERO_FEET:0;
 actor.x=clamp(actor.x,-horizontal,horizontal);
 actor.y=clamp(actor.y,(h*(isHero?groundTop(floor):.56)-originY)/s-feet,(h*(isHero?.97:.91)-originY)/s-feet);
 return true;
}
// Second-floor Tower environment, drawn behind combatants on the battle canvas.
export function drawTowerSecondFloor(c,w,h){
 if(document.documentElement.dataset.ashTowerFloor!=='2')return;
 c.save();c.setTransform(1,0,0,1,0,0);
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#111421');g.addColorStop(.55,'#322333');g.addColorStop(1,'#4c3330');c.fillStyle=g;c.fillRect(0,0,w,h);
 const horizon=h*groundTop('2');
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
 const floor=c.createLinearGradient(0,horizon,0,h);floor.addColorStop(0,'#54434b');floor.addColorStop(1,'#29252e');c.fillStyle=floor;c.fillRect(0,horizon,w,h-horizon);
 c.strokeStyle='#a77b6a66';c.lineWidth=2;for(let i=-7;i<=7;i++){c.beginPath();c.moveTo(w*.5+i*w*.023,horizon);c.lineTo(w*.5+i*w*.11,h);c.stroke()}for(let i=1;i<=7;i++){let yy=horizon+(h-horizon)*(i/7)**1.6;c.beginPath();c.moveTo(0,yy);c.lineTo(w,yy);c.stroke()}
 // Cracks, runic embers and a distinctive central stone dais.
 c.strokeStyle='#d58a6088';c.lineWidth=3;c.beginPath();c.ellipse(w*.5,h*RUNE_CENTER_Y,w*.19,h*.06,0,0,Math.PI*2);c.stroke();c.strokeStyle='#d58a6055';c.lineWidth=2;c.beginPath();c.ellipse(w*.5,h*RUNE_CENTER_Y,w*.155,h*.046,0,0,Math.PI*2);c.stroke();
 for(let i=0;i<18;i++){let px=w*(.09+((i*47)%83)/100),py=h*(.61+((i*19)%34)/100);c.fillStyle=i%3?'#f0a26c99':'#f7d1a8';c.fillRect(px,py,2+i%3,2+i%3)}
 c.restore();
}

export function drawTowerThirdFloor(c,w,h){
 if(document.documentElement.dataset.ashTowerFloor!=='3')return;
 c.save();c.setTransform(1,0,0,1,0,0);c.scale(w/1000,h/650);
 const grad=(x,y,X,Y,a,b)=>{const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 c.fillStyle=grad(0,0,0,650,'#080e1d','#243746');c.fillRect(0,0,1000,650);
 for(let side of [0,1])for(let j=0;j<3;j++){let x=side?710+j*100:20+j*100;c.fillStyle='#101a28';c.fillRect(x,65,82,285);c.strokeStyle='#786a48';c.lineWidth=3;c.strokeRect(x,65,82,285);for(let k=0;k<5;k++){let y=110+k*47;c.fillStyle='#78664b';c.fillRect(x,y,82,5);for(let i=0;i<8;i++){let bh=17+(i*13+j*7+k*11)%23;c.fillStyle=['#364a62','#665344','#384b49','#725d46'][ (i+j+k)%4];c.fillRect(x+5+i*9,y-bh,7,bh);c.fillStyle='#b7a16b';c.fillRect(x+6+i*9,y-bh+5,5,2)}}}
 c.fillStyle='#101c2b';c.beginPath();c.moveTo(350,350);c.lineTo(350,160);c.quadraticCurveTo(350,45,500,20);c.quadraticCurveTo(650,45,650,160);c.lineTo(650,350);c.closePath();c.fill();c.strokeStyle='#8e805e';c.lineWidth=9;c.stroke();
 c.fillStyle=grad(420,0,580,0,'#17283a','#34495b');c.fillRect(420,125,160,225);c.strokeStyle='#b7a16b';c.lineWidth=3;c.strokeRect(420,125,160,225);c.beginPath();c.moveTo(500,125);c.lineTo(500,350);c.stroke();
 for(let x of [315,685]){c.fillStyle=grad(x-17,0,x+17,0,'#182634','#68717a');c.fillRect(x-17,38,34,315);c.fillStyle='#8c8065';c.fillRect(x-25,38,50,12);c.fillRect(x-25,340,50,13)}
 c.fillStyle=grad(0,350,0,650,'#344451','#111c2a');c.fillRect(0,350,1000,300);c.strokeStyle='#8295a344';c.lineWidth=1.5;for(let i=-10;i<=10;i++){c.beginPath();c.moveTo(500+i*20,350);c.lineTo(500+i*115,650);c.stroke()}for(let i=1;i<=8;i++){let y=350+300*(i/8)**1.6;c.beginPath();c.moveTo(0,y);c.lineTo(1000,y);c.stroke()}
 c.shadowColor='#62caff';c.shadowBlur=15;c.strokeStyle='#71c9e8';c.lineWidth=2;for(let r of [35,48]){c.beginPath();c.arc(500,230,r,0,Math.PI*2);c.stroke()}c.beginPath();c.ellipse(500,650*RUNE_CENTER_Y,155,48,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(500,650*RUNE_CENTER_Y,125,37,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
 for(let i=0;i<20;i++){let x=70+(i*137)%860,y=80+(i*83)%260;c.save();c.translate(x,y);c.rotate(Math.sin(i)*.6);c.fillStyle='#d8c9a066';c.fillRect(-6,-9,12,18);c.restore()}
 c.restore();
}
