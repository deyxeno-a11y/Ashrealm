/* The Last Seal — a continuously playing illustrated cinematic. */
const A='./assets/prologue/';
export const scenes=[
 {file:A+'01-kingdom.webp',duration:13,fx:'sun',view:[1.07,1.16,.47,.45,.52,.49],captions:[
  [0,'Тысячу лет назад Эшреалм был единым королевством. Его города процветали под светом семи звёзд.'],
  [6.6,'Магия служила людям, а древние хранители оберегали границы мира. Но одна из звёзд погасла.']]},
 {file:A+'02-rift.webp',duration:15,fx:'rift',view:[1.15,1.06,.51,.36,.50,.48],captions:[
  [0,'В ту ночь над столицей разверзлась Бездна. Небо почернело, а из разлома хлынули тени.'],
  [6.1,'Они отнимали у людей не только жизнь, но и память о тех, кого поглотили.'],
  [11,'К рассвету на картах остались целые земли без имён.']]},
 {file:A+'03-sacrifice.webp',duration:14,fx:'ritual',view:[1.04,1.18,.50,.49,.50,.43],captions:[
  [0,'Семеро хранителей поднялись к древнему святилищу. Из небесного света они сотворили Печать.'],
  [7,'Чтобы заточить Бездну, хранители отдали собственные имена. Мир навсегда забыл, кто его спас.']]},
 {file:A+'04-seal.webp',duration:14,fx:'seal',view:[1.03,1.21,.50,.45,.50,.39],captions:[
  [0,'Прошла тысяча лет. Королевства сменяли друг друга, святилище опустело, а историю хранителей превратили в легенду.'],
  [7,'Но этой ночью на Печати появилась трещина. Из глубины донёсся голос, которого не слышали целое тысячелетие.']]},
 {file:A+'05-shadows.webp',duration:12,fx:'mist',view:[1.03,1.16,.50,.48,.50,.51],captions:[
  [0,'На старых дорогах вновь появились тени. Они движутся к Эшгарду — последней крепости, где сохранился свет Печати.'],
  [7,'Здесь понимают: времени почти не осталось.']]},
 {file:A+'06-elira.webp',duration:15,fx:'portal',view:[1.08,1.17,.51,.43,.51,.38],captions:[
  [0,'В глубине Эшгарда хранительница Элира пробудила древние врата. Они могли найти того, кого Бездна ещё не коснулась.'],
  [7,'«Я не знаю, почему Печать выбрала тебя», — прошептала она в пустоту.'],
  [11,'«Отыщи меня. Пока ещё не поздно».']]},
 {file:A+'07-traveler.webp',duration:13,fx:'wind',view:[1.18,1.04,.50,.60,.50,.47],captions:[
  [0,'Ты услышал её голос во сне. Проснувшись, обнаружил на ладони незнакомый светящийся знак.'],
  [6.7,'Ты не знал ни Элиру, ни её город. Но знак указывал дорогу, словно кто-то ждал тебя всю жизнь.']]},
 {file:'./assets/eshgard.webp',duration:11,fx:'city',view:[1.06,1.17,.51,.46,.53,.34],captions:[
  [0,'Так ты добрался до Эшгарда. За его вратами скрываются ответы о Печати и исчезнувших хранителях.'],
  [6.6,'И теперь от тебя зависит, станет ли Бездна последней страницей истории мира.']]}
];
export const totalDuration=scenes.reduce((a,s)=>a+s.duration,0);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,p)=>a+(b-a)*p;
const smooth=p=>p*p*(3-2*p);
const tau=Math.PI*2;
const random=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453123;return n-Math.floor(n)};
const assets=scenes.map((s,i)=>{
 const img=new Image(),entry={img,ready:false,failed:false};
 img.onload=()=>{entry.ready=true};img.onerror=()=>{entry.failed=true};
 img.decoding='async';if(i===0)img.fetchPriority='high';
 img.src=new URL(s.file,import.meta.url).href;
 if(img.complete&&img.naturalWidth)entry.ready=true;
 return entry;
});
function arc(ctx,x,y,r,color,width,start=0,end=tau){
 ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function line(ctx,coords,color,width){
 ctx.beginPath();for(let i=0;i<coords.length;i+=2){if(i===0)ctx.moveTo(coords[i],coords[i+1]);else ctx.lineTo(coords[i],coords[i+1])}
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function glow(ctx,x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}
function motes(ctx,t,n,color,speed=1,region=[0,0,1000,563]){
 const [x,y,w,h]=region;
 for(let i=0;i<n;i++){
  const px=x+((random(i*4+1)*w+t*(5+random(i*4+2)*10)*speed)%w+w)%w;
  const py=y+((random(i*4+3)*h-t*(7+random(i*4+4)*13)*speed)%h+h)%h;
  const alpha=(.18+.62*Math.pow(Math.sin(t*1.8+i*1.19),2));
  ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(px,py,.8+random(i)*1.9,.6+random(i)*1.2,0,0,tau);ctx.fill();
 }
 ctx.globalAlpha=1;
}
function fog(ctx,t,color,y,alpha=.25){
 ctx.save();ctx.globalAlpha=alpha;
 for(let i=0;i<6;i++){
  const x=((i*205+t*(8+i%3*2))%1380)-170;
  const yy=y+Math.sin(t*.24+i*2)*19;
  ctx.save();ctx.translate(x,yy);ctx.scale(2.8,.55);glow(ctx,0,0,145,color);ctx.restore();
 }
 ctx.restore();
}
function bird(ctx,x,y,s,t){
 const f=Math.sin(t*6)*4;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.fillStyle='rgba(10,17,25,.78)';ctx.beginPath();ctx.moveTo(-14,-f);ctx.quadraticCurveTo(-7,-7,0,0);ctx.quadraticCurveTo(8,-7,14,-f);ctx.quadraticCurveTo(7,2,0,3);ctx.quadraticCurveTo(-7,2,-14,-f);ctx.fill();ctx.restore();
}
function bolt(ctx,x,y,tx,ty,seed,t,color='rgba(194,153,255,.8)',power=1){
 const coords=[x,y],dx=tx-x,dy=ty-y;
 for(let k=1;k<9;k++){const p=k/9;const jitter=(random(seed*13+k*11+Math.floor(t*8))-.5)*30*Math.sin(p*Math.PI);coords.push(x+dx*p+jitter,y+dy*p+jitter*.7)}
 coords.push(tx,ty);
 line(ctx,coords,color,5*power);line(ctx,coords,'rgba(239,236,255,.88)',.95*power)
}
function fx(ctx,kind,t,p){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 if(kind==='sun'){
  ctx.globalCompositeOperation='screen';
  glow(ctx,465,83,240,'rgba(255,178,75,.13)');
  motes(ctx,t,31,'#ffdf9d',.6,[0,70,1000,480]);
  ctx.globalCompositeOperation='source-over';
  for(let i=0;i<7;i++)bird(ctx,(120+t*19+i*32)%1100-50,108+i%3*16+Math.sin(t*.75+i)*6,.3+i%3*.09,t+i*.8);
  fog(ctx,t,'rgba(255,215,147,.3)',450,.14);
 }else if(kind==='rift'){
  const burst=Math.pow(Math.max(0,Math.sin(t*1.08)),15);
  ctx.globalCompositeOperation='screen';glow(ctx,630,145,260,'rgba(145,64,244,'+(.07+burst*.18)+')');
  if(burst>.04){ctx.globalAlpha=.38+burst*.6;for(let i=0;i<4;i++){const a=random(i+Math.floor(t*.7)*17)*tau;bolt(ctx,630,136,630+Math.cos(a)*170,136+Math.sin(a)*115,i,t,'rgba(166,90,255,.48)',.7)}ctx.globalAlpha=1}
  for(let i=0;i<22;i++){const q=(random(i+84)+t*.09)%1,x=500+(random(i+801)-.5)*680*q,y=130+q*400;const a=Math.sin(Math.PI*q);ctx.globalAlpha=a*.65;line(ctx,[x,y,x-3,y-13],'#ef8a7e',1.35);glow(ctx,x,y,10,'rgba(255,102,46,.46)')}
  ctx.globalAlpha=1;motes(ctx,t,40,'#db95ff',.8,[40,0,920,560]);ctx.globalCompositeOperation='source-over';fog(ctx,t,'rgba(88,27,101,.55)',410,.38);
 }else if(kind==='ritual'){
  ctx.globalCompositeOperation='screen';const pulse=.5+.5*Math.sin(t*2.2);
  glow(ctx,501,230,165,'rgba(80,214,255,'+(.10+pulse*.20)+')');
  for(let i=0;i<7;i++){
   const a=i*tau/7+.35,sx=500+Math.cos(a)*220,sy=350+Math.sin(a)*94;
   const u=(t*.34+i*.17)%1;
   const x=mix(sx,500,u),y=mix(sy,230,u);
   glow(ctx,x,y,20,'rgba(255,220,144,.68)');
   line(ctx,[x,y,mix(sx,500,clamp(u+.075)),mix(sy,230,clamp(u+.075))],'rgba(255,231,173,.50)',2.3);
  }
  ctx.save();ctx.translate(500,373);ctx.scale(1,.36);
  for(let i=0;i<2;i++)arc(ctx,0,0,160+i*30+pulse*7,'rgba(255,208,125,.26)',2,t*.20+i, t*.20+i+Math.PI*1.75);
  ctx.restore();motes(ctx,t,52,'#f3d89d',1.0,[120,150,760,395]);
 }else if(kind==='seal'){
  const pulse=.5+.5*Math.sin(t*2.1),burst=Math.pow(Math.max(0,Math.sin(t*1.3)),18);
  ctx.globalCompositeOperation='screen';glow(ctx,519,200,190,'rgba(51,188,255,'+(.09+pulse*.10)+')');glow(ctx,519,200,75,'rgba(160,60,255,'+(.12+burst*.23)+')');
  if(burst>.2){ctx.globalAlpha=burst*.65;for(let i=0;i<3;i++)bolt(ctx,519,200,440+i*72,125+(i%2)*170,21+i,t,'rgba(179,98,255,.55)',.7);ctx.globalAlpha=1}
  for(let i=0;i<28;i++){
   const a=t*(i%2?.28:-.2)+random(i)*tau,r=90+random(i+51)*115;
   const x=519+Math.cos(a)*r,y=200+Math.sin(a)*r*.60;
   ctx.globalAlpha=.35+random(i+200)*.4;ctx.fillStyle=i%3?'#7be4ff':'#f6d0ff';ctx.fillRect(x,y,1.5+random(i)*2,1.5+random(i)*2);
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';fog(ctx,t,'rgba(20,96,145,.44)',470,.4);
 }else if(kind==='mist'){
  fog(ctx,t,'rgba(150,133,198,.42)',360,.37);fog(ctx,-t*.55,'rgba(62,74,110,.52)',490,.5);ctx.globalCompositeOperation='screen';
  motes(ctx,t,32,'#b2a3e2',.45,[0,100,1000,430]);
  glow(ctx,520,320,200,'rgba(114,48,181,.07)');
 }else if(kind==='portal'){
  ctx.globalCompositeOperation='screen';const pulse=.5+.5*Math.sin(t*1.5);
  glow(ctx,523,258,215,'rgba(45,216,219,'+(.07+pulse*.09)+')');
  for(let i=0;i<36;i++){
   const a=t*.45+random(i)*tau,r=235+random(i+4)*99;
   const x=520+Math.cos(a)*r,y=250+Math.sin(a)*r*.77;
   ctx.globalAlpha=.18+random(i+5)*.62;ctx.fillStyle=i%4?'#a4ffed':'#f3cc85';ctx.beginPath();ctx.ellipse(x,y,1.1+random(i)*2,2.2,0,0,tau);ctx.fill();
  }
  ctx.globalAlpha=1;glow(ctx,280,370,46,'rgba(101,249,226,'+(.10+pulse*.19)+')');motes(ctx,t,20,'#9af8ee',.7,[80,40,840,490]);ctx.globalCompositeOperation='source-over';fog(ctx,t,'rgba(59,186,178,.38)',455,.18);
 }else if(kind==='wind'){
  ctx.globalCompositeOperation='screen';glow(ctx,268,145,240,'rgba(255,211,136,.1)');
  motes(ctx,t,32,'#ffdbab',1.25,[0,80,1000,480]);ctx.globalAlpha=.21;for(let j=0;j<55;j++){const x=(random(j+300)*1000+t*42)%1000,y=(random(j+600)*563+t*290)%563;line(ctx,[x,y,x-6,y-24],'#d2e4ed',.7)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  for(let i=0;i<7;i++)bird(ctx,((t*15+i*45+65)%1120)-60,93+i%3*13,.29,t+i);
  fog(ctx,t,'rgba(180,205,225,.24)',360,.18);
 }else if(kind==='city'){
  ctx.globalCompositeOperation='screen';const pl=.5+.5*Math.sin(t*2.1);
  glow(ctx,535,138,75,'rgba(43,231,216,'+(.18+pl*.18)+')');
  for(let i=0;i<32;i++){const a=t*.55+random(i)*tau,r=8+random(i+83)*45;ctx.globalAlpha=.45;ctx.fillStyle='#a6fff2';ctx.beginPath();ctx.ellipse(536+Math.cos(a)*r,135+Math.sin(a)*r*1.3,1.1,1.6,0,0,tau);ctx.fill()}
  ctx.globalAlpha=1;
  for(const [x,y] of [[104,163],[150,223],[263,142],[821,125],[906,210],[935,393],[50,363]])glow(ctx,x,y,29+Math.sin(t*5+x)*3,'rgba(255,176,78,.23)');
  motes(ctx,t,36,'#f5dca3',.75);
 }
 ctx.restore();
}
function artGeometry(scene,img,w,h,p){
 const [from,to,x0,y0,x1,y1]=scene.view;
 const ease=smooth(clamp(p)),zoom=mix(from,to,ease);
 const portrait=w/h<.9;
 const iw=img.naturalWidth||img.width||1600,ih=img.naturalHeight||img.height||900;
 const band=portrait?h*.62:h;
 const cy=portrait?h*.47:h/2;
 const base=Math.max(w/iw,band/ih),dw=iw*base*zoom,dh=ih*base*zoom;
 const focusX=mix(x0,x1,ease),focusY=mix(y0,y1,ease);
 const ox=clamp(w/2-dw*focusX,w-dw,0);
 const oy=portrait?cy-dh*.5:clamp(h/2-dh*focusY,h-dh,0);
 return {ox,oy,dw,dh,portrait,band,cy};
}
function renderScene(ctx,idx,w,h,t,p,alpha=1,animated=true){
 const shot=scenes[idx],entry=assets[idx];
 if(!entry.ready)return false;
 const im=entry.img,g=artGeometry(shot,im,w,h,p);
 ctx.save();ctx.globalAlpha=alpha;
 if(g.portrait){
  ctx.fillStyle='#020811';ctx.fillRect(0,0,w,h);
  // Extend the shot softly out of the focused portrait crop.
  ctx.save();ctx.globalAlpha=alpha*.32;
  const b=Math.max(w/im.naturalWidth,h/im.naturalHeight)*1.12,bw=im.naturalWidth*b,bh=im.naturalHeight*b;
  ctx.drawImage(im,(w-bw)/2,(h-bh)/2,bw,bh);ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(0,g.cy-g.band*.5,w,g.band);ctx.clip();
 }
 ctx.drawImage(im,g.ox,g.oy,g.dw,g.dh);
 if(animated){ctx.save();ctx.translate(g.ox,g.oy);ctx.scale(g.dw/1000,g.dh/563);fx(ctx,shot.fx,t,p);ctx.restore()}
 if(g.portrait){ctx.restore();
  const gr=ctx.createLinearGradient(0,g.cy-g.band*.5,0,g.cy+g.band*.5);
  gr.addColorStop(0,'rgba(1,5,12,.95)');gr.addColorStop(.09,'rgba(1,5,12,0)');gr.addColorStop(.86,'rgba(1,5,12,0)');gr.addColorStop(1,'rgba(1,5,12,.86)');
  ctx.fillStyle=gr;ctx.fillRect(0,g.cy-g.band*.5,w,g.band);
 }
 ctx.restore();return true;
}
export function startCinematic({onEnd}){
 const root=document.getElementById('prologue'),canvas=document.getElementById('prologueCanvas'),ctx=canvas.getContext('2d',{alpha:false});
 const subtitle=document.getElementById('prologueText'),progress=document.getElementById('prologueProgress'),loading=document.getElementById('prologueLoading'),skip=document.getElementById('prologueSkip'),title=document.getElementById('prologueTitle');
 let stopped=false,raf=0,last=null,elapsed=0,index=0,sceneTime=0,waiting=0,lastCaption='',lastIndex=-1;
 root.hidden=false;subtitle.textContent='';progress.style.width='0%';title.hidden=true;loading.hidden=false;
 const finishes=()=>{if(stopped)return;stop();onEnd()};
 function stop(){
  if(stopped)return;stopped=true;cancelAnimationFrame(raf);skip.onclick=null;window.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onVisibility);root.hidden=true;
 }
 function onKey(e){if(e.key==='Escape')finishes()}
 function onVisibility(){last=null}
 window.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onVisibility);skip.onclick=finishes;
 function updateText(s,t){
  let cap=s.captions[0][1];
  for(const [at,text] of s.captions)if(t>=at)cap=text;
  if(lastIndex!==index||lastCaption!==cap){lastIndex=index;lastCaption=cap;subtitle.textContent=cap;subtitle.classList.remove('subtitle-in');void subtitle.offsetWidth;subtitle.classList.add('subtitle-in')}
 }
 function draw(now){
  if(stopped)return;
  const dt=last===null?0:Math.max(0,Math.min((now-last)/1000,.3));last=now;
  const w=Math.max(canvas.clientWidth,1),h=Math.max(canvas.clientHeight,1),ratio=Math.min(devicePixelRatio||1,1.65,1800/Math.max(w,h));
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)}
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#030912';ctx.fillRect(0,0,w,h);
  const current=assets[index],ready=current.ready;
  if(!ready&&!current.failed&&waiting<12){
   waiting+=document.hidden?0:dt;
   loading.hidden=false;
   if(index>0)renderScene(ctx,index-1,w,h,scenes[index-1].duration,1,1,false);
   raf=requestAnimationFrame(draw);return
  }
  loading.hidden=true;if(ready)waiting=0;
  sceneTime+=document.hidden?0:dt;elapsed+=document.hidden?0:dt;
  if(sceneTime>=scenes[index].duration){
   sceneTime=0;waiting=0;index++;
   if(index>=scenes.length){finishes();return}
   raf=requestAnimationFrame(draw);return
  }
  const s=scenes[index],p=clamp(sceneTime/s.duration),fade=smooth(clamp(sceneTime/1.5));
  if(index===0){
   if(ready)renderScene(ctx,index,w,h,sceneTime,p,fade);
  }else{
   if(fade<1||!ready)renderScene(ctx,index-1,w,h,scenes[index-1].duration,1);
   if(ready)renderScene(ctx,index,w,h,sceneTime,p,fade);
  }
  if(index===scenes.length-1&&s.duration-sceneTime<1.1){
   ctx.fillStyle='rgba(2,5,10,'+clamp(1-(s.duration-sceneTime)/1.1)+')';ctx.fillRect(0,0,w,h)
  }
  title.hidden=!(index===0&&sceneTime>=.3&&sceneTime<5);
  updateText(s,sceneTime);
  progress.style.width=(100*clamp(elapsed/totalDuration))+'%';
  raf=requestAnimationFrame(draw)
 }
 raf=requestAnimationFrame(draw);
 return {stop}
}
