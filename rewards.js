/* Shared, presentation-only reward renderer. Never grants currency or items. */
let rewardArtSequence=0;
const rewardNumber=n=>Number.isFinite(Number(n))&&Number(n)>0?Math.floor(Number(n)):0;
const rewardText=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function rewardIcon(kind){
 const id='rewardArt'+(++rewardArtSequence);
 if(kind==='gold')return goldCoinIcon.replaceAll('goldCoinMetal',id);
 const palette=kind==='gems'?['#e1faff','#68d4ff','#3152ad','#09415b']:['#fff6c2','#ffc65d','#b66517','#6d3812'];
 if(kind==='xp')return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="'+palette[0]+'"/><stop offset=".48" stop-color="'+palette[1]+'"/><stop offset="1" stop-color="'+palette[2]+'"/></linearGradient></defs><path d="M32 4 51 14 57 36 44 54 32 60 20 54 7 36 13 14Z" fill="#44240e" stroke="#e6be72" stroke-width="1.7"/><path d="M32 9 47 17 52 35 41 49 32 54 23 49 12 35 17 17Z" fill="url(#'+id+')" stroke="#fff0ac" stroke-width="1.4"/><path d="M32 13 36 23 47 27 36 31 32 41 28 31 17 27 28 23Z" fill="#fff3c2" stroke="#985016" stroke-width="1"/><path d="M22 45h20" stroke="#7c3c12" stroke-width="1.5"/><text x="32" y="47" fill="#612c11" font-size="10" font-weight="900" font-family="Arial" text-anchor="middle">EXP</text></svg>';
 if(kind==='gems')return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c7fbff"/><stop offset=".45" stop-color="#61c9f9"/><stop offset="1" stop-color="#234fbc"/></linearGradient></defs><path d="M12 12h40l9 18-29 30L3 30Z" fill="url(#'+id+')" stroke="#c9f8ff" stroke-width="1.8"/><path d="M12 12 20 30 32 60 44 30 52 12M3 30h58M20 30l12-18 12 18" fill="none" stroke="#ddfaff" stroke-width="1.8" opacity=".85"/><path d="M12 12 20 30 3 30Z" fill="#a0ecff" opacity=".7"/><path d="m44 30-12 30 29-30Z" fill="#2055be" opacity=".6"/></svg>';
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ded3b5"/><stop offset=".45" stop-color="#8e8172"/><stop offset="1" stop-color="#464443"/></linearGradient></defs><path d="m9 38 18-11 11 6-8 18-17 7Z" fill="url(#'+id+')" stroke="#c2b296" stroke-width="2"/><path d="m27 19 17-12 15 12-9 24-12 5-8-19Z" fill="url(#'+id+')" stroke="#c2b296" stroke-width="2"/><path d="m32 21 12-10 9 10-4 13" fill="none" stroke="#f0dfc0" stroke-width="2" opacity=".7"/></svg>';
}
function rewardCard(reward={},options={}){
 const cells=[],claimed=!!options.claimed, title=options.title??(claimed?'Получено':'Награда за задание'), compact=!!options.compact;
 function cell(icon,amount,label,kind,rarity){
  const edge=rarity!=null?' style="--reward-edge:'+(['#aab0b8','#77da9a','#70bcff','#fa6958','#be88ff','#ffd557'][rarity]||'#b99b68')+'"':'';
  cells.push('<div class="ashRewardCell ashReward-'+kind+'"'+edge+'><div class="ashRewardIcon" aria-hidden="true">'+icon+'</div><div class="ashRewardValue"><strong>'+rewardText(amount)+'</strong><small>'+rewardText(label)+'</small></div></div>');
 }
 for(const [key,kind,label] of [['xp','xp','Опыт'],['gold','gold','Золото'],['gems','gems','Алмазы']]){
  const amount=rewardNumber(reward[key]??(key==='gems'?reward.diamonds:0));if(amount)cell(rewardIcon(kind),amount.toLocaleString('ru-RU'),label,kind);
 }
 const ids=[...(reward.item==null?[]:[reward.item]),...(Array.isArray(reward.items)?reward.items:[])];
 for(const id of [...new Set(ids)]){
  if(!Number.isInteger(id))continue;
  try{const item=itemData(id);cell(symbolFor(item.slot,id),item.name,['Обычный','Необычный','Редкий','Героический','Легендарный','Мифический'][item.rarity]||'Предмет','item',item.rarity)}catch{}
 }
 const materials=Array.isArray(reward.materials)?reward.materials:(reward.material?[{key:reward.material,amount:reward.amount}]:[]);
 for(const mat of materials){const amount=rewardNumber(mat.amount);if(!amount)continue;const name=mat.key==='leather'?'Обрезки кожи':mat.key==='straps'?'Кожаные ремешки':'Материалы';
  const icon=['leather','straps'].includes(mat.key)?starterMaterialArt(mat.key):rewardIcon('scrap');
  cell(icon,'×'+amount,name,'material');
 }
 const scrap=rewardNumber(reward.scrap);if(scrap)cell(rewardIcon('scrap'),'×'+scrap,'Материалы','material');
 if(!cells.length)return '';
 return '<div class="ashRewards'+(claimed?' ashRewardsClaimed':'')+(compact?' ashRewardsCompact':'')+'" '+(claimed?'role="status" ':'')+'aria-label="'+rewardText(title||'Награды')+'">'+(title?'<div class="ashRewardTitle">'+rewardText(title)+'</div>':'')+'<div class="ashRewardGrid">'+cells.join('')+'</div></div>';
}
function showCombatReward(data){
 const card=rewardCard(data,{claimed:true,compact:true});if(card)hint.insertAdjacentHTML('beforeend',card);
}

function rewardGearArt(id){
 const uid='rewardGear'+(++rewardArtSequence), ring=id===24;
 const art=ring?'<ellipse cx="32" cy="36" rx="20" ry="23" fill="none" stroke="url(#'+uid+')" stroke-width="9"/><path d="M16 22 24 10 40 10 48 22 32 34Z" fill="#302e48" stroke="#b9a06c" stroke-width="2"/><path d="M24 10 32 6 40 10 43 20 32 28 21 20Z" fill="#776bd1" stroke="#d9c8bc" stroke-width="1.3"/><path d="M32 6 32 28 21 20 43 20" fill="none" stroke="#c6b5ff" opacity=".7"/><path d="M13 40Q17 55 32 57" fill="none" stroke="#e4c58d" stroke-width="2"/>':'<path d="M13 59 41 16 46 20 19 62Z" fill="url(#'+uid+')" stroke="#34271e" stroke-width="1.5"/><path d="M32 30 27 15 35 5 47 3 55 12 54 24 45 30 36 27" fill="none" stroke="url(#'+uid+')" stroke-width="5"/><path d="M42 5 52 14 45 25 35 19Z" fill="#e1874e" stroke="#ffdfae" stroke-width="1.5"/><path d="m42 5 3 20 7-11-17 5" fill="none" stroke="#ffcf99" stroke-width="1.2"/><path d="M21 48 27 50M25 42 31 44M31 34 37 37" stroke="#a5957a" stroke-width="2"/>';
 return '<span class="item-art" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><linearGradient id="'+uid+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e5d2a4"/><stop offset=".4" stop-color="#a18355"/><stop offset=".72" stop-color="#53432f"/><stop offset="1" stop-color="#d5b479"/></linearGradient></defs>'+art+'</svg></span>';
}
