export function drawMorvain(c,m,t){
const cycle=t%16,kind=m.spell?.kind??Math.floor(cycle/4),u=m.spell?Math.max(0,Math.min(1,(t-m.spell.start)/m.spell.duration)):(cycle%4)/4,cast=m.combat&&!m.spell?0:Math.sin(Math.PI*u),phase2=m.combat?m.hp<=m.max*.5:Math.floor(t/16)%2===1,col=phase2?'#e5a1ff':'#7ce9ff';
c.save();c.translate(m.x,m.y);c.scale(1.45,1.45);
const ring=(x,y,r,alpha)=>{c.save();c.globalAlpha=alpha;c.strokeStyle=col;c.shadowColor=col;c.shadowBlur=14;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*.29,0,0,Math.PI*2);c.stroke();c.restore()};
ring(0,25,42+cast*8,.8);ring(0,25,55,.45);
for(let i=0;i<12;i++){let a=i*Math.PI/6+t*.3;c.save();c.translate(Math.cos(a)*49,25+Math.sin(a)*14);c.rotate(a);c.strokeStyle=col;c.beginPath();c.moveTo(-3,-4);c.lineTo(3,0);c.lineTo(-3,4);c.stroke();c.restore()}
c.translate(0,Math.sin(t*2)*4-8);
const p=(pts,f,e='#9b8c6b')=>{c.beginPath();c.moveTo(...pts[0]);for(let v of pts.slice(1))c.lineTo(...v);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=e;c.lineWidth=1.5;c.stroke()};
let g=c.createLinearGradient(-35,-65,35,30);g.addColorStop(0,'#625777');g.addColorStop(.5,'#202b43');g.addColorStop(1,'#101727');
p([[-18,-55],[-34,-37],[-25,0],[-42+Math.sin(t*4)*5,28],[-12,18],[0,33],[15,17],[42,28],[25,-3],[34,-37],[18,-55]],g);
p([[-22,-53],[-14,-79],[0,-94],[15,-79],[22,-53],[0,-43]],'#343c54');p([[-12,-72],[0,-82],[12,-72],[9,-53],[-9,-53]],'#091322');
c.shadowColor=col;c.shadowBlur=12;c.fillStyle=col;c.fillRect(-9,-65,6,3);c.fillRect(3,-65,6,3);c.shadowBlur=0;
p([[-17,-80],[-23,-96],[-8,-87],[0,-103],[8,-87],[23,-96],[17,-80]],'#a99769','#e6d4a0');
for(let side of [-1,1]){c.save();c.translate(side*26,-42);c.rotate(side*(.25+cast*.9));p([[-9,-8],[9,-8],[13,18],[-10,22]],'#526079');p([[-7,19],[7,19],[9,28],[-8,28]],'#9eb5c8');c.restore()}
c.save();c.translate(0,-18+Math.sin(t*3)*4);c.rotate(Math.sin(t*2)*.13);p([[-26,-10],[0,-5],[26,-10],[26,12],[0,17],[-26,12]],'#79613d','#e3c58b');p([[-23,-13],[0,-8],[23,-13],[23,8],[0,13],[-23,8]],'#c8d4cd','#e7e7c9');c.strokeStyle='#466b87';for(let j=0;j<4;j++){c.beginPath();c.moveTo(-19,-8+j*4);c.lineTo(-4,-5+j*4);c.moveTo(4,-5+j*4);c.lineTo(19,-8+j*4);c.stroke()}c.restore();
for(let i=0;i<18;i++){let a=t*(.7+i%3*.2)+i*2.4,r=32+i%4*6;c.fillStyle=col;c.globalAlpha=.25+.6*(1-(t+i*.17)%1);c.fillRect(Math.cos(a)*r,-35+Math.sin(a)*r*.8,2,2)}c.globalAlpha=1;
c.restore();
if(m.combat&&!m.spell)return;
c.save();c.translate(m.x,m.y);c.strokeStyle=col;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=18;
if(kind===0){for(let j=0;j<4;j++){let a=j*Math.PI/2+.4;c.beginPath();for(let i=0;i<9;i++){let r=i*13*cast,x=Math.cos(a)*r,y=Math.sin(a)*r*.5;c.ellipse(x,y,6,3,a,0,Math.PI*2)}c.globalAlpha=cast;c.stroke()}}
if(kind===1){for(let j=0;j<5;j++){let q=Math.max(0,u-j*.055),x=q*240,y=-45+q*110;c.globalAlpha=(1-q)*cast;c.lineWidth=3;c.beginPath();c.moveTo(x-45,y-12);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y,5+j*.5,0,7);c.fill()}}
if(kind===2){for(let j=0;j<3;j++){let x=(j-1)*100,y=70+j%2*35;ring(x,y,20+cast*35,.85);if(u>.65){c.globalAlpha=(1-u)*2;c.beginPath();c.moveTo(x-18,y);c.lineTo(x,y-110*cast);c.lineTo(x+18,y);c.fill()}}}
if(kind===3){for(let j=0;j<3;j++)ring(0,25,30+((u+j*.22)%1)*170,(1-u)*.8);for(let j=0;j<12;j++){let a=j*Math.PI/6+t;c.globalAlpha=cast;c.beginPath();c.moveTo(Math.cos(a)*35,Math.sin(a)*18);c.lineTo(Math.cos(a)*150*cast,Math.sin(a)*75*cast);c.stroke()}}
c.restore();
}
