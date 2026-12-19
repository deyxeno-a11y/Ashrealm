let town
let autoQuestTimer=null
function stopAutoQuest(){if(autoQuestTimer!==null){clearTimeout(autoQuestTimer);autoQuestTimer=null}document.getElementById('autoRoute')?.remove()}
function autoQuest(){
 if(autoQuestTimer!==null){stopAutoQuest();return}
 const q=town.quest
 const destination=q===1?'Врата':q===3?'Кузница':'Таверна'
 const target=[...document.querySelectorAll('#district .place')].find(el=>el.querySelector('small')?.textContent===destination)
 if(!target)return
 const route=document.createElement('div');route.id='autoRoute';route.innerHTML='<span class="routeHero">✦</span><span class="routeLabel">Автопуть · '+destination+'　×</span>'
 document.getElementById('district').append(route)
 const startX=50,startY=79,endX=parseFloat(target.style.left),endY=parseFloat(target.style.top)
 route.style.setProperty('--from-x',startX+'%');route.style.setProperty('--from-y',startY+'%');route.style.setProperty('--to-x',endX+'%');route.style.setProperty('--to-y',endY+'%')
 route.querySelector('.routeLabel').onclick=stopAutoQuest
 const task=document.getElementById('task');task?.setAttribute('aria-busy','true')
 autoQuestTimer=setTimeout(()=>{autoQuestTimer=null;route.remove();task?.removeAttribute('aria-busy');if(scene!=='home')return;({Врата:gate,Таверна:tavern,Кузница:()=>shop(false)})[destination]()},1900)
}
function keepTown(){try{localStorage.setItem('wald.v1.'+heroName,JSON.stringify(town))}catch{chapter.textContent='Без сохранения'}}
function panel(title,body,label,fn){
 content.innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'
 speaker(title)
 if(label){let el=document.createElement('button');el.id='cityAction';el.textContent=label;el.onclick=()=>{info.close();fn()};content.append(el)}
 info.showModal()
}
function tavern(){
 let q=town.quest
 panel('Таверна «Три свечи»',[
 '«Ты пришёл со стороны храма? Триста лет его колокол молчал. Сегодня он зазвонил, а за воротами появилась тень. Уничтожь её, пока она не добралась до домов».<br><br>Награда · 80 золота и 60 опыта.',
 '«За воротами начинается старая дорога к храму. Найди там Тень Пожирателя».',
 '«Ты вернулся! Тень исчезла, но колокол всё ещё звонит. Слышишь? Он зовёт тебя».<br><br>Награда · 80 золота и 60 опыта.',
 '«Мост снова открыт. Если хочешь улучшить оружие, загляни к кузнецу».'
 ][q],['Принять задание','К воротам','Получить награду','В кузницу'][q],()=>{
 if(q===1)return gate()
 if(q===3)return shop(false)
 if(q===2){town.gold+=80;town.xp+=60}
 town.quest++;keepTown();home()
 })
}
function gate(){
 panel('Северные врата','«Путь за мостом перекрыт. У каменных ступеней бродит тень».​<br><br>Каждый третий удар тени особенно опасен. '+(mage?'Восстанови здоровье перед ним.':'Используй парирование.')+'<br><br>'+['Мира ищет помощника в таверне.','Задание · Колокол молчания','Победа! Мира ждёт тебя в таверне.','Повторный бой без награды.'][town.quest],town.quest===0?'В таверну':town.quest===2?'Забрать награду':'Вступить в бой',town.quest===0||town.quest===2?tavern:trial)
}
function shop(armor){
 let key=armor?'armor':'weapon',cost=armor?30:50
 let item=armor?'Кожаный нагрудник':mage?'Янтарный посох':'Стальной меч'
 panel(armor?'Торговая площадь':'Кузница',(armor?'«Хорошая кожа держит удар и не мешает двигаться».<br><br>':mage?'«В янтаре ещё теплится жар горы. Посох отзовётся на твоё пламя».<br><br>':'«Этим клинком можно перерубить цепь. Только береги заточку».<br><br>')+item+' · '+(armor?'+20 здоровья':'+5 урона при атаке')+'<br><br>'+(town[key]?(town.worn[armor?1:5]===(armor?1:5)?'Уже надето':'В сумке · Надеть во вкладке «Герой»'):cost+' золота · У тебя '+town.gold),town[key]||town.gold<cost||town.pack.length>=60?null:'Купить и надеть',()=>{purchase(armor?1:5)})
}
function temple(){panel('Храм памяти',mage?'Огненное копьё поджигает цель. Метеорит взрывает метку и наносит двойной урон. Пламя феникса восстанавливает 48 здоровья.':'Удар и парирование дают по единице ярости. Парирование полностью блокирует атаку. Раскол расходует две единицы ярости.','Сменить класс',wake)}
function home(){
 stopAutoQuest()
 sceneTo('home');world.classList.add('city')
 town={gold:30,xp:0,weapon:0,armor:0,quest:0}
 try{Object.assign(town,JSON.parse(localStorage.getItem('wald.v1.'+heroName)))}catch{}
 migratePack()
 hero.textContent=heroName+' · Ур. 1';chapter.textContent='Вальдхейм'
 life=maxHP=stats().hp;enemy=0;maxBoss=1;hud()
 hp.textContent+='  ·  '+classes[+mage]
 let d=document.createElement('div');d.id='district';world.append(d)
 d.innerHTML='<div id="purse">◈　'+town.gold+' золота</div><div id="title">Вальдхейм</div><div id="belt"></div><div id="xp"><span style="width:'+town.xp/1.2+'%"></span></div>'
 let q=town.quest
 function add(label,fn,parent=d){let b=document.createElement('button');b.innerHTML=label;b.onclick=()=>{play(488,.2);fn()};parent.append(b);return b}
 add(q===3?'Колокол молчания ✓<small>Задание выполнено</small>':'Колокол молчания<small>'+['Поговори с Мирой','Победи тень у ворот','Вернись к Мире'][q]+'</small>',autoQuest).id='task'
 for(let [label,x,y,fn,lit] of [['Кузница',14,63,()=>shop(false)],['Таверна',24,36,tavern,q===0||q===2],['Врата',50,21,gate,q===1],['Храм',76,36,temple],['Рынок',86,63,()=>shop(true)]]){
 let [who,role,col]=residents[label];let b=add('<span class="coin">'+cameo(label)+'</span><strong>'+who+'</strong><small>'+label+'</small>',fn);b.style.setProperty("--a",col);b.title=role;b.className='place'+(lit?' lit':'');b.style.left=x+'%';b.style.top=y+'%'
 }
 let belt=d.querySelector('#belt')
 add('Герой',()=>showHero(),belt)
 add('Инвентарь',bag,belt);add('Умения',temple,belt);add('За ворота',gate,belt)
}
