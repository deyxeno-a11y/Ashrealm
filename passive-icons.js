// Individual illustrated passive emblems, shared by city and battle menus.
const shapes=[
 ['✦','◈','⌛','☄','⬡'],
 ['◉','➶','✹','➤','⇉'],
 ['⚔','⬟','♥','♠','✚']
];
const colors={mage:['#b38cff','#7bd8ff','#d0a6ff','#ffbd70','#80dcff'],archer:['#9cebc6','#e2c474','#ff9b79','#a2dbff','#c1e58a'],warrior:['#ffb37a','#aabbd2','#e67f90','#e8a06a','#dfb782']};
export function passiveIcon(id,i){
 const a=document.createElement('canvas');a.width=a.height=128;a.style.cssText='width:48px;height:48px;flex:none;border:1px solid #bda06c;border-radius:7px';
 const c=a.getContext('2d');c.scale(2,2);
 const index={mage:0,archer:1,warrior:2}[id]??0,accent=colors[id]?.[i]||'#e2bc84';
 const bg=c.createRadialGradient(28,22,2,32,32,47);bg.addColorStop(0,'#3c4555');bg.addColorStop(.65,'#1b2737');bg.addColorStop(1,'#090f1c');c.fillStyle=bg;c.fillRect(0,0,64,64);
 c.strokeStyle=accent;c.lineWidth=1.3;c.strokeRect(4,4,56,56);
 c.shadowColor=accent;c.shadowBlur=14;c.fillStyle=accent;c.font='bold 37px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(shapes[index][i]||'✦',32,32);
 c.shadowBlur=0;c.strokeStyle='#f6e5bf';c.lineWidth=1;c.beginPath();c.arc(32,32,25,0,Math.PI*2);c.stroke();
 for(let j=0;j<4;j++){const a=j*Math.PI/2;c.beginPath();c.arc(32+Math.cos(a)*28,32+Math.sin(a)*28,2,0,Math.PI*2);c.fillStyle=accent;c.fill()}
 return a;
}
