/** Animation timeline using the REAL Anime.js global when CDN is available.
 * Never changes the calculated final layout — every tween ends at fixed coordinates.
 */
let active=[];
export function stopStageAnimation(){
 for(const anim of active) if(anim && typeof anim.pause==='function') anim.pause();
 active=[];
}
const order=kind=>({sub:0,main:1,shelf:2,mid:3,monitor:4,wireless:5,wired:5,genset:5,'cable-floor':6,drumKit:7,guitarRig:7,keyboardRig:7,bassRig:7})[kind]??7;
export function playStageBuild(pieces,finish=()=>{}){
 stopStageAnimation();
 const anime=globalThis.anime;
 const sorted=[...pieces].sort((a,b)=>order(a.kind)-order(b.kind)||(a.level||0)-(b.level||0)||a.target.x-b.target.x);
 if(typeof anime!=='function'){
  for(const item of sorted){item.group.position.copy(item.target);item.group.scale.setScalar(1);item.group.visible=true;}
  finish(false);return;
 }
 let maxFinish=0;
 for(let i=0;i<sorted.length;i++){
  const p=sorted[i],g=p.group,end=p.target;
  const ms=300+i*170;const duration=p.kind==='mid'?620:680;
  maxFinish=Math.max(maxFinish,ms+duration);
  g.visible=true;
  // No sideways drift on stacked mids: x and z stay locked at their final value.
  const from={x:end.x,y:end.y+(p.kind==='mid'?.60:(p.kind==='sub'?-.22:p.kind==='monitor'?.12:.32)),z:end.z};
  if(p.kind==='sub') from.x=end.x+Math.sign(end.x)*.40;
  if(p.kind==='monitor') from.z=end.z+.42;
  if(p.kind==='cable-floor') from.y=end.y;
  g.position.set(from.x,from.y,from.z);
  g.scale.setScalar(.83);
  active.push(anime({targets:g.position,x:end.x,y:end.y,z:end.z,duration,delay:ms,easing:'easeOutCubic',autoplay:true}));
  active.push(anime({targets:g.scale,x:1,y:1,z:1,duration,delay:ms,easing:'easeOutCubic',autoplay:true}));
 }
 active.push(anime({targets:{progress:0},progress:1,duration:maxFinish+60,easing:'linear',complete:()=>finish(true)}));
}
