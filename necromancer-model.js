// Cohesive, foot-anchored necromancer. All weapon geometry follows the gripping hand.
export function drawNecromancerModel(c,{time=0,swing=0,cast=0,skill=-1,x=0,y=0}={}){
 const TAU=Math.PI*2, tint=['#79f5bf','#ffac79','#b69bff','#b8f0d4'][skill]||'#79f5bf';
 const motion=Math.min(1,Math.max(0,swing)),magic=Math.min(1,Math.max(0,cast));
 const breath=Math.sin(time*2.3)*1.1, sway=Math.sin(time*1.7)*1.5;
 const poly=(a,fill,stroke='#243a37',w=1.5)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const line=(a,col,w=2)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const glow=(px,py,r,col)=>{const g=c.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,col);g.addColorStop(1,'#79f5bf00');c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2)};
 c.save();c.translate(x,y);
 // Shadow remains on the ground while the figure breathes.
 c.save();c.scale(1,.27);glow(0,0,43,'#55dba84b');c.strokeStyle='#6cd4a655';c.lineWidth=2;c.beginPath();c.arc(0,0,30,0,TAU);c.stroke();c.restore();
 c.translate(0,breath-motion*2);
 // Two legs with readable boots, under one continuous robe silhouette.
 for(const side of [-1,1]){
  poly([side*4,-33,side*14,-33,side*15,-8,side*5,-8],'#263934','#647e72');
  poly([side*5,-10,side*16,-11,side*20,0,side*3,0],'#172724','#8aa99a');
 }
 poly([-16,-75,-25,-60,-30+sway,-27,-35+sway,-2,-23,3,-8,-7,0,-11,9,-7,24,3,35-sway,-2,30-sway,-27,24,-61,16,-76],
 '#18252d','#748b7c',2);
 poly([-20,-65,-27,-32,-29+sway,-4,-14,-12,-7,-52],'#294339','#4e7362');
 poly([20,-65,27,-32,29-sway,-4,14,-12,7,-52],'#263e37','#4e7362');
 poly([-6,-48,6,-48,11,-10,0,-6,-11,-10],'#0e1e22','#627c6b');
 // Left arm and sleeve: deliberate counter-motion while casting.
 const leftRaise=magic*.72+motion*.15;
 c.save();c.translate(-16,-71);c.rotate(-.15-leftRaise);
 poly([-10,-8,3,-9,9,7,-4,15,-14,5],'#445d50','#9ba99b');
 poly([-10,6,5,10,1,35,-13,31,-17,19],'#233a34','#718d79');
 poly([-11,29,0,29,2,37,-8,40],'#aab6a2','#566d5b');
 if(magic>.12){glow(-5,42,15+magic*18,tint+'aa');}
 c.restore();
 // Torso: a single fitted breastplate rather than disconnected nested polygons.
 poly([-16,-77,0,-83,16,-77,19,-49,12,-35,-12,-35,-19,-49],'#344b42','#9cae9b',2);
 poly([-11,-73,0,-79,11,-73,9,-51,0,-44,-9,-51],'#8b9d8e','#c2cbb3');
 poly([-8,-70,0,-74,8,-70,6,-57,0,-53,-6,-57],'#263e36','#d1d6bd');
 for(let i=0;i<3;i++)line([-8,-63+i*6,0,-60+i*6,8,-63+i*6],'#c9cfb6',1.5);
 poly([-18,-45,18,-45,16,-36,-16,-36],'#172a27','#b3a582');
 poly([-3,-44,0,-49,3,-44,0,-39],tint);
 // Hood and face have a single stable center.
 poly([-17,-77,-22,-94,-17,-111,-7,-123,5,-125,17,-114,22,-94,17,-77,0,-70],
 '#111d29','#698879',2);
 poly([-13,-95,-10,-109,0,-116,11,-108,14,-95,11,-80,-11,-80],'#293f37','#9aa998');
 poly([-10,-98,10,-98,11,-85,7,-78,-7,-78,-11,-85],'#aebba8','#53695b');
 poly([-10,-96,-2,-95,-5,-88,-10,-89],'#102522');
 poly([10,-96,2,-95,5,-88,10,-89],'#102522');
 c.save();c.shadowColor=tint;c.shadowBlur=7+magic*12;c.fillStyle='#baffdf';c.fillRect(-9,-94,6,2.5);c.fillRect(3,-94,6,2.5);c.restore();
 poly([-3,-86,3,-86,0,-82],'#4b6154');line([-6,-80,6,-80],'#425a4d',1.5);
 // Shoulder -> elbow -> wrist -> staff: one animated articulated chain.
 // Staff is drawn INSIDE the wrist transform, so it cannot stay behind when casting.
 const armAngle=-.12-motion*.8-magic*.38+Math.sin(time*1.4)*.035;
 c.save();c.translate(17,-72);c.rotate(armAngle);
 poly([-7,-9,10,-11,16,4,5,15,-10,7],'#758f7d','#b0c0a5');
 poly([4,9,17,12,16,29,5,39,-5,30],'#2a4338','#779987');
 line([9,12,12,28,10,35],'#b6c7a9',2);
 c.translate(10,34);c.rotate(-motion*.32-magic*.12);
 // Shaft extends through the palm. Head, gem, and particles all share this pivot.
 line([0,34,0,-88],'#101c1c',8);
 line([-1,33,-1,-86],'#9da993',3);
 line([1,28,1,-82],'#d2d4b7',1);
 poly([-9,-92,-15,-101,-7,-110,0,-105,7,-110,15,-101,9,-92,0,-83],
 '#8a9c8d','#d0dbc4');
 glow(0,-102,17+magic*17,tint+'aa');
 poly([0,-116,9,-101,0,-88,-9,-101],tint,'#e0ffe4',1.4);
 poly([-7,-6,6,-6,8,7,-6,9],'#b7c3ab','#506c59');
 line([-5,0,5,0],'#f0e9c9',2);
 if(magic>.08){
  c.save();c.globalAlpha=magic*.75;c.strokeStyle=tint;c.lineWidth=1.7;
  c.beginPath();c.ellipse(0,-102,19+magic*9,7+magic*3,time*2,0,TAU);c.stroke();
  for(let i=0;i<4;i++){const a=time*2+i*TAU/4;c.fillStyle=tint;c.fillRect(Math.cos(a)*24-2,-102+Math.sin(a)*13-2,4,4)}
  c.restore();
 }
 c.restore();
 // Small cloth highlights to integrate the silhouette.
 line([-19,-50,-24,-24,-28,-7],'#779483',1.4);
 line([19,-50,24,-24,28,-7],'#779483',1.4);
 c.restore();
}
