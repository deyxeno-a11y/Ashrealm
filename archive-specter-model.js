export function drawArchiveSpecter(c,m,t){
c.save();c.translate(m.x,m.y);const bob=Math.sin(t*2.5+m.phase)*6,cast=m.attackAnim||0;
c.fillStyle='#07101a88';c.beginPath();c.ellipse(0,26,24,6,0,0,7);c.fill();c.translate(0,bob-12);
const p=(pts,fill,stroke='#80b7cc')=>{c.beginPath();c.moveTo(...pts[0]);for(const v of pts.slice(1))c.lineTo(...v);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()};
let g=c.createLinearGradient(-24,-50,24,30);g.addColorStop(0,'#718d9d');g.addColorStop(.4,'#263f55');g.addColorStop(1,'#101c30aa');
p([[-12,-51],[-27,-32],[-20,5],[-28+Math.sin(t*3)*7,24],[-7,15],[4,29],[18,12],[26,20],[20,-29],[12,-51]],g);
p([[-17,-49],[-19,-66],[0,-84],[18,-66],[16,-49],[0,-42]],'#344d64');p([[-11,-64],[0,-73],[11,-64],[9,-49],[-9,-49]],'#081723');
c.shadowColor='#7deaff';c.shadowBlur=10;c.fillStyle='#b3f6ff';c.fillRect(-8,-59,5,2);c.fillRect(3,-59,5,2);c.shadowBlur=0;
for(const side of [-1,1]){c.save();c.translate(side*19,-35);c.rotate(side*(.3+cast*.8));p([[-7,0],[7,0],[9,24],[-8,24]],'#3b596c');p([[-5,22],[5,22],[7,30],[-6,30]],'#8bc5d2');c.restore()}
c.save();c.translate(0,-14+Math.sin(t*3)*3);c.rotate(Math.sin(t*2)*.1);p([[-20,-7],[0,-3],[20,-7],[20,9],[0,14],[-20,9]],'#786647','#c8b88c');p([[-18,-10],[0,-6],[18,-10],[18,6],[0,10],[-18,6]],'#c7d0c4','#e0e7db');c.strokeStyle='#496e85';for(let j=0;j<3;j++){c.beginPath();c.moveTo(-15,-5+j*4);c.lineTo(-4,-2+j*4);c.moveTo(4,-2+j*4);c.lineTo(15,-5+j*4);c.stroke()}c.restore();
c.strokeStyle='rgba(115,224,255,'+(.3+cast*.6)+')';c.shadowColor='#6ce4ff';c.shadowBlur=12;c.beginPath();c.ellipse(0,-12,26+cast*15,10+cast*5,t*.5,0,7);c.stroke();c.shadowBlur=0;
for(let i=0;i<8;i++){c.fillStyle='#91e5ff99';c.fillRect(Math.sin(t+i*3)*28,-((t*18+i*13)%70),2,2)}c.restore();
}
