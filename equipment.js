const names={mage:['Посох ученика','Капюшон ученика','Мантия ученика','Перчатки ученика','Сапоги ученика'],archer:['Охотничий лук','Кожаный капюшон','Кожаный нагрудник','Перчатки охотника','Сапоги охотника'],warrior:['Железный двуручный меч','Железный шлем','Железный доспех','Железные рукавицы','Железные сапоги']};
export function equipment(id){return [...names[id]||names.mage,'Серебряное кольцо','Серебряный амулет','Серебряные серьги','Пояс ученика'].map((name,i)=>({name,slot:['Оружие','Голова','Тело','Руки','Ноги','Кольцо','Амулет','Серьги','Пояс'][i],icon:[{mage:'staff',archer:'bow',warrior:'sword'}[id]||'staff','head','body','hands','feet','ring','neck','ear','belt'][i],id:id+'-'+i}))}


const sets={
 mage:[['Посох искр','Капюшон искателя','Одеяние искателя','Перчатки искателя','Ботинки искателя'],['Посох лунного камня','Капюшон ткача рун','Мантия ткача рун','Рукавицы ткача рун','Сапоги ткача рун'],['Посох пепельного пламени','Капюшон хранителя','Мантия хранителя','Перчатки хранителя','Сапоги хранителя']],
 archer:[['Лук разведчика','Капюшон разведчика','Куртка разведчика','Перчатки разведчика','Сапоги разведчика'],['Лук из тиса','Капюшон следопыта','Доспех следопыта','Наручи следопыта','Сапоги следопыта'],['Лук сумеречного леса','Капюшон дозорного','Доспех дозорного','Перчатки дозорного','Сапоги дозорного']],
 warrior:[['Стальной двуручник','Стальной шлем','Стальной нагрудник','Стальные рукавицы','Стальные сапоги'],['Клеймор стража','Шлем стража','Латы стража','Рукавицы стража','Сапоги стража'],['Пепельный клинок','Шлем легионера','Латы легионера','Рукавицы легионера','Сапоги легионера']]
};
export function catalog(id){const base=equipment(id);return base.concat((sets[id]||sets.mage).flatMap((set,t)=>[...set,['Медное кольцо','Кольцо с агатом','Кольцо пепла'][t],['Медный талисман','Амулет с ониксом','Амулет хранителя'][t],['Медные серьги','Серьги с агатом','Серьги пепла'][t],['Пояс разведчика','Пояс стража','Пояс хранителя'][t]].map((name,i)=>({...base[i],name,id:id+'-'+(t+1)+'-'+i,tier:t+1,minLevel:[5,15,25][t]}))))}

