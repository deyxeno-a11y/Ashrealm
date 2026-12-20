function drawMorvain(c,m,t){
const cycle=t%16,kind=Math.floor(cycle/4),u=(cycle%4)/4,cast=Math.sin(Math.PI*u),phase2=Math.floor(t/16)%2===1,col=phase2?'#e5a1ff':'#7ce9ff';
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
c.save();c.translate(m.x,m.y);c.strokeStyle=col;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=18;
if(kind===0){for(let j=0;j<4;j++){let a=j*Math.PI/2+.4;c.beginPath();for(let i=0;i<9;i++){let r=i*13*cast,x=Math.cos(a)*r,y=Math.sin(a)*r*.5;c.ellipse(x,y,6,3,a,0,Math.PI*2)}c.globalAlpha=cast;c.stroke()}}
if(kind===1){for(let j=0;j<5;j++){let q=Math.max(0,u-j*.055),x=q*240,y=-45+q*110;c.globalAlpha=(1-q)*cast;c.lineWidth=3;c.beginPath();c.moveTo(x-45,y-12);c.lineTo(x,y);c.stroke();c.beginPath();c.arc(x,y,5+j*.5,0,7);c.fill()}}
if(kind===2){for(let j=0;j<3;j++){let x=(j-1)*100,y=70+j%2*35;ring(x,y,20+cast*35,.85);if(u>.65){c.globalAlpha=(1-u)*2;c.beginPath();c.moveTo(x-18,y);c.lineTo(x,y-110*cast);c.lineTo(x+18,y);c.fill()}}}
if(kind===3){for(let j=0;j<3;j++)ring(0,25,30+((u+j*.22)%1)*170,(1-u)*.8);for(let j=0;j<12;j++){let a=j*Math.PI/6+t;c.globalAlpha=cast;c.beginPath();c.moveTo(Math.cos(a)*35,Math.sin(a)*18);c.lineTo(Math.cos(a)*150*cast,Math.sin(a)*75*cast);c.stroke()}}
c.restore();
}
function drawRuneKeeper(c,m,t){
c.save();c.translate(m.x,m.y);const a=m.attackAnim||0,w=Math.sin(t*3+m.phase),pulse=.6+.4*Math.sin(t*3);
c.fillStyle='#080e1899';c.beginPath();c.ellipse(0,29,38,9,0,0,7);c.fill();
c.translate(0,Math.abs(w)*2+a*5);
function rock(points){let g=c.createLinearGradient(-35,-80,40,25);g.addColorStop(0,'#8b9ba4');g.addColorStop(.45,'#495b67');g.addColorStop(1,'#1b2b38');c.beginPath();c.moveTo(...points[0]);for(let p of points.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#14232e';c.lineWidth=2;c.stroke()}
function rune(points){c.save();c.strokeStyle='rgba(109,224,255,'+(.6+.4*pulse)+')';c.shadowColor='#57caff';c.shadowBlur=8;c.lineWidth=2;c.beginPath();c.moveTo(...points[0]);for(let p of points.slice(1))c.lineTo(...p);c.stroke();c.restore()}
for(let side of [-1,1]){c.save();c.translate(side*15,w*side*5);rock([[-10,-12],[10,-12],[13,12],[8,27],[-13,27],[-15,14]]);rune([[-5,1],[4,7],[-3,15]]);c.restore()}
rock([[-23,-60],[0,-69],[23,-60],[30,-36],[19,-7],[-19,-7],[-30,-36]]);
rock([[-16,-77],[-8,-91],[10,-91],[19,-77],[12,-61],[-12,-61]]);
rune([[-10,-76],[-3,-73],[3,-73],[11,-76]]);
rune([[0,-53],[10,-42],[0,-30],[-10,-42],[0,-53],[0,-19]]);
for(let side of [-1,1]){c.save();c.translate(side*29,-49);c.rotate(side*(.12+w*.12-a*1.25));rock([[-12,-12],[11,-15],[18,1],[10,15],[-10,13],[-17,0]]);rock([[-10,13],[10,13],[14,38],[-12,40],[-16,25]]);rock([[-15,37],[14,36],[18,52],[8,59],[-13,55],[-19,45]]);rune([[-5,19],[6,24],[-4,31]]);c.restore()}
if(a>.65){c.save();c.strokeStyle='rgba(111,220,255,'+(1-a)*1.8+')';c.lineWidth=3;c.beginPath();c.ellipse(0,27,35+a*65,9+a*15,0,0,7);c.stroke();for(let i=0;i<8;i++){let q=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(q)*22,27+Math.sin(q)*6);c.lineTo(Math.cos(q)*(45+a*40),27+Math.sin(q)*(12+a*12));c.stroke()}c.restore()}
c.restore();
}
function drawArchiveSpecter(c,m,t){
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
function drawPossessedKnight(c,m,time){
 c.save();c.translate(m.x,m.y);
 const t=time*6+m.phase,step=Math.sin(t),breath=Math.sin(time*2.8+m.phase);
 c.scale(m.boss?1.65:1.19,m.boss?1.65:1.19);c.translate(0,Math.sin(t*1.5)*1.5);c.rotate(Math.sin(t*.6)*.025+(m.attackAnim||0)*.12);
 const P=(p,f,edge='#17111f',w=1.7)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke()};
 const L=(p,col,w=2)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const G=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#a55aff00');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 c.fillStyle='#08051299';c.beginPath();c.ellipse(0,27,23,6,0,0,Math.PI*2);c.fill();
 // Split trailing mantle: midnight violet and ragged silver embroidery.
 const flutter=Math.sin(time*6+m.phase)*5;
 P([-15,-45,-25,-29,-23+flutter,1,-30+flutter,22,-9,14,0,23,12,12,28+flutter,24,19,-28,13,-46],'#172c40','#6b577b');
 L([-20,-27,-21+flutter,8,-27+flutter,18],'#aa779d',1.5);
 for(const side of [-1,1]){let x=side*9,walk=step*side*4;P([x-6,0,x+6,0,x+7+walk,18,x-5+walk,19],'#353446','#9a8aa6');P([x-7+walk,17,x+8+walk,17,x+11+walk,27,x-10+walk,27],'#252437','#a28aa3');L([x-5,9,x+5,10],'#a782b1',2)}
 // Ribbed chest armor, thin magical seams, and animated cursed heart.
 P([-15,-46,15,-46,18,-18,11,5,-11,5,-18,-18],'#344a58','#9e90aa',2.5);
 P([-12,-42,0,-47,12,-42,9,-26,0,-21,-9,-26],'#595366','#c7b1c8');
 for(let j=0;j<3;j++)L([-11,-18+j*6,0,-15+j*6,11,-18+j*6],'#8d718f',1.6);
 G(0,-29,16+breath*4,'#60caff99');P([0,-37,7,-29,0,-20,-7,-29],'#5cbde5','#e8c5ff');
 // Angular pauldrons and flexing arms.
 P([-29,-46,-16,-54,-3,-47,-9,-34,-26,-31],'#575165','#c8b0c6',2.5);
 P([9,-48,23,-56,31,-44,25,-31,8,-35],'#514c60','#c7acc6',2.5);
 for(let side of [-1,1]){let x=side*21,swing=step*side*4;P([x-6,-32,x+6,-31,x+7+swing,-11,x-7+swing,-9],'#51495e','#9e89a8');P([x-8+swing,-10,x+8+swing,-10,x+7+swing,1,x-7+swing,2],'#344a58','#ad8db2')}
 // Narrow-faced crowned helmet, long spectral crest, violet visor.
 P([-13,-55,-14,-71,-7,-81,8,-81,14,-70,12,-55,5,-46,-7,-46],'#454054','#c4adc5',2.4);
 P([-10,-69,10,-69,11,-57,-11,-57],'#161421','#7b6689');
 G(0,-61,18,'#58bfff88');L([-9,-61,-3,-59,3,-59,9,-61],'#b8efff',3);
 P([-5,-80,0,-97,5,-80,3,-72,-4,-72],'#9c8ba5','#e0c8d9');
 P([-12,-72,-23,-80,-18,-63,-12,-58],'#7b7188','#cab7ce');
 P([12,-72,23,-80,18,-63,12,-58],'#7b7188','#cab7ce');
 // Slender curved cursed saber with an independent rapid slash.
 c.save();c.translate(25,-11);const attack=Math.max(0,Math.min(1,m.attackAnim||0));const swing=Math.sin(time*5.6+m.phase);c.rotate(.18+swing*.12-attack*2.2);
 L([0,8,0,-38],'#a29aaa',5);P([-6,-30,-8,-72,2,-92,10,-73,5,-31],'#a7a7bc','#e8d8f0');
 P([-2,-31,2,-84,4,-32],'#69c5e9','#f5c5ff',1);L([-12,-29,12,-29],'#a98ba9',4);G(2,-63,20+Math.abs(swing)*8,'#58bfff66');c.restore();
 // Spectral particles, deliberately lightweight.
 for(let i=0;i<7;i++){const px=Math.sin(time*1.8+i*9)*25,py=-10-((time*(12+i%3*3)+i*19)%70);c.fillStyle=i%2?'#b48dff':'#e6c2ff';c.fillRect(px,py,2,2)}
 c.restore();
}

document.documentElement.dataset.ashTowerFloor='3';
const canvas=document.getElementById('arena'),ctx=canvas.getContext('2d');
function frame(ms){const t=ms/1000;drawTowerThirdFloor(ctx,canvas.width,canvas.height);ctx.save();ctx.scale(canvas.width/1000,canvas.height/650);for(let i=0;i<2;i++){let cycle=(t+i*1.2)%4;drawPossessedKnight(ctx,{x:390+i*220+Math.sin(t*.8+i)*25,y:470+i*35,phase:i*2,attackAnim:cycle>2.8?Math.sin((cycle-2.8)/1.2*Math.PI):0},t)}const cycle=t%4;drawArchiveSpecter(ctx,{x:500,y:410,phase:1,attackAnim:cycle<1?Math.sin(cycle*Math.PI):0},t);if(cycle>=1&&cycle<2){ctx.save();ctx.shadowColor='#7deaff';ctx.shadowBlur=18;ctx.fillStyle='#b5f4ff';ctx.beginPath();ctx.arc(500+(cycle-1)*180,390+(cycle-1)*120,6,0,7);ctx.fill();ctx.restore()}drawRuneKeeper(ctx,{x:745+Math.sin(t*.5)*12,y:545,phase:2,attackAnim:Math.max(0,Math.sin((t%5-3)*Math.PI/2))*(t%5>3?1:0)},t);drawMorvain(ctx,{x:500,y:355},t);ctx.restore();requestAnimationFrame(frame)}requestAnimationFrame(frame);
