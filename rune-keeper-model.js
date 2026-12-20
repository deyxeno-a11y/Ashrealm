export function drawRuneKeeper(c,m,t){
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
