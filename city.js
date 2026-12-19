let town
function keepTown(){try{localStorage.setItem('wald.v1.'+heroName,JSON.stringify(town))}catch{chapter.textContent='Без сохранения'}}
function panel(title,body,label,fn){
 content.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'
 speaker(title)
 if(label){let el=document.createElement('button');el.id='cityAction';el.textContent=label;el.onclick=()=>{info.close();fn()};content.append(el)}
 info.showModal()
}
// Introductory quests are claimed once, in order, and saved per character.
const introQuests=[
 {title:'Пробуждение в Вальдхейме',npc:'Таверна',who:'Мира',text:'«Добро пожаловать в Вальдхейм, наследник. Здесь каждый начинает с малого. Осмотрись, познакомься с жителями и возьми эти монеты на первое время».',reward:'50 золота',gold:50},
 {title:'Первое снаряжение',npc:'Кузница',who:'Бран',text:'«Без оружия за стены города не ходят. Возьми ученический посох. Открой инвентарь, выбери его и нажми „Надеть“».',reward:'Посох ученика',item:12},
 {title:'Защита путника',npc:'Рынок',who:'Лейла',text:'«В дороге нужна не только магия. Эта льняная рубаха защитит тебя от первых ударов. Найдёшь её в инвентаре».',reward:'Льняная рубаха',item:13},
 {title:'Память о прошлом',npc:'Храм',who:'Селена',text:'«Этот перстень принадлежал страннику, пережившему падение столицы. Пусть он поможет тебе вспомнить собственный путь».',reward:'Перстень путника',item:14},
 {title:'Дорога за стенами',npc:'Таверна',who:'Мира',text:'«Ты готов к первому путешествию. Возьми плащ и немного золота. За северными воротами начинается дорога к забытому храму».',reward:'Плащ изгнанника и 30 золота',item:15,gold:30}
];
function introTalk(npc){
 const q=town.quest,step=introQuests[q];
 if(!step||step.npc!==npc)return false;
 panel(step.who+' · '+step.title,step.text+'<br><br>Награда · '+step.reward,'Получить награду',()=>{
  if(town.quest!==q)return;
  if(step.item!==undefined){
   if(!town.pack.includes(step.item)&&town.pack.length>=60){panel('Инвентарь заполнен','Освободи одну ячейку, чтобы забрать награду.',null);return}
   if(!town.pack.includes(step.item))town.pack.push(step.item)
  }
  town.gold+=(step.gold||0);town.quest=q+1;keepTown();home();
  panel('Задание выполнено',step.title+'<br><br>Получено · '+step.reward,'Продолжить',()=>{});
 });
 return true;
}
function tavern(){
 if(introTalk('Таверна'))return;
 if(town.quest<5){panel('Мира · Таверна','«Сначала поговори с тем, кто указан в задании. У каждого жителя найдётся что-то полезное».');return}
 if(town.quest===6){
  panel('Мира · Колокол молчания','«Ты вернулся! Тень исчезла, но колокол всё ещё зовёт тебя».<br><br>Награда · 80 золота и 60 опыта.','Получить награду',()=>{
   if(town.quest!==6)return;town.gold+=80;town.xp+=60;town.quest=7;keepTown();home()
  });return
 }
 panel('Мира · Таверна',town.quest===5?'«За воротами появилась тень. Уничтожь её и возвращайся ко мне».':'«Теперь ты знаешь жителей Вальдхейма. Скоро откроется следующая глава».')
}
function gate(){
 if(town.quest<5){panel('Северные врата','«Прежде чем выходить из города, закончи вводные задания. Тебя ждут жители Вальдхейма».');return}
 if(town.quest===6){panel('Северные врата','«Тень повержена. Вернись к Мире за наградой».');return}
 panel('Северные врата','«За стенами начинается дорога к забытому храму. Там бродит Тень Пожирателя».<br><br>'+(town.quest===5?'Задание · Колокол молчания':'Повторный бой без сюжетной награды.'),'Вступить в бой',trial)
}
function shop(armor){
 if(introTalk(armor?'Рынок':'Кузница'))return
 let key=armor?'armor':'weapon',cost=armor?30:50
 let item=armor?'Кожаный нагрудник':mage?'Янтарный посох':'Стальной меч'
 panel(armor?'Торговая площадь':'Кузница',(armor?'«Хорошая кожа держит удар и не мешает двигаться».<br><br>':mage?'«В янтаре ещё теплится жар горы. Посох отзовётся на твоё пламя».<br><br>':'«Этим клинком можно перерубить цепь. Только береги заточку».<br><br>')+item+' · '+(armor?'+20 здоровья':'+5 урона при атаке')+'<br><br>'+(town[key]?(town.worn[armor?1:5]===(armor?1:5)?'Уже надето':'В сумке · Надеть во вкладке «Герой»'):cost+' золота · У тебя '+town.gold),town[key]||town.gold<cost||town.pack.length>=60?null:'Купить и надеть',()=>{purchase(armor?1:5)})
}
function temple(){if(introTalk('Храм'))return;panel('Храм памяти',mage?'Огненное копьё поджигает цель. Метеорит взрывает метку и наносит двойной урон. Пламя феникса восстанавливает 48 здоровья.':'Удар и парирование дают по единице ярости. Парирование полностью блокирует атаку. Раскол расходует две единицы ярости.',null)}
function home(){
 sceneTo('home');world.classList.add('city')
 town={gold:0,xp:0,weapon:0,armor:0,quest:0}
 try{Object.assign(town,JSON.parse(localStorage.getItem('wald.v1.'+heroName)))}catch{}
 migratePack()
 hero.textContent=heroName+' · Ур. 1';chapter.textContent='Вальдхейм'
 life=maxHP=stats().hp;enemy=0;maxBoss=1;hud()
 hp.textContent+='  ·  '+classes[+mage]
 let d=document.createElement('div');d.id='district';world.append(d)
 d.innerHTML='<div id="purse">◈　'+town.gold+' золота</div><div id="title">Вальдхейм</div><div id="belt"></div><div id="xp"><span style="width:'+town.xp/1.2+'%"></span></div>'
 let q=town.quest
 const active=introQuests[q],nextNpc=active?.npc||(q===5?'Врата':q===6?'Таверна':null)
 function add(label,fn,parent=d){let b=document.createElement('button');b.innerHTML=label;b.onclick=()=>{play(488,.2);fn()};parent.append(b);return b}
 add(active?active.title+'<small>Поговори: '+active.who+' · '+active.npc+'</small>':q===5?'Колокол молчания<small>Победи тень у ворот</small>':q===6?'Колокол молчания<small>Вернись к Мире</small>':'Первые шаги ✓<small>Знакомство завершено</small>',()=>{panel('Журнал заданий',active?'Цель: поговори с '+active.who+' ('+active.npc+').<br><br>Награда: '+active.reward:q===5?'Цель: победи тень за северными воротами.':q===6?'Цель: вернись к Мире за наградой.':'Вводная цепочка завершена. Новые задания появятся позже.')}).id='task'
 for(let [label,x,y,fn,lit] of [['Кузница',14,63,()=>shop(false)],['Таверна',24,36,tavern,nextNpc==='Таверна'],['Врата',50,21,gate,q===5],['Храм',76,36,temple],['Рынок',86,63,()=>shop(true)]]){
 let [who,role,col]=residents[label];let b=add('<span class="coin">'+cameo(label)+'</span><strong>'+who+'</strong><small>'+label+'</small>',fn);b.style.setProperty("--a",col);b.title=role;b.className='place'+(label===nextNpc?' lit':'');b.style.left=x+'%';b.style.top=y+'%'
 }
 let belt=d.querySelector('#belt')
 add('Герой',()=>showHero(),belt)
 add('Инвентарь',bag,belt);add('Умения',temple,belt);add('За ворота',gate,belt)
}
