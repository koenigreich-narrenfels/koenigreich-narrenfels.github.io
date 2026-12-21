// From Codex' movement sandbox (city/social.mjs, 2026-12-20).
// Fixed encounter clock. Waiting time is subtracted from the individual path clock.
export function encounters(rows,road,onEncounter){
 let step=-1,last=-1,previous=new Map()
 const each=p=>p.travel||p.sample
 function end(p,now){
  const pair=p.meet
  if(!pair)return
  for(const q of pair.both){
   q.delay=(q.delay||0)+Math.max(0,Math.min(pair.end,now)-pair.start)
   q.nextMeet=now+9+q.i%7;q.meet=null
  }
 }
 function advance(t,blocked=null,limit=-1){
  if(t<last){
   for(const p of rows){p.meet=null;p.nextMeet=0;p.delay=0}
   step=-1;previous.clear()
  }
  last=t
  for(const p of rows)if(p.meet&&(p===blocked||limit>=0&&p.i>=limit))end(p,t)
  const target=Math.floor(t*5)
  while(step<target){
   const now=++step/5,available=[]
   for(const p of rows){
    if(p.meet&&now>=p.meet.end)end(p,p.meet.end)
    if(p.meet||p===blocked||now<(p.nextMeet||0)||!each(p)||limit>=0&&p.i>=limit)continue
    const v=each(p)(now-(p.delay||0))
    if(!v.moving||v.untilHome<1.6||!road(Math.floor(v.x),Math.floor(v.z)))continue
    available.push({p,v})
   }
   for(let i=0;i<available.length;i++){
    const {p,v}=available[i];if(p.meet)continue
    for(let j=i+1;j<available.length;j++){
     const {p:q,v:w}=available[j];if(q.meet)continue
     const dx=w.x-v.x,dz=w.z-v.z,d=dx*dx+dz*dz
     if(d<.46||d>1.47||!road(Math.floor(v.x+dx*.5),Math.floor(v.z+dz*.5)))continue
     const closing=dx*(Math.sin(v.angle)-Math.sin(w.angle))+dz*(Math.cos(v.angle)-Math.cos(w.angle))
     if(closing<.28)continue
     const id=p.i+':'+q.i
     if(now-(previous.get(id)??-90)<42)continue
     const talk=(step+p.i+q.i)%3!==0
     const pair={start:now,end:now+(talk?4.6:1.8),talk,both:[p,q],points:[v,w]}
     previous.set(id,now);p.meet=q.meet=pair
     onEncounter?.(pair)
     break
    }
   }
  }
  for(const p of rows)if(p.meet&&t>=p.meet.end)end(p,p.meet.end)
 }
 function sample(p,time){
  const m=p.meet
  if(!m)return each(p)(time-(p.delay||0))
  const side=m.both[0]===p?0:1,v=m.points[side],w=m.points[1-side],other=m.both[1-side]
  const elapsed=time-m.start,remaining=m.end-time
  const turn=Math.min(1,Math.max(0,elapsed/.28),Math.max(0,remaining/.32))
  const angle=Math.atan2(w.x-v.x,w.z-v.z)-v.angle
  const waving=elapsed<1.35,chat=m.talk&&!waving
  const speaker=chat&&remaining>.35&&Math.floor((elapsed-1.35)/1.34)%2===side
  return {...v,angle:v.angle+Math.atan2(Math.sin(angle),Math.cos(angle))*turn,
   moving:false,meeting:{turn,elapsed,side,waving,speaker,chat,partner:other.name},
   activity:(chat?'Gespräch mit ':'Grüßt ')+(other.display||other.name)}
 }
 return {advance,sample,end}
}
const bubbles=new Map()
function speech(T){
 const cv=document.createElement('canvas');cv.width=160;cv.height=102
 const ctx=cv.getContext('2d')
 ctx.beginPath();ctx.roundRect(5,5,150,73,28);ctx.moveTo(44,76);ctx.lineTo(41,98);ctx.lineTo(70,76)
 ctx.fillStyle='#fffbec';ctx.strokeStyle='#273644';ctx.lineWidth=5;ctx.fill();ctx.stroke()
 for(const x of [44,80,116]){ctx.beginPath();ctx.arc(x,42,8,0,Math.PI*2);ctx.fillStyle='#22534e';ctx.fill()}
 const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace
 return new T.SpriteMaterial({map:texture,depthWrite:false,transparent:true,toneMapped:false})
}
export function interact(T,r,v){
 const m=v.meeting
 if(r.bubble)r.bubble.visible=false
 r.grp.userData.interaction=m?.partner||null
 if(!m)return
 const {turn,elapsed:t,side,waving,speaker,chat}=m
 const hand=r.arms[side?0:1],sign=side?-1:1
 if(waving){
  const k=Math.max(0,Math.min(1,(t-side*.19)/.25,(1.35-t)/.23))
  hand.rotation.z=sign*(2.34+.42*Math.sin(16*t))*k;hand.rotation.x=-.42*k
 }else if(speaker){
  hand.rotation.x=-turn*(1.17+.38*Math.sin(t*7));hand.rotation.z=sign*.5*turn
  r.grp.rotation.x=.06*turn*Math.sin(7*t)
  if(!r.bubble){
   if(!bubbles.has(T))bubbles.set(T,speech(T))
   r.bubble=new T.Sprite(bubbles.get(T));r.bubble.position.set(0,.918,0);r.grp.add(r.bubble)
  }
  r.bubble.visible=true;r.bubble.scale.set(.36,.23,1).multiplyScalar(1+.045*Math.sin(t*9))
 }else if(chat)r.grp.rotation.x=.115*turn*(1+Math.sin(7*t))
}