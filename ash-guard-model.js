export function drawAshGuard(c,m,time){
 c.save();c.translate(m.x,m.y);
 const motion=time*5+m.phase,step=Math.sin(time*7+m.phase),breath=Math.sin(time*2.6+m.phase),bob=Math.sin(motion)*2.2+breath*.9,lean=Math.sin(time*3.1+m.phase)*.045;
 c.scale(m.boss?1.55:1.2,m.boss?1.55:1.2);c.translate(0,bob);c.rotate(lean);
 const poly=(pts,fill,stroke='#17131d',width=1.8)=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=width;c.stroke()};
 const line=(pts,color,width=2)=>{c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
 const glow=(x,y,r,col)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ff773300');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 // Ground shadow, heavy articulated boots and greaves.
 c.fillStyle='#06040b99';c.beginPath();c.ellipse(0,27,23,6,0,0,Math.PI*2);c.fill();
 for(let side of [-1,1]){const x=side*9;poly([x-6,3,x+5,3,x+7,20+step*side*2,x-5,20-step*side*2],'#3c3b43');poly([x-8,18+step*side*2,x+7,18-step*side*2,x+10,27,x-10,27],'#242530','#8e7671');line([x-4,10,x+4,12],'#b67a55',2)}
 // Tattered charcoal cloak.
 const flutter=Math.sin(time*5.3+m.phase)*5;poly([-13,-45,-23,-25,-20+flutter*.3,6,-27+flutter,20,-9+flutter*.5,12,2,22+flutter*.3,18,9,24-flutter*.5,22,19,-24,12,-45],'#332935','#7c4b45');
 // Segmented blackened breastplate and luminous chest rune.
 poly([-15,-47,14,-47,19,-17,10,6,-10,6,-19,-17],'#34363e','#a87b64',2.4);
 poly([-12,-42,0,-46,12,-42,9,-24,0,-19,-9,-24],'#62606a','#bf9a7c');
 poly([-9,-20,9,-20,12,-8,0,0,-12,-8],'#292c35','#ac765a');
 glow(0,-27,16+breath*4,'#f6a44a99');poly([0,-35,7,-27,0,-20,-7,-27],'#e9a35d','#ffdf9b',1.5);
 // Distinct oversized asymmetric shoulder plates.
 poly([-27,-43,-13,-52,-3,-47,-8,-33,-25,-30],'#55515b','#d3a17d',2.5);
 poly([8,-47,24,-52,30,-42,25,-28,9,-34],'#494751','#c79770',2.5);
 for(let side of [-1,1]){const x=side*20,armSwing=Math.sin(time*7+m.phase)*side*3;poly([x-5,-32,x+5,-30,x+7+armSwing,-9,x-6+armSwing,-8],'#4b4650','#a47760');poly([x-7+armSwing,-10,x+8+armSwing,-10,x+7+armSwing,0,x-8+armSwing,1],'#292d35','#ba8b69')}
 // Tall crested helmet, narrow ember visor and broken horns.
 poly([-13,-55,-12,-71,-6,-79,8,-79,14,-69,12,-55,6,-46,-7,-46],'#45434c','#bd9173',2.2);
 poly([-8,-69,8,-69,11,-57,-10,-57],'#22232c','#9e7164');
 glow(0,-61,17,'#f4814599');line([-8,-61,-2,-59,2,-59,8,-61],'#ffb46c',3.2);
 poly([-3,-80,2,-91,7,-80,4,-72,-4,-72],'#9e7564','#e0a681');
 poly([-13,-70,-22,-79,-19,-62,-12,-57],'#77717a','#bc9076');
 poly([13,-70,21,-76,19,-62,12,-57],'#77717a','#bc9076');
 // Long heated greatsword: weapon and swing animate independently.
 c.save();c.translate(23,-12);const swing=Math.sin(time*3.7+m.phase);
 const cleave=m.skill?.kind==='cleave'?m.skill:null;
 const progress=cleave?Math.min(1,Math.max(0,(time-cleave.at)/cleave.duration)):0;
 const windup=cleave?Math.min(1,progress/.72):0;
 const strike=cleave?Math.min(1,Math.max(0,(progress-.72)/.28)):0;
 const cleaveAngle=cleave?(strike>0?(-1.35+strike*2.9):(.18-windup*1.53)):0;
 c.rotate(cleave?cleaveAngle:(.18+swing*.32+Math.max(0,Math.sin(time*1.6+m.phase))*.22));
 line([0,8,0,-65],'#a96c45',5);poly([-6,-28,-9,-68,0,-88,9,-68,6,-28],'#a7a4a2','#f5ba79',2);
 poly([-3,-31,0,-78,3,-31],'#f0a061','#ffdba4',1);line([-14,-26,14,-26],'#c7a17a',5);glow(0,-62,20+6*Math.abs(swing),'#fa773c77');c.restore();
 // Falling embers around armor.
 for(let i=0;i<8;i++){let x=Math.sin(i*13+time*1.5)*24,y=-15-((time*(15+i%3*4)+i*17)%75);c.fillStyle=i%2?'#f8c17e':'#e8764e';c.fillRect(x,y,2,2)}
 c.restore();
}
