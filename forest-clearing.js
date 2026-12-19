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
#forestClearing .forestHero{position:absolute;z-index:1;left:50%;bottom:17%;transform:translateX(-50%);height:39%;width:24%;opacity:.9;background:url('heroes.webp') left center/200% 100% no-repeat;filter:drop-shadow(0 12px 14px #000c);pointer-events:none}
@media(max-width:650px){#forestClearing .forestNodes{inset:29% 3% 27%;gap:5px}#forestClearing .forestNode{width:32%;min-height:80px;padding:7px 3px;font-size:12px}#forestClearing .forestHero{height:34%;bottom:19%;width:38%}#forestClearing .forestBottom{left:3%;right:3%;bottom:2%;padding:7px;gap:7px}#forestClearing .forestBottom p{font-size:11px}#forestClearing .forestBack{padding:7px}#forestClearing .forestTop{top:2%}}
`;
style.textContent+=`#forestClearing .farmEnemy{filter:drop-shadow(0 18px 16px #000d) saturate(.55) contrast(1.25) brightness(.72);transform-origin:50% 85%}#forestClearing .forestHero{filter:drop-shadow(0 15px 16px #000c)}#forestClearing .farmEnemy.hit{filter:drop-shadow(0 0 20px #d49b67) saturate(.7) brightness(1.2)}`;style.textContent+=`
#forestClearing{transition:background-image .35s ease;background-color:#13261b;background-position:center;background-size:cover}
#forestClearing.zone-0{background-image:linear-gradient(180deg,#06180e55 0%,#142d1a05 45%,#06170dd1 100%),url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=88')}
#forestClearing.zone-1{background-image:linear-gradient(180deg,#09151c8a 0%,#0c232d22 42%,#07121cdb 100%),url('https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1600&q=88')}
#forestClearing.zone-2{background-image:linear-gradient(180deg,#08191199 0%,#13241d25 40%,#08130fdf 100%),url('https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1600&q=88')}
#forestClearing.farmActive:before{background:radial-gradient(ellipse at 55% 40%,#e6d7a422,transparent 57%),linear-gradient(180deg,#07160b44,transparent 45%,#050e0bd1)}
#forestClearing.farmActive .forestHero,#forestClearing.farmActive .farmEnemy{animation:forestArrive .55s ease-out both}
#forestClearing.farmActive .forestHero.strike{animation:heroStrike .35s ease-out}
#forestClearing.farmActive .farmEnemy.hit{animation:farmHit .24s ease-out}
@keyframes forestArrive{from{opacity:0;filter:blur(9px);translate:0 25px}to{opacity:1;filter:blur(0);translate:0 0}}
`;
style.textContent+=`
#forestClearing .forestNodes{transition:opacity .22s,transform .22s}
#forestClearing.farmActive .forestNodes{opacity:0;visibility:hidden;pointer-events:none;transform:translateY(24px)}
#forestClearing .changeFarm{position:absolute;z-index:5;bottom:15%;left:50%;transform:translateX(-50%);display:none;background:#10241fe8;border:1px solid #d2ad72;padding:10px 18px;color:#ffe3a9}
#forestClearing.farmActive .changeFarm{display:block}
#forestClearing .farmEnemy{bottom:26%}
@media(max-width:650px){#forestClearing .changeFarm{bottom:15%;font-size:13px;padding:8px 12px}}
`;
style.textContent+=`
#forestClearing .forestHero{left:36%;width:35%;background-size:200% 100%;background-position:left center;transition:filter .2s}
#forestClearing .forestHero.mage{background-position:right center}
#forestClearing .forestHero.strike{animation:heroStrike .35s ease-out}
#forestClearing .farmEnemy{right:13%;bottom:22%;width:clamp(155px,31vw,390px);height:clamp(155px,31vw,390px)}
@keyframes heroStrike{50%{transform:translateX(-35%) scale(1.07);filter:brightness(1.45) drop-shadow(0 0 18px #e5b36d)}}
@media(max-width:650px){#forestClearing .forestHero{left:34%;width:48%;height:30%;bottom:20%}#forestClearing .farmEnemy{right:5%;bottom:23%;width:37%;height:23%}}
`;
style.textContent+=`
#forestClearing .farmHud{position:absolute;z-index:4;top:13%;right:4%;padding:10px 13px;background:#091914dd;border:1px solid #ac915d;font:13px/1.5 Arial,sans-serif;max-width:45%;text-align:right}
#forestClearing .farmControls{display:flex;gap:8px;align-items:center;justify-content:flex-end;margin-top:8px}
#forestClearing .farmControls button{padding:7px 11px;background:#293d30;border:1px solid #b89d67;font:13px Arial,sans-serif}
#forestClearing .farmEnemy{position:absolute;z-index:2;bottom:31%;right:23%;width:clamp(145px,28vw,360px);height:clamp(145px,28vw,360px);background-position:center bottom;background-size:contain;background-repeat:no-repeat;filter:drop-shadow(0 8px 10px #000);animation:farmBreath 2s ease-in-out infinite alternate}
#forestClearing .farmEnemy.hit{animation:farmHit .24s ease-out}
@keyframes farmBreath{to{transform:translateY(-7px)}}@keyframes farmHit{to{transform:translateX(18px);filter:brightness(2)}}
@media(max-width:650px){#forestClearing .farmHud{top:13%;right:3%;font-size:11px;max-width:53%}#forestClearing .farmEnemy{right:17%;bottom:32%}}
`;
style.textContent+="\n/* Battle stage: align both actors on one ground line across mobile and desktop. */\n#forestClearing .forestHero{left:32%;bottom:18%;width:35%;height:33%;transform:translateX(-50%);background-size:200% 100%;background-position:left center}\n#forestClearing .forestHero.mage{background-position:right center}\n#forestClearing .farmEnemy{right:12%;bottom:18%;width:34%;height:33%;background-position:center bottom}\n#forestClearing.farmActive .forestHero,#forestClearing.farmActive .farmEnemy{animation:none}\n#forestClearing.farmActive .forestHero.strike{animation:forestHeroLunge .35s ease-in-out}\n#forestClearing.farmActive .farmEnemy.hit{animation:forestEnemyHit .25s ease-out}\n@keyframes forestHeroLunge{0%,100%{transform:translateX(-50%)}50%{transform:translateX(-29%);filter:brightness(1.4) drop-shadow(0 0 12px #eeb75a)}}\n@keyframes forestEnemyHit{50%{transform:translateX(9px);filter:brightness(1.6)}}\n@media(max-width:650px){#forestClearing .forestHero{left:30%;bottom:19%;width:49%;height:29%}#forestClearing .farmEnemy{right:5%;bottom:19%;width:41%;height:29%}}\n";
style.textContent+="\n#forestClearing .farmHud{top:3%;left:3%;right:3%;max-width:none;background:none;border:0;display:flex;justify-content:space-between;align-items:start;pointer-events:none;text-align:left;padding:0;gap:18px}\n#forestClearing .farmPlayerStatus,#forestClearing .farmEnemyStatus{width:min(40%,350px);font:15px Georgia,serif;text-shadow:0 2px 4px #000}\n#forestClearing .farmEnemyStatus{text-align:right}\n#forestClearing .farmHpTrack{height:15px;background:#1b1510;border:2px solid #aa895b;border-radius:5px;overflow:hidden;margin-top:7px;box-shadow:0 2px 8px #000a}\n#forestClearing .farmHpFill{height:100%;width:100%;background:linear-gradient(#f2a45d,#a43d22);transition:width .25s}\n#forestClearing .farmPlayerStatus .farmHpFill{background:linear-gradient(#e4ba72,#b06b2d)}\n#forestClearing .farmStatsMini{font:12px Arial,sans-serif;color:#f4dcae;margin-top:7px}\n#forestClearing .farmControls{position:absolute;top:auto;bottom:8%;left:50%;transform:translateX(-50%);z-index:8;display:flex;gap:8px;pointer-events:auto;justify-content:center;white-space:nowrap}\n#forestClearing .farmControls button{min-height:48px;background:linear-gradient(160deg,#5b3020,#241b1b);border:1px solid #b99464;color:#fbe5c0;padding:9px 16px}\n#forestClearing .farmControls button:disabled{opacity:.4}\n#forestClearing .changeFarm{bottom:16%}\n#forestClearing .forestBottom{bottom:1%;padding:7px 12px}\n#forestClearing .forestHero{bottom:22%;height:43%}\n#forestClearing .farmEnemy{bottom:22%;height:43%}\n#forestClearing .farmProjectile{position:absolute;z-index:6;left:41%;top:53%;width:35px;height:35px;border-radius:50%;background:radial-gradient(circle,#fff9b8 4%,#ff9b2c 38%,#d8430d 66%,transparent 75%);box-shadow:0 0 30px #f97c17;pointer-events:none;animation:forestBolt .48s ease-in forwards}\n#forestClearing .farmProjectile.meteor{width:65px;height:65px;left:73%;top:12%;animation:forestMeteor .65s ease-in forwards}\n@keyframes forestBolt{to{left:72%;top:55%;opacity:0;transform:scale(1.5)}}\n@keyframes forestMeteor{to{left:71%;top:56%;opacity:0;transform:scale(1.9)}}\n@media(max-width:650px){#forestClearing .farmHud{top:9%;left:3%;right:3%;gap:9px}#forestClearing .farmPlayerStatus,#forestClearing .farmEnemyStatus{width:47%;font-size:12px}#forestClearing .farmHpTrack{height:12px}#forestClearing .farmControls{bottom:8%;max-width:96%;white-space:normal}#forestClearing .farmControls button{font-size:12px;padding:7px 10px;min-height:40px}#forestClearing .changeFarm{bottom:17%}#forestClearing .forestHero,#forestClearing .farmEnemy{bottom:24%;height:31%}}\n";
style.textContent+="\n/* Keep the original purple mage; match the prologue's left-side battle composition. */\n#forestClearing .forestHero.mage{background-position:right center}\n#forestClearing .forestHero{opacity:1;filter:drop-shadow(0 14px 14px #000b)}\n#forestClearing.farmActive .forestHero{left:25%;bottom:25%;height:40%;width:44%;background-size:200% 100%;background-position:right center;transform:translateX(-50%)}\n#forestClearing.farmActive .farmEnemy{right:8%;bottom:25%;height:32%;width:37%}\n@media(max-width:650px){#forestClearing.farmActive .forestHero{left:25%;bottom:24%;height:39%;width:49%}#forestClearing.farmActive .farmEnemy{right:5%;bottom:24%;height:30%;width:40%}}\n";
style.textContent+="\n/* Face the enemy: mirror only the mage artwork, keeping the battle position unchanged. */\n#forestClearing .forestHero.mage{transform:translateX(-50%) scaleX(-1);transform-origin:center bottom}\n#forestClearing.farmActive .forestHero.mage{transform:translateX(-50%) scaleX(-1)}\n#forestClearing.farmActive .forestHero.mage.strike{animation:forestMageFacingStrike .35s ease-in-out}\n@keyframes forestMageFacingStrike{0%,100%{transform:translateX(-50%) scaleX(-1)}50%{transform:translateX(-35%) scaleX(-1);filter:brightness(1.35) drop-shadow(0 0 15px #eeb75a)}}\n";
document.head.append(style);
window.enterForestClearing=function(){
 if(typeof sceneTo==='function')sceneTo('home');
 document.getElementById('district')?.remove();
 const world=document.getElementById('world');
 world.classList.remove('city','temple','wolf-glade');
 window.__stopForestFarm?.();document.getElementById('forestClearing')?.remove();
 const root=document.createElement('div');root.id='forestClearing';
 root.innerHTML='<div class="forestHero"></div><div class="farmEnemy" id="farmEnemy" hidden></div><div class="farmHud"><div class="farmPlayerStatus"><div id="farmHeroName">Герой</div><div class="farmHpTrack"><div class="farmHpFill"></div></div><div class="farmStatsMini" id="farmStats">Побед: 0 · Золото: 0</div></div><div class="farmEnemyStatus"><div id="farmTarget">Выбери участок</div><div class="farmHpTrack"><div class="farmHpFill" id="farmEnemyHp"></div></div></div><div class="farmControls"><button id="farmAttack" type="button" disabled>⚔ Атака</button><button id="farmSkill" type="button" disabled>☄ Метеорит</button><button id="farmAuto" type="button" disabled>Автофарм</button></div></div><div class="forestTop"><div><div class="forestSubtitle">ФАРМ-ЗОНА · ВАЛЬДХЕЙМ</div><h2>Лесная опушка</h2><div class="forestSubtitle">Лесная поляна · Уровень 10+</div></div><button class="forestBack" type="button" data-return>↩ В город</button></div><div class="forestNodes"><button class="forestNode" data-node="0"><span class="forestEmblem">🌿</span>Цветущая поляна<small>Сбор ресурсов · ур. 10+</small></button><button class="forestNode" data-node="1"><span class="forestEmblem">🐺</span>Волчьи угодья<small>Охота · ур. 10+</small></button><button class="forestNode" data-node="2"><span class="forestEmblem">🌲</span>Лесная чаща<small>Элита · ур. 12+</small></button></div><button class="changeFarm" type="button">☷ Сменить участок</button><div class="forestBottom"><p id="forestDescription">Первая фарм-зона за северными воротами Вальдхейма. Выбери участок леса. Выбери участок и начни охоту. За победы начисляются опыт и золото.</p><button type="button" data-return>В город</button></div>';
 world.append(root);
 const heroSprite=root.querySelector('.forestHero');if(typeof mage!=='undefined'&&mage)heroSprite.classList.add('mage');
 const nodes=[
 {name:'Лесной волчонок',enemy:'forest-wolf.svg?v=darkwolf2',hp:45,gold:2,xp:3,level:10},
 {name:'Матёрый волк',enemy:'forest-wolf.svg?v=darkwolf2',hp:75,gold:5,xp:6,level:10},
 {name:'Лесной медведь',enemy:'forest-bear.svg',hp:145,gold:12,xp:12,level:12}
 ];
 let selected=-1,hp=0,kills=0,earned=0,auto=false,timer=null,lastAttack=0;
 root.querySelector('#farmHeroName').textContent=(typeof heroName!=='undefined'&&heroName?heroName:'Маг огня')+' · Ур. '+townProgress().level;
 const skillBtn=root.querySelector('#farmSkill'),enemyHp=root.querySelector('#farmEnemyHp');
 const enemy=root.querySelector('#farmEnemy'),statsEl=root.querySelector('#farmStats'),targetEl=root.querySelector('#farmTarget'),attackBtn=root.querySelector('#farmAttack'),autoBtn=root.querySelector('#farmAuto'),description=root.querySelector('#forestDescription');
 root.querySelector('.changeFarm').onclick=()=>{stop();root.classList.remove('farmActive','zone-0','zone-1','zone-2');root.querySelector('.forestTop h2').textContent='Лесная опушка';enemy.hidden=true;attackBtn.disabled=true;autoBtn.disabled=true;skillBtn.disabled=true;selected=-1;targetEl.textContent='Выбери участок';description.textContent='Выбери новый участок леса для фарма.'};
 const stop=()=>{auto=false;clearInterval(timer);timer=null;autoBtn.textContent='Автофарм'};
 window.__stopForestFarm=stop;
 const leave=()=>{stop();root.remove();world.classList.add('city');home()};
 root.querySelectorAll('[data-return]').forEach(b=>b.onclick=leave);
 function refresh(){if(selected<0)return;const n=nodes[selected];enemy.hidden=false;enemy.style.backgroundImage='url('+n.enemy+')';targetEl.textContent=n.name+' · HP '+Math.max(0,hp)+' / '+n.hp;statsEl.textContent='Побед: '+kills+' · Золото: '+earned;enemyHp.style.width=(Math.max(0,hp)/n.hp*100)+'%';}
 function attack(skill=false){
  if(selected<0||!root.isConnected)return;
  const n=nodes[selected];if(townProgress().level<n.level)return;
  if(Date.now()-lastAttack<(skill?1400:650))return;lastAttack=Date.now();
  const power=typeof stats==='function'?Math.max(12,Math.round((stats().power||60)*.24)):20;
  hp-=skill?power*2:power;
  const projectile=document.createElement('div');projectile.className='farmProjectile'+(skill?' meteor':'');root.append(projectile);setTimeout(()=>projectile.remove(),800);
  heroSprite.classList.remove('strike');void heroSprite.offsetWidth;heroSprite.classList.add('strike');enemy.classList.remove('hit');void enemy.offsetWidth;enemy.classList.add('hit');
  if(hp<=0){kills++;earned+=n.gold;town.gold=(Number(town.gold)||0)+n.gold;gainTownXP(n.xp);keepTown();hp=n.hp;description.textContent='Победа над «'+n.name+'»! +'+n.gold+' золота, +'+n.xp+' опыта. Всего побед: '+kills+'.';}
  refresh();
 }
 attackBtn.onclick=()=>attack(false);skillBtn.onclick=()=>attack(true);
 autoBtn.onclick=()=>{if(selected<0)return;if(auto){stop();return}auto=true;autoBtn.textContent='Стоп';timer=setInterval(()=>{if(!root.isConnected){stop();return}attack()},800)};
 root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{
  const index=Number(b.dataset.node),n=nodes[index];
  if(townProgress().level<n.level){description.textContent='Для этого участка нужен '+n.level+' уровень.';return}
  stop();root.classList.remove('zone-0','zone-1','zone-2');root.classList.add('farmActive','zone-'+index);root.querySelector('.forestTop h2').textContent=['Цветущая поляна','Волчьи угодья','Лесная чаща'][index];selected=index;hp=n.hp;lastAttack=0;attackBtn.disabled=false;autoBtn.disabled=false;skillBtn.disabled=false;
  root.querySelectorAll('[data-node]').forEach(el=>el.classList.remove('selected'));b.classList.add('selected');
  description.textContent='Участок: '+n.name+'. Атакуй вручную или включи автофарм. За победу: '+n.gold+' золота и '+n.xp+' опыта.';
  refresh();
 });

};
})();