// AshRealm art standard: procedural JavaScript Canvas 2D, no SVG item models.
export function icon(item,cls){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';
 const c=canvas.getContext('2d');c.scale(2,2);
 const bg=c.createRadialGradient(30,24,2,32,32,44);bg.addColorStop(0,'#485262');bg.addColorStop(1,'#10151e');c.fillStyle=bg;c.fillRect(0,0,64,64);
 const palettes=[null,['#e5c49c','#9c7046','#463329'],['#e0edf5','#65839a','#263b50'],['#e9d0b4','#84514b','#36232c']];
 const colors=palettes[item.tier]|| (cls==='mage'?['#e5c8dd','#77516f','#30243e']:cls==='archer'?['#e1c18b','#98704b','#39281c']:['#eef5fa','#8395a4','#303b49']);
 function grad(x,y,X,Y,p=colors){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,p[0]);g.addColorStop(.42,p[1]);g.addColorStop(.58,p[0]);g.addColorStop(1,p[2]);return g}
 const steel=grad(12,9,49,49,palettes[item.tier]||['#f1f7fa','#8395a8','#35414f']),cloth=grad(9,9,53,54),gold=grad(10,10,52,53,['#f6dba3','#b48a4c','#61452c']);
 function poly(p,fill,edge='#20202b',w=.8){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=fill;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}}
 function line(p,col,w=1){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
 function oval(x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
 function gem(x,y,r){poly([x,y-r,x+r*.75,y,x,y+r,x-r*.75,y],grad(x-r,y-r,x+r,y+r,['#efffff','#7cc6db','#345c82']),'#d7e5ed');line([x,y-r,x,y+r],'#efffff',.7)}
 c.shadowColor='#000b';c.shadowBlur=3;c.shadowOffsetY=2;
 switch(item.icon){
 case 'sword':poly([16,47,43,10,56,4,51,19,24,53],steel);poly([22,46,53,7,44,23,26,48],'#eaf4fa',null);line([25,43,46,15],'#637688',.9);poly([12,42,33,51,30,56,9,47],gold);line([19,50,10,59],'#6d4830',5);line([15,52,18,54,12,55,15,57],'#e0bd82',1);oval(9,59,3,3,gold);break;
 case 'staff':line([12,57,44,17],'#39271e',7);line([12,57,44,17],gold,4);for(let i=0;i<5;i++)line([17+i*3,48-i*4,21+i*3,51-i*4],'#765037',1.5);poly([44,4,54,14,49,25,39,25,34,14],gold);gem(44,15,10);break;
 case 'bow':c.beginPath();c.moveTo(12,6);c.bezierCurveTo(56,16,56,48,12,58);c.strokeStyle='#422a1c';c.lineWidth=7;c.stroke();c.strokeStyle=gold;c.lineWidth=4;c.stroke();line([12,6,24,32,12,58],'#e0d7bf',1);line([9,32,53,32],'#b79b75',2);poly([55,32,45,27,45,37],steel);for(let i=0;i<4;i++)line([40,26+i*4,46,27+i*4],'#513622',2);break;
 case 'head':poly([11,38,12,22,20,10,32,6,44,10,52,22,53,38,43,53,36,39,28,39,21,53],cloth);poly([16,28,32,20,48,28,44,38,20,38],'#151c28');line([14,24,22,13,32,9,42,13,50,24],gold,2);line([17,29,32,24,47,29],steel,2);line([15,39,21,47,24,39],colors[0]);line([49,39,43,47,40,39],colors[0]);break;
 case 'body':poly([22,8,9,14,4,30,15,37,20,55,44,55,49,37,60,30,55,14,42,8,32,17],cloth);for(const side of [-1,1]){c.save();c.translate(32,0);c.scale(side,1);poly([11,11,23,15,27,27,17,32,10,24],cloth);line([12,13,22,17,25,25],colors[0],1.4);line([8,29,13,37,10,48],gold,1.2);c.restore()}poly([22,12,32,22,42,12,40,32,32,39,24,32],cloth);line([23,15,32,24,41,15],gold,1.6);line([20,45,32,49,44,45],gold,2);gem(32,32,4);break;
 case 'hands':for(const x of [7,34]){c.save();c.translate(x,0);poly([3,52,0,28,4,13,9,14,10,25,13,8,18,10,19,27,23,23,27,29,21,52],cloth);for(let y=33;y<49;y+=5)line([4,y,22,y+2],gold,1.4);line([6,17,7,29,12,32],colors[0],1);c.restore()}break;
 case 'feet':for(const x of [5,32]){c.save();c.translate(x,0);poly([7,8,23,8,22,38,28,47,28,55,0,55,0,48,7,38],cloth);for(let y=15;y<30;y+=6)line([8,y,22,y],gold,1.4);line([8,12,10,37,5,47],colors[0],1.3);line([2,51,25,51],steel,2);c.restore()}break;
 case 'ring':c.beginPath();c.ellipse(32,37,15,18,0,0,Math.PI*2);c.strokeStyle=steel;c.lineWidth=7;c.stroke();poly([22,15,32,7,42,15,38,25,26,25],steel);gem(32,16,8);break;
 case 'ear':for(const x of [19,45]){c.beginPath();c.arc(x,23,9,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=3;c.stroke();line([x,32,x,43],gold,3);gem(x,47,8)}break;
 case 'belt':poly([5,23,59,23,59,41,5,41],cloth);line([6,26,58,26],gold,1.5);line([6,38,58,38],gold,1.5);poly([22,19,42,19,45,32,42,45,22,45,19,32],gold);poly([26,25,38,25,38,39,26,39],'#392a22');line([32,25,32,39],'#e7c887',2);break;
 case 'neck':c.beginPath();c.moveTo(9,7);c.quadraticCurveTo(11,46,32,42);c.quadraticCurveTo(53,46,55,7);c.strokeStyle=steel;c.lineWidth=3;c.stroke();for(let i=0;i<8;i++){oval(10+i*2.5,10+i*3.6,1.2,1.5,'#e5edf0');oval(54-i*2.5,10+i*3.6,1.2,1.5,'#e5edf0')}poly([32,29,44,43,32,58,20,43],steel);gem(32,43,10);break;
 }
 c.shadowBlur=0;c.shadowOffsetY=0;line([3,12,3,3,12,3],'#a7b3c0');line([52,3,61,3,61,12],'#a7b3c0');line([61,52,61,61,52,61],'#a7b3c0');line([12,61,3,61,3,52],'#a7b3c0');return canvas;
}

const storageKey=(nick,id)=>'ash.equipment.v1.'+String(nick).toLowerCase()+'.'+id;
export function gear(nick,id){try{const v=JSON.parse(localStorage.getItem(storageKey(nick,id)));if(v&&Array.isArray(v.items)&&v.worn)return v}catch{}return {items:equipment(id).map((a,i)=>({...a,uid:a.id+'-starter',quality:1})),worn:{}}}
export function storeGear(nick,id,g){try{localStorage.setItem(storageKey(nick,id),JSON.stringify(g))}catch{}}
export function itemStats(a){const t=a.tier||0,q=Math.max(0,Math.min(2,(a.quality||1)-1-t*3));const scale=1+t*.5;const n=(lo,hi)=>Math.round((lo+(hi-lo)*q/2)*scale);switch(a.icon){case 'staff':case 'bow':case 'sword':return {attack:n(20,30)};case 'body':return {defense:n(8,12)};case 'head':return {defense:n(4,6)};case 'hands':case 'feet':return {defense:n(3,5)};case 'belt':return {defense:n(5,8)};case 'neck':return {cooldownReduction:n(1,2)/100};case 'ring':return {skillDamage:n(2,3)/100};case 'ear':return {chance:n(1,2)/100};default:return {}}}
export function gearStats(stats,g){const out={...stats};for(const a of Object.values(g.worn)){for(const [k,v] of Object.entries(itemStats(a)))out[k]=(out[k]||0)+v*(k==='attack'&&stats.rage?1.5:1)}out.cooldownReduction=Math.min(.5,out.cooldownReduction||0);out.chance=Math.min(1,out.chance);return out}
export function equip(nick,id,g,a){g.worn[a.slot]=a;storeGear(nick,id,g)}
export function delta(stats,g,a,power){return power(gearStats(stats,{worn:{...g.worn,[a.slot]:a}}))-power(gearStats(stats,g))}
export function dropGear(nick,id,g,level,stats,power){if(Math.random()>.08||g.items.length>=120)return;const pool=catalog(id).filter(a=>(a.minLevel||1)<=level);const base=pool[Math.floor(Math.random()*pool.length)];const a={...base,quality:Math.max(1,1+(base.tier||0)*3+Math.floor(Math.random()*3)),uid:Date.now()+'-'+Math.random()};g.items.push(a);storeGear(nick,id,g);if(delta(stats,g,a,power)<=0)return;
 let toast=document.getElementById('gearToast');if(!toast){toast=document.createElement('aside');toast.id='gearToast';toast.style.cssText='position:fixed;left:12px;bottom:100px;z-index:1000;display:flex;align-items:center;gap:8px;max-width:min(280px,75vw);padding:7px;background:#101b29ed;border:1px solid #a68b55;border-radius:7px;color:#f3e5c9;font:12px system-ui';document.body.append(toast)}
 const art=icon(a,id);art.style.cssText='width:42px!important;height:42px!important;flex:none';const info=document.createElement('div');const title=document.createElement('div');title.textContent=a.name;const gain=document.createElement('div');gain.style.color='#83e6a1';gain.textContent='Лучше экипировки · БМ +'+delta(stats,g,a,power);const btn=document.createElement('button');btn.textContent='Надеть';btn.style.cssText='font:11px system-ui;padding:5px 7px;color:#f6e1b3;background:#394b39;border:1px solid #80976a;border-radius:4px';btn.onclick=()=>{equip(nick,id,g,a);toast.remove()};info.append(title,gain,btn);toast.replaceChildren(art,info);clearTimeout(toast._timer);toast._timer=setTimeout(()=>toast.remove(),10000);
}
