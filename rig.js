// Cutout rig. Joint coordinates are expressed in half-size atlas pixels.
let knightX, parts, palm, blade, finisher=Infinity, recoil=-10
function rig(){
 const layer=(source,path,erase=false)=>{
  let out=document.createElement('canvas');out.width=1774;out.height=888
  let ctx=out.getContext('2d');ctx.scale(2,2)
  if(!erase){ctx.clip(new Path2D(path))}
  ctx.drawImage(source,0,0,887,444)
  if(erase){ctx.globalCompositeOperation='destination-out';ctx.fill(new Path2D(path))}
  return out
 }
 let knight=layer(art,'M0 0H480V445H0Z'),mage=layer(art,'M480 0H888V445H480Z')
 function cut(parent,path){
  let part=layer(parent,path),rest=layer(parent,path,true)
  return [part,rest]
 }
 let [arm,body]=cut(knight,'M189 173L198 147Q222 162 252 171L263 158L246 137L257 118L280 115L448 -5H480V20L320 165L316 202L269 202L221 226L210 218L241 192Q209 187 189 173Z')
 let [cape,core]=cut(body,'M-2 10H150L149 82L132 130L146 142L118 191L72 252L-2 338Z')
 let [upper,legs]=cut(core,'M0 0H480V209L237 222L193 210L144 181L110 201L0 206Z')
 let [foot,lower]=cut(legs,'M249 308Q266 286 325 283L394 436H277L262 358Z')
 let [sleeve,robes]=cut(mage,'M480 62L628 75L648 98Q635 113 639 126L624 151L629 203L620 236L601 271L609 321L482 327Z')
 let [hair,dress]=cut(robes,'M817 79L862 65L886 172L792 185L784 153Z')
 // Overlapping pieces behind the moving joints keep the armour continuous.
 let chest=upper.getContext('2d');chest.save();chest.scale(2,2)
 chest.globalCompositeOperation='destination-over'
 chest.drawImage(art,394,216,64,94,192,145,41,55)
 chest.drawImage(art,302,361,109,41,148,181,63,33);chest.restore()
 let knee=lower.getContext('2d');knee.globalCompositeOperation='destination-over'
 knee.drawImage(art,532,580,78,51,529,582,80,54)
 let lining=layer(knight,'M57 175L138 107L151 189L75 263L27 309Z')
 parts={arm,upper,lower,foot,lining,cape,sleeve,hair,dress}
}
const clamp=n=>Math.min(1,Math.max(0,n))
function ease(n){n=clamp(n);return n*n*(3-2*n)}
function joint(m,x,y,degrees){return m.translate(x,y).rotate(degrees).translate(-x,-y)}
function piece(layer,m){
 c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f);c.drawImage(layer,0,0,887,444);c.restore()
}
function fighter(right,x){
 const elapsed=state===3?clock-end:0, fall=right?!enemy:!life
 const fade=fall?ease(elapsed/1.05):0,now=t+elapsed
 let breath=Math.sin(clock*2.65+(right?1.7:0)),wind=Math.sin(clock*3.8)
 let age=now-attack, upcoming=Math.min(next,finisher)-now
 let strong=upcoming>=0&&finisher<=next
 let windup=(state===0?0:ease(1-upcoming/(strong?.45:.56)))*(1-ease(1-upcoming/.18))
 let through=ease(1-upcoming/.18)
 if(age<.78){windup=0;through=1-ease((age-.065)/.65)}
 if(state===3&&age>=.78)through=windup=0
 let lunge=through*(heavy&&age<.78?.61:.52)
 let hurt=1-ease((now-(right?recoil:hit))/.42)
 if(!right)x+=(R-L)*lunge-S*(.042*windup+.05*hurt)
 else x+=S*.045*hurt
 c.save();c.globalAlpha=1-fade
 c.fillStyle='#000a';c.beginPath();c.ellipse(x,Y,S*.41,S*.04,0,0,tau);c.fill()
 let base=new DOMMatrix().translate(x,Y).scale(S/444).rotate((right?1:-1)*fade*78).translate(right?-683:-240,-444)
 if(right){
  let u=shot-now,charge=state===0||state===3?0:ease((2-u)/1.05)*(1-ease((.98-u)/.24))
  let release=state===0||state===3?0:ease((.98-u)/.24)*(1-ease((.74-u)/.64))
  let root=joint(base.translate(0,-15+12*breath-19*charge+9*release),677,306,1.6*wind+7*hurt+4*charge-5*release)
  piece(parts.hair,joint(root,804,107,6*wind+6*charge))
  piece(parts.dress,root)
  let hand=joint(root,638,109,4*Math.sin(clock*2.1)-8*release+29*charge)
  piece(parts.sleeve,hand)
  palm=hand.transformPoint({x:502,y:90})
 }else{
  let brace=ease((shield-now)/.2)*ease((now-shield+1)/.16)
  let torso=joint(base,180,204,1.75*breath-10*windup+10*through-9*hurt-4*brace)
  piece(parts.cape,joint(torso,137,105,3.4*wind+6*through))
  knightX=x
  piece(parts.lining,base)
  let step=Math.sin(Math.PI*through)*(age<.78?-1:1)
  piece(parts.foot,joint(base,284,299,-12*step-5*through))
  piece(parts.lower,base)
  piece(parts.upper,torso)
  let elbow=joint(torso,193,164,4*breath-22*windup+16*through-14*brace)
  let hand=joint(elbow,256,178,2*wind-12*windup+39*through-12*brace)
  piece(parts.arm,hand)
  blade=hand.transformPoint({x:470,y:4})
 }
 c.restore()
}

