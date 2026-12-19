/* AshRealm forest farming zone. Uses the game's existing painted forest/ruins artwork. */
(function(){
const style=document.createElement('style');
style.textContent=`
#forestClearing{position:absolute;inset:0;z-index:3;overflow:hidden;color:#f9e5bd;font-family:Georgia,serif;background:#10251d url('forest-clearing.svg') center center/cover no-repeat}
#forestClearing:before{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#06130b9c 0%,#09201930 27%,#08170a24 54%,#06100de8 100%),radial-gradient(ellipse at 50% 35%,#e8d29b19,transparent 62%)}
#forestClearing:after{content:"";position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 110px 25px #06100b8a}
#forestClearing .forestTop{position:absolute;z-index:2;top:3%;left:4%;right:4%;display:flex;justify-content:space-between;align-items:start;gap:10px;text-shadow:0 3px 8px #000}
#forestClearing .forestTop h2{font-size:clamp(23px,3vw,44px);font-weight:400;margin:3px 0;color:#ffe4a4}
#forestClearing .forestSubtitle{font:clamp(10px,1vw,14px)/1.5 Arial,sans-serif;letter-spacing:.12em;color:#e1d4b5}
#forestClearing button{touch-action:manipulation}
#forestClearing .forestBack,#forestClearing .forestBottom button{border:1px solid #b99a66;background:linear-gradient(125deg,#283b32ee,#0a1718f5);color:#ffe5b5;padding:9px 14px}
#forestClearing .forestNodes{position:absolute;z-index:2;inset:24% 5% 23%;display:flex;align-items:center;justify-content:space-between;gap:10px}
#forestClearing .forestNode{width:min(27%,210px);min-height:98px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#182c24e6,#0a1514ef);border:1px solid #bfa16a;box-shadow:0 6px 24px #000b,inset 0 0 15px #b48a291a;padding:9px;text-align:center;font-size:clamp(13px,1.35vw,20px);text-shadow:0 2px 4px #000}
#forestClearing .forestNode .forestEmblem{font-size:clamp(26px,3vw,42px);filter:drop-shadow(0 0 7px #efce7880)}
#forestClearing .forestNode small{font:11px/1.4 Arial,sans-serif;color:#d9c6a2;margin-top:5px}
#forestClearing .forestNode.selected{border-color:#ffe4a6;box-shadow:0 0 20px #e0b56377,inset 0 0 18px #e8ba5a26}
#forestClearing .forestBottom{position:absolute;z-index:2;bottom:4%;left:5%;right:5%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:1px solid #ae8d5d9e;background:linear-gradient(90deg,#0b1818ed,#18251fea)}
#forestClearing .forestBottom p{margin:0;font:clamp(11px,1.15vw,15px)/1.5 Arial,sans-serif;color:#e5d7ba;max-width:690px}
#forestClearing .forestHero{position:absolute;z-index:1;left:50%;bottom:17%;transform:translateX(-50%);height:39%;width:24%;opacity:.9;background:url('heroes.webp') center center/contain no-repeat;filter:drop-shadow(0 12px 14px #000c);pointer-events:none}
@media(max-width:650px){#forestClearing .forestNodes{inset:29% 3% 27%;gap:5px}#forestClearing .forestNode{width:32%;min-height:80px;padding:7px 3px;font-size:12px}#forestClearing .forestHero{height:34%;bottom:19%;width:38%}#forestClearing .forestBottom{left:3%;right:3%;bottom:2%;padding:7px;gap:7px}#forestClearing .forestBottom p{font-size:11px}#forestClearing .forestBack{padding:7px}#forestClearing .forestTop{top:2%}}
`;
document.head.append(style);
window.enterForestClearing=function(){
 if(typeof sceneTo==='function')sceneTo('home');
 document.getElementById('district')?.remove();
 const world=document.getElementById('world');
 world.classList.remove('city','temple','wolf-glade');
 document.getElementById('forestClearing')?.remove();
 const root=document.createElement('div');root.id='forestClearing';
 root.innerHTML='<div class="forestHero"></div><div class="forestTop"><div><div class="forestSubtitle">ФАРМ-ЗОНА · ВАЛЬДХЕЙМ</div><h2>Лесная опушка</h2><div class="forestSubtitle">Лесная поляна · Уровень 10+</div></div><button class="forestBack" type="button" data-return>↩ В город</button></div><div class="forestNodes"><button class="forestNode" data-node="0"><span class="forestEmblem">🌿</span>Цветущая поляна<small>Сбор ресурсов · скоро</small></button><button class="forestNode" data-node="1"><span class="forestEmblem">🐺</span>Волчьи угодья<small>Охота · скоро</small></button><button class="forestNode" data-node="2"><span class="forestEmblem">🌲</span>Лесная чаща<small>Элита · скоро</small></button></div><div class="forestBottom"><p id="forestDescription">Первая фарм-зона за северными воротами Вальдхейма. Выбери участок леса. Боевая система и награды будут подключены следующим этапом.</p><button type="button" data-return>В город</button></div>';
 world.append(root);
 root.querySelectorAll('[data-return]').forEach(b=>b.onclick=()=>{root.remove();world.classList.add('city');home()});
 const descriptions=['Тихая поляна — будущий участок сбора ресурсов.','Волчьи угодья — будущий боевой спот. Здесь будут противники и автофарм.','Лесная чаща — будущий участок с элитными врагами.'];
 root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{root.querySelector('#forestDescription').textContent=descriptions[Number(b.dataset.node)];root.querySelectorAll('[data-node]').forEach(n=>n.classList.remove('selected'));b.classList.add('selected')});
};
})();
