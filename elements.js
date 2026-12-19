// A turn resolves in the shared arena only after the second rune is chosen.
const names=['Огонь','Вода','Ветер','Молния'],colors=['#ff733c','#48c8ff','#57efb7','#c695ff']
const paths=[
'M17 2C18 9 7 10 11 17Q7 15 7 11C-1 24 11 32 16 30C28 31 32 17 22 10Q23 15 20 16Q22 9 17 2ZM16 29Q8 26 17 17Q16 21 20 22Q23 27 16 29Z',
'M16 2C13 9 5 14 5 20A11 10 0 0 0 27 20C27 14 19 9 16 2ZM10 19Q8 24 15 26M20 14L22 18',
'M3 12H19C30 12 24 0 18 6Q16 7 17 9M1 17H25C32 17 31 9 28 9M5 22H18C25 22 22 31 17 28L15 26M7 8H12',
'M19 2L5 19H14L11 31L28 11H18L23 2ZM6 7L10 4M25 25L28 21',
'M16 2L28 7Q29 23 16 30Q3 23 4 7ZM10 15L15 20L22 11']
const recipes={
 '01':['Целебный пар',155,'+145 здоровья'],
 '02':['Огненный смерч',325,''],
 '03':['Плазменный взрыв',430,'−70 здоровья'],
 '12':['Завеса тумана',145,'полная защита'],
 '13':['Разряд',265,'+110 к следующему удару'],
 '23':['Грозовой шторм',240,'ослабление врага на 40%']
}
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 32 32" style="--col:'+(colors[i]||'#ffdc82')+'"><path d="'+paths[i]+'"/></svg>'
const key=(i,j)=>[i,j].sort().join('')
let pick=-1,turn,foe,defense,previous,bonus,active,autoPlay=false,readyAt,castAt,damage,incoming,landed,rounds,burst,report,wasRunning
let buttons=[]
function audioOn(){if(window.AudioContext){ac??=new AudioContext();ac.resume()}}
function resetElements(){
 init();next=shot=finisher=Infinity;enemy=1900;turn=1;previous=active='';pick=-1;bonus=0;report='';readyAt=0;recoil=-10;burst=-10;rounds=0
 deck.replaceChildren()
 buttons=names.map((name,i)=>{
 let el=document.createElement('button')
 el.style.setProperty('--col',colors[i]);el.style.setProperty('--ink',colors[i]+'6e')
 el.innerHTML='<kbd>'+(i+1)+'</kbd>'+icon(i)+'<span></span><b>'+icon(4)+'</b>'
 el.onclick=()=>selectRune(i);deck.append(el);return el
 })
 setFoe(0);hud()
}
function setFoe(i){
 foe=i;defense=[1,3,0,2][i];elementsFX.orb=colors[i]
 intent.style.color=colors[i];intent.innerHTML=icon(i)+names[i]+' · '+(turn%3===0?'Мощный удар 360':'Удар 200')
}
for(let [pair,[name,dmg,desc]] of Object.entries(recipes)){
 list.insertAdjacentHTML('beforeend','<div>'+icon(+pair[0])+icon(+pair[1])+'<strong>'+name+'</strong><small>'+dmg+' урона'+(desc?'<br>'+desc:'')+'</small></div>')
}
function selectRune(i){
 if(state===2||state===3||active||guide.open)return
 audioOn();tone(370+i*130,.32)
 if(!state)state=1
 if(pick===i){pick=-1;return}
 if(pick<0){pick=i;return}
 active=key(pick,i);pick=-1;castAt=t;next=t+.86;shot=t+1.73;landed=false;rounds++
 damage=Math.round(recipes[active][1]*(previous===active?.5:1))+bonus
 bonus=active==='13'?110:0
 incoming=(turn%3===0?360:200)*(active.includes(defense)?.5:1)*(active==='12'?0:active==='23'?.6:1)
 report=recipes[active][0]+(active===previous?' · повтор':'')
 if(active.includes(defense)||active==='12')shield=shot+.28
}
function finish(){
 state=3;end=clock;autoPlay=false;intent.innerHTML='';deck.innerHTML='<button id="again">Ещё бой</button>';buttons=[]
 deck.firstChild.onclick=resetElements
 tone(life?890:155,1)
}
function stepElements(dt){
 t+=dt
 if(!active){
 if(autoPlay&&t>=readyAt){
 let options=Object.keys(recipes).filter(k=>k.includes(defense)&&k!==previous&&!(k==='03'&&life<=150))
 let choice=options.sort((a,b)=>score(b)-score(a))[0]
 pick=+choice[0];selectRune(+choice[1])
 }
 return
 }
 if(t>=next){
 attack=t;next=Infinity;heavy=active==='03';burst=clock
 enemy=Math.max(0,enemy-damage);impact(R,colors[+active[0]],'−'+damage)
 if(active==='01')life=Math.min(1000,life+145)
 if(active==='03')life=Math.max(0,life-70)
 if(!life||!enemy){finish();return}
 }
 if(t>=shot&&!landed){
 landed=true;hit=t;life=Math.max(0,life-incoming)
 impact(knightX||L,colors[foe],incoming?'−'+incoming:'Блок')
 if(!life){finish();return}
 }
 if(t>=castAt+2.55){
 previous=active;active='';shot=Infinity;turn++;readyAt=t+.65;setFoe((foe+1+Math.floor(Math.random()*3))%4)
 }
}
function score(k){
 return recipes[k][1]+(k==='01'&&life<=850?245:0)+(k==='03'?-95:0)+(k==='13'?95:0)+(k==='12'&&turn%3===0?260:0)
}
tick=stepElements
auto.onclick=()=>{
 if(state===3)return
 audioOn();autoPlay=!autoPlay;pick=-1
 if(autoPlay)state=1
}
pause.onclick=()=>{if(state===1||state===2)state=3-state}
book.onclick=()=>{wasRunning=state===1;if(wasRunning)state=2;guide.showModal()}
closeGuide.onclick=()=>guide.close()
guide.onclose=()=>{if(wasRunning&&!document.hidden)state=1}
onkeydown=e=>{
 if(guide.open||e.repeat)return
 if(/^Digit[1-4]$/.test(e.code))selectRune(+e.code.at(-1)-1)
 if(e.code==='Space'){e.preventDefault();pause.click()}
 if(e.code==='KeyA')auto.click()
}
hud=function(){
 a.style.width=life/10+'%';b.style.width=enemy/19+'%';put(hp,life+' / 1 000');put(mp,enemy+' / 1 900')
 auto.classList.toggle('on',autoPlay);put(auto,autoPlay?'Авто ✓':'Авто')
 put(pause,state===2?'Продолжить':'Пауза');pause.disabled=!state||state===3;auto.disabled=state===3
 for(let [i,el] of buttons.entries()){
 el.classList.toggle('chosen',i===pick||active.includes(i));el.classList.toggle('safe',defense===i)
 el.disabled=!!active||state===2
 let k=key(i,pick)
 put(el.querySelector('span'),pick<0||pick===i?names[i]:recipes[k][0])
 el.title=names[i]+(i===defense?' · Защита ×2':'')+(recipes[k]?' · '+recipes[k].slice(1).join(' '):'')
 }
 if(state===3){put(msg,life?'Победа':'Поражение');put(hint,'Реакций за бой · '+rounds);return}
 if(state===2){put(msg,'Пауза');put(hint,'Пробел, чтобы продолжить');return}
 if(active){
 put(msg,report);put(hint,'Урон '+damage+'   ·   Ответ мага '+incoming+(recipes[active][2]?'   ·   '+recipes[active][2]:''));return
 }
 put(msg,pick<0?(turn===1?'Битва стихий':'Ход '+turn+(bonus?'  ·  +110 урона':'')):names[pick]+'  +  ?')
 put(hint,pick<0?'Выбери две стихии. '+names[defense]+' снизит урон мага вдвое.': 'Выбери вторую стихию'+(previous.includes(pick)?'  ·  Повтор пары ослабит удар':''))
}
function lightning(x1,y1,x2,y2,color,seed){
 c.beginPath();c.moveTo(x1,y1)
 for(let n=1;n<=24;n++){
 let k=n/24,noise=Math.sin(seed+87*n+Math.floor(clock*21)*54)*Math.sin(4*n+seed)*S*.083*Math.sin(k*Math.PI)
 c.lineTo(x1+(x2-x1)*k+noise,y1+(y2-y1)*k+noise*.88)
 }
 c.shadowColor=color;c.shadowBlur=12;c.strokeStyle=color;c.lineWidth=4;c.stroke();c.lineWidth=1.3;c.strokeStyle='#ffffff';c.stroke();c.shadowBlur=0
}
function elementsFX(){
 c.save();c.globalAlpha=1
 let y=Y-S*.46,dt=clock-burst
 function halo(x,col){
 c.save();c.translate(x,Y-4);c.scale(1,.19);c.globalAlpha=.65
 ring(0,0,S*.43,col,2);ring(0,0,S*.40,col,3)
 for(let i=0;i<10;i++)ring(0,0,S*.46,col,6,clock*.5+i*tau/10,.42)
 c.restore()
 }
 if(life)halo(knightX,colors[pick>=0?pick:active?+active[0]:0])
 if(enemy)halo(R,colors[foe])
 if(pick>=0)glow(blade.x,blade.y,S*.12,colors[pick])
 if(active&&t-castAt<.86){
 let f=ease((t-castAt)/.86)
 for(let i=0;i<2;i++){
 let col=colors[+active[i]],x=L+(R-L)*f,v=y+Math.sin(f*Math.PI)*(i?1:-1)*.35*S
 glow(x,v,S*.17,col);ring(x,v,S*.065,col,2)
 for(let n=0;n<14;n++)glow(x+S*.082*Math.sin(n+clock*9),v+S*.08*Math.cos(n+clock*9),S*.012,col)
 }
 }
 if(active&&dt>=0&&dt<1.19){
 let f=dt/1.19,alpha=Math.sin(Math.PI*(.1+.9*f));c.globalAlpha=alpha
 if(active==='02'||active==='12'){
 let x=active==='12'?knightX:R
 for(let i=0;i<85;i++){
 let k=(i/85+f*1.5)%1,angle=k*23+clock*9
 let r=S*(.08+.43*k)
 c.globalAlpha=alpha*(.52+.36*Math.cos(angle))
 glow(x+r*Math.sin(angle),Y-k*S+Math.cos(angle)*S*.06,S*(.048+k*.05),active==='12'?'#81eaff':i%3?'#ff5810':'#ffc040')
 }}
 if(active==='01'){
 for(let i=0;i<32;i++){
 let k=(i*.618+f)%1;c.globalAlpha=alpha*(1-k)*.52
 glow(L+S*.38*Math.sin(i*76+f),Y-k*S,S*(.07+.19*k),'#67ffda')
 }
 c.globalAlpha=alpha;ring(L,y,S*.48,'#73ffcf',3)
 }
 if(active==='03'){
 for(let i=0;i<5;i++)ring(R,y,S*(.05+.55*((f+i*.2)%1)),i%2?'#ff6437':'#bd74ff',3)
 glow(R,y,S*.42*alpha,'#ff440c')
 }
 if(active==='13'||active==='23'){
 for(let i=-1;i<=1;i++)lightning(R+i*S*.46,0,R+i*S*.13,y+S*.25,'#886aff',i*15)
 if(active==='13')for(let i=0;i<40;i++)glow(R+S*.55*Math.sin(i*48)*f,Y-S*Math.abs(Math.cos(i))*Math.sin(f*3),S*.042,'#29afff')
 else for(let i=0;i<7;i++)ring(R,y,S*(.27+i*.047),'#55ffc2',2,clock*6+i,2.6)
 }
 }
 if(foe===3&&shot-t<.42&&!landed&&state!==3)lightning(palm.x,palm.y,knightX,y,colors[3],2)
 c.restore()
}
resetElements()
