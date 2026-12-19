// Isolated WebGL creature layer. The hero remains on the original 2D canvas.
(function(){
 let renderer,scene,camera,wolf,tail,head,jaw,legs=[],ready=false,canvas;
 function part(parent,geometry,material,x,y,z,rx=0,ry=0,rz=0){
  const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 function oval(parent,mat,x,y,z,a,b,d,rz=0){return part(parent,new THREE.SphereGeometry(1,20,14),mat,x,y,z,0,0,rz).scale.set(a,b,d)}
 function build(){
  const fur=new THREE.MeshStandardMaterial({color:0x5a615d,roughness:.94,flatShading:false});
  const dark=new THREE.MeshStandardMaterial({color:0x303c3c,roughness:.98});
  const silver=new THREE.MeshStandardMaterial({color:0x9c9e91,roughness:.97});
  const cream=new THREE.MeshStandardMaterial({color:0xc2b8a3,roughness:.95});
  const black=new THREE.MeshStandardMaterial({color:0x151d1e,roughness:.72});
  const gold=new THREE.MeshStandardMaterial({color:0xdca75b,emissive:0x5d3210,emissiveIntensity:.23,roughness:.28});
  wolf=new THREE.Group();scene.add(wolf);
  // Left-facing wolf, genuine shaded volume, four articulated legs.
  oval(wolf,fur,.18,1.65,0,1.23,.54,.47);
  oval(wolf,dark,.85,1.63,-.03,.63,.48,.42);
  oval(wolf,silver,-.65,1.78,0,.58,.66,.53,-.26);
  oval(wolf,cream,-.85,1.39,.13,.48,.48,.45,-.28);
  oval(wolf,silver,-1.05,2.02,0,.54,.44,.41,-.15);
  oval(wolf,cream,-1.38,1.82,.1,.55,.23,.29,-.07);
  oval(wolf,black,-1.82,1.83,.12,.15,.12,.22);
  oval(wolf,dark,-1.32,1.67,.12,.33,.07,.25);
  // Separate head pivot lets the wolf snap forward and bite.
  head=new THREE.Group();head.position.set(-.78,1.82,0);wolf.add(head);
  const skull=new THREE.Group();skull.position.set(.78,-1.82,0);head.add(skull);
  // Ears are tapered triangular 3D cones.
  part(skull,new THREE.ConeGeometry(.20,.56,4),dark,-1.24,2.49,-.23,0,0,-.22);
  part(skull,new THREE.ConeGeometry(.18,.51,4),silver,-.87,2.46,.22,0,0,.17);
  oval(skull,gold,-1.39,2.09,.36,.092,.075,.046);
  oval(skull,black,-1.405,2.09,.40,.036,.067,.025);
  oval(skull,cream,-1.47,1.58,.25,.23,.09,.14);
  // Hinged lower jaw, visible mouth cavity and small canine teeth.
  jaw=new THREE.Group();jaw.position.set(-1.18,1.74,.08);skull.add(jaw);
  oval(jaw,dark,-.30,-.07,.06,.42,.105,.24);
  oval(jaw,cream,-.30,-.135,.09,.39,.075,.22);
  for(const px of [-.53,-.16]){
   part(jaw,new THREE.ConeGeometry(.047,.18,5),cream,px,.03,.25,Math.PI,0,0);
   part(skull,new THREE.ConeGeometry(.049,.19,5),cream,-1.18+px,1.69,.31,0,0,Math.PI);
  }
  // Fur layers are actual small tapered meshes, not a flat silhouette.
  const spikeGeo=new THREE.ConeGeometry(.115,.34,5);
  for(let i=0;i<38;i++){
   let angle=i*2.399,along=-.68+(i%13)*.122;
   let side=Math.sin(angle),up=Math.cos(angle);
   let mat=i%4===0?silver:i%3===0?dark:fur;
   part(wolf,spikeGeo,mat,along,1.68+up*.49,side*.39,0,0,Math.PI+up*.42);
  }
  for(let i=0;i<18;i++){
   let x=-.93+(i%6)*.13,y=1.36+Math.floor(i/6)*.18;
   part(wolf,new THREE.ConeGeometry(.10,.36,5),i%3?cream:silver,x,y,.34,0,0,Math.PI*.85);
  }
  // Fore and hind legs, with separately movable limb pivots.
  for(const x of [-.60,.87])for(const z of [-.31,.33]){
   let pivot=new THREE.Group();pivot.position.set(x,1.43,z);wolf.add(pivot);
   oval(pivot,x>.3?fur:silver,0,-.38,0,.22,.57,.19,x>.3?-.12:.08);
   oval(pivot,dark,-.07,-.96,.07,.26,.14,.25);
   for(let toe=0;toe<3;toe++)oval(pivot,black,-.26,-.99,-.11+toe*.15,.065,.05,.052);
   legs.push({pivot,phase:legs.length});
  }
  tail=new THREE.Group();tail.position.set(1.19,1.85,-.06);wolf.add(tail);
  oval(tail,dark,.35,.09,0,.56,.20,.20,.3);
  oval(tail,silver,.72,.24,0,.29,.15,.15,.38);
 }
let forestRoot;
function makeForest(){
 forestRoot=new THREE.Group();scene.add(forestRoot);
 const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:1});
 const bark=material(0x62513c),leaf=[material(0x285f42),material(0x448653),material(0x6aa567),material(0x92b976)],ground=material(0x456e46),path=material(0x947d57),rock=material(0x8b9385),petal=[material(0xe7b2d3),material(0xf8d58b),material(0xa5cde2)];
 const rand=n=>{let v=Math.sin(n*127.1+17)*43758.5453;return v-Math.floor(v)};
 function add(geometry,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);forestRoot.add(m);return m}
 add(new THREE.PlaneGeometry(1200,1300),ground,0,-260,-19);
 const trail=new THREE.Shape();trail.moveTo(-38,140);trail.bezierCurveTo(-80,-140,-150,-380,-350,-900);trail.lineTo(350,-900);trail.bezierCurveTo(150,-380,80,-140,38,140);trail.closePath();add(new THREE.ShapeGeometry(trail),path,0,0,-17);
 for(let i=0;i<32;i++){let x=(i%2?-1:1)*(245+rand(i+5)*260),y=240-Math.floor(i/2)*67,z=-16;let scale=.55+rand(i+18)*.8;
 add(new THREE.CylinderGeometry(10*scale,23*scale,370*scale,9),bark,x,y,z);
 for(let j=0;j<4;j++)add(new THREE.ConeGeometry((120-j*18)*scale,(210-j*13)*scale,9),leaf[(i+j)%4],x+(rand(i*5+j)-.5)*24,y+115*scale+j*47*scale,z,1,1,.52);
 }
 for(let i=0;i<150;i++){let x=(i%2?-1:1)*(120+rand(i*11)*335),y=120-rand(i*7)*860,r=4+rand(i+91)*13;
 add(new THREE.ConeGeometry(r*.6,r*4,5),leaf[i%4],x,y,-12,1,1,.5);
 if(i%4===0)add(new THREE.SphereGeometry(r*.45,7,5),petal[i%3],x,y+r*2,-10);
 if(i%7===0)add(new THREE.DodecahedronGeometry(r,0),rock,x+10,y-10,-12,1.6,.55,.8);
 }
 forestRoot.visible=false;
}
function placeForest(step){forestRoot.scale.set(innerWidth/900,innerHeight/1500,1);forestRoot.position.x=(step===1?-18:step===2?18:0)*innerWidth/900;}
 function init(){
  if(ready||!window.THREE)return ready;
  try{
   canvas=document.createElement('canvas');canvas.id='wolf3d';canvas.setAttribute('aria-hidden','true');
   Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'1'});
   document.getElementById('world').appendChild(canvas);
   renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
   renderer.outputColorSpace=THREE.SRGBColorSpace;
   scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-innerWidth/2,innerWidth/2,innerHeight/2,-innerHeight/2,.1,100);
   camera.position.set(0,0,20);camera.lookAt(0,0,0);
   scene.add(new THREE.HemisphereLight(0xd8e7e1,0x29332d,2.0));
   const key=new THREE.DirectionalLight(0xf5e0c2,2.6);key.position.set(-3,7,8);scene.add(key);
   const rim=new THREE.DirectionalLight(0x6fa7a2,1.2);rim.position.set(4,4,-5);scene.add(rim);
   makeForest();build();ready=true;return true;
  }catch(e){console.warn('Wolf WebGL unavailable',e);return false}
 }
 window.renderWolf3D=function(active,x,y,size,time,hit,alive,biteAge=-1,targetX=null,forestSection=0){
  if(!init())return false;
  if(canvas.width!==Math.round(innerWidth*renderer.getPixelRatio())||canvas.height!==Math.round(innerHeight*renderer.getPixelRatio())){
   renderer.setSize(innerWidth,innerHeight,false);
   camera.left=-innerWidth/2;camera.right=innerWidth/2;camera.top=innerHeight/2;camera.bottom=-innerHeight/2;camera.updateProjectionMatrix();
  }
  forestRoot.visible=!!active;placeForest(forestSection);wolf.visible=!!active&&!!alive;
  if(wolf.visible){
   const sc=size*.24;wolf.scale.setScalar(sc);
   wolf.position.set(x-innerWidth/2,innerHeight/2-y,0);
   wolf.rotation.y=-.12;wolf.rotation.z=hit?-.08:0;
   // Run toward the heroine, bite at impact, then retreat to the starting position.
   // Attack timeline: 0-.12 crouch, .12-.63 sprint, .63-.82 snap, .82-1.22 retreat.
   const bite=biteAge>=0&&biteAge<1.25;
   const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
   const approach=bite?smooth((biteAge-.12)/.51):0;
   const retreat=bite?smooth((biteAge-.82)/.40):0;
   const travel=approach*(1-retreat);
   const distance=targetX==null?sc*2.5:Math.max(0,x-targetX-size*.35);
   wolf.position.x-=distance*travel;
   // Sprint uses alternating strides, crouch on takeoff and contact.
   const sprint=bite&&biteAge>.12&&biteAge<.83;
   const stride=sprint?Math.sin((biteAge-.12)*31):0;
   wolf.position.y+=(sprint?Math.abs(stride)*sc*.065:Math.sin(time*2.8)*sc*.018)-sc*.10*Math.sin(Math.PI*approach)*(1-retreat);
   const snap=bite?Math.sin(Math.PI*smooth((biteAge-.56)/.32)):0;
   head.rotation.z=bite?-.24*snap:Math.sin(time*1.4)*.018;
   jaw.rotation.z=bite?-.68*Math.sin(Math.PI*smooth((biteAge-.46)/.36)):0;
   tail.rotation.z=Math.sin(time*3.3)*.18;
   for(const {pivot,phase:legPhase} of legs)pivot.rotation.z=sprint?stride*(legPhase%2===0?1:-1)*.48:Math.sin(time*2.6+legPhase*Math.PI)*.035;
  }
  renderer.render(scene,camera);return true;
 };
})();
