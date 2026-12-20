// Shared animated character art for selection, city and combat.
export default function necromancer(canvas){
 const c=canvas.getContext('2d');
 const tau=Math.PI*2;
 function path(points,fill,stroke='#27352f',width=1.5){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function line(points,color,width=2){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()
 }
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#4cff9900');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function limb(side,swing,cast,metal){
  c.save();c.translate(side*43,-155);c.rotate(side*(swing*.22-cast*.46));
  path([[-15,-16],[11,-18],[20,13],[7,39],[-12,20]],metal,'#a7b8a7');
  path([[-10,15],[10,22],[11,55],[-2,64],[-16,45]],'#17231f','#667d6b');
  line([[-7,47],[3,53],[12,43]],'#a5bda2',2);
  path([[-8,54],[5,49],[13,57],[6,67],[-6,67]],'#d1d3b9','#627a68');
  if(cast>.1&&side<0){
   glow(-3,61,25+cast*19,'#91ffc788');
   for(let j=0;j<4;j++){const a=j*tau/4+cast*2;line([[Math.cos(a)*15-3,Math.sin(a)*15+61],[Math.cos(a+.4)*20-3,Math.sin(a+.4)*20+61]],'#aaffd7',2)}
  }
  c.restore()
 }
 return (t=0,selected=false,pose={})=>{
  pose=pose||{};const w=canvas.width,h=canvas.height,combat=!!pose.combat;
  c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.83);
  c.scale(Math.min(w/420,h/380),Math.min(w/420,h/380));
  const stride=pose.walk||Number(!!pose.moving),casting=Math.max(0,Math.min(1,pose.cast||0));
  const swing=Math.max(-1,Math.min(1,pose.swing||0));
  const skill=Number.isInteger(pose.skill)?pose.skill:-1;
  const hue=['#8bffbf','#ff9271','#c49aff','#e5d7aa'][skill]||'#8bffbf';
  const gesture=casting*(skill===0?-.28:skill===1?.22:skill===2?-.18:skill===3?.36:0);
  const breath=Math.sin(t*2.4)*2.3,walkBob=Math.abs(Math.sin(t*10))*2.5*stride;
  c.translate(0,breath-walkBob);
  const robe=c.createLinearGradient(-70,-190,70,8);
  robe.addColorStop(0,'#101720');robe.addColorStop(.5,'#364b40');robe.addColorStop(1,'#10171e');
  const metal=c.createLinearGradient(-60,-180,65,-120);
  metal.addColorStop(0,'#28343b');metal.addColorStop(.48,'#b4c4b6');metal.addColorStop(1,'#29333a');
  c.save();c.scale(1,.23);glow(0,0,105,'#5ae6a04a');c.strokeStyle='#69c99b66';c.lineWidth=3;
  c.beginPath();c.arc(0,0,80+Math.sin(t*2)*4,0,tau);c.stroke();c.restore();
  // Feet and the robe move independently when travelling through the city.
  for(const side of [-1,1]){
   c.save();c.translate(side*24,-18);c.rotate(side*Math.sin(t*10)*.14*stride);
   path([[-17,-75],[15,-75],[17,1],[-20,4]],'#111b21','#42574b');
   path([[-20,-3],[16,-3],[22,9],[-24,10]],'#2c3937','#7d9384');c.restore()
  }
  const hem=Math.sin(t*3)*3+Math.sin(t*10)*5*stride;
  path([[-34,-172],[-60,-108],[-80-hem,-4],[-32,9],[0,-5],[43,8],[74+hem,-4],[54,-110],[32,-172]],robe,'#687b6e');
  for(let i=-2;i<=2;i++)path([[i*15,-130],[i*25-9-hem*.3,-5],[i*25+9+hem*.3,-3]],'#162229','#394f43',.7);
  const lift=casting*.095+swing*.16+Math.sin(t*2.4)*.012;
  c.save();c.translate(0,-145);c.rotate(lift);c.translate(0,145);
  // The far arm trails on a walk and rises to summon.
  limb(-1,Math.sin(t*10)*stride,casting,metal);
  path([[-34,-185],[-55,-155],[-33,-114],[0,-130],[34,-114],[55,-155],[32,-185]],metal,'#899d8d');
  path([[-32,-137],[0,-125],[33,-137],[28,-117],[0,-108],[-28,-117]],metal);
  path([[-30,-190],[-35,-225],[-20,-250],[0,-263],[24,-250],[36,-222],[29,-190],[0,-177]],robe,'#6d8673',2);
  path([[-20,-223],[-11,-237],[11,-237],[22,-222],[17,-203],[7,-194],[-7,-194],[-17,-203]],'#a9b6a5','#314238');
  path([[-18,-222],[-4,-219],[-7,-210],[-17,-213]],'#102b21');
  path([[18,-222],[4,-219],[7,-210],[17,-213]],'#102b21');
  c.shadowColor='#50ff9d';c.shadowBlur=12+casting*13;c.fillStyle='#b5ffda';
  c.fillRect(-15,-218,9,3);c.fillRect(6,-218,9,3);c.shadowBlur=0;
  path([[-3,-213],[3,-213],[0,-207]],'#26332d');
  for(let i=-2;i<=2;i++){c.fillStyle='#333c35';c.fillRect(i*4-1,-202,2,7)}
  // Both hands follow the staff grip. The shoulder winds up, strikes, then settles.
  c.save();c.translate(43,-153);c.rotate(-.08+swing*1.05+gesture+Math.sin(t*10)*stride*.07);
  path([[-15,-15],[10,-18],[17,11],[2,35],[-16,18]],metal,'#9fb4a4');
  path([[0,25],[14,24],[7,51],[-11,61],[-20,47]],'#182520','#637b67');
  line([[7,27],[0,47],[-15,55]],'#9db5a0',2);
  // Staff is anchored at the right palm, behind the fingers.
  c.save();c.translate(-15,58);c.rotate(-.10+swing*.48+gesture*.55+Math.sin(t*2.9)*.018);
  line([[0,130],[0,-155]],'#172720',10);
  line([[-1,130],[-1,-155]],'#879e85',4);
  line([[1,117],[1,-135]],'#d0c9a4',1.5);
  path([[0,-186],[20,-169],[14,-146],[0,-132],[-14,-146],[-20,-169]],metal,'#d5d5bb');
  glow(0,-164,21+casting*29,hue+'aa');
  path([[0,-181],[13,-163],[0,-146],[-13,-163]],'#78ffc0','#d6ffe8');
  if(casting>.12){
   c.strokeStyle=hue;c.lineWidth=2;
   for(let j=0;j<3;j++){const r=22+j*9+casting*7;c.beginPath();c.ellipse(0,-164,r,r*.35,t*.8+j,0,tau);c.stroke()}
  }
  c.restore();
  path([[-24,48],[-12,47],[-6,55],[-12,66],[-24,65]],'#bbc9b6','#506958');
  line([[-21,55],[-12,54]],'#e3e5cd',3);
  c.restore();
  if(casting>.18){
   // The off hand reaches across to steady the staff during a spell.
   const reach=Math.min(1,(casting-.18)*1.65);
   c.save();c.globalAlpha=reach;
   const angle=-.08+swing*1.05+gesture+Math.sin(t*10)*stride*.07;
   const gripX=43-15*Math.cos(angle)-58*Math.sin(angle);
   const gripY=-153-15*Math.sin(angle)+58*Math.cos(angle);
   line([[-49,-132],[-20,-113],[gripX-5,gripY-10]],'#18251f',15);
   line([[-49,-132],[-20,-113],[gripX-5,gripY-10]],'#748b73',5);
   path([[gripX-13,gripY-17],[gripX+3,gripY-17],[gripX+8,gripY-7],[gripX-1,gripY+2],[gripX-14,gripY-5]],'#c7d0bc','#5e7763');
   c.restore()
  };
  if(combat&&casting>.05){
   glow(0,-177,36*casting,hue+'88');
   c.save();c.globalAlpha=casting*.7;c.strokeStyle=hue;c.lineWidth=2;
   if(skill===0||skill===3){c.save();c.scale(1,.24);for(let j=0;j<3;j++){c.beginPath();c.arc(0,8,45+casting*35+j*13,0,tau);c.stroke()}c.restore()}
   else if(skill===1){for(let j=0;j<7;j++){const x=(j-3)*11,y=-128-Math.sin(t*7+j)*12;line([[x,y],[x+7,y-18]],hue,3)}}
   else if(skill===2){c.beginPath();c.arc(0,-168,34+casting*12,0,tau);c.stroke();for(let j=0;j<6;j++){const a=j*tau/6+t*.8;line([[Math.cos(a)*27,Math.sin(a)*27-168],[Math.cos(a)*40,Math.sin(a)*40-168]],hue,2)}}
   else{line([[0,-219],[27,-180],[52,-188]],hue,3)}
   c.restore()
  }
  for(let i=0;i<12;i++){
   const a=i*2.4+t*.55,r=55+17*Math.sin(i*4),x=Math.cos(a)*r;
   const y=-25-((t*28+i*19)%225);
   c.globalAlpha=.14+.32*Math.sin(i+t)**2;c.fillStyle='#72ffc0';
   c.beginPath();c.arc(x,y,1.2+i%3*.5,0,tau);c.fill()
  }
  c.globalAlpha=1;c.restore()
 }
}
