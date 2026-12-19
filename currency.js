// Native Canvas 2D currency artwork, shared by all screens.
export function goldAmount(el,amount,prefix='',suffix=''){
 const c=document.createElement('canvas');c.width=c.height=48;c.style.cssText='display:inline-block!important;width:1.25em!important;height:1.25em!important;vertical-align:-.25em;pointer-events:none';c.setAttribute('aria-hidden','true');
 const x=c.getContext('2d');x.scale(2,2);
 const g=x.createLinearGradient(3,2,20,22);g.addColorStop(0,'#fff1a0');g.addColorStop(.38,'#e9b83d');g.addColorStop(.7,'#a56a18');g.addColorStop(1,'#f5cc62');
 function coin(a,b,r,fill,stroke){x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fillStyle=fill;x.fill();x.strokeStyle=stroke;x.lineWidth=.8;x.stroke()}
 coin(12,13,10,'#75420f','#d59b35');coin(12,11,10,g,'#ffe49b');coin(12,11,7.5,'#bc8427','#fbe18b');
 x.beginPath();x.moveTo(12,5);x.lineTo(16,11);x.lineTo(12,17);x.lineTo(8,11);x.closePath();x.fillStyle='#ffe9a0';x.fill();x.strokeStyle='#805116';x.stroke();
 el.replaceChildren(document.createTextNode(prefix),c,document.createTextNode(' '+Number(amount||0).toLocaleString('ru-RU')+suffix));
}
