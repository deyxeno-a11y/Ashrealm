import {skillArt} from './skill-art.js?v=2';
export const specializations={
 mage:[
 {name:'Повелитель огня',skill:1,label:'Три метеора',desc:'Метеоры оставляют огненную область на 4 сек. Каждую секунду она наносит 20% базового урона метеора.',color:'#ff8a38'},
 {name:'Повелитель льда',skill:2,label:'Стужа',desc:'Стужа замораживает противников на 2 секунды, прерывая их атаки.',color:'#70dfff'},
 {name:'Повелитель молний',skill:0,label:'Цепная молния',desc:'Каждое попадание цепной молнии с шансом 25% поражает цель повторно.',color:'#a7a1ff'}],
 archer:[
 {name:'Повелитель ветра',skill:0,label:'Веер стрел',desc:'Выпускает 13 стрел вместо 9 в том же секторе.',color:'#79eac3'},
 {name:'Небесный охотник',skill:1,label:'Дождь стрел',desc:'Четыре последовательных залпа вместо трёх.',color:'#7ebaff'},
 {name:'Снайпер',skill:2,label:'Пробой',desc:'Урон пробивающей стрелы увеличен на 50%.',color:'#f3ca7d'}],
 warrior:[
 {name:'Мастер клинка',skill:0,label:'Вихрь клинков',desc:'Шесть ударов вихря вместо четырёх за то же время.',color:'#ffe09b'},
 {name:'Разрушитель',skill:1,label:'Раскол земли',desc:'Через 0,45 сек. возникает вторая ударная волна с 50% базового урона раскола.',color:'#ff9a52'},
 {name:'Кровавый рыцарь',skill:2,label:'Берсерк',desc:'Во время Берсерка восстанавливает здоровье в размере 10% фактически нанесённого урона.',color:'#f16c79'}]
};
export const validSpecialization=i=>[0,1,2].includes(i);
export function specializationIcon(id,i,size=96){
 const data=specializations[id][i],base=skillArt(id,data.skill,data.color);
 const a=document.createElement('canvas');a.width=a.height=128;
 a.style.cssText='display:block;flex:none;width:'+size+'px;height:'+size+'px;max-width:100%;object-fit:contain;pointer-events:none';
 a.setAttribute('aria-hidden','true');
 const c=a.getContext('2d');c.drawImage(base,13,13,102,102);c.translate(64,64);
 const col=data.color;c.shadowColor=col;c.shadowBlur=8;
 c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();
 for(let j=0;j<8;j++){const angle=j*Math.PI/4-Math.PI/8;const x=Math.cos(angle)*59,y=Math.sin(angle)*59;j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke();
 c.strokeStyle='#e5c590';c.lineWidth=1;c.beginPath();c.arc(0,0,52,0,2*Math.PI);c.stroke();
 for(let j=0;j<8;j++){c.save();c.rotate(j*Math.PI/4);c.fillStyle=j%2?col:'#ffe5b1';c.beginPath();c.moveTo(0,-61);c.lineTo(4,-56);c.lineTo(0,-51);c.lineTo(-4,-56);c.closePath();c.fill();c.restore()}
 c.shadowBlur=0;c.fillStyle='#181520';c.beginPath();c.moveTo(-13,43);c.lineTo(0,37);c.lineTo(13,43);c.lineTo(13,57);c.lineTo(0,63);c.lineTo(-13,57);c.closePath();c.fill();c.strokeStyle='#ffe0a0';c.stroke();c.fillStyle='#ffe0a0';c.font='bold 12px Georgia';c.textAlign='center';c.fillText('II',0,54);
 return a
}
export function updateSpecializationHUD(id,index,buttons){
 if(!validSpecialization(index))return;
 const heading=document.querySelector('#arena header h1'),data=specializations[id][index];
 if(heading&&heading.dataset.specialization!==String(index)){
  heading.dataset.specialization=String(index);heading.textContent='';
  const label=document.createElement('span');label.textContent=data.name;heading.style.display='flex';heading.style.alignItems='center';heading.style.gap='5px';heading.style.fontSize='clamp(13px,2.3vw,20px)';heading.append(specializationIcon(id,index,27),label);heading.title=data.desc;
  const b=buttons[data.skill];if(b){b.title=data.label+' · '+data.desc;b.setAttribute('aria-label',b.title);b.style.boxShadow='0 0 9px '+data.color+'88,inset 0 0 0 1px '+data.color}
 }
}
export function showSpecialization(id,onChoose){
 if(document.getElementById('ascensionDialog'))return;
 const d=document.createElement('dialog');d.id='ascensionDialog';d.setAttribute('aria-labelledby','specializationHeading');
 d.style.cssText='width:min(740px,94vw);max-height:90dvh;overflow:auto;box-sizing:border-box;background:radial-gradient(ellipse at top,#30304b,#111722 68%);color:#f4e5ca;border:1px solid #b69a65;border-radius:16px;padding:clamp(12px,3vw,27px);box-shadow:0 0 65px #10101a;text-align:center';
 d.innerHTML='<div style="font-size:10px;letter-spacing:3px;color:#e6c98c">ВТОРОЕ ВОЗВЫШЕНИЕ · УРОВЕНЬ 20</div><h2 id="specializationHeading" style="font:bold clamp(22px,4vw,34px) Georgia;margin:10px 0">Выбери свой путь</h2><p style="color:#c9c5ce;margin:8px 0 16px">Одна специализация навсегда усилит твоё умение.</p><div data-choices style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px"></div><p data-status aria-live="polite" style="font-size:12px;color:#e8c895;margin:14px 0 8px">Выбери одну из трёх специализаций.</p><button type="button" data-confirm disabled>Принять возвышение</button>';
 const group=d.querySelector('[data-choices]'),confirm=d.querySelector('[data-confirm]'),status=d.querySelector('[data-status]');let chosen=-1;
 confirm.style.cssText='position:static;min-height:44px;padding:11px 22px;border:1px solid #d8b975;border-radius:8px;background:linear-gradient(#59452d,#352a20);color:#ffe8bd;font-weight:700';
 specializations[id].forEach((data,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed','false');
  b.style.cssText='position:static;display:flex;flex-direction:column;align-items:center;gap:8px;min-height:190px;white-space:normal;text-align:center;padding:12px 9px;border:1px solid #625f68;border-radius:10px;background:radial-gradient(ellipse at 50% 20%,'+data.color+'24,#171c27 75%);color:#f2e4ce;cursor:pointer';
  const name=document.createElement('strong');name.style.cssText='font:bold 17px Georgia;color:'+data.color;name.textContent=data.name;
  const label=document.createElement('span');label.style.cssText='font-size:11px;color:#e8d1a1;letter-spacing:0;text-transform:none';label.textContent=data.label;
  const desc=document.createElement('small');desc.style.cssText='font-size:12px;line-height:1.45;color:#ded9d6;letter-spacing:0;text-transform:none';desc.textContent=data.desc;
  b.append(specializationIcon(id,i,92),name,label,desc);group.append(b);
  b.onclick=()=>{chosen=i;for(const item of group.children){const active=item===b;item.setAttribute('aria-pressed',String(active));item.style.borderColor=active?data.color:'#625f68';item.style.boxShadow=active?'0 0 18px '+data.color+'44':'none'}confirm.disabled=false;status.textContent='Выбрано: '+data.name+'. Выбор нельзя изменить.';confirm.scrollIntoView({block:'nearest'})}
 });
 confirm.onclick=()=>{if(chosen<0)return;if(!onChoose(chosen)){status.textContent='Не удалось сохранить. Попробуй ещё раз.';return}d.close();d.remove()};
 d.addEventListener('cancel',e=>e.preventDefault());document.body.append(d);d.showModal();d.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:350,easing:'ease-out'})
}
