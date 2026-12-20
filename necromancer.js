// Animated necromancer portrait. Combat integration follows separately.
export default function necromancer(canvas){
 const c=canvas.getContext('2d');return (t=0,selected=false)=>{
 const w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.83);c.scale(Math.min(w/420,h/380),Math.min(w/420,h/380));const bob=Math.sin(t*2)*3;c.translate(0,bob);
 const poly=(p,f,s='#313c39',lw=1.5)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=s;c.lineWidth=lw;c.stroke()};
 const grad=(x,y,X,Y,colors)=>{const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g};
 const metal=grad(-50,-160,50,-130,['#242c31','#b4c1bb','#53605c','#141d23']),robe=grad(-65,-180,70,-20,['#11151e','#36433f','#10131c','#28312f']);
 c.save();c.scale(1,.25);const aura=c.createRadialGradient(0,0,5,0,0,115);aura.addColorStop(0,'#5ae6a044');aura.addColorStop(1,'#5ae6a000');c.fillStyle=aura;c.fillRect(-120,-120,240,240);c.strokeStyle='#66b98b88';c.lineWidth=3;c.beginPath();c.arc(0,0,87,0,Math.PI*2);c.stroke();c.restore();
 poly([[-36,-172],[-60,-108],[-80,-4],[-32,9],[0,-5],[43,8],[74,-4],[54,-110],[32,-172]],robe,'#68756b');
 for(let i=-2;i<=2;i++)poly([[i*15,-130],[i*25-9,-5],[i*25+9,-3]],'#151e24','#394840',.7);
 poly([[-34,-185],[-55,-155],[-33,-114],[0,-130],[34,-114],[55,-155],[32,-185]],metal,'#83948a');
 poly([[-36,-185],[-60,-190],[-75,-167],[-52,-153],[-29,-168]],metal);poly([[36,-185],[60,-190],[75,-167],[52,-153],[29,-168]],metal);
 poly([[-55,-161],[-67,-110],[-53,-90],[-39,-111],[-34,-155]],robe);poly([[54,-161],[70,-132],[91,-143],[95,-126],[65,-108],[40,-148]],robe);
 poly([[-32,-137],[0,-125],[33,-137],[28,-117],[0,-108],[-28,-117]],metal);
 poly([[-30,-190],[-35,-225],[-20,-250],[0,-263],[24,-250],[36,-222],[29,-190],[0,-177]],robe,'#65776b',2);
 poly([[-20,-223],[-11,-237],[11,-237],[22,-222],[17,-203],[7,-194],[-7,-194],[-17,-203]],grad(-20,-235,20,-195,['#bfc8b5','#65736c','#e0dcc0']),'#273c36');
 poly([[-18,-222],[-4,-219],[-7,-210],[-17,-213]],'#102b21');poly([[18,-222],[4,-219],[7,-210],[17,-213]],'#102b21');
 c.shadowColor='#50ff9d';c.shadowBlur=13;c.fillStyle='#a7ffd0';c.fillRect(-15,-218,9,3);c.fillRect(6,-218,9,3);c.shadowBlur=0;
 poly([[-3,-213],[3,-213],[0,-207]],'#26332d');for(let i=-2;i<=2;i++){c.fillStyle='#333c35';c.fillRect(i*4-1,-202,2,7)}
 c.strokeStyle='#5d695b';c.lineWidth=7;c.beginPath();c.moveTo(89,2);c.lineTo(98,-238);c.stroke();c.strokeStyle='#d0c7a7';c.lineWidth=2;c.stroke();
 poly([[98,-272],[117,-251],[108,-229],[98,-218],[88,-229],[79,-251]],metal,'#c3c8b1');c.shadowColor='#4bff9d';c.shadowBlur=20;poly([[98,-265],[108,-249],[98,-231],[88,-249]],'#72ffc0','#d2ffe2');c.shadowBlur=0;
 for(let i=0;i<16;i++){const a=i*2.4+t*.5,r=65+18*Math.sin(i*4);const x=Math.cos(a)*r,y=-25-((t*24+i*19)%235);c.globalAlpha=.25+.35*Math.sin(i+t)**2;c.fillStyle='#6bffc0';c.beginPath();c.arc(x,y,1.5+i%3*.5,0,Math.PI*2);c.fill()}c.globalAlpha=1;c.restore();
 }}
