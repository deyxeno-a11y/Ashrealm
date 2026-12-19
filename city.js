let town
const goldCoinIcon="<span class=\"goldCoin\" role=\"img\" aria-label=\"Золотая монета\"><svg viewBox=\"0 0 48 48\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\"><defs><linearGradient id=\"goldCoinMetal\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#fff2b6\"/><stop offset=\".38\" stop-color=\"#dba54a\"/><stop offset=\".7\" stop-color=\"#986020\"/><stop offset=\"1\" stop-color=\"#f3ce78\"/></linearGradient></defs><circle cx=\"24\" cy=\"24\" r=\"21\" fill=\"#724319\" stroke=\"#f7d88c\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"24\" r=\"18\" fill=\"url(#goldCoinMetal)\" stroke=\"#a36c2c\" stroke-width=\"1.5\"/><circle cx=\"24\" cy=\"24\" r=\"14\" fill=\"none\" stroke=\"#fff0b1\" stroke-width=\"1.5\"/><path d=\"M24 11L27.8 19.8 37 24 27.8 28.2 24 37 20.2 28.2 11 24 20.2 19.8Z\" fill=\"#7b4b1c\" stroke=\"#ffe6a0\" stroke-width=\"1.2\"/><circle cx=\"24\" cy=\"24\" r=\"3\" fill=\"#ffe8a1\"/></svg></span>";
function keepTown(){try{localStorage.setItem('wald.v1.'+heroName,JSON.stringify(town))}catch{chapter.textContent='Без сохранения'}}
function panel(title,body,label,fn){
 const place=Object.keys(residents).find(p=>title.includes(residents[p][0])||title.includes(p))||'Таверна'
 const [name,role,color]=residents[place]
 content.innerHTML='<div class="questDialog" style="--npc-color:'+color+'"><div class="questDialogHead"><div class="questPortrait">'+cameo(place)+'</div><div class="questIdentity"><span class="questOverline">ASHREALM · ВАЛЬДХЕЙМ</span><h2>'+name+'</h2><small>'+role+'</small></div></div><div class="questBody"><span class="questChapter">✦ '+title+'</span><div class="questSpeech">'+body+'</div></div><div class="questControls"></div></div>'
 if(label){let el=document.createElement('button');el.id='cityAction';el.textContent=label;el.onclick=()=>{info.close();fn?.()};content.querySelector('.questControls').append(el)}
 info.showModal()
}
function questRewardArt(step){
 const item=step.item===undefined?'':symbolFor(itemData(step.item).slot,step.item);
 const gold=step.gold?'<span class="questRewardCoin" aria-label="Золото">'+goldCoinIcon+'</span>':'';
 return '<span class="questRewardIcons">'+item+gold+'</span>';
}
function questRewardBox(step,claimed=false){
 return '<div class="questReward"><div class="questRewardVisual">'+questRewardArt(step)+'</div><div class="questRewardInfo"><span>'+(claimed?'ПОЛУЧЕНО':'НАГРАДА ЗА ЗАДАНИЕ')+'</span><strong>'+step.reward+'</strong></div></div>';
}
function questCompletion(step){
 const id=step.item===undefined?step.craft:step.item;
 if(id===undefined)return '<p>Получено: '+step.reward+'.</p>';
 const item=itemData(id),equippedPower=stats().power,withItem=stats({...town.worn,[item.slot]:id}).power;
 const gain=Math.max(0,withItem-equippedPower);
 return questRewardBox({item:id,reward:item.name},true)+'<p class="questPowerGain">✦ Боевая мощь при экипировке: <strong>+'+gain+'</strong></p>'+
 '<p class="questEquipHint">'+(town.worn[item.slot]===id?'Предмет уже надет.':'Открой инвентарь, чтобы надеть предмет.')+'</p>';
}
// Introductory quests are claimed once, in order, and saved per character.
const introQuests=[
 {title:'Пробуждение в Вальдхейме',npc:'Таверна',who:'Мира',text:'«Тише, путник… Ты слышал колокол? Триста лет он молчал, а сегодня его звон разбудил даже старые камни.<br><br>Я Мира, хозяйка „Трёх свечей“. В Вальдхейме не спрашивают, кем ты был прежде. Здесь важно, кем ты станешь. Возьми немного золота — за стенами города милосердие встречается редко».',reward:'50 золота',gold:50},
 {title:'Первое снаряжение',npc:'Кузница',who:'Бран',text:'«Видишь эти зарубки на наковальне? Каждая — память о защитнике, который не вернулся с северной дороги.<br><br>Этот посох прост, но в его сердцевине живёт искра. Открой инвентарь, выбери посох и надень его. Пусть первый твой удар будет увереннее последнего».',reward:'Посох ученика',item:12},
 {title:'Защита путника',npc:'Рынок',who:'Лейла',text:'«В Вальдхейме торгуют не только вещами, но и историями. А твоя, похоже, только начинается.<br><br>Возьми эту рубаху. Даже слабая защита лучше гордости, когда на дороге ждут когти и сталь. Надеть её можно через инвентарь».',reward:'Доспех путника',item:13},
 {title:'Память о прошлом',npc:'Храм',who:'Селена',text:'«Пепел помнит то, что забывают люди. Когда пала старая столица, колокола храма замолчали один за другим. Лишь один продолжал звучать — но никто не слышал его.<br><br>Этот перстень нашли среди руин. Возьми его. Возможно, память откликнется на твоё прикосновение».',reward:'Перстень путника',item:14},
 {title:'Дорога за стенами',npc:'Таверна',who:'Мира',text:'«Бран дал тебе оружие, Лейла — защиту, а Селена — вопрос, на который ещё предстоит ответить.<br><br>Возьми мой дорожный плащ и последние монеты. За северными воротами начинается старая дорога к храму. Если услышишь колокол в тумане — не следуй за звуком вслепую».',reward:'Плащ путника и 30 золота',item:15,gold:30}
];
function introTalk(npc){
 const q=town.quest,step=introQuests[q];
 if(q===2)return false;
 if(!step||step.npc!==npc)return false;
 const openReward=()=>panel(step.who+' · '+step.title,step.text+questRewardBox(step),'Получить награду',()=>{
  if(town.quest!==q)return;
  if(step.item!==undefined){
   if(!town.pack.includes(step.item)&&town.pack.length>=60){panel('Инвентарь заполнен','Освободи одну ячейку, чтобы забрать награду.',null);return}
   if(!town.pack.includes(step.item))town.pack.push(step.item)
  }
  town.gold+=(step.gold||0);town.quest=q+1;keepTown();home();
  if(step.item===12){panel('Бран · Искра в пепле','«Посох пробудился. Осколок в навершии тянет тебя к забытому святилищу. Там бродит Страж пепельного алтаря — первое испытание твоей магии».<br><br>Я открою древний переход. Победи стража и возвращайся в Вальдхейм.','Войти в портал',()=>miniBossTrial()) ;return}
  panel(step.who+' · Задание выполнено','Печать задания снята. Твой путь продолжается.'+questCompletion(step),'Продолжить',()=>{});
 });
 if(step.item===12){
  panel('Бран · Первое снаряжение','«Подойди ближе, наследник. Слышишь, как поёт металл? Этот посох я вырезал из ясеня, росшего у стен старой столицы.<br><br>В его навершии — осколок голубого кристалла. Он не сделает тебя великим магом за одну ночь, но научит направлять силу, не позволяя ей пожрать тебя».<br><br>«Запомни: оружие становится твоим лишь тогда, когда ты берёшь за него ответственность».','Осмотреть посох',openReward);
 }else if(step.item===13){
  panel('Лейла · Защита путника','«Вот ты и добрался до моего прилавка. Бран уже снабдил тебя оружием? Тогда самое время подумать о том, что будет, если враг ударит первым».<br><br>«В старые времена стражи Вальдхейма носили доспехи с узором пепельного солнца. Для тебя я сохранила облегчённую куртку из плотного льна, с кожаными накладками и медными застёжками. В ней удобно двигаться и направлять магию».<br><br>«Надень её через инвентарь. И запомни: настоящий герой возвращается домой живым».','Осмотреть доспех',openReward);
 }else openReward();
 return true;
}
// Second chapter: the full common-rank starter set, including real forge crafting.
const starterQuests=[
 {npc:'Таверна',who:'Мира',title:'Тепло старых дорог',item:16,text:'«За воротами холодно даже летом. Забери мой старый капюшон. Он не красив, зато защитит от пепельного ветра».',reward:'Капюшон путника'},
 {npc:'Рынок',who:'Лейла',title:'Долгая дорога',item:18,text:'«Путнику нужны крепкие поножи. Я отложила пару, которую никто не купил. Они твои».',reward:'Поножи путника'},
 {npc:'Таверна',who:'Мира',title:'Следы на тракте',item:19,text:'«Проверь подошвы перед дорогой. Вот сапоги, оставленные одним из караванщиков».',reward:'Сапоги путника'},
 {npc:'Храм',who:'Селена',title:'Тихий оберег',item:20,text:'«Эта простая подвеска не защитит от судьбы, но напомнит, ради чего ты идёшь».',reward:'Шнурок с оберегом'},
 {npc:'Рынок',who:'Лейла',title:'Медный отзвук',item:21,text:'«Медь недорога, но хорошо держит память. Возьми эти серьги».',reward:'Серьги из меди'},
 {npc:'Храм',who:'Селена',title:'Второе кольцо',item:22,text:'«Два кольца — две клятвы. Это простое медное кольцо пригодится тебе в дороге».',reward:'Медное кольцо'},
 {npc:'Кузница',who:'Бран',title:'Руки ремесленника',hunt:'wolf',material:'leather',amount:3,text:'«Перчатки я сделаю, но кожу придётся добыть самому. За северными воротами, на Опушке Вальдхейма, бродят молодые волки. Принеси три обрезка кожи — по одному с каждого волка».',reward:'3 обрезка кожи'},
 {npc:'Кузница',who:'Бран',title:'Первые перчатки',craft:17,material:'leather',amount:3,text:'«Положи три обрезка кожи на верстак. Я покажу, как прошить ладони и укрепить швы».',reward:'Перчатки путника'},
 {npc:'Таверна',who:'Мира',title:'Старые ремни',material:'straps',amount:2,text:'«Для пояса нужны два прочных ремешка. Нашла их в кладовой. Отнеси Брану».',reward:'2 кожаных ремешка'},
 {npc:'Кузница',who:'Бран',title:'Пояс путника',craft:23,material:'straps',amount:2,text:'«Пропусти ремни через пряжку, затяни заклёпки. Теперь это настоящий дорожный пояс».',reward:'Пояс путника'}
];
function starterMaterialArt(key){return key==='leather'?"<svg viewBox=\"0 0 120 120\" xmlns=\"http://www.w3.org/2000/svg\" aria-label=\"Обрезки кожи\" role=\"img\"><defs><linearGradient id=\"leather\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#bc8b56\"/><stop offset=\".45\" stop-color=\"#85502f\"/><stop offset=\"1\" stop-color=\"#40291f\"/></linearGradient></defs><path d=\"M14 34L39 13 69 24 94 13 107 41 88 67 102 96 68 109 43 92 15 98 22 68Z\" fill=\"#38231b\" stroke=\"#d1a16b\" stroke-width=\"3\"/><path d=\"M15 31L42 16 64 34 91 22 101 46 80 64 94 91 65 99 45 83 23 91 29 61Z\" fill=\"url(#leather)\" stroke=\"#583725\" stroke-width=\"3\"/><path d=\"M39 22Q45 50 32 75M66 36Q76 57 65 92M34 76Q57 63 82 70\" stroke=\"#d3a26e\" opacity=\".55\" fill=\"none\" stroke-width=\"3\"/><path d=\"M25 47L46 37 56 49 44 61 24 59Z\" fill=\"#4c3025\" stroke=\"#b78b61\" stroke-width=\"2\"/><g fill=\"#dfb780\"><circle cx=\"36\" cy=\"29\" r=\"2\"/><circle cx=\"87\" cy=\"40\" r=\"2\"/><circle cx=\"72\" cy=\"85\" r=\"2\"/></g></svg>":'<svg viewBox="0 0 160 160" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Два кожаных ремешка"><defs><linearGradient id="strapLeather" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d2a16b"/><stop offset=".25" stop-color="#a16b43"/><stop offset=".65" stop-color="#65412c"/><stop offset="1" stop-color="#342820"/></linearGradient><linearGradient id="strapEdge" x1="0" x2="1"><stop stop-color="#edc18b"/><stop offset="1" stop-color="#523526"/></linearGradient></defs><ellipse cx="81" cy="137" rx="64" ry="10" fill="#080c10" opacity=".5"/><g transform="rotate(-28 77 80)"><path d="M33 17Q29 13 25 20L21 130Q21 141 33 143L47 141Q53 138 53 129L56 22Q54 14 47 14Z" fill="url(#strapLeather)" stroke="#392a21" stroke-width="3"/><path d="M28 23L26 131Q27 136 32 137M49 23L47 131" fill="none" stroke="#e2ba83" stroke-width="2.3" stroke-dasharray="4 4" opacity=".85"/><path d="M30 32L47 32M28 119L47 119" stroke="#523626" stroke-width="4"/><circle cx="39" cy="45" r="3" fill="#28221e" stroke="#c6a177"/><circle cx="38" cy="59" r="3" fill="#28221e" stroke="#c6a177"/><circle cx="38" cy="73" r="3" fill="#28221e" stroke="#c6a177"/></g><g transform="rotate(28 93 80)"><path d="M101 15Q96 12 91 19L87 130Q87 140 99 143L114 140Q120 137 120 127L123 22Q121 14 114 14Z" fill="url(#strapLeather)" stroke="#33271f" stroke-width="3"/><path d="M94 24L92 130Q93 135 99 137M115 23L113 129" fill="none" stroke="#d5aa75" stroke-width="2.4" stroke-dasharray="4 4"/><path d="M97 30L114 30M94 118L115 118" stroke="#513829" stroke-width="4"/><circle cx="106" cy="46" r="3" fill="#29221e" stroke="#c3a077"/><circle cx="105" cy="60" r="3" fill="#29221e" stroke="#c3a077"/><circle cx="104" cy="74" r="3" fill="#29221e" stroke="#c3a077"/></g><path d="M52 79Q77 63 99 79" fill="none" stroke="#e6b982" stroke-width="2" opacity=".6"/></svg>'}
function starterMaterialBox(step){return '<div class="questReward"><div class="questRewardVisual"><span class="craftMaterialArt">'+starterMaterialArt(step.material)+'</span></div><div class="questRewardInfo"><span>МАТЕРИАЛЫ ДЛЯ КУЗНИЦЫ</span><strong>'+step.reward+'</strong></div></div>'}
function starterMaterialName(key){return key==='leather'?'Обрезки кожи':'Кожаные ремешки'}
function starterQuestTalk(npc){
 if(town.quest<7||town.quest>=17)return false;
 const q=town.quest,step=starterQuests[q-7];if(!step||step.npc!==npc)return false;
 const resource=town.questMaterials||{};
 const has=resource[step.material]||0;
 if(step.hunt){panel('Бран · '+step.title,step.text+'<br><br>'+starterMaterialBox(step)+'<p>Собрано: '+has+' / '+step.amount+'</p>',has>=step.amount?'Вернуться к верстаку':'На опушку',()=>{if(town.quest!==q)return;if(has>=step.amount){town.quest=q+1;keepTown();home();panel('Бран · Кузница','«Отличная кожа. Теперь подойди к верстаку — сделаем перчатки».','Продолжить',()=>{})}else wolfTrial()});return true}

 const isCraft=step.craft!==undefined;
 const reward=step.item!==undefined?questRewardBox(step):isCraft?questRewardBox({item:step.craft,reward:step.reward}):step.material?starterMaterialBox(step):'<div class="questReward"><div class="questRewardInfo"><strong>'+step.reward+'</strong></div></div>';
 const grantedId=isCraft?step.craft:step.item;
 const canClaim=grantedId===undefined||town.pack.includes(grantedId)||town.pack.length<60;
 const body=step.text+'<br><br>'+reward+(isCraft?'<p>На складе: '+has+' / '+step.amount+' · '+starterMaterialName(step.material)+'</p><div class="forgeWorkbench"><span>⚒</span> Кузнечный верстак · '+step.amount+' материала</div>':'');
 panel(step.who+' · '+step.title,body,isCraft?'Изготовить':step.material?'Получить материалы':'Получить награду',()=>{
  if(town.quest!==q)return;
  if(isCraft&&has<step.amount){panel('Кузница','Не хватает материалов: '+starterMaterialName(step.material)+'.');return}
  if(!canClaim){panel('Инвентарь заполнен','Освободи одну ячейку, чтобы получить предмет.');return}
  if(step.material){
   town.questMaterials=town.questMaterials||{};
   town.questMaterials[step.material]=(town.questMaterials[step.material]||0)+(isCraft?-step.amount:step.amount);
  }
  const id=isCraft?step.craft:step.item;
  if(id!==undefined&&!town.pack.includes(id))town.pack.push(id);
  town.quest=q+1;keepTown();home();
  if(isCraft){panel('Бран · Кузнечный верстак','<div class="forgeAnimation" aria-label="Бран куёт снаряжение"><div class="forgeGlow"></div><div class="forgeSmoke"></div><div class="forgeHammerTool"><i></i></div><div class="forgeAnvil"><i></i></div><div class="forgeHotMetal"></div><div class="forgeSparks"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><div class="forgeCaption">Ковка завершена</div></div><p>Бран завершил работу на верстаке.</p>'+questCompletion({item:id,reward:step.reward}),'Забрать изделие',()=>{});return}
  panel(step.who+' · Задание выполнено',id!==undefined?questCompletion({item:id,reward:step.reward}):starterMaterialBox(step)+'<p>Получено: '+step.reward+'.</p>','Продолжить',()=>{});
 });
 return true;
}
// Chapter II: story-led novice training after the complete starter outfit.
const noviceQuests=[
 {npc:'Храм',who:'Селена',title:'Голос под пеплом',text:'«Ты вернулся с дороги, но тень оставила след в твоей магии. Я слышу его даже здесь. Не бойся: сила без наставника опасна, но её можно научиться слышать».',reward:'40 опыта · 30 золота',xp:40,gold:30},
 {npc:'Кузница',who:'Бран',title:'Проводник искры',text:'«Посох ученика — только начало. Пепел в древесине откликается на твой огонь. Проверь рукоять и научись удерживать искру, не обжигая ладони».',reward:'40 опыта · 30 золота',xp:40,gold:30},
 {npc:'Таверна',who:'Мира',title:'История первого круга',text:'«Когда-то в Вальдхейме учеников проверяли не по происхождению, а по выдержке. Тот, кто не умеет слушать, не сможет управлять пламенем. Селена знает, где искать старый круг».',reward:'40 опыта · 30 золота',xp:40,gold:30},
 {npc:'Храм',who:'Селена',title:'Клятва пробуждённого',text:'«Ты пока не маг. Но ты уже сделал выбор: защищать, а не разрушать. Прими первую клятву ученика. Следующее испытание будет за стенами, когда круг вновь откроется».',reward:'60 опыта · 50 золота',xp:60,gold:50}
];
function noviceRewardBox(step){
 const xpIcon='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="xpCrystal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5faff"/><stop offset=".45" stop-color="#74d6f4"/><stop offset="1" stop-color="#3864b9"/></linearGradient></defs><path d="M32 3L53 16 59 39 32 61 5 39 11 16Z" fill="#153d5b" stroke="#c5edff" stroke-width="2"/><path d="M32 7L49 19 53 37 32 54 11 37 15 19Z" fill="url(#xpCrystal)"/><path d="M32 7V54M15 19H49M11 37L32 7 53 37M11 37L32 54 53 37" fill="none" stroke="#e9fcff" stroke-width="1.8" opacity=".8"/><text x="32" y="40" font-size="15" font-weight="900" font-family="Arial,sans-serif" text-anchor="middle" fill="#123d6d" stroke="#e4faff" stroke-width=".6">XP</text></svg>';
 return '<div class="questReward noviceReward"><div class="questRewardInfo"><span>НАГРАДА ЗА ЗАДАНИЕ</span><div class="noviceRewardItems"><div class="noviceRewardItem"><span class="noviceRewardIcon noviceXpIcon">'+xpIcon+'</span><strong>'+step.xp+'</strong></div><div class="noviceRewardItem"><span class="noviceRewardIcon">'+goldCoinIcon+'</span><strong>'+step.gold+'</strong></div></div></div></div>';
}
function fireSanctum(){
 world.classList.add('fire-sanctum');world.classList.remove('city');
 chapter.textContent='Круг Пепельной Клятвы';
 const d=document.querySelector('#district');if(!d)return;
 d.innerHTML='<div class="fireRealmHeader"><span>ГЛАВА II · КРУГ ПЕПЕЛЬНОЙ КЛЯТВЫ</span><strong>Святилище Первого Пламени</strong></div><div class="fireRealmLore">Ты прошёл через огонь и пепел. Теперь пламя ждёт твоего ответа.</div><button class="fireOathNpc" type="button"><span class="fireOathHalo">✦</span><span class="fireOathPortrait">'+cameo('Храм')+'</span><strong>Аэлира</strong><small>Хранительница Первого Пламени</small><em>✦ Поговорить</em></button><div class="fireRealmFooter"><button type="button" id="fireHero">Герой</button><button type="button" id="fireBag">Инвентарь</button><button type="button" id="fireReturn">Вальдхейм</button></div>';
 d.querySelector('.fireOathNpc').onclick=fireOathTalk;
 d.querySelector('#fireHero').onclick=()=>showHero();
 d.querySelector('#fireBag').onclick=()=>bag();
 d.querySelector('#fireReturn').onclick=()=>{world.classList.remove('fire-sanctum');town.fireReturn=true;keepTown();home()};
}
function fireOathTalk(){
 const intro='«Я Аэлира, хранительница Первого Пламени. Ты носишь искру, но ещё не умеешь слышать её голос. Здесь, за пределами Вальдхейма, огонь не подчиняется приказам. Он отвечает лишь тем, кто способен дать слово и сдержать его».';
 const oath='«Назови свою клятву, Пробуждённый. Не ради силы, не ради славы — ради тех, чей свет погаснет, если ты отвернёшься».<br><br><strong>Клятва пепла:</strong> «Я сохраню огонь, когда мир погрузится во тьму. Я не обращу его против невинных. Я пройду через пепел и не отступлю».';
 if(town.quest>=22){panel('Аэлира · Пепельная клятва','«Клятва услышана. Первый круг признал тебя. Отныне ты — Ученик пепла. Впереди испытание владения пламенем».');return}
 panel('Аэлира · Хранительница Пламени',intro,'Слушать',()=>{
  panel('Аэлира · Первый круг',oath,'Принести клятву',()=>{
   if(town.quest!==21)return;
   town.quest=22;town.ashOath=true;town.fireReturn=false;keepTown();
   panel('Аэлира · Возвышение','<div class="ashAscendMark">✦</div><strong>Первый магический круг пробуждён.</strong><br><br>Ты получил звание <strong>«Ученик пепла»</strong>.<br><br>Это лишь начало пути. Следующее испытание научит тебя управлять живым пламенем.','Продолжить',()=>fireSanctum());
  });
 });
}
function noviceQuestTalk(npc){
 if(town.quest<17||town.quest>=21)return false;
 const q=town.quest,step=noviceQuests[q-17];
 if(!step||step.npc!==npc)return false;
 panel(step.who+' · '+step.title,step.text+'<br><br>'+noviceRewardBox(step),'Продолжить',()=>{
  if(town.quest!==q)return;
  town.gold+=step.gold;town.xp+=step.xp;town.quest=q+1;keepTown();home();
 });
 return true;
}
function tavern(){
 if(introTalk('Таверна')||starterQuestTalk('Таверна')||noviceQuestTalk('Таверна'))return;
 if(town.quest===2){panel('Мира · Искра в пепле','«После получения посоха открылся древний переход. Найди портал у северных ворот и победи Стража алтаря».');return}
 if(town.quest<5){panel('Мира · Таверна','«Сначала поговори с тем, кто указан в задании. У каждого жителя найдётся что-то полезное».');return}
 if(town.quest===6){
  panel('Мира · Колокол молчания','«Ты вернулся! Тень исчезла, но колокол всё ещё зовёт тебя».<br><br>Награда · 80 золота и 60 опыта.','Получить награду',()=>{
   if(town.quest!==6)return;town.gold+=80;town.xp+=60;town.quest=7;keepTown();home()
  });return
 }
 panel('Мира · Таверна',town.quest===5?'«За воротами появилась тень. Уничтожь её и возвращайся ко мне».':'«Теперь ты знаешь жителей Вальдхейма. Скоро откроется следующая глава».')
}
function gate(){
 if(town.quest===2){panel('Северные врата · Древний переход','«Осколок посоха открыл портал в заброшенное святилище. Страж алтаря ждёт тебя».','Войти в портал',()=>miniBossTrial());return}
 if(town.quest<5){panel('Северные врата','«Прежде чем выходить из города, закончи вводные задания. Тебя ждут жители Вальдхейма».');return}
 if(town.quest===13){panel('Северные врата · Опушка Вальдхейма','«За воротами слышен волчий вой. Здесь можно добыть кожу для перчаток Брана».<br><br>Каждый побеждённый молодой волк оставляет один обрезок кожи.','Отправиться на опушку',wolfTrial);return}
 if(town.quest===6){panel('Северные врата','«Тень повержена. Вернись к Мире за наградой».');return}
 panel('Северные врата','«За стенами начинается дорога к забытому храму. Там бродит Тень Пожирателя».<br><br>'+(town.quest===5?'Задание · Колокол молчания':'Повторный бой без сюжетной награды.'),'Вступить в бой',trial)
}
function shop(armor){
 const place=armor?'Рынок':'Кузница';
 if(introTalk(place)||starterQuestTalk(place)||noviceQuestTalk(place))return;
 if(armor){panel('Лейла · Торговая площадь','«Пока ты собираешь дорожный комплект, лучшие вещи я приберегу для следующей главы. Следуй текущему заданию».');return}
 panel('Бран · Кузница','«Янтарный посох и старые предложения сняты с продажи. Теперь мы работаем с тем, что ты находишь в путешествии. Когда соберёшь обрезки кожи или ремешки по заданию, возвращайся — изготовим снаряжение».');
}
function temple(){if(introTalk('Храм')||starterQuestTalk('Храм')||noviceQuestTalk('Храм'))return;panel('Храм памяти',mage?'Огненное копьё поджигает цель. Метеорит взрывает метку и наносит двойной урон. Пламя феникса восстанавливает 48 здоровья.':'Удар и парирование дают по единице ярости. Парирование полностью блокирует атаку. Раскол расходует две единицы ярости.',null)}
function home(){
 // Explicit one-time reset for the current character on this browser.
 if(new URLSearchParams(location.search).get('resetProgress')==='1'){
  try{localStorage.removeItem('wald.v1.'+heroName)}catch{}
  try{history.replaceState(null,'',location.pathname+location.hash)}catch{}
 }
 sceneTo('home');world.classList.add('city');world.classList.remove('fire-sanctum')
 town={gold:0,xp:0,weapon:0,armor:0,quest:0}
 try{Object.assign(town,JSON.parse(localStorage.getItem('wald.v1.'+heroName)))}catch{}
 migratePack()
 hero.textContent=heroName+' · Ур. 1';chapter.textContent='Вальдхейм'
 life=maxHP=stats().hp;enemy=0;maxBoss=1;hud()
 // Class is shown by character identity; HP text stays compact inside the health bar.
 let d=document.createElement('div');d.id='district';world.append(d)
 d.innerHTML='<div id="purse">'+goldCoinIcon+'<span>'+town.gold+' золота</span></div><div id="title">Вальдхейм</div><div id="belt"></div><div id="xp"><span style="width:'+town.xp/1.2+'%"></span></div>'
 const upgrades=betterGear();
 if(upgrades.length){
  const best=upgrades[0],gain=stats({...town.worn,[best.slot]:best.id}).power-stats().power;
  const alert=document.createElement('div');alert.id='gearUpgradeAlert';
  alert.innerHTML='<div class="gearUpgradeArt" aria-label="'+best.name+'">'+symbolFor(best.slot,best.id)+'</div><div class="gearUpgradeText"><strong>↑ Снаряжение лучше!</strong><span>'+best.name+' · мощь +'+gain+'</span></div><button type="button">Надеть</button><button type="button" aria-label="Открыть инвентарь">Сумка</button>';
  d.append(alert);
  alert.querySelectorAll('button')[0].onclick=()=>equipBetter(best.id);
  alert.querySelectorAll('button')[1].onclick=()=>bag(best.id);
 }
 let q=town.quest
 const active=q===2?null:(introQuests[q]||(q>=7&&q<17?starterQuests[q-7]:q>=17&&q<21?noviceQuests[q-17]:null)),nextNpc=active?.npc||(q===5?'Врата':q===6?'Таверна':null)
 function add(label,fn,parent=d){let b=document.createElement('button');b.innerHTML=label;b.onclick=()=>{play(488,.2);fn()};parent.append(b);return b}
 add(active?active.title+'<small>'+(active.hunt?'Охота: '+((town.questMaterials||{}).leather||0)+' / 3 обрезка кожи · Северные врата':'Поговори: '+active.who+' · '+active.npc)+'</small>':q===2?'Искра в пепле<small>Портал у северных ворот · Мини-босс</small>':q===5?'Колокол молчания<small>Победи тень у ворот</small>':q===6?'Колокол молчания<small>Вернись к Мире</small>':q>=21?'Клятва пробуждённого ✓<small>Ожидай открытия первого магического круга</small>':'Начальный комплект ✓<small>Все 12 слотов доступны</small>',()=>{panel('Журнал заданий',active?'Цель: '+(active.hunt?'победи 3 молодых волков на опушке и собери кожу для Брана.':active.craft?'изготовь предмет у ':active.material?'получи материалы у ':'поговори с ')+active.who+' ('+active.npc+').'+(active.item!==undefined?questRewardBox(active):'<p>Награда: '+active.reward+'</p>'):q===2?'Цель: войди в портал у северных ворот и победи Стража пепельного алтаря.':q===5?'Цель: победи тень за северными воротами.':q===6?'Цель: вернись к Мире за наградой.':q>=21?'Первая глава обучения завершена. Следующий этап — испытание магического круга.':'Вводная цепочка завершена. Новые задания появятся позже.')}).id='task'
 for(let [label,x,y,fn,lit] of [['Кузница',14,63,()=>shop(false)],['Таверна',24,36,tavern,nextNpc==='Таверна'],['Врата',50,21,gate,q===5||q===2||q===13],['Храм',76,36,temple],['Рынок',86,63,()=>shop(true)]]){
 let [who,role,col]=residents[label];let b=add('<span class="coin">'+cameo(label)+'</span><strong>'+who+'</strong><small>'+label+'</small>',fn);b.style.setProperty("--a",col);b.title=role;b.className='place'+(label===nextNpc?' lit':'');b.style.left=x+'%';b.style.top=y+'%'
 }
 let belt=d.querySelector('#belt')
 add('Герой',()=>showHero(),belt)
 add('Инвентарь',bag,belt);add('Умения',temple,belt);add('За ворота',gate,belt)
 if(q>=21&&!town.fireReturn)fireSanctum();
}
