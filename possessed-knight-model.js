export function drawPossessedKnight(c,m,time){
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
