export function updateMorvain(mobs,time,hero,damage,impact){
for(const m of mobs){if(m.type!=='morvain'||m.hp<=0)continue;
if(!m.spell&&time>=(m.nextSpell??m.spawnTime+2)){const kind=(m.spellIndex||0)%4;m.spellIndex=(m.spellIndex||0)+1;m.spell={kind,start:time,duration:[1.3,1.1,1.6,1.8][kind],x:hero.x,y:hero.y};}
const s=m.spell;if(!s)continue;
if(!s.hit&&time>=s.start+s.duration*.72){s.hit=true;const radius=[85,65,100,155][s.kind];if(Math.hypot(hero.x-s.x,hero.y-s.y)<=radius)damage(Math.round([9,12,14,16][s.kind]*(m.hp<=m.max*.5?1.3:1)),s.kind===3?'nova':'archive');impact();}
if(time>=s.start+s.duration){m.spell=null;m.nextSpell=time+(m.hp<=m.max*.5?2.2:3.3);}
}}
export function drawMorvainWarnings(c,mobs,time){for(const m of mobs){const s=m.spell;if(m.type!=='morvain'||!s)continue;c.save();c.strokeStyle='#8ce9ff';c.fillStyle='#72d9ff22';c.lineWidth=2;c.beginPath();c.arc(s.x,s.y,[85,65,100,155][s.kind],0,Math.PI*2);c.fill();c.stroke();c.restore();}}
