const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),art=new Image()
art.src='heroes.webp'
let W,H,S,L,R,Y,t=0,clock=0,state,life,enemy,next,shot,shield,cool,rage,rate=1,ac,mute=false,fx=[],labels=[],attack,heavy,hit,flash,end,blocks
function resize(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 S=Math.min(.49*H,.46*W);L=.234*W;R=.78*W;Y=.77*H
}
onresize=resize;resize()
function tone(f,d=.25,v=.07,type='sine'){
 if(!ac||mute)return
 let o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime
 o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.33,n+d)
 g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,n+d)
 o.connect(g).connect(ac.destination);o.start();o.stop(n+d)
}
function init(){
 state=0;t=0;life=1000;enemy=1350;rage=blocks=0;next=1;shot=3.5;shield=cool=0;attack=hit=flash=-10;fx=[];labels=[];heavy=false
}
init()
go.onclick=()=>{
 if(window.AudioContext){ac??=new AudioContext();ac.resume()}
 if(state===3){init();finisher=Infinity;recoil=-10}
 state=state===1?2:1;tone(330)
}
sound.onclick=()=>{mute=!mute;sound.textContent=mute?'×':'♫';tone(650)}
speed.onclick=()=>{rate=3-rate;speed.textContent=rate+'×'}
guard.onclick=()=>{if(state===1&&t>=cool){shield=t+1;cool=t+2.6;tone(750,.45)}}
ult.onclick=()=>{if(state===1&&rage>=100){rage=0;finisher=Math.max(t+.45,attack+1.24);next=Math.max(next,finisher+1.35)}}
onkeydown=e=>{if(e.repeat)return;let el=({KeyQ:guard,KeyE:ult,Space:go})[e.code];if(el){e.preventDefault();el.click()}}
const gold='#ffb348',violet='#bf6eff',tau=2*Math.PI
function impact(x,col,label){
 if(x===R)recoil=t
 flash=clock
 labels.push({x,y:Y-S*.8,col,label,born:clock})
 for(let i=0;i<48;i++){
 let a=Math.random()*tau,v=S*(.2+Math.random())
 fx.push({x,y:Y-S*.48,vx:Math.cos(a)*v,vy:Math.sin(a)*v,col,born:clock})}
 tone(115,.5,.22);tone(420,.14,.04,'triangle')
}
function strike(big){
 attack=t;heavy=big;let dmg=big?320:85
 enemy=Math.max(0,enemy-dmg);impact(R,gold,'−'+dmg)
 if(!big)rage=Math.min(100,rage+20)
 else tone(70,1,.35,'sawtooth')
}
function tick(dt){
 t+=dt
 if(enemy&&t>=finisher){finisher=Infinity;strike(true)}
 if(enemy&&t>=next){strike(false);next+=2.35}
 if(enemy&&t>=shot){
 if(t<shield){enemy=Math.max(0,enemy-125);blocks++;rage=Math.min(100,rage+40);impact(R,gold,'↶ 125');tone(980,.6)}
 else{life=Math.max(0,life-215);hit=t;impact(knightX||L,violet,'−215')}
 shot+=3.4+Math.random()*1.2
 }
 if(!life||!enemy){state=3;end=clock;[0,1,2].forEach(i=>setTimeout(()=>tone(life?440*1.3**i:200-i*40,.7),i*145))}
}
function glow(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'white');g.addColorStop(.15,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function ring(x,y,r,col,w,start=0,len=tau){
 c.beginPath();c.arc(x,y,r,start,start+len);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function draw(){
 if(!parts)rig()
 let u=shot-t,p=Math.max(0,1-(t-attack+(state===3?clock-end:0))/.46),shake=Math.max(0,1-(clock-flash)*6)
 c.clearRect(0,0,W,H);c.save();c.translate(Math.sin(clock*160)*shake*5,0)
 let y=Y-S*.48
 fighter(false,L);fighter(true,R)
 c.globalCompositeOperation='lighter'
 for(let i=1;i<=68;i++){
 let z=(clock*.04+i*.618)%1
 c.globalAlpha=.3+.25*Math.sin(i+clock*2);glow((i*139.43+Math.sin(clock+i)*19)%W,H*(1-z),2+i%4,gold)}
 c.globalAlpha=1
 if(enemy){
 let power=(state===1||state===2)&&u>=0?Math.max(0,1-u/2):0
 let X=palm.x,V=palm.y,orb=typeof elementsFX==="function"?elementsFX.orb:violet
 glow(X,V,S*(.085+.018*Math.sin(clock*4)+power*.18),orb)
 for(let i=0;i<6;i++)ring(X,V,S*(.07+power*.12),orb,1.6,clock+i*tau/6,.65)
 if(u>=0&&u<.75&&state!==3){
 let q=1-u/.75
 for(let i=0;i<16;i++){let k=Math.max(0,q-i*.014);c.globalAlpha=1-i/16;glow(X+(knightX-X)*k,V+(y-V)*k,S*.084,orb)}
 c.globalAlpha=1}
 }
 if(t<shield&&state!==3){
 c.shadowColor='#ffc456';c.shadowBlur=14
 ring(knightX,y,S*.49,gold,3);ring(knightX,y,S*.46,'#fffacc',1)
 for(let i=0;i<12;i++)ring(knightX,y,S*.51,gold,4,clock+i*tau/12,.24)
 c.shadowBlur=0}
 if(life&&state!==3&&Math.min(next,finisher)-t<.52) glow(blade.x,blade.y,S*.09,gold)
 if(p){
 c.globalAlpha=p;c.shadowBlur=18;c.shadowColor=gold
 let r=S*(heavy?.75:.47),a=-1.8+p*1.7
 for(let i=0;i<12;i++)ring(R-S*.17,y,r+i*1.9,i===0?'white':gold,i===0?5:1,a+i*.05,2.45-i*.09)
 glow(R,y,r*.55,gold);c.shadowBlur=0}
 if(typeof elementsFX==="function")elementsFX()
 fx=fx.filter(f=>clock-f.born<.6)
 for(let f of fx){let k=clock-f.born;c.globalAlpha=1-k/.6;glow(f.x+k*f.vx,f.y+k*f.vy+S*k*k,5,f.col)}
 c.globalCompositeOperation='source-over';c.textAlign='center';c.font='bold '+Math.max(22,S*.115)+'px Georgia';c.shadowBlur=6;c.shadowColor='black'
 labels=labels.filter(f=>clock-f.born<.95)
 for(let f of labels){let k=clock-f.born;c.globalAlpha=Math.min(1,(.95-k)*3);c.fillStyle=f.col;c.fillText(f.label,f.x,f.y-k*S*.25)}
 c.restore()
}
function put(el,v){if(el.textContent!==v)el.textContent=v}
function hud(){
 let u=shot-t,windowOpen=state===1&&u<=.94&&t>=cool
 a.style.width=life/10+'%';b.style.width=enemy/13.5+'%'
 put(hp,life+' / 1 000');put(mp,enemy+' / 1 350')
 put(go,['Начать бой','Пауза','Продолжить','Ещё бой'][state])
 put(gs,'Q · '+(cool>t?(cool-t).toFixed(1)+' с':'Готов'))
 put(us,'E · '+rage+'%')
 guard.classList.toggle('ready',windowOpen);ult.classList.toggle('ready',rage===100)
 put(msg,['Затмение',windowOpen?'Сейчас! Подними щит':shield>t?'Щит активен':u<2?'Маг готовит удар':rage===100?'Раскол готов':'', 'Пауза',life?'Победа':'Поражение'][state])
 put(hint,['Рыцарь атакует сам. Отражай чары щитом и копи ярость.',windowOpen?'Q или кнопка «Щит»':rage===100?'Нажми E для мощного удара':'', 'Пробел, чтобы вернуться в бой','Отражено заклинаний · '+blocks][state])
}
let last=performance.now()
function frame(now){let dt=Math.min(.5,(now-last)/1000);last=now;if(state!==2)clock+=dt;if(state===1){for(let left=dt*rate;left>0&&state===1;left-=.02)tick(Math.min(.02,left))};draw();hud();requestAnimationFrame(frame)}
art.onload=()=>requestAnimationFrame(frame)
if(art.complete&&art.naturalWidth){art.onload=null;requestAnimationFrame(frame)}
document.onvisibilitychange=()=>{if(document.hidden&&state===1)state=2}
