export function deathMenu(remaining,wave){
 let el=document.getElementById('deathOverlay');
 if(remaining<=0){el?.remove();return}
 if(!el){el=document.createElement('div');el.id='deathOverlay';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Поражение');el.style.cssText='position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;background:#08080edb;backdrop-filter:blur(4px)';el.innerHTML='<section style="width:min(320px,85vw);text-align:center;padding:18px 24px;border:1px solid #a77b57;border-radius:12px;background:radial-gradient(ellipse at top,#482a2b,#141823 75%);box-shadow:0 12px 60px #000b;color:#f2dfc7;font:14px system-ui"><div style="font-size:32px;color:#d9a084">✦</div><h2 style="font: bold 24px Georgia;margin:4px 0 8px">Вы пали в бою</h2><p data-wave style="color:#c6b7aa;margin:6px 0"></p><div style="font-size:11px;color:#c6b7aa">Возрождение через</div><strong data-time style="font: bold 42px Georgia;color:#f3d6a1"></strong><div style="height:5px;background:#352b30;border-radius:4px;overflow:hidden;margin:8px 0 12px"><div data-progress style="height:100%;background:linear-gradient(90deg,#a15a50,#e3c28b)"></div></div><small>Опыт и добыча сохранены. Здоровье восстановится полностью.</small></section>';document.body.append(el)}
 el.querySelector('[data-wave]').textContent='Возвращение к волне '+Math.max(1,wave-1);
 el.querySelector('[data-time]').textContent=Math.ceil(remaining)+' с';
 el.querySelector('[data-progress]').style.width=Math.max(0,Math.min(100,remaining/5*100))+'%';
}
