// Independent combat controller for the necromancer; arena adapter supplies targets and effects.
export const necroSkills=[{name:'Призыв скелетов',level:1,cooldown:12,mana:20},{name:'Взрыв трупов',level:10,cooldown:9,mana:25},{name:'Проклятие смерти',level:20,cooldown:18,mana:30},{name:'Костяной голем',level:30,cooldown:40,mana:45}];
export function createNecroSkills({stats,targets,damage,effect,hero,rank=()=>1,specialization=()=>-1,passive=()=>0,heal=()=>{},ascension=()=>-1,onAttack=()=>{}}){
 const summons=[],corpses=[],ready=[0,0,0,0];let time=0,nextBolt=0,pendingBolt=null,souls=0,feastUntil=0;const bolts=[],plague=[];
 const boost=i=>1+.07*(Math.min(10,Math.max(1,rank(i)))-1);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function cast(i,level,mp){const skill=necroSkills[i];if(!skill)return 0;const cost=Math.ceil(skill.mana*(ascension()===1?.8:1));if(level<skill.level||rank(i)<1||mp<cost||time<ready[i])return 0;
 if(i===0){const base=specialization()===0?3:2,count=base+(Math.random()<.015*passive(4)?1:0),cap=base*2;if(summons.filter(u=>!u.golem).length>=cap)return 0;const p=hero(),s=stats();for(let j=0;j<count&&summons.filter(u=>!u.golem).length<cap;j++){const a=(summons.length+j)*2.4;const unit={x:p.x+Math.cos(a)*45,y:p.y+Math.sin(a)*45,hp:s.health*.3,maxHp:s.health*.3,until:time+20*(1+.025*passive(3)),next:time+.4,angle:a,hitAt:-10,born:time,seed:j*1.7+summons.length};summons.push(unit);effect?.('summon',unit.x,unit.y)}}
 else if(i===2){const victims=targets().filter(m=>m.hp>0).sort((a,b)=>distance(a,hero())-distance(b,hero())).slice(0,8);if(!victims.length)return 0;for(const m of victims){m.necroCurseUntil=time+8;effect?.('deathCurse',m.x,m.y)}}else if(i===3){if(summons.some(u=>u.golem))return 0;const p=hero(),s=stats();summons.push({golem:true,x:p.x+45,y:p.y,hp:s.health*2.5,maxHp:s.health*2.5,until:time+15*(1+.025*passive(3)),next:time+.4,angle:0,hitAt:-10,born:time,seed:3});effect?.('summon',p.x+45,p.y)}else{if(!corpses.length)return 0;for(const corpse of corpses.splice(0,3)){effect?.('corpseExplosion',corpse.x,corpse.y);if(specialization()===1)plague.push({x:corpse.x,y:corpse.y,next:time+1,ticks:4});for(const m of targets())if(m.hp>0&&distance(m,corpse)<115)strike(m,stats().attack*1.5*boost(1),true)}}
 ready[i]=time+skill.cooldown*(1-(stats().cooldownReduction||0));return cost}
 function strike(m,power,skill){damage(m,power*(m.necroCurseUntil>time?(specialization()===2?1.35:1.2)*1:1),skill)}
 function killed(m){souls=Math.min(100,souls+(m.boss?10:1));heal(stats().health*.001*passive(2));if(specialization()===2&&m.necroCurseUntil>time){const n=targets().filter(x=>x!==m&&x.hp>0).sort((a,b)=>distance(a,m)-distance(b,m))[0];if(n)n.necroCurseUntil=m.necroCurseUntil;}corpses.push({x:m.x,y:m.y,until:time+15});if(corpses.length>30)corpses.shift()}
 function step(dt){time+=dt;for(let i=plague.length-1;i>=0;i--){const p=plague[i];while(p.ticks>0&&time>=p.next){p.ticks--;p.next+=1;for(const m of targets())if(m.hp>0&&distance(m,p)<115)strike(m,stats().attack*.3,true)}if(!p.ticks)plague.splice(i,1)}if(souls>=50&&time>=feastUntil&&summons.length){souls-=50;feastUntil=time+10;}const p=hero(),st=stats();if(!pendingBolt&&time>=nextBolt){const m=targets().filter(x=>x.hp>0).sort((a,b)=>distance(a,p)-distance(b,p))[0];if(m){pendingBolt={target:m,release:time+.32};onAttack();nextBolt=time+Math.max(.55,1/st.rate)}}if(pendingBolt&&time>=pendingBolt.release){const m=pendingBolt.target;if(m.hp>0){bolts.push({x:p.x,y:p.y-15,target:m,power:st.attack});effect?.('deathCast',p.x,p.y)}pendingBolt=null}for(let i=bolts.length-1;i>=0;i--){const b=bolts[i],m=b.target;if(m.hp<=0){bolts.splice(i,1);continue}const d=distance(b,m);if(d<=dt*420+12){bolts.splice(i,1);strike(m,b.power,false);effect?.('deathImpact',m.x,m.y)}else{b.x+=(m.x-b.x)/d*dt*420;b.y+=(m.y-b.y)/d*dt*420}}for(let i=corpses.length-1;i>=0;i--)if(corpses[i].until<=time)corpses.splice(i,1);for(let i=summons.length-1;i>=0;i--){const u=summons[i];if(u.hp<=0||u.until<=time){if(u.hp<=0&&!u.golem&&souls>=10&&u.until>time){souls-=10;u.hp=u.maxHp;effect?.('summon',u.x,u.y)}else{summons.splice(i,1);continue}}const m=targets().filter(x=>x.hp>0).sort((a,b)=>distance(a,u)-distance(b,u))[0];if(!m)continue;const d=distance(u,m);u.angle=Math.atan2(m.y-u.y,m.x-u.x);if(d>35){const v=Math.min(d-35,dt*150);u.x+=Math.cos(u.angle)*v;u.y+=Math.sin(u.angle)*v}else if(time>=u.next){u.next=time+.85/(time<feastUntil?1.3:1);u.hitAt=time;if(u.golem){for(const victim of targets())if(victim.hp>0&&distance(victim,u)<85)strike(victim,stats().attack*1.8*boost(3)*(1+.012*passive(0))*(ascension()===0?1.2:1)*(time<feastUntil?1.3:1),true)}else strike(m,stats().attack*.45*boost(0)*(1+.012*passive(0))*(ascension()===0?1.2:1)*(time<feastUntil?1.3:1),false);effect?.('skeletonSlash',m.x,m.y)}}}
 function draw(c){for(const p of plague){c.save();const g=c.createRadialGradient(p.x,p.y,4,p.x,p.y,115);g.addColorStop(0,'#75d83c55');g.addColorStop(.65,'#4a982e33');g.addColorStop(1,'#4a982e00');c.fillStyle=g;c.fillRect(p.x-115,p.y-115,230,230);c.restore()}for(const b of bolts){c.save();const g=c.createRadialGradient(b.x,b.y,1,b.x,b.y,18);g.addColorStop(0,'#e1ffe8');g.addColorStop(.3,'#60ff9d');g.addColorStop(1,'#25b86b00');c.fillStyle=g;c.fillRect(b.x-18,b.y-18,36,36);c.restore()}for(const u of summons){
 c.save();c.translate(u.x,u.y);
 const age=time-(u.born??time-2),rise=Math.min(1,Math.max(0,age/.72)),ease=1-Math.pow(1-rise,3);
 const scale=u.golem?1.85:1;c.scale(scale,scale);
 const glow=(x,y,r,col)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#56efad00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)};
 const poly=(p,fill,edge='#263a35',w=1.3)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=w;c.stroke()};
 const line=(p,col,w=2)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()};
 const TAU=Math.PI*2,step=Math.sin(time*10+(u.seed||0)),slash=Math.max(0,1-(time-u.hitAt)/.3);
 // Summoning seal and eruption: bones rise from beneath the floor.
 c.save();c.scale(1,.35);glow(0,0,37,'#50efac88');c.strokeStyle='#72eab4';c.globalAlpha=age<1.2?1-age/1.5:.25;c.lineWidth=2;c.beginPath();c.arc(0,0,26+Math.max(0,1-rise)*17,0,TAU);c.stroke();c.restore();
 if(age<.85){c.save();c.globalAlpha=1-age/.85;for(let j=0;j<9;j++){const q=j*TAU/9+time*.9,rad=12+j%3*8;c.fillStyle=j%2?'#a8fbd4':'#62d99e';c.fillRect(Math.cos(q)*rad-2,8-Math.sin(q)*rad-30*rise,4,4)}c.restore()}
 c.translate(0,(1-ease)*45);c.globalAlpha=Math.max(.04,rise);
 const bone='#d6d4b6',highlight='#f0e7c9',shade='#8b9e8c',armor='#263e39',edge='#17282a';
 const walk=step*(Math.abs(u.angle)<10?1:0)*.19;
 // Distinct boots, shinbones and knee joints.
 for(const side of [-1,1]){c.save();c.translate(side*7,4);c.rotate(side*walk);
 line([0,0,side*2,12,side*3,21],shade,5);line([0,0,side*2,12,side*3,21],bone,2.8);
 poly([side*-3,17,side*5,17,side*8,24,side*-5,24],armor,shade);c.restore()}
 // Tattered cloth behind a readable ribcage.
 poly([-12,-27,-17,-10,-20,13,-9,8,0,11,12,8,20,13,16,-11,11,-27],armor,'#547365');
 poly([-11,-27,0,-32,11,-27,12,-7,0,-2,-12,-7],shade,edge);
 poly([-9,-25,0,-28,9,-25,8,-10,0,-6,-8,-10],edge,shade);
 line([0,-27,0,-7],highlight,2.2);
 for(let j=0;j<4;j++){const yy=-24+j*4;line([-9+j*.6,yy,-4,yy+2,0,yy+1,4,yy+2,9-j*.6,yy],bone,2)}
 poly([-11,-7,11,-7,9,1,-9,1],armor,shade);
 // Skull: angular brow, cheekbones, jaw, teeth, luminous sockets.
 poly([-11,-49,-7,-55,7,-55,12,-49,10,-38,6,-34,-6,-34,-10,-38],bone,shade,1.7);
 poly([-10,-46,-4,-44,-4,-39,-9,-40],edge);
 poly([10,-46,4,-44,4,-39,9,-40],edge);
 glow(-6,-43,8,'#62ffb577');glow(6,-43,8,'#62ffb577');
 c.fillStyle='#74ffc0';c.fillRect(-8,-44,4,2);c.fillRect(4,-44,4,2);
 poly([-2,-39,2,-39,0,-36],shade);
 poly([-7,-35,7,-35,5,-30,-5,-30],bone,shade);
 for(let j=-2;j<=2;j++)line([j*2.2,-34,j*2.2,-31],edge,.8);
 // Articulated arms; sword slash is a rotation at the right shoulder.
 c.save();c.translate(-11,-26);c.rotate(-.22+step*.11);
 poly([-5,-4,4,-5,7,5,-5,8],armor,shade);line([0,5,-4,14,-2,22],bone,4);line([-2,22,1,26],highlight,3);c.restore();
 c.save();c.translate(11,-26);c.rotate(-.14-slash*1.25);
 poly([-5,-5,5,-4,7,5,-4,8],armor,shade);line([1,5,5,15,3,23],bone,4);
 c.translate(3,23);c.rotate(-slash*.65);
 poly([-4,-2,5,-2,5,5,-4,5],shade,edge);
 line([0,2,0,-27],highlight,3);line([0,-27,0,-34],'#b4c8bd',4);
 poly([-4,-33,0,-40,4,-33],highlight,shade);
 poly([-8,-5,8,-5,7,0,-7,0],armor,shade);
 c.restore();
 if(slash>.15){c.globalAlpha=slash*.75;c.strokeStyle='#92ffd1';c.lineWidth=3;c.beginPath();c.arc(16,-21,32,-1.7,-.1);c.stroke()}
 c.restore()
}}
 return {cast,killed,step,draw,summons,corpses,ready,bolts,get souls(){return souls},get feastActive(){return time<feastUntil},hurtSummon(u,amount){if(summons.includes(u))u.hp-=Math.max(0,amount)/(1+.02*passive(1))}}}

export const necroAscensions=[{name:'Владыка нежити',description:'+20% урона прислужников'},{name:'Проводник душ',description:'−20% расхода маны'},{name:'Костяной покров',description:'−15% получаемого урона'}];
export function necroIncoming(amount,choice){return amount*(choice===2?.85:1)}

export const necroSpecializations=[{name:'Повелитель легиона',description:'Три скелета за призыв, максимум шесть',skill:0},{name:'Вестник чумы',description:'Заражённая область на 4 секунды, 30% атаки в секунду',skill:1},{name:'Жнец душ',description:'Проклятие +35% урона и перенос при гибели',skill:2}];
