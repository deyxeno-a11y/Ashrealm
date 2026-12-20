export function necroSkillIcon(i){
const a=document.createElement('canvas');a.width=a.height=128;const c=a.getContext('2d');c.scale(2,2);const glow=i===2?'#c58aff':'#80ef9b';const g=c.createRadialGradient(32,30,2,32,32,44);g.addColorStop(0,i===2?'#51325e':'#284e39');g.addColorStop(1,'#080e15');c.fillStyle=g;c.fillRect(0,0,64,64);
function p(points,fill,stroke='#778b79'){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.stroke()}
function l(points,color,w=1){c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.stroke();c.lineWidth=1}
function skull(x,y,s){c.save();c.translate(x,y);c.scale(s,s);p([[-12,-4],[-10,-12],[0,-16],[10,-12],[12,-4],[8,4],[6,11],[-6,11],[-8,4]],'#c9d2bc');p([[-9,-5],[-2,-3],[-5,2],[-9,0]],'#182922');p([[9,-5],[2,-3],[5,2],[9,0]],'#182922');l([[-7,-2],[-4,-2]],glow,2);l([[4,-2],[7,-2]],glow,2);p([[0,1],[-2,5],[2,5]],'#39463d');for(let j=-1;j<=1;j++)l([[j*3,7],[j*3,11]],'#657368');c.restore()}
c.shadowColor=glow;c.shadowBlur=6;
if(i===0){for(let j=0;j<3;j++){const x=14+j*18,y=j===1?26:36;skull(x,y,.8);l([[x,y+9],[x,y+25]],'#cbd4bf',3);for(let k=0;k<3;k++)l([[x-7,y+12+k*4],[x+7,y+12+k*4]],'#a8b9a4',2);l([[x-5,y+12],[x-11,y+5],[x-13,y-2]],'#b9c8b1',2)}l([[4,58],[17,53],[29,59],[43,53],[60,58]],glow,2)}
if(i===1){for(let j=0;j<12;j++){const t=j*Math.PI/6;const x=Math.cos(t),y=Math.sin(t);p([[32+x*9,32+y*9],[32+x*29-y*3,32+y*29+x*3],[32+x*17+y*4,32+y*17-x*4]],glow,'#3b8254')}skull(32,32,1.2);l([[32,17],[28,25],[35,32],[30,42]],'#4a8e61',2)}
if(i===2){for(let r of [19,27]){c.beginPath();c.arc(32,32,r,0,Math.PI*2);c.strokeStyle=glow;c.stroke()}for(let j=0;j<6;j++){const t=j*Math.PI/3;l([[32+21*Math.cos(t),32+21*Math.sin(t)],[32+26*Math.cos(t+.15),32+26*Math.sin(t+.15)],[32+21*Math.cos(t+.3),32+21*Math.sin(t+.3)]],glow)}skull(32,33,1)}
if(i===3){p([[19,22],[7,27],[4,47],[14,54],[22,43],[24,59],[40,59],[42,43],[50,54],[60,47],[57,27],[45,22]],'#84978a');p([[23,24],[41,24],[44,40],[32,50],[20,40]],'#344c3d');for(let j=0;j<4;j++)l([[23,28+j*5],[32,32+j*5],[41,28+j*5]],'#d2d9c5',3);skull(32,19,.85);p([[8,27],[13,12],[23,25]],'#c6d1bb');p([[41,25],[51,12],[56,27]],'#c6d1bb')}
c.shadowBlur=0;c.strokeStyle='#9b875c';c.strokeRect(1,1,62,62);c.strokeStyle=glow;c.globalAlpha=.6;c.strokeRect(3,3,58,58);return a
}
