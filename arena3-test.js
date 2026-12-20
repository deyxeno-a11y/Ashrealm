function drawTowerThirdFloor(c,w,h){
 if(document.documentElement.dataset.ashTowerFloor!=='3')return;
 c.save();c.setTransform(1,0,0,1,0,0);c.scale(w/1000,h/650);
 const grad=(x,y,X,Y,a,b)=>{const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 c.fillStyle=grad(0,0,0,650,'#080e1d','#243746');c.fillRect(0,0,1000,650);
 for(let side of [0,1])for(let j=0;j<3;j++){let x=side?710+j*100:20+j*100;c.fillStyle='#101a28';c.fillRect(x,65,82,285);c.strokeStyle='#786a48';c.lineWidth=3;c.strokeRect(x,65,82,285);for(let k=0;k<5;k++){let y=110+k*47;c.fillStyle='#78664b';c.fillRect(x,y,82,5);for(let i=0;i<8;i++){let bh=17+(i*13+j*7+k*11)%23;c.fillStyle=['#364a62','#665344','#384b49','#725d46'][ (i+j+k)%4];c.fillRect(x+5+i*9,y-bh,7,bh);c.fillStyle='#b7a16b';c.fillRect(x+6+i*9,y-bh+5,5,2)}}}
 c.fillStyle='#101c2b';c.beginPath();c.moveTo(350,350);c.lineTo(350,160);c.quadraticCurveTo(350,45,500,20);c.quadraticCurveTo(650,45,650,160);c.lineTo(650,350);c.closePath();c.fill();c.strokeStyle='#8e805e';c.lineWidth=9;c.stroke();
 c.fillStyle=grad(420,0,580,0,'#17283a','#34495b');c.fillRect(420,125,160,225);c.strokeStyle='#b7a16b';c.lineWidth=3;c.strokeRect(420,125,160,225);c.beginPath();c.moveTo(500,125);c.lineTo(500,350);c.stroke();
 for(let x of [315,685]){c.fillStyle=grad(x-17,0,x+17,0,'#182634','#68717a');c.fillRect(x-17,38,34,315);c.fillStyle='#8c8065';c.fillRect(x-25,38,50,12);c.fillRect(x-25,340,50,13)}
 c.fillStyle=grad(0,350,0,650,'#344451','#111c2a');c.fillRect(0,350,1000,300);c.strokeStyle='#8295a344';c.lineWidth=1.5;for(let i=-10;i<=10;i++){c.beginPath();c.moveTo(500+i*20,350);c.lineTo(500+i*115,650);c.stroke()}for(let i=1;i<=8;i++){let y=350+300*(i/8)**1.6;c.beginPath();c.moveTo(0,y);c.lineTo(1000,y);c.stroke()}
 c.shadowColor='#62caff';c.shadowBlur=15;c.strokeStyle='#71c9e8';c.lineWidth=2;for(let r of [35,48]){c.beginPath();c.arc(500,230,r,0,Math.PI*2);c.stroke()}c.beginPath();c.ellipse(500,495,155,48,0,0,Math.PI*2);c.stroke();c.beginPath();c.ellipse(500,495,125,37,0,0,Math.PI*2);c.stroke();c.shadowBlur=0;
 for(let i=0;i<20;i++){let x=70+(i*137)%860,y=80+(i*83)%260;c.save();c.translate(x,y);c.rotate(Math.sin(i)*.6);c.fillStyle='#d8c9a066';c.fillRect(-6,-9,12,18);c.restore()}
 c.restore();
}
document.documentElement.dataset.ashTowerFloor='3';const c=document.getElementById('arena');drawTowerThirdFloor(c.getContext('2d'),c.width,c.height);