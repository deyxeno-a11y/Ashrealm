const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),art=new Image(),cast=new Image()
art.src='heroes.webp';cast.src='cast.webp'
let W,H,S,L,R,Y,t=0,clock=0,state=1,life,enemy,next=Infinity,shot=Infinity,shield=0,attack=-10,heavy=false,hit=-10,end=0
let scene='',maxHP,maxBoss=1,lock=false,turn=0,skill=0,used=[],auto=false,silent=false,ac,events=[],vfx=[],last=0,shake=-10,swipe=-10,heroName='',souls=0,xp=0,foeHit=-10,bonus='',manual=0
const saveKey='ashrealm.heir.v1',tau=Math.PI*2,amber='#ffbe50'
const symbols=['M4 28L10 21M5 16L16 27M10 17L23 4L29 3L28 10L15 22ZM13 19L25 7','M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12ZM16 8V24M8 16H24','M16 26Q12 10 2 5Q4 21 16 26Q20 10 30 5Q28 21 16 26M16 6V26M10 6L16 2L22 6']
const svg=i=>'<svg viewBox="0 0 32 32"><path d="'+symbols[i]+'"/></svg>'
function fit(){
 W=innerWidth;H=innerHeight;let d=Math.min(1.5,devicePixelRatio)
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 S=Math.min(H*.45,W*.44);L=.246*W;R=.752*W;Y=H*(H<560?.685:W<H?.66:.739)
}
onresize=fit;fit()
function play(freq,d=.4,vol=.075,kind='sine'){
 if(!ac||silent)return
 const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime
 o.type=kind;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.42,n+d)
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,n+d)
 o.connect(g).connect(ac.destination);o.start();o.stop(n+d)
}
document.addEventListener('pointerdown',()=>{if(window.AudioContext){ac??=new AudioContext();ac.resume()}},{capture:true})
mute.onclick=()=>{silent=!silent;mute.textContent=silent?'Звук выкл.':'Звук вкл.';play(660)}
function later(delay,call){events.push({at:t+delay,call})}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({heroName,souls,xp,life,bonus,enemy,manual}))}
 catch{chapter.textContent='Без сохранения'}
}
function say(title,txt){caption.textContent=title;hint.textContent=txt}
function button(label,fn,sub='',icon=-1){
 let el=document.createElement('button');el.innerHTML=(icon<0?'':svg(icon))+label+(sub?'<small>'+sub+'</small>':'')
 el.onclick=()=>{if(!lock&&!info.open){play(410,.17);fn()}};actions.append(el);return el
}
function hud(){
 goldbar.style.width=100*life/maxHP+'%';red.style.width=100*enemy/maxBoss+'%'
 hp.textContent=life.toLocaleString('ru')+' / '+maxHP.toLocaleString('ru')+(heroName?'  ·  Опыт '+xp+' / '+(souls===3?250:120):'')
 statusText.textContent=enemy.toLocaleString('ru')+' / '+maxBoss.toLocaleString('ru')
 if(heroName)heart.textContent='♢ Сердце  '+souls+' / 3'
}
function sceneTo(name){
 scene=name;events=[];lock=false;next=Infinity;shot=Infinity;auto=false;actions.replaceChildren()
 attack=hit=foeHit=shake=swipe=-10;vfx=[];shield=0
 let early=['horde','boss'].includes(scene)
 world.classList.toggle('temple',!early);skip.hidden=!early;heart.hidden=!heroName;target.hidden=!early&&name!=='hunt'
 veil.hidden=true;veil.classList.remove('show');veil.replaceChildren()
}
function begin(){
 heroName='';souls=xp=manual=0;bonus='';sceneTo('horde');turn=0;used=[]
 chapter.textContent='Пролог';hero.textContent='Наследник · Ур. 100';foe.textContent='Легион Бездны'
 life=maxHP=48000;enemy=maxBoss=18000;hud()
 say('Последняя ночь столицы','Врата пали. Удержи мост, пока жители уходят в храм.')
 button('Обрушить свет',()=>legend(1),'Удар по всему легиону',1)
}
const spells=['Рассечение','Суд небес','Крылья зари']
function boss(){
 sceneTo('boss');enemy=maxBoss=120000;foe.textContent='Пожиратель богов';hud()
 say('«Отдай мне своё сердце»','Пожиратель вышел из разлома. Выбери первый удар.')
 skills()
}
function skills(){
 actions.replaceChildren()
 spells.forEach((s,i)=>{button(s,()=>legend(i),used.includes(i)?'Сила исчерпана':['24 000 урона','31 000 урона','17 000 урона · лечение'][i],i).disabled=used.includes(i)})
}
function legend(i){
 lock=true;skill=i;heavy=true;next=t+.62
 let army=scene==='horde'
 if(!army)used.push(i)
 say(army?'Свет над пеплом':spells[i],army?'За последним отрядом закрываются ворота храма.':'')
 actions.querySelectorAll('button').forEach(b=>b.disabled=true)
 later(.62,()=>{
 attack=t;next=Infinity;let n=army?18000:[24000,31000,17000][i]
 enemy-=n;if(i===2&&!army)life=Math.min(maxHP,life+8000)
 strikeFX(R,n,amber);hud()
 if(army){later(1.45,boss);return}
 if(used.length===3){
 later(1.1,()=>{say('Пожиратель богов','«Ты спас их. Теперь посмотрим, кто спасёт тебя».');actions.replaceChildren();shot=t+2.5;play(90,2.5,.18,'triangle')})
 later(3.6,()=>{let remaining=life;life=0;hit=t;strikeFX(L,remaining,'#ef3b21');hud();say('Сердце умолкло','');play(55,2,.26)})
 later(4.65,fall);return
 }
 shot=t+1.2
 later(1.2,()=>{life-=14000;hit=t;strikeFX(L,14000,'#ff4522');hud()})
 later(1.95,()=>{lock=false;shot=Infinity;say('Последний рубеж','За мостом ещё слышны шаги. Выиграй для них время.');skills()})
 })
}
function fall(){
 sceneTo('dark');world.classList.remove("temple");veil.hidden=false;veil.innerHTML='<small>А Ш Р Е А Л М　 ◇　 П Р О Л О Г</small><h1>Ты должен был умереть</h1><p>«Я забрал твоё имя. Твою силу. Твоё королевство.<br>Почему я всё ещё слышу, как бьётся твоё сердце?»</p><button>Открыть глаза</button>'
 veil.querySelector('button').onclick=wake;requestAnimationFrame(()=>veil.classList.add('show'))
 later(1.1,()=>play(95,.55,.23));later(1.4,()=>play(78,.5,.18));later(8,wake)
}
function wake(){
 sceneTo('wake');chapter.textContent='Через 300 лет';hero.textContent='Странник · Ур. 1'
 life=maxHP=160;enemy=0;maxBoss=100;hud()
 say('Триста лет спустя','Ты очнулся в развалинах храма. В руках ржавый меч. На груди — запечатанное сердце. Как тебя зовут?')
 actions.innerHTML='<form><input aria-label="Имя героя" maxlength="16" minlength="2" placeholder="Имя героя" required autocomplete="off"><button>Вспомнить имя</button></form>'
 let form=actions.firstChild,input=form.firstChild
 form.onsubmit=e=>{e.preventDefault();let n=input.value.trim();if(!/^[\p{L}\p{N}_-]{2,16}$/u.test(n)){hint.textContent='Введи от 2 до 16 букв или цифр. Можно использовать дефис и подчёркивание.';return}
 heroName=n;enemy=90;save();quest()}
}
skip.onclick=wake
function quest(){
 sceneTo('quest');chapter.textContent='Глава I';hero.textContent=heroName+' · Ур. 1';maxHP=160;hud()
 say('Первый удар сердца','Из-под плит доносится скрежет. Собери три осколка души с теней, чтобы снять первую печать.')
 button('Принять задание',()=>hunt(),'120 опыта за три тени',0)
}
function hunt(){
 sceneTo('hunt');hero.textContent=heroName+' · Ур. 1';chapter.textContent='Глава I';maxHP=160;maxBoss=90;foe.textContent='Храмовая тень · '+(souls+1)+' / 3';hud()
 ready()
}
function ready(){
 lock=false;actions.replaceChildren()
 say('Первый удар сердца  ·  '+souls+' / 3',manual?'Автобой открыт. Можно продолжить вручную.':'Ударь тень ржавым мечом, чтобы открыть автобой.')
 button('Удар мечом',slash,'30 урона',0)
 if(manual)button(auto?'Остановить':'Автобой',()=>{auto=!auto;ready()},auto?'Включён':'До конца задания',1)
 if(auto)later(.45,()=>{if(auto&&!lock)slash()})
}
function slash(){
 if(lock||scene!=='hunt')return
 lock=true;manual++;skill=0;heavy=false;next=t+.34
 actions.replaceChildren();button('Удар мечом',slash,'30 урона',0).disabled=true
 let toggle=button(auto?'Остановить':'Автобой',null,'',1)
 toggle.onclick=()=>{auto=!auto;toggle.innerHTML=svg(1)+(auto?'Остановить':'Автобой')}
 if(manual===1)say('Автобой открыт','Нажми «Автобой», чтобы закончить задание автоматически.')
 later(.34,()=>{
 next=Infinity;attack=t;enemy-=30;strikeFX(R,30,amber);hud()
 if(enemy>0){
 shot=t+.58
 later(.58,()=>{hit=t;life-=12;strikeFX(L,12,'#d665ff');shot=Infinity;hud();save()})
 later(.95,ready);return
 }
 souls++;xp+=40;enemy=0;hud();save();say('Осколок души  ·  '+souls+' / 3','+40 опыта');play(720,.8)
 later(1.15,()=>{if(souls===3){xp=0;choose()}else{enemy=90;foe.textContent='Храмовая тень · '+(souls+1)+' / 3';hud();ready()}})
 })
}
function choose(){
 sceneTo('choice');life=maxHP=200;xp=0;hero.textContent=heroName+' · Ур. 2';chapter.textContent='Глава I';hud();save();play(840,1.4)
 say('Уровень 2  ·  Печать сломана','В сердце проснулась память о последней битве. Какую силу ты вернёшь первой?')
 button('Память клинка',()=>complete('blade'),'+10 к урону',0)
 button('Память света',()=>complete('light'),'+60 к здоровью',1)
}
function complete(choice){
 sceneTo('done');bonus=choice;hero.textContent=heroName+' · Ур. 2';chapter.textContent='Глава I';life=maxHP=choice==='light'?260:200;hud();save()
 say('Первый удар сердца  ·  Выполнено','Получено «'+(bonus==='blade'?'Память клинка':'Память света')+'». За дверями храма зазвонил колокол. Кто-то выжил.')
 button('Снаряжение',()=>heart.click(),'Характеристики',0)
 button('Режимы игры',()=>menu.click(),'Конец первой главы',2)
}
heart.onclick=()=>{
 content.innerHTML='<h2>Сердце бессмертного</h2><p>'+(bonus?'Первая печать снята':'Запечатано · Осколки души '+souls+' / 3')+'</p>Ржавый меч · '+(bonus==='blade'?40:30)+' урона<br>Ветхая одежда · '+maxHP+' здоровья'+(bonus?'<p>Дар · '+(bonus==='blade'?'Память клинка':'Память света')+'</p>':'')
 info.showModal()
}
menu.onclick=()=>{
 content.innerHTML='<h2>Последний наследник</h2><p>Пролог и первое задание. Прогресс героя хранится в этом браузере.</p><a href="classic.html">Дуэль с магом</a><a href="elements.html">Битва стихий</a><a href="#" id="restart">Начать заново</a>'
 info.showModal();document.querySelector('#restart').onclick=e=>{e.preventDefault();let el=e.currentTarget;if(el.dataset.confirm){try{localStorage.removeItem(saveKey)}catch{}info.close();begin()}else{el.dataset.confirm=1;el.textContent='Стереть прогресс и начать заново?'}}
}
closeInfo.onclick=()=>info.close()
function start(){
 rig()
 let saveData;try{saveData=JSON.parse(localStorage.getItem(saveKey))}catch{}
 if(!saveData?.heroName){begin();return}
 ;({heroName,souls,xp,life,bonus,enemy,manual}=saveData)
 if(bonus)complete(bonus)
 else if(souls===3)choose()
 else if(!manual)quest()
 else{enemy=enemy||90;hunt()}
}
function glow(x,y,r,col){
 if(!(r>0))return
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#fff4d9');g.addColorStop(.17,col);g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function strikeFX(x,n,col){
 play(123,.55,.17);play(520,.21,.052,'triangle');shake=t
 if(x===R)foeHit=t
 vfx.push({x,y:Y-S*.65,n,col,born:t})
}
function wings(x,y){
 c.save();c.translate(x,y);c.scale(S,S);c.rotate(.08*Math.sin(t*2))
 let flare=(skill===2?1:0)*(1-ease((t-attack)/1.1))
 for(let side of [-1,1]){
 c.save();c.scale(side===1?.62:1,1);c.rotate(side===1?.47:-.09)
 for(let j=0;j<23;j++){
 let k=j/22;c.save();c.rotate(-.52+k*1.25+flare*.32)
 let len=.76-k*.38+.025*Math.sin(j*5+t*3)
 let g=c.createLinearGradient(0,0,-len,0);g.addColorStop(0,'#50301c');g.addColorStop(.44,'#db9b47');g.addColorStop(.83,'#fff3c6');g.addColorStop(1,'#fffbea')
 c.fillStyle=g;c.strokeStyle='#edb65f';c.lineWidth=.002
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-len*.56,-.09,-len,-.39);c.quadraticCurveTo(-len*.6,-.005,0,.05);c.fill();c.stroke();c.restore()
 }
 c.restore()
 }
 c.restore()
}
function shadow(x,w){
 c.save();c.translate(x,Y);c.scale(1,.12)
 let g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#010106f5');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore()
}
function demon(x,s,idx){
 let hurt=1-ease((t-foeHit)/.4),rush=1-ease((t-hit)/.56)
 if(!enemy&&t-foeHit>1)return
 c.save();c.globalAlpha=enemy?1:1-ease(t-foeHit)
 x+=s*.09*hurt-(x-L)*.38*rush
 shadow(x,s*.6);c.translate(x,Y);c.rotate(.025*Math.sin(2.2*t+idx)+.09*hurt-.09*rush)
 let h=s*(1+.012*Math.sin(3*t+idx))
 c.drawImage(cast,747,0,925,941,-s*.49,-h,s*.98,h)
 c.globalCompositeOperation='lighter';glow(-s*.17,-h*.59,s*(.12+.03*Math.sin(t*6)),scene==='hunt'?'#aa57ff':'#f6450a')
 c.restore()
}
function mortal(){
 let f=next<Infinity?ease(1-(next-t)/.34):1-ease((t-attack)/.55)
 let center=scene==='hunt'?L:W*.5
 let x=center+f*(R-L)*.41-S*.04*(1-ease((t-hit)/.32)),s=Math.min(S*.91,W*.4)
 shadow(x,s*.56);c.save();c.translate(x,Y);c.rotate(.018*Math.sin(t*2.45)+.1*f)
 c.drawImage(cast,0,340,740,600,-.5*s,-s,1.233*s,s)
 c.globalCompositeOperation='lighter';glow(-.03*s,-.71*s,s*(.052+.029*Math.sin(t*6)**6),bonus?amber:'#ee322a')
 c.restore()
 if(scene==='hunt'&&!enemy){
 let p=ease((t-foeHit)/1)
 glow(R+(L-R)*p,Y-s*(.46+.45*Math.sin(p*Math.PI)),s*.13,'#83fff1')
 }
}
function render(){
 c.clearRect(0,0,W,H);c.save();let q=1-ease((t-shake)/.28);c.translate(Math.sin(t*156)*q*6,Math.cos(t*197)*q*4)
 let epic=scene==='boss'||scene==='horde'
 if(epic){
 if(scene==='boss')demon(R,Math.min(S*1.26,W*.485),1)
 else for(let j of [0,2,1])demon(W*(.594+j*.146),Math.min(S*(j===1?.81:.65),W*.26),j)
 let p=next<Infinity?ease(1-(next-t)/.18):1-ease((t-attack-.065)/.65)
 let fall=life?0:ease((t-hit)/1.3)
 c.save();c.globalAlpha=1-fall
 if(fall){c.translate(L,Y);c.rotate(-fall*1.28);c.translate(-L,-Y)}
 wings(L+(R-L)*.61*p-S*.11,Y-S*.73)
 fighter(false,L)
 c.globalCompositeOperation='lighter'
 glow(blade.x,blade.y,S*.09,amber)
 c.restore()
 }else if(scene!=='dark'){
 mortal();if(scene==='hunt')demon(R,S*.75,2)
 }
 c.globalCompositeOperation='lighter'
 for(let i=0;i<60;i++){
 let k=(i*.618+t*(i%3+1)*.033)%1;c.globalAlpha=.19+.18*Math.cos(i*23+t*3)
 glow((i*.3187%1)*W+Math.sin(t+i)*16,H*(.8-.67*k),2+i%5,epic?'#ff6616':'#8cffe7')
 }
 c.globalAlpha=1
 let u=shot-t
 if(u>0&&u<3){
 let f=ease(1-u/.45),x=R-S*.21+(L-R+S*.21)*f,y=Y-S*.62
 let r=S*(scene==='hunt'?.105:used.length===3?.32:.18)*(1+.12*Math.sin(t*17))
 glow(x,y,r,scene==='hunt'?'#b059ff':'#ff3911')
 for(let j=0;j<6;j++){c.strokeStyle='#ff9849';c.lineWidth=2;c.beginPath();c.arc(x,y,r*.7,t*5+j,t*5+j+.63);c.stroke()}
 }
 vfx=vfx.filter(v=>t-v.born<1.1)
 for(let v of vfx){
 let age=t-v.born,p=age/1.1
 c.globalAlpha=1-p
 for(let j=0;j<32;j++)glow(v.x+Math.cos(j*13)*S*p*(.38+(j%7)/11),v.y+S*(Math.sin(j*13)*p*.65+p*p*.5),3+j%6,v.col)
 if(v.x===R&&age<.7){
 let r=S*(.31+age*.49)
 if(skill===1){
 for(let j=-1;j<=1;j++){let x=R+j*S*.32,g=c.createLinearGradient(x-S*.12,0,x+S*.12,0)
 g.addColorStop(0,'#ffb74000');g.addColorStop(.5,'#fff4c1');g.addColorStop(1,'#ffb74000');c.fillStyle=g;c.fillRect(x-S*.12,0,S*.24,Y);glow(x,Y-S*.1,r*.6,amber)}
 }else{
 c.lineWidth=S*.012;c.strokeStyle='#ffe8aa';c.shadowColor=amber;c.shadowBlur=14
 for(let j=0;j<5;j++){c.beginPath();c.arc(R-S*.22,Y-S*.54,r+j*4,-1.65+age*2,1.17+age*2);c.stroke()}c.shadowBlur=0
 if(skill===2)glow(L,Y-S*.5,S*.59,amber)
 }}
 c.save();c.globalCompositeOperation='source-over';c.textAlign='center';c.font='bold '+Math.max(22,S*.105)+'px Georgia';c.fillStyle='#fff5d4';c.shadowBlur=5;c.shadowColor='#000';c.fillText('−'+v.n.toLocaleString('ru'),v.x,v.y-S*(.03+.4*p));c.restore()
 }
 c.restore()
}
function loop(now){
 let dt=Math.min(.75,(now-last)/1000);last=now
 if(!document.hidden&&!info.open){
 let until=t+dt
 while(events.some(e=>e.at<=until)){events.sort((a,b)=>a.at-b.at);let event=events.shift();t=event.at;event.call()}
 t=until;clock=t;render()
 }
 requestAnimationFrame(loop)
}
Promise.all([art.decode(),cast.decode()]).then(()=>{start();requestAnimationFrame(loop)}).catch(err=>{say('Не удалось открыть главу','Обнови страницу, чтобы загрузить арену.');console.error(err)})
