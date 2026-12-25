import {T,ruler,companion} from './umgebung.mjs'

export const kloster=[
 ['Bremsen und Auflaufen','2','Jarl und Mannschaft',3.8,2100,0,.12],
 ['Tablett hinhalten','5','Mönch',3.5,1390,.54,.22],
 ['Stiefel abputzen','6–7','Olaf und Mannschaft',6.6,1900,.56,.25],
 ['Aus dem Horn trinken','8','Jarl',4,1360,.74,.1],
 ['Am Tisch sitzen und essen','8–12','Mannschaft und Mönche',6,2080,.29,.32],
 ['Hocken und flüstern','9','Jarl, Tanjuro und Pirmin',5.4,1670,-.12,.42],
 ['Preisschild ankleben','10','Ette',4.2,1450,.32,.13],
 ['Teller hinstellen','12','Mönche',4.8,1640,.35,.32]
].map(([name,line,cast,duration,width,angle,pitch],id)=>({name,line,cast,duration,width,angle,pitch,id}))

const V=(...a)=>new T.Vector3(...a),pi=Math.PI,sin=Math.sin
function ease(t,a,b){const x=T.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x)}
const wood=0x894627,dark=0x482621,gold=0xf5b844,cream=0xffedc4,red=0xb72d35,skin=0xffbf89,steel=0x72829a
function add(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z)
function mesh(p,geo,color,x,y,z){
 return add(p,new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true,roughness:.72})),x,y,z)
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const cyl=(p,c,x,y,z,r,h,b=r)=>mesh(p,new T.CylinderGeometry(r,b,h,24),c,x,y,z)
function oval(p,c,x,y,z,w,h,d){
 const m=mesh(p,new T.SphereGeometry(1,16,12),c,x,y,z);m.scale.set(w,h,d);return m
}
function rod(p,c,a,b,r,r2=r){
 const d=V(...b).sub(V(...a)),m=cyl(p,c,0,0,0,r2,d.length(),r)
 m.position.copy(V(...a)).addScaledVector(d,.5)
 m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m
}
function local(name,i){
 const root=new T.Group(),monk=name==='Mönch',ette=name==='Ette',pirmin=name==='Pirmin'
 const coat=monk?0x805034:ette?0x26867e:pirmin?0x983542:name==='Tanjuro'?0x234775:[0x33637c,0x596c35,0x873944][i%3]
 const hair=ette?0x9c401e:name==='Tanjuro'?0x88868b:[0x61321d,0xbc6c25,0x45231a][i%3]
 const head=group(root,0,465,0),legs=[],arms=[]
 cyl(root,coat,0,270,0,90,241,111).scale.z=.8
 cyl(root,dark,0,228,0,108,27).scale.z=.82
 box(root,gold,0,228,89,42,27,9);box(root,dark,0,228,95,24,14,5)
 oval(head,skin,0,0,0,95,101,90)
 oval(head,hair,0,22,-36,101,92,77)
 oval(head,skin,0,-12,91,13,12,12)
 const lip=oval(head,dark,0,-37,84,17,4,5)
 for(const s of [-1,1]){
  oval(head,skin,s*94,0,0,13,25,17)
  oval(head,0x211c23,s*35,3,84,9,16,7);oval(head,0xffffff,s*35,10,90,3,4,2)
  oval(head,0xf0856e,s*58,-17,69,12,6,6)
  box(head,hair,s*34,30,82,35,6,6).rotation.z=s*.1
  const arm=group(root,s*106,354,0);arms.push(arm)
  oval(arm,coat,0,-18,0,39,47,45);cyl(arm,coat,0,-81,0,35,143,monk?49:33)
  cyl(arm,monk?cream:dark,0,-145,0,monk?50:35,17)
  oval(arm,skin,0,-178,0,32,38,34)
  const leg=group(root,s*51,180,0);legs.push(leg)
  cyl(leg,0x353244,0,-40,0,47,98,40)
  leg.knee=group(leg,0,-80,0);cyl(leg.knee,dark,0,-35,0,40,86,33)
  cyl(leg.knee,wood,0,-13,0,44,21)
  leg.foot=group(leg.knee,0,-72,0);oval(leg.foot,dark,0,0,21,41,31,66)
  if(ette)for(let k=0;k<6;k++)oval(head,hair,s*(85+6*sin(k*2)),8-30*k,24,23,26,23)
 }
 if(monk){
  cyl(head,hair,0,58,0,86,36,95);oval(head,skin,0,80,0,68,28,66)
  oval(root,0x563324,0,375,-30,129,53,98)
  box(root,gold,0,328,88,10,78,8);box(root,gold,0,341,88,48,10,8)
 }else if(ette){
  oval(head,hair,0,75,0,104,46,87);cyl(head,gold,0,62,0,103,10)
 }else{
  oval(head,hair,0,-73,34,81,66,54)
  oval(head,steel,0,59,0,110,86,109);cyl(head,gold,0,53,0,113,20)
  for(const s of [-1,1]){
   rod(head,cream,[s*89,76,0],[s*136,105,0],24,19)
   rod(head,cream,[s*136,105,0],[s*150,156,0],20,2)
  }
  if(pirmin)oval(head,red,0,151,0,20,33,66)
 }
 return {root,head,arms,legs,lip}
}
function actor(stage,name,x,z,yaw=0,i=0){
 const j=name==='Jarl',olaf=name==='Olaf'
 const f=j?ruler(T,'jarl',new T.MeshStandardMaterial({color:skin})):olaf?companion(T,'olaf'):local(name,i)
 const base=group(stage,x,0,z),scale=j?1.13:olaf?.94:1
 base.name=name;base.rotation.y=yaw;base.add(f.root);f.root.scale.setScalar(scale)
 f.pose?.(false);if(f.hammer)f.hammer.visible=false
 const hip=f.legs[0].position.y,torso=group(f.root,0,hip)
 for(const o of [...f.root.children])if(!f.legs.includes(o)&&o!==torso){torso.add(o);o.position.y-=hip}
 const hand=(i,x,y,z)=>{
  const arm=f.arms[i],to=V(x,y,z).divideScalar(scale).sub(torso.position).applyQuaternion(torso.quaternion.clone().invert()).sub(arm.position)
  const rest=j?V(i?6:-6,-133,19):olaf?V(0,-191,6):V(0,-178,0)
  arm.scale.y=to.length()/rest.length();rest.y*=arm.scale.y
  arm.quaternion.setFromUnitVectors(rest.normalize(),to.normalize())
 }
 return {...f,base,torso,hand,hip,scale}
}
function plate(p,x,y,z){
 const g=group(p,x,y,z)
 cyl(g,cream,0,7,0,111,14,82);cyl(g,0x35727a,0,14,0,110,4);cyl(g,cream,0,17,0,102,4)
 return g
}
function roast(p,x,y,z){
 const g=group(p,x,y,z)
 oval(g,0xad4618,0,44,0,93,61,64)
 for(const s of [-1,1]){
  oval(g,0xd46621,s*62,36,47,36,33,46)
  rod(g,cream,[s*71,37,66],[s*103,60,101],8)
  for(const d of [-1,1])oval(g,cream,s*103+d*6,60,101,9,10,9)
  oval(g,0x599635,s*109,9,0,36,9,24)
  oval(g,red,s*100,18,22,17,17,17)
 }
 return g
}
function table(g,w,h=255,z=275){
 box(g,wood,0,h-21,z,w,42,360)
 for(const s of [-1,1])for(const d of [-1,1])box(g,dark,s*(w/2-50),h/2-20,z+135*d,50,h-40,50)
 for(let i=-1;i<=1;i++)box(g,0xaa6235,0,h-2,z+i*120,w+6,5,116)
}
function mat(g){
 box(g,0x61301f,0,4,65,461,8,425)
 box(g,0xcd9041,0,9,65,435,4,399)
 for(let i=-9;i<=9;i++)box(g,0x93532b,0,12,65+i*20,404,4,8)
 for(const s of [-1,1])box(g,red,s*180,15,65,16,3,390)
}
// Time is local to the shot. Each pose also works when seeking backwards.
export function klosterSzene(id){
 const root=new T.Group(),clip=kloster[id],actors=[],ticks=[]
 function cast(...args){const f=actor(root,...args);actors.push(f);return f}
 const shadow=(p,w,d)=>oval(p,0x382a2a,0,0,0,w,3,d)
 if(id===0){
  for(let i=0;i<4;i++){
   const f=cast(i?'Mannschaft':'Jarl',0,i*56-90,1.05,i)
   ticks.push(t=>{
    const stop=1.12+i*.31,u=pi*ease(t,stop-.12,stop+.34),hit=sin(u),run=1-ease(t,stop-.42,stop)
    const bump=i<3?sin(pi*ease(t,stop+.22,stop+.69)):0
    f.base.position.x=496-i*262-460*Math.max(0,stop-t)**1.25+65*hit+39*bump
    f.torso.rotation.x=-.38*hit+.24*bump+.12*run
    f.head.rotation.y=-.83*ease(t,stop+.55,stop+1.1)
    f.legs.forEach((leg,k)=>{
     const stride=(k?1:-1)*sin(13*t-i)*run
     leg.rotation.x=.72*stride-(k?.51:-.24)*hit
     leg.knee.rotation.x=.7*Math.max(0,-stride)
     f.arms[k].rotation.x=-stride-(i?1.38:.96)*hit-.6*bump
     f.arms[k].rotation.z=(k?1:-1)*(.18+.64*hit)
    })
   })
  }
 }else if(id===1){
  const f=cast('Mönch',0,-90),tray=group(f.base)
  box(tray,dark,0,0,0,424,19,259)
  for(const s of [-1,1]){
   box(tray,gold,0,12,s*126,426,12,8)
   box(tray,wood,s*206,11,0,12,20,250)
  }
  plate(tray,0,11,0).scale.set(1.59,1,.99);roast(tray,0,37,0).scale.setScalar(1.19)
  ticks.push(t=>{
   const u=ease(t,.25,1.85),nod=sin(pi*ease(t,1.5,2.52))
   f.torso.rotation.x=.28*u;f.head.rotation.x=-.28*u+.25*nod
   tray.position.set(0,209+80*u+24*sin(pi*u),216+85*u)
   for(let i=0;i<2;i++)f.hand(i,i?164:-164,tray.position.y-23,tray.position.z-84)
  })
 }else if(id===2){
  for(let i=0;i<3;i++){
   const f=cast(i?'Mannschaft':'Olaf',(i-1)*487,0,0,i)
   mat(f.base);f.base.position.y=15
   ticks.push((t,line)=>{
    const start=i?3.2+(i-1)*.39:0,local=t-start
    f.base.visible=!line||(line===6?i===0:i>0)
    f.base.position.x=line===6?0:line===7?(i-1.5)*497:(i-1)*487
    const w=ease(local,0,.32)-ease(local,2.69,3.04)
    f.head.rotation.x=.38*w;f.torso.rotation.x=.15*w
    const sway=sin(4*pi*T.MathUtils.clamp((local-.12)/2.7,0,1))
    f.torso.position.x=21*sway
    f.torso.rotation.z=.13*sway
    f.legs.forEach((leg,k)=>{
     const phase=(local-.12-k*1.35)/1.35,u=T.MathUtils.clamp(phase,0,1)
     const a=sin(pi*u),step=sin(4*pi*u)
     const z=a*(36+47*step),lift=a*(8+7*Math.cos(4*pi*u))
     const h=-leg.knee.position.y,b=-leg.foot.position.y
     const y=Math.sqrt((h+b)**2-z*z)-lift
     leg.position.y=f.hip-(h+b-Math.sqrt((h+b)**2-z*z))
     const knee=Math.acos(T.MathUtils.clamp((y*y+z*z-h*h-b*b)/(2*h*b),-1,1))
     leg.rotation.x=-Math.atan2(z,y)-Math.atan2(b*sin(knee),h+b*Math.cos(knee))
     leg.knee.rotation.x=knee;leg.foot.rotation.x=-leg.rotation.x-knee
     f.arms[k].rotation.set(.3*a*step,0,(k?1:-1)*(.12+.38*w))
    })
   })
  }
 }else if(id===3){
  const f=cast('Jarl',0,0),horn=group(f.base)
  const path=[[0,0,0,54],[18,-88,18,45],[57,-156,36,32],[114,-190,54,18],[178,-182,54,3]]
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   rod(horn,i===4?gold:cream,a.slice(0,3),b.slice(0,3),a[3],b[3])
  }
  cyl(horn,gold,0,0,0,59,17);cyl(horn,dark,0,9,0,49,2)
  rod(horn,gold,[50,-144,33],[61,-159,37],36)
  ticks.push(t=>{
   const u=ease(t,.26,1.55)-ease(t,2.62,3.84),sip=sin(14*t)*ease(t,1.55,1.7)*ease(t,2.62,2.49)
   f.head.rotation.x=-.36*u-.04*sip
   horn.position.set(185-174*u,310+143*u+4*sip,144-47*u+98*sin(pi*u))
   horn.rotation.set(-1.83*u-.05*sip,0,.15+.14*u)
   f.hand(1,...V(24,-87,18).applyEuler(horn.rotation).add(horn.position).toArray())
  })
 }else if(id===4){
  table(root,1580,245,130)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*376,f=cast(i%2?'Mönch':'Mannschaft',x,-165,0,i)
   const chair=group(f.base)
   box(chair,wood,0,97,0,292,32,226)
   for(const s of [-1,1]){
    box(chair,dark,s*115,208,-98,26,416,30)
    box(chair,dark,s*115,42,90,26,84,30)
   }
   for(const y of [228,312,391])box(chair,wood,0,y,-98,251,43,22)
   f.torso.position.y=150
   for(const leg of f.legs){leg.position.y=150;leg.rotation.x=-pi/2;leg.knee.rotation.x=pi/2}
   plate(root,x,246,86);roast(root,x,266,82).scale.setScalar(.66)
   const food=group(f.base)
   oval(food,0xc35318,0,0,0,27,22,27);rod(food,cream,[0,0,0],[34,-16,0],7)
   ticks.push(t=>{
    const u=(t*.44+i*.24)%1,bite=ease(u,.12,.43)-ease(u,.61,.92)
    f.torso.rotation.x=.26-.18*bite
    f.head.rotation.x=.08+.08*sin(24*t)*bite
    f.hand(0,-128,273,183)
    food.position.set(70-56*bite,311+88*bite+33*sin(pi*bite),237-116*bite)
    f.hand(1,food.position.x+44,food.position.y-15,food.position.z)
    food.scale.setScalar(1-.43*ease(u,.48,.56)+.43*ease(u,.91,.99))
   })
  }
 }else if(id===5){
  table(root,1310,272,236)
  box(root,cream,0,275,236,1320,9,375)
  box(root,cream,0,192,422,1320,168,10)
  for(const y of [127,144])box(root,red,0,y,428,1320,7,3)
  for(let i=-9;i<=9;i++)box(root,red,i*66,183,428,21,21,4).rotation.z=pi/4
  const heart=group(root,10,285,270)
  heart.rotation.x=-pi/2
  const shape=new T.Shape()
  shape.moveTo(0,-99);shape.bezierCurveTo(-210,46,-65,127,0,61);shape.bezierCurveTo(65,127,210,46,0,-99)
  mesh(heart,new T.ExtrudeGeometry(shape,{depth:17,bevelSize:4,bevelThickness:4}),0x9a401d,0,0,0)
  for(const v of shape.getSpacedPoints(32))oval(heart,cream,v.x*.87,v.y*.87,22,6,6,5)
  for(const s of [-1,1])oval(heart,red,s*13,1,24,17,29,4).rotation.z=-s*.64
  const knife=group(root,207,289,241);knife.rotation.y=-.6
  box(knife,dark,0,0,67,26,17,89);box(knife,0xcbd6de,0,0,-49,39,9,152)
  for(const [i,name] of ['Tanjuro','Jarl','Pirmin'].entries()){
   const f=cast(name,(i-1)*359,-111+85*Math.abs(i-1),(1-i)*.85,i)
   ticks.push(t=>{
    const w=ease(t,0,.81),say=ease(t,i*1.35+.81,i*1.35+1)-ease(t,i*1.35+1.94,i*1.35+2.18)
    const nod=sin(22*t)*say
    f.torso.position.y=f.hip*(1-.34*w)
    f.torso.rotation.x=.18*w+.08*say
    f.head.rotation.set(-.32*w+.056*nod,i===1?.59*sin(t*1.5):.21*(1-i),0)
    if(f.lip)f.lip.scale.y=4+3*nod
    f.legs.forEach((leg,k)=>{
     leg.position.y=f.torso.position.y;leg.rotation.x=-.96*w;leg.knee.rotation.x=1.86*w;leg.foot.rotation.x=-.9*w
     f.arms[k].rotation.set(-.72*w,0,k?.15:-.15)
    })
    const side=i===2?-1:1
    f.hand(side>0?1:0,side*(146-78*say),211+142*say,146-6*say)
   })
  }
 }else if(id===6){
  const f=cast('Ette',-188,0,.62),stand=group(root,172,111,125)
  cyl(stand,dark,0,-55,0,120,112,151)
  cyl(stand,gold,0,17,0,97,34,132);cyl(stand,gold,0,181,0,21,315,38)
  for(const y of [65,216,289])oval(stand,gold,0,y,0,44,32,44)
  for(const s of [-1,0,1]){
   const h=s?305:379,x=s*122
   if(s){
    rod(stand,gold,[0,172,0],[x,228,0],14)
    cyl(stand,gold,x,264,0,15,85)
   }
   cyl(stand,gold,x,h,0,40,32,21);cyl(stand,cream,x,h+57,0,22,93)
   cyl(stand,dark,x,h+111,0,3,18)
  }
  const tag=group(root)
  box(tag,0xce9049,0,0,0,151,98,10);box(tag,0xffedbb,0,0,6,139,86,5)
  ticks.push(t=>{
   const u=ease(t,.35,1.98),release=ease(t,2.69,3.54),press=sin(pi*ease(t,2,2.69))
   f.base.position.x=-188+88*(u-release)
   f.torso.rotation.x=.24*(u-release)
   f.head.rotation.y=.27*u
   tag.position.set(-103+275*u,253+69*u+55*sin(pi*u),202-22*u+63*sin(pi*u))
   tag.rotation.z=-.29*(1-u)
   const pos=V(-62+33*press,0,18).applyEuler(tag.rotation).add(tag.position).sub(f.base.position).applyAxisAngle(V(0,1,0),-.62)
   f.hand(1,...pos.lerp(V(121,179,29),release).toArray())
  })
 }else{
  table(root,1210,244,149)
  for(let i=0;i<2;i++){
   const f=cast('Mönch',i?278:-278,-119,0,i)
   const stack=group(f.base,-94,282,172)
   for(let j=0;j<5;j++)plate(stack,0,j*15,0).scale.setScalar(.85)
   f.hand(0,-95,269,155)
   const dish=plate(f.base,0,0,0)
   ticks.push(t=>{
    const u=ease(t,.22+i*.68,2.49+i*.68),h=ease(u,0,.28)-ease(u,.66,1)
    const release=ease(t,2.57+i*.68,3.67+i*.68)
    f.torso.rotation.x=.31*(u-release)
    f.head.rotation.set(.26,-.36+.7*u,0)
    dish.position.set(-94+195*u,357-110*ease(u,.52,1)+48*h,172+130*u)
    dish.scale.setScalar(.85)
    f.hand(1, dish.position.x+72+23*release,dish.position.y+7+26*release,dish.position.z-35-185*release)
   })
  }
 }
 for(const f of actors)shadow(f.base,163,96)
 return {root,actors,clip,seek(seconds,line=0){
  const t=T.MathUtils.clamp(seconds+(id===2&&line===7?3.2:0),0,clip.duration)
  ticks.forEach(fn=>fn(t,line))
 }}
}

