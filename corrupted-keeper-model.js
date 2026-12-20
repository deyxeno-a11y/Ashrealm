export function drawCorruptedKeeper(c,m,time){
 c.save();c.translate(m.x,m.y);
 const t=time*2.5+m.phase,hover=Math.sin(t)*4,breath=Math.sin(t*1.7);
 c.scale(m.boss?1.55:1.18,m.boss?1.55:1.18);c.translate(0,-8+hover);
 const P=(p,f,edge='#17111d',w=1.7)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke()};
 const L=(p,col,w=2)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const G=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ff365000');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 // Floating shadow, tattered robe hem and independently drifting cloth.
 c.fillStyle='#10091588';c.beginPath();c.ellipse(0,40,22,5,0,0,Math.PI*2);c.fill();
 const flutter=Math.sin(time*3.5+m.phase)*5;
 P([-13,-42,-23,-27,-19,1,-30+flutter,30,-13,22,-3,36,8,23,27-flutter,32,19,-23,12,-43],'#2c2035','#826074',2);
 P([-10,-24,-15,6,-9+flutter*.4,30,0,21,8,31,16,4,10,-26],'#433042','#b07d7f');
 for(let i=-2;i<=2;i++)L([i*6,-2,i*7+Math.sin(time*2+i)*4,24],'#8e5b6d',1);
 // Layered torso with cracked crimson core.
 P([-15,-44,15,-44,18,-18,9,5,-10,5,-18,-19],'#41333e','#a47a83',2.3);
 P([-11,-40,0,-47,11,-40,7,-23,0,-17,-8,-24],'#6c5363','#c39c9e');
 G(0,-27,17+breath*5,'#ef456cbb');P([0,-36,7,-28,1,-19,-7,-28],'#f15a75','#ffbec4',1.6);
 // High angular collar and hood.
 P([-23,-48,-14,-61,-5,-56,5,-56,15,-61,24,-48,12,-40,-12,-40],'#4d394d','#bd8d91');
 P([-13,-51,-15,-71,-7,-83,7,-83,16,-70,13,-51,7,-44,-7,-44],'#302739','#ad7d90',2.5);
 P([-10,-70,10,-70,10,-54,-10,-54],'#130f1b','#826077');
 G(0,-61,15,'#e64570aa');L([-8,-61,-3,-59,3,-59,8,-61],'#ff9eac',3);
 P([-7,-82,0,-94,8,-82,5,-75,-5,-75],'#7d5a71','#e4a8ad');
 // Jointed arms: floating gauntlets move separately during casting.
 for(const side of [-1,1]){
  const wave=Math.sin(time*3.2+m.phase+side)*5,x=side*21;
  P([x-side*7,-40,x+side*7,-35,x+side*10,-21+wave,x-side*5,-20+wave],'#594051','#bb8b91');
  P([x-side*6,-21+wave,x+side*7,-19+wave,x+side*9,-7+wave,x-side*6,-6+wave],'#3d2b42','#9d758a');
  const handX=x+side*(7+Math.sin(time*2.6+m.phase)*4),handY=-5+wave;
  G(handX,handY,14+breath*2,'#f34a76aa');P([handX-5,handY-5,handX+5,handY-5,handX+7,handY+6,handX-6,handY+6],'#8d6279','#efb0b7');
 }
 // Orbital rune fragments, pulsing and orbiting around the caster.
 for(let i=0;i<5;i++){let a=time*(.65+i*.06)+i*Math.PI*2/5,rx=Math.cos(a)*33,ry=-28+Math.sin(a)*16;G(rx,ry,10,'#ed507777');P([rx,ry-6,rx+5,ry,rx,ry+6,rx-5,ry],'#a95573','#ffb5b9',1)}
 // Floating ash particles.
 for(let i=0;i<8;i++){let x=Math.sin(i*9+time*1.3)*29,y=10-((time*(10+i%3*2)+i*17)%75);c.fillStyle=i%2?'#e36d85':'#ffc1ad';c.fillRect(x,y,2,2)}
 c.restore();
}
