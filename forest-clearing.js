/* AshRealm: forest clearing location, independent of the introductory wolf trial. */
(function(){
const css=`
#forestClearing{position:absolute;inset:0;z-index:3;overflow:hidden;background:radial-gradient(ellipse at 52% 55%,#668151 0%,#344b35 36%,#142b28 70%,#08161b 100%);font-family:Georgia,serif;color:#f7e7c6}
#forestClearing:before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 2%,#fff1a16b,transparent 45%),repeating-linear-gradient(102deg,transparent 0 90px,#061c1b66 92px 105px,transparent 115px 170px);opacity:.65;pointer-events:none}
#forestClearing .canopy{position:absolute;left:-12%;right:-12%;top:-18%;height:53%;background:radial-gradient(ellipse at 10% 15%,#1b4433 0 14%,transparent 28%),radial-gradient(ellipse at 32% 5%,#2c5739 0 17%,transparent 32%),radial-gradient(ellipse at 64% 0%,#244d39 0 20%,transparent 36%),radial-gradient(ellipse at 93% 12%,#143c31 0 20%,transparent 36%);filter:drop-shadow(0 20px 25px #06130d)}
#forestClearing .ground{position:absolute;left:-20%;bottom:-45%;width:140%;height:90%;border-radius:50%;background:radial-gradient(ellipse at 50% 36%,#a18b5b 0 7%,#697d4d 14%,#37583c 49%,#102923 75%);box-shadow:0 -30px 80px #19352a}
#forestClearing .path{position:absolute;left:42%;bottom:-10%;width:20%;height:66%;background:linear-gradient(0deg,#9d8d68,#766d4e 58%,transparent);clip-path:polygon(10% 100%,90% 100%,59% 0,45% 0);opacity:.75;filter:blur(5px)}
#forestClearing .tree{position:absolute;bottom:20%;width:7%;height:67%;background:linear-gradient(90deg,#19261d,#675239 45%,#241f1a);clip-path:polygon(35% 100%,55% 100%,60% 0,33% 0);filter:drop-shadow(7px 7px 9px #09150c)}
#forestClearing .tree:before{content:"";position:absolute;top:0;left:-140%;width:380%;height:65%;border-radius:50%;background:#254d37}
#forestClearing .tree.left{left:8%}#forestClearing .tree.right{right:8%;height:82%}
#forestClearing .mist{position:absolute;inset:28% 0 8%;background:linear-gradient(transparent,#c7dfb115,transparent);animation:forestMist 8s ease-in-out infinite alternate;pointer-events:none}
@keyframes forestMist{to{transform:translateX(4%);opacity:.35}}
#forestClearing .forestTop{position:absolute;top:3%;left:4%;right:4%;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;text-shadow:0 2px 8px #000}
#forestClearing h2{font-size:clamp(22px,3vw,44px);margin:0;color:#ffe5a5}
#forestClearing .forestSubtitle{font:12px/1.5 Arial,sans-serif;letter-spacing:.12em;color:#d9d8b3}
#forestClearing .forestTop button,#forestClearing .forestBottom button{background:linear-gradient(130deg,#20382eea,#0c1919ee);border:1px solid #bfa574;color:#f8e4b9;padding:10px 15px;min-width:0}
#forestClearing .forestNodes{position:absolute;inset:23% 7% 22%;display:flex;justify-content:space-between;align-items:center;gap:12px}
#forestClearing .forestNode{width:min(28%,230px);min-height:95px;background:linear-gradient(#14291edb,#091713e8);border:1px solid #c5a56b9c;box-shadow:0 5px 25px #0009;padding:12px;text-align:center;font-size:clamp(13px,1.4vw,20px)}
#forestClearing .forestNode b{display:block;font-size:1.6em;margin-bottom:6px}#forestClearing .forestNode small{display:block;color:#d3c7a8;font:11px/1.4 Arial,sans-serif}
#forestClearing .forestBottom{position:absolute;bottom:4%;left:5%;right:5%;display:flex;align-items:center;justify-content:space-between;gap:15px;background:#0b1918c9;border:1px solid #a88c576b;padding:12px 16px}
#forestClearing .forestBottom p{margin:0;font:13px/1.45 Arial,sans-serif;color:#e0d5b7;max-width:650px}
@media(max-width:650px){#forestClearing .forestNodes{inset:25% 4% 26%;gap:5px}#forestClearing .forestNode{width:33%;min-height:85px;padding:7px 4px;font-size:12px}#forestClearing .forestBottom{bottom:2%;left:3%;right:3%;padding:7px;gap:7px}#forestClearing .forestBottom p{font-size:11px}#forestClearing .forestTop{top:2%}}
`;
const style=document.createElement('style');style.textContent=css;document.head.append(style);
window.enterForestClearing=function(){
if(typeof sceneTo==='function')sceneTo('home');
document.getElementById('district')?.remove();
const world=document.getElementById('world');world.classList.remove('city','temple','wolf-glade');
document.getElementById('forestClearing')?.remove();
const root=document.createElement('div');root.id='forestClearing';
root.innerHTML='<div class="ground"></div><div class="path"></div><div class="tree left"></div><div class="tree right"></div><div class="canopy"></div><div class="mist"></div><div class="forestTop"><div><div class="forestSubtitle">ВАЛЬДХЕЙМ · СЕВЕРНЫЕ ЗЕМЛИ</div><h2>Лесная опушка</h2><div class="forestSubtitle">Тихая граница древнего леса</div></div><button type="button" data-return>↩ В город</button></div><div class="forestNodes"><button class="forestNode" data-node="0"><b>🌿</b>Заросли папоротника<small>Осмотреть поляну</small></button><button class="forestNode" data-node="1"><b>🐺</b>Волчьи следы<small>Путь в чащу</small></button><button class="forestNode" data-node="2"><b>🪨</b>Древние руины<small>Забытые камни</small></button></div><div class="forestBottom"><p id="forestDescription">Сквозь кроны пробивается солнечный свет. На траве видны следы зверей. Это первая открытая локация за стенами Вальдхейма.</p><button type="button" data-return>Вернуться</button></div>';
world.append(root);
root.querySelectorAll('[data-return]').forEach(b=>b.onclick=()=>{root.remove();world.classList.add('city');home()});
const descriptions=['В траве колышется папоротник. Здесь позднее появятся точки сбора ресурсов и редкие находки.','Свежие следы уходят под тёмные деревья. Это будущий охотничий спот с противниками и автоматическим боем.','Камни покрыты мхом. В дальнейшем здесь можно разместить элитного противника или мировое событие.'];
root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{root.querySelector('#forestDescription').textContent=descriptions[+b.dataset.node];root.querySelectorAll('[data-node]').forEach(n=>n.style.borderColor='#c5a56b9c');b.style.borderColor='#ffe2a0'});
};
})();