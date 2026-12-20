export const necroPassives=[
{name:'Армия мёртвых',level:5,description:'+1,2% урона прислужников за ранг'},
{name:'Костяная броня',level:10,description:'+2% защиты прислужников за ранг'},
{name:'Пожиратель душ',level:15,description:'Восстановление 0,1% максимального HP за убийство за ранг'},
{name:'Вечное служение',level:20,description:'+2,5% длительности призыва за ранг'},
{name:'Легион смерти',level:25,description:'+1,5% шанса дополнительного скелета за ранг'}];
export function necroPassiveIcon(i){
const a=document.createElement('canvas');a.width=a.height=128;const c=a.getContext('2d');c.scale(2,2);
const accent=['#8ef4a4','#d5dfc4','#71e9cf','#d6b3ff','#a7d97c'][i]||'#8ef4a4';
const bg=c.createRadialGradient(32,30,1,32,32,44);bg.addColorStop(0,'#344b3d');bg.addColorStop(1,'#080e15');c.fillStyle=bg;c.fillRect(0,0,64,64);
function p(v,f,s='#8c9b86'){c.beginPath();v.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill();c.strokeStyle=s;c.stroke()}
function l(v,s,w=1){c.beginPath();v.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=s;c.lineWidth=w;c.stroke();c.lineWidth=1}
function skull(x,y,s){c.save();c.translate(x,y);c.scale(s,s);p([[-12,-5],[-9,-13],[0,-16],[9,-13],[12,-5],[8,4],[6,11],[-6,11],[-8,4]],'#c9d2bc');p([[-9,-5],[-2,-3],[-5,2],[-9,0]],'#16251d');p([[9,-5],[2,-3],[5,2],[9,0]],'#16251d');l([[-7,-2],[-4,-2]],accent,2);l([[4,-2],[7,-2]],accent,2);for(let j=-1;j<=1;j++)l([[j*3,6],[j*3,11]],'#647267');c.restore()}
c.shadowColor=accent;c.shadowBlur=5;
if(i===0){skull(15,36,.75);skull(49,36,.75);skull(32,28,1.2);l([[8,56],[56,56]],accent,2)}
if(i===1){p([[32,6],[54,16],[50,43],[32,59],[14,43],[10,16]],'#6e8176');p([[32,13],[47,21],[43,40],[32,51],[21,40],[17,21]],'#23372d');for(let j=0;j<4;j++)l([[20,23+j*6],[32,29+j*6],[44,23+j*6]],'#d4dec7',3)}
if(i===2){const g=c.createRadialGradient(30,25,1,32,30,20);g.addColorStop(0,'#effff9');g.addColorStop(.4,accent);g.addColorStop(1,'#23594d');c.beginPath();c.arc(32,27,18,0,Math.PI*2);c.fillStyle=g;c.fill();p([[15,45],[22,56],[32,48],[42,56],[49,45],[43,39],[32,44],[21,39]],'#b9c8b1');l([[32,18],[32,36]],'#fff',2);l([[23,27],[41,27]],'#fff',2)}
if(i===3){p([[18,9],[46,9],[43,21],[34,32],[43,43],[46,55],[18,55],[21,43],[30,32],[21,21]],'#26382f',accent);p([[24,17],[40,17],[32,29]],accent);p([[24,48],[40,48],[32,37]],accent);l([[15,8],[49,8]],'#cbd4bd',4);l([[15,56],[49,56]],'#cbd4bd',4)}
if(i===4){p([[32,5],[53,14],[53,50],[32,60],[11,50],[11,14]],'#25382b',accent);skull(32,24,.8);skull(21,43,.65);skull(43,43,.65);l([[32,7],[32,14]],accent,2)}
c.shadowBlur=0;c.strokeStyle='#9b875c';c.strokeRect(1,1,62,62);c.strokeStyle=accent;c.strokeRect(3,3,58,58);return a}
