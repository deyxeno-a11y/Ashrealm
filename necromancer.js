import {drawNecromancerModel} from './necromancer-model.js?v=3';
// Same stylized hero rig for selection card, character portrait and city.
export default function necromancer(canvas){
 const c=canvas.getContext('2d');
 return (t=0,selected=false,pose={})=>{
  pose=pose||{};
  const w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);
  c.save();
  // Other selection heroes fill the center of the card, with the head above its midpoint.
  const size=Math.min(w/420,h/380);
  c.translate(w*.443,h*.59);
  c.scale(size*2.85,size*2.85);
  const moving=!!pose.moving||!!pose.walk;
  const walk=moving?Math.sin(t*9)*.09:0;
  const cast=Math.max(0,Math.min(1,Number(pose.cast)||0));
  const swing=Math.max(-1,Math.min(1,Number(pose.swing)||0));
  // Character and staff remain one articulated unit, including in the city.
  c.translate(0,moving?-Math.abs(Math.sin(t*9))*2:0);
  c.rotate(walk*.08);
  drawNecromancerModel(c,{time:t,swing:swing+walk,cast,skill:Number.isInteger(pose.skill)?pose.skill:-1,cityPose:{moving,stride:Number.isFinite(pose.stride)?pose.stride:t*9}});
  c.restore();
 };
}
