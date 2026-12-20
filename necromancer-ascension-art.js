export function necroAscensionIcon(stage,index){
 const canvas=document.createElement('canvas');canvas.width=160;canvas.height=160;const c=canvas.getContext('2d');c.scale(2,2);
 const colors=['#80e6a3','#8bf5d7','#a6c9c1','#c7e5ad','#a4e65b','#c1a4ef'],accent=colors[(stage===2?3:0)+index]||colors[0];
 const bg=c.createRadialGradient(40,34,3,40,40,55);bg.addColorStop(0,'#36534a');bg.addColorStop(1,'#0a1018');c.fillStyle=bg;c.fillRect(0,0,80,80);
 const poly=(p,f,s='#65776e',w=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=s;c.lineWidth=w;c.stroke()};
 const line=(p,s,w=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.stroke()};
 const oval=(x,y,rx,ry,f)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=f;c.fill()};
 const metal=c.createLinearGradient(15,15,60,65);metal.addColorStop(0,'#e4e4cc');metal.addColorStop(.45,'#63766f');metal.addColorStop(.65,'#c4cdb9');metal.addColorStop(1,'#28352f');
 function skull(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);poly([[-15,-5],[-12,-16],[0,-20],[12,-16],[15,-5],[10,4],[8,14],[-8,14],[-10,4]],metal);poly([[-11,-7],[-2,-5],[-5,2],[-11,0]],'#101b19');poly([[11,-7],[2,-5],[5,2],[11,0]],'#101b19');c.shadowColor=accent;c.shadowBlur=7;oval(-7,-3,3,2,accent);oval(7,-3,3,2,accent);c.shadowBlur=0;poly([[0,1],[-3,6],[3,6]],'#26342f');for(let i=-2;i<=2;i++)line([[i*3,9],[i*3,14]],'#39463e');c.restore()}
 function crown(x,y){poly([[x-22,y+8],[x-25,y-13],[x-11,y-4],[x,y-22],[x+11,y-4],[x+25,y-13],[x+22,y+8]],metal,'#b5c7a4');oval(x,y+1,4,5,accent)}
 if(stage===1&&index===0){skull(40,48,1.15);crown(40,24)}
 if(stage===1&&index===1){const g=c.createRadialGradient(34,31,1,40,40,23);g.addColorStop(0,'#efffff');g.addColorStop(.3,accent);g.addColorStop(1,'#183d35');c.shadowColor=accent;c.shadowBlur=14;oval(40,40,20,24,g);c.shadowBlur=0;for(let i=0;i<3;i++){c.beginPath();c.ellipse(40,40,30,12,i*Math.PI/3,0,Math.PI*2);c.strokeStyle=accent;c.lineWidth=1.2;c.stroke()}}
 if(stage===1&&index===2){poly([[40,9],[65,20],[60,49],[40,72],[20,49],[15,20]],metal);poly([[40,16],[57,25],[53,47],[40,62],[27,47],[23,25]],'#182e28');skull(40,39,.9);line([[40,10],[40,16]],accent,3)}
 if(stage===2&&index===0){skull(20,51,.8);skull(60,51,.8);skull(40,43,1.2);crown(40,19)}
 if(stage===2&&index===1){poly([[40,8],[17,22],[10,68],[70,68],[63,22]],'#253a2b');skull(40,39,1.15);for(let i=0;i<12;i++)oval(12+(i*17)%57,49+(i*11)%20,3+i%4,4+i%3,accent+'55');poly([[28,49],[40,58],[52,49],[48,65],[32,65]],metal)}
 if(stage===2&&index===2){poly([[40,7],[15,24],[9,72],[71,72],[65,24]],'#29283c');poly([[40,14],[24,30],[30,53],[50,53],[56,30]],'#10121d');skull(40,38,.85);line([[62,68],[58,14]],metal,4);poly([[58,14],[73,9],[77,22],[68,18],[58,23]],metal)}
 c.strokeStyle=accent;c.lineWidth=1;c.strokeRect(3,3,74,74);c.strokeStyle='#a38d5e';c.strokeRect(1,1,78,78);return canvas
}
