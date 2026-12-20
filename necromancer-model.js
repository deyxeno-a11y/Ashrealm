// Articulated arena sprite. Coordinates are anchored at the character's feet.
export function drawNecromancerModel(c,{time=0,swing=0,cast=0,skill=-1,x=0,y=0}={}){
 const tau=Math.PI*2,accent=['#91ffd1','#ffa879','#c9a6ff','#d9ead1'][skill]||'#91ffd1';
 const path=(points,fill,edge='#192721',width=1.4)=>{
  c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 };
 const line=(points,color,width=2)=>{c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const orb=(px,py,r,col)=>{const g=c.createRadialGradient(px,py,1,px,py,r);g.addColorStop(0,col);g.addColorStop(1,'#69e9b000');c.fillStyle=g;c.fillRect(px-r,py-r,r*2,r*2)};
 c.save();c.translate(x,y);
 const breathe=Math.sin(time*2.7)*1.25,hem=Math.sin(time*3.1)*2.1;
 // Ground seal, boots and two moving cloak panels.
 c.save();c.scale(1,.33);orb(0,0,45,'#76f6b455');c.strokeStyle='#73bf9388';c.lineWidth=1.4;c.beginPath();c.arc(0,0,33,0,tau);c.stroke();c.restore();
 for(const side of [-1,1]){
  path([side*4,-21,side*15,-22,side*18,-2,side*5,0],'#1b2828','#64796c');
  path([side*4,-5,side*19,-5,side*21,2,side*3,2],'#293b37','#92a896')
 }
 path([-18,-75,-30,-46,-36+hem,0,-22,4,-15,-6,1,-10,19,2,34-hem,2,31,-45,17,-76],'#111b24','#506558',2);
 path([-18,-65,-28,-39,-32+hem,-1,-15,-9,-5,-53],'#274137','#8da995');
 path([18,-65,29,-38,31-hem,0,16,-9,5,-52],'#253b35','#8da995');
 for(const side of [-1,1])path([side*7,-61,side*12,-57,side*15,-6,side*4,-9],'#152622','#5b7565',.8);
 // Torso and bone breastplate move only slightly; the staff arm has its own pivot.
 c.save();c.translate(0,breathe-swing*1.2);
 path([-17,-76,15,-76,19,-44,11,-24,-12,-24,-20,-47],'#283b35','#9aaf9f',1.8);
 path([-13,-72,0,-77,13,-72,12,-48,0,-39,-12,-48],'#aabbb0','#596d61');
 path([-9,-66,0,-71,9,-66,8,-55,0,-49,-8,-55],'#415d4c','#bed3be');
 for(let j=0;j<3;j++)line([-8,-64+j*5,0,-61+j*5,8,-64+j*5],'#d4d7bd',1.8);
 path([-18,-47,-13,-43,14,-43,19,-47,16,-37,-17,-37],'#172a25','#c2b38d');
 path([-3,-45,0,-50,3,-45,0,-40],accent);
 // Hood, mask and animated eyes.
 path([-17,-80,-20,-98,-11,-115,0,-123,12,-114,20,-97,17,-78,0,-71],'#111b24','#69816f',2);
 path([-13,-96,-8,-108,0,-113,9,-107,14,-95,10,-81,-10,-81],'#23382f','#91ac91');
 path([-11,-96,-8,-101,8,-101,11,-96,8,-80,-8,-80],'#b5c3ae','#364c40');
 path([-10,-94,-2,-93,-5,-87,-10,-89],'#10251c');
 path([10,-94,2,-93,5,-87,10,-89],'#10251c');
 c.shadowColor=accent;c.shadowBlur=9+cast*10;c.fillStyle='#caffdf';c.fillRect(-9,-93,6,2);c.fillRect(3,-93,6,2);c.shadowBlur=0;
 path([-2,-87,2,-87,0,-83],'#465746');line([-6,-81,6,-81],'#465746',2);
 for(let i=-2;i<=2;i++)line([i*2.5,-81,i*2.5,-77],'#475448',.8);
 // Far shoulder and arm remain distinct from the chest.
 path([-23,-76,-11,-81,-7,-66,-22,-59,-28,-66],'#7b9281','#344f40');
 line([-22,-65,-28,-48,-18,-37],'#182922',10);
 line([-22,-65,-28,-48,-18,-37],'#769282',4);
 // Right shoulder hinge, forearm, palm and staff share a single transform.
 const angle=-.10+swing*1.06+(skill===0?-cast*.15:skill===3?cast*.13:0);
 const gx=18+Math.cos(angle)*11-Math.sin(angle)*34;
 const gy=-67+Math.sin(angle)*11+Math.cos(angle)*34;
 c.save();c.translate(18,-67);c.rotate(angle);
 path([-8,-12,11,-14,17,4,5,17,-10,7],'#869d8a','#2f493a');
 path([4,9,16,13,15,28,5,40,-4,31],'#20372e','#718f78');
 line([9,12,12,25,11,35],'#c0c6a9',2);
 c.translate(11,34);c.rotate(swing*.28);
 // Lower shaft and crystal always pivot through the fist.
 line([0,35,0,-82],'#17241d',8);
 line([-1,35,-1,-82],'#8e9e84',3);
 line([1,28,1,-76],'#e4dfbe',1);
 path([0,-108,12,-92,8,-80,0,-73,-8,-80,-12,-92],'#aebfb0','#e2dfc2');
 orb(0,-90,16+cast*16,accent+'aa');
 path([0,-104,8,-90,0,-77,-8,-90],accent,'#d6ffe7');
 c.restore();
 // Palm drawn last so the shaft visibly passes through the grip.
 path([gx-7,gy-6,gx+5,gy-6,gx+8,gy+5,gx-5,gy+8],'#c1cbb5','#526f5b');
 line([gx-5,gy-2,gx+5,gy-2],'#f2edcd',2.4);
 if(cast>.18){
  line([-18,-38,-8,-45,gx-4,gy-9],'#182a23',9);
  line([-18,-38,-8,-45,gx-4,gy-9],'#839d87',3);
  path([gx-10,gy-13,gx+3,gy-13,gx+6,gy-3,gx-8,gy-2],'#becbb5','#587361')
 }
 if(cast>.08){
  c.globalAlpha=cast*.7;c.strokeStyle=accent;c.lineWidth=2;
  c.beginPath();c.ellipse(gx,gy-58,20+cast*8,7+cast*3,time*2,0,tau);c.stroke();
  if(swing>.3){line([gx+18,gy-70,gx+30,gy-53,gx+40,gy-50],accent,3)}
  c.globalAlpha=1
 }
 c.restore();c.restore()
}
