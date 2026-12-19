const residents={
 'Таверна':['Мира','Хозяйка таверны','#dc683a','#50190e','#f9b25c','#922b27'],
 'Кузница':['Бран','Мастер-кузнец','#f69d48','#2a1b1a','#997558','#823923'],
 'Врата':['Эрик','Капитан стражи','#94c8fa','#172134','#88a7ba','#334765'],
 'Храм':['Селена','Хранительница храма','#a995fe','#655678','#fff8eb','#504575'],
 'Рынок':['Лейла','Торговка','#41d5b9','#181322','#695057','#116052'],
 'Восточные врата':['Рейнар','Командующий гарнизоном','#81bce7','#232d46','#b2bbc9','#263d56'],
 'Обсерватория':['Илария','Архивариус северных звёзд','#9ed8ee','#1e354d','#e8e1cb','#274d62'],
 'Алхимическая башня':['Нерис','Мастер эликсиров','#c9b3fa','#231940','#ccccdd','#544075'],
 'Горнило':['Дагран','Кузнец лунной стали','#f2a951','#35221b','#9f8d7b','#693e23'],
 'Торговые ряды':['Астрид','Караванная торговка','#f6d18a','#402329','#d49a62','#8d4929']
}
let serial=0
function cameo(place){
 const [name,role,light,dark,shine,cloth]=residents[place],id='portrait'+serial++
 const smith=place==='Кузница'||place==='Горнило',guard=place==='Врата'||place==='Восточные врата',priest=place==='Храм'||place==='Обсерватория',seller=place==='Рынок'||place==='Торговые ряды',man=smith||guard
 const skin=seller?'#c47b52':smith?'#cb8155':priest?'#fff1da':'#ffcca0'
 let out='<svg class="cameo" aria-hidden="true" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><defs>'
 function gradient(key,arr){out+='<linearGradient id="'+id+key+'" x1="0" y1="0" x2="95%" y2="32%">'+arr.map((color,i)=>'<stop offset="'+i/(arr.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>'}
 gradient('sky',['#080f1e',cloth,light]);gradient('face',['#32192a','#a35643',skin,skin,'#fff1ba'])
 gradient('hair',[dark,shine,dark,dark,shine]);gradient('gold',['#764324','#ffea9f','#a5672a','#fff4cb'])
 gradient('coat',['#100e1d',cloth,'#141423',cloth])
 out+='</defs>'
 const paint=k=>k[0]==='#'||k==='none'?k:'url(#'+id+k+')'
 function path(d,f='none',s='none',w=1){out+='<path d="'+d+'" fill="'+paint(f)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"/>'}
 function dot(x,y,r,f){out+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+paint(f)+'"/>'}
 dot(100,100,105,'sky')
 for(let j=0;j<40;j++)out+='<path transform="rotate('+j*9+' 100 100)" d="M100 7V'+(j%5?14:26)+'" stroke="#fff1be" opacity=".58"/>'
 for(let r of [77,81,94])out+='<circle cx="100" cy="100" r="'+r+'" fill="none" stroke="'+paint('gold')+'" stroke-width=".8"/>'
 path('M19 189Q48 134 43 85C36 22 103 4 138 48Q154 82 128 143L162 184Z',dark,'gold')
 path('M51 175Q92 152 82 94L126 110L118 149L152 175L107 195Z','face')
 path('M84 102L134 124L120 145L96 161Z','#452033')
 path('M74 77C79 32 123 32 137 53L144 78L141 88L154 105L143 109L144 116L141 119L143 123L140 127Q141 139 132 140L'+(man?'103 134L82 115':'98 129L83 111')+'Q69 114 66 92Q66 83 79 88Z','face','#50212a',1.2)
 path('M73 91Q80 87 83 104L77 99L78 106Q69 99 73 91M116 97L138 92L121 109L101 112Z','#8e41434a')
 path('M142 109L130 106L136 103L141 105M134 86L103 82L123 91Z','#ad5744')
 path('M112 88Q122 82 134 87Q127 96 112 88','#fff2d3')
 dot(128,88,4,cloth);dot(129,88,2.6,'#19141c');dot(130,87,1,'#fff')
 out+='<g class="eyelid">';path('M109 89Q121 77 135 86L134 95L111 94Z',skin);out+='</g>'
 path('M103 82Q121 90 136 85Q121 82 117 84L106 80Z M109 88Q121 80 135 86Q124 85 115 90Z','#2c1722')
 path(man?'M100 70L136 78L131 82L108 77Z':'M99 78Q112 68 134 79L128 80Q110 74 99 78',dark)
 path('M144 116Q139 113 134 116L124 117L137 123L143 122L139 119Z',man?'#844137':'#9d353d')
 path('M125 117L141 118M135 106L139 107','none','#532029')
 path('M86 93Q105 58 125 48Q137 55 150 52Q127 7 76 31Q31 51 61 115L70 82Q81 79 86 93','hair')
 if(smith){
 path('M80 94L99 113L120 121L141 127Q153 152 121 181L102 157L102 169Q73 150 80 94M99 125Q123 102 141 111L150 122L131 115Z','hair')
 for(let i=0;i<10;i++)path('M'+(82+i*6)+' '+(111+i*2)+'q0 19 -6 28','none','#f4c98950')
 path('M43 67Q84 22 138 45L143 53Q73 41 48 86Z','coat','gold',2)
 }else if(guard){
 path('M62 44Q6 18 13 102Q20 58 74 65Z','#982d28','gold')
 path('M40 94Q32 19 97 20Q134 23 150 68L97 75L82 143L46 123Z','hair','gold',2)
 path('M69 60L96 18L104 14L119 60L157 74L94 71L78 131L63 85L38 88Z','coat','gold',3)
 path('M109 63L97 30L91 63L99 69Z','gold')
 path('M101 126L127 87','none','#ac5a4b',2)
 }else{
 path('M122 44C73 47 104 88 62 111S80 150 39 175Q57 155 38 143Q21 117 45 92Q27 40 81 26Z','hair')
 for(let i=0;i<8;i++)path('M'+(96+i*4)+' 36C'+(54+i*6)+' 51 93 83 '+(49+i*3)+' 110Q26 128 59 155','none','#ffdb9666')
 if(priest||seller){
 path(priest?'M22 174L43 48L94 8L145 47Q93 31 76 87L63 166Z':'M39 89Q10 42 74 25Q130 5 150 57Q95 33 39 89Z','coat','gold',2)
 path(priest?'M94 10L84 50L99 64L107 49Z':'M38 70Q74 24 142 46L147 53Q81 36 38 81Z','gold')
 dot(98,44,7,cloth);dot(100,42,2,'#fff')
 }else for(let j=0;j<6;j++){dot(64+9*Math.cos(j),64+9*Math.sin(j),6,'#b63322');dot(64,64,5,'gold')}
 path('M79 106L85 120L78 134L72 120Z','gold');dot(78,120,4,light)
 }
 path('M5 202Q20 161 68 141L66 126L116 169L132 148L151 155L194 208Z','coat','gold',2)
 path('M33 186Q64 123 113 180L130 202L89 171L54 197M129 174L140 159L172 196','none','gold',2)
 dot(117,177,10,'gold');dot(117,177,7,cloth);dot(115,174,3,light)
 return out+'</svg>'
}
function speaker(title){
 let place={'Таверна «Три свечи»':'Таверна','Северные врата':'Врата','Кузница':'Кузница','Торговая площадь':'Рынок','Храм памяти':'Храм'}[title]
 if(!place)return
 let [name,role,col]=residents[place]
 content.insertAdjacentHTML('afterbegin','<div class="speaker" style="--a:'+col+'"><div class="coin">'+cameo(place)+'</div><div>'+name+'<small>'+role+'</small></div></div>')
}
