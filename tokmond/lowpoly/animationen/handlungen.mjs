import {T} from './umgebung.mjs'

export const actions=[
 {name:'Leiter klettern',duration:5.6,action:'ladder'},
 {name:'Schlüssel drehen',duration:3.6,action:'key'},
 {name:'Hocken und mit Zollstock messen',duration:5.2,action:'rule'},
 {name:'Stiefel ausleeren',duration:4.4,action:'boot'}
]
export const instadActions=[
 {name:'Anklopfen',duration:3.2,action:'knock'},
 {name:'Münzen zählen',duration:4.8,action:'coins'},
 {name:'Pergament halten',duration:4,action:'scroll'},
 {name:'Tür einen Spalt öffnen',duration:4.4,action:'door'}
]
const pi=Math.PI
function ease(t,a,b){
 const x=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return x*x*(3-2*x)
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group()
 parent.add(g)
 g.position.set(x,y,z)
 return g
}
function mesh(g,geometry,color,x,y,z){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,flatShading:true}))
 g.add(m)
 m.position.set(x,y,z)
 return m
}
const box=(g,c,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
const gold=0xffb529,iron=0x354153,wood=0x995329
function build(f,action,L){
 const g=group(f.root)
 g.scale.setScalar(L)
 const tool=group(g)
 const parts=[]
 if(action==='door'||action==='knock'){
  const height=f.hammer?3.28:4.36
  const width=2.16
  tool.position.set(-width/2,0,action==='door'?1.19:1.205)
  for(const x of [-1.17,1.17])box(g,0x522f24,x,height/2,tool.position.z,.16,height,.2)
  box(g,wood,0,height,tool.position.z,2.52,.17,.23)
  for(let i=0;i<6;i++)box(tool,i%2?0xa35b30:0x884323,.18+i*.36,height/2,0,.35,height-.05,.1)
  for(const y of [.37,height-.43]){
   box(tool,iron,.46,y,-.072,1,.13,.06)
   for(const x of [.09,.47,.86])box(tool,gold,x,y,-.112,.045,.045,.03)
  }
  const knob=group(tool,width/2+f.arms[1].position.x/L,(f.hammer?1.7:2.13)-(action==="knock"?.34:0),-.17)
  box(knob,iron,0,0,.093,.25,.49,.05)
  mesh(knob,new T.SphereGeometry(.11,12,8),gold,0,0,0)
 }else if(action==='coins'){
  for(let i=0;i<5;i++){
   const coin=group(g)
   parts.push(coin)
   mesh(coin,new T.CylinderGeometry(.151,.151,.064,20),0xffbd19,0,0,0)
   mesh(coin,new T.CylinderGeometry(.112,.112,.07,20),0xffeb78,0,0,0)
   box(coin,wood,0,.038,0,.027,.01,.134)
  }
 }else if(action==='scroll'){
  const paper=0xffdf9a
  box(tool,paper,0,0,0,1.4,1.06,.027)
  for(const y of [-.54,.54]){
   mesh(tool,new T.CylinderGeometry(.071,.071,1.51,16),paper,0,y,0).rotation.z=pi/2
   for(const x of [-.76,.76])mesh(tool,new T.SphereGeometry(.076,10,8),wood,x,y,0)
  }
  for(const z of [-.02,.02]){
   for(let i=0;i<6;i++){
    const width=[.61,.94,.88,.97,.72,.48][i]
    box(tool,0x794929,i?-.48+width/2:0,.35-i*.11,z,width,i?.017:.04,.01)
   }
   mesh(tool,new T.CylinderGeometry(.119,.119,.03,14),0xb0221b,.38,-.31,z).rotation.x=pi/2
   box(tool,gold,.38,-.31,2*z,.08,.08,.01).rotation.z=pi/4
  }
 }else if(action==='ladder'){
  const width=f.arms[1].position.x/L+.21
  const top=(f.arms[1].position.y+f.legs[0].rest.y)/L+2.46
  for(const s of [-1,1])box(g,wood,s*width,top/2,.95,.12,top,.14)
  for(let y=.04;y<top;y+=.43){
   box(g,0xe3a45a,0,y,.95,width*2,.08,.14)
   for(const s of [-1,1])box(g,iron,s*width,y,1.03,.05,.05,.02)
  }
 }else if(action==='key'){
  mesh(tool,new T.TorusGeometry(.23,.055,8,24),gold,0,0,.03).rotation.y=pi/3
  box(tool,gold,0,0,.58,.087,.09,.78)
  for(const z of [.74,.89])box(tool,gold,0,-.09,z,.08,.18,.075)
  const lock=group(g)
  const core=group(lock)
  parts.push(lock,core)
  box(lock,iron,0,0,0,.52,.71,.13)
  for(const s of [-1,1])for(const j of [-1,1])box(lock,gold,.19*s,.28*j,0,.05,.05,.16)
  mesh(core,new T.CylinderGeometry(.17,.17,.22,20),0xb77730,0,0,0).rotation.x=pi/2
  box(core,0x211c23,0,0,0,.085,.23,.23)
 }else if(action==='rule'){
  for(let j=0;j<3;j++){
   const link=group(j?parts[j-1]:tool,j?-.67:0,0,.041)
   parts.push(link)
   box(link,j===1?0xffbe28:0xffdf66,-.335,0,0,.73,.11,.035)
   for(let i=1;i<10;i++){
    const h=i===5?.08:.045
    for(const z of [-.02,.02])box(link,iron,-i*.067,.055-h/2,z,.012,h,.01)
   }
   box(link,0xc84224,0,0,0,.06,.09,.044)
  }
 }else{
  const leather=0x9e4424
  mesh(tool,new T.CylinderGeometry(.235,.19,.62,12,1,true),leather,0,0,0).material.side=T.DoubleSide
  mesh(tool,new T.CylinderGeometry(.25,.25,.12,12,1,true),0xd77a37,0,.27,0).material.side=T.DoubleSide
  mesh(tool,new T.CylinderGeometry(.227,.227,.01,12),0x301c19,0,.28,0)
  box(tool,leather,.118,-.32,0,.61,.26,.38)
  mesh(tool,new T.SphereGeometry(.2,12,8),leather,.39,-.34,0).scale.y=.61
  box(tool,0x30252a,.18,-.46,0,.78,.08,.43)
  box(tool,gold,0,-.14,.20,.16,.12,.04)
  for(let i=0;i<32;i++)parts.push(mesh(g,new T.SphereGeometry(.047,7,5),0x42caff,0,0,0))
 }
 return {g,tool,parts}
}

export function animateAction(f,action,t,move,pose){
 const robot=!!f.antenna,L=robot?107:f.hammer?191:133
 if(action==='slowTurn'){
  const turn=ease(t,.06,.55)-ease(t,.71,.99)
  f.head.rotation.set(.046*Math.sin(pi*turn),-1.22*turn,0)
  f.antenna.rotation.z=.085*Math.sin(2*pi*turn)
  return
 }
 if(tokmondActions.some(c=>c.action===action))return moon(f,action,t,move,pose,L)
 const w=ease(t,0,.19)*ease(t,1,.81)
 const reach=ease(t,.06,.26)*ease(t,.94,.76)
 const motion={lean:0,dip:0,rise:0,feet:[0,0]}
 const angles=[.18*w,1.32*reach]
 const opening=ease(t,.27,.54)*ease(t,.85,.7)
 const count=(t-.18)/.132
 const beat=Math.sin(pi*Math.max(0,Math.min(5,count)))**2
 let spread=.14
 let gaze=.28*reach,yaw=.32*reach
 if(action==='knock'){
  const tap=[.29,.43,.57].reduce((v,a)=>v+ease(t,a-.05,a)*ease(t,a+.085,a+.016),0)
  angles[1]=(2.12-.49*tap)*ease(t,.02,.22)*ease(t,.87,.67)
  motion.lean=.102*tap-.11*ease(t,.1,.22)*ease(t,.75,.66)*(1-tap)
  gaze=-.08*w
  yaw=.18*w
  spread=0
 }else if(action==='door'){
  angles[1]=(1.31+.25*opening)*ease(t,.04,.24)*ease(t,.99,.86)
  motion.lean=.25*opening
  motion.side=-.035*opening
  yaw=.26*w+.28*opening
  gaze=.2*reach-.27*opening
  spread=-.08*opening
 }else if(action==='coins'){
  angles[0]=1.16*reach+.12*beat
  angles[1]=1.06*reach+.21*beat
  spread=-.23-.13*beat
  gaze=.43*reach+.07*beat
  yaw=.25*reach*Math.cos(2*pi*count)
 }else if(action==='scroll'){
  angles.fill((1.19+.023*Math.sin(t*15))*reach)
  spread=0
  gaze=reach*(.21+.17*ease(t,.26,.7))
  yaw=.15*reach*Math.sin(t*21)
 }else if(action==='ladder'){
  const n=3*ease(t,.04,.48)*ease(t,.96,.52)
  motion.rise=L*.43*n-(robot?0:L*.16*w)
  motion.footZ=(robot?.24:.51)*L*w
  gaze=-.31*w
  yaw=0
  for(let i=0;i<2;i++){
   const step=Math.floor(n),u=n-step,first=step%2===i
   motion.feet[i]=.43*L*(step+(first?ease(u,0,.56):ease(u,.44,1)))
   angles[i]=w*(1.79+(first?-1:1)*.28*Math.cos(pi*u))
  }
 }else if(action==='rule'){
  motion.dip=.55*w
  motion.lean=.39*w
  angles[0]=1.34*reach
  angles[1]=1.34*reach
  gaze=.42*w
  yaw=-.33*Math.sin(pi*ease(t,.32,.72))
 }else if(action==='boot'){
  motion.lean=.12*reach
  angles[1]+=.09*Math.sin(52*t)*ease(t,.36,.44)*ease(t,.72,.64)
  angles[0]=.53*reach
 }
 move(f,()=>0,0,1,t,pose,motion)
 f.pose?.(false)
 if(f.hammer)f.hammer.visible=false
 f.head.rotation.set(gaze,yaw,0)
 f.arms.forEach((arm,i)=>arm.rotation.set(-angles[i],0,(i?1:-1)*(action==='ladder'?.21:action==='rule'?-.07:spread)*w))
 const cache=f.actionTools??={}
 const {g,tool,parts}=cache[action]??=build(f,action,L)
 g.visible=true
 if(f.item){f.hiddenItem=f.item;f.item.visible=false}
 if(action==='door'||action==='knock'){
  tool.rotation.y=action==='door'?-.146*opening:0
  return
 }
 if(action==='ladder')return
 const arm=f.arms[1]
 const hand=new T.Vector3(L===133?6:0,-L,L===133?19:L===191?6:0)
 tool.position.copy(hand.clone().applyEuler(arm.rotation).add(arm.position).applyEuler(f.pelvis.rotation).add(f.pelvis.position)).divideScalar(L)
 if(action==='coins'||action==='scroll'){
  const left=f.arms[0]
  hand.x*=-1
  const other=hand.applyEuler(left.rotation).add(left.position).applyEuler(f.pelvis.rotation).add(f.pelvis.position).divideScalar(L)
  if(action==='scroll'){
   tool.scale.x=(tool.position.x-other.x)/1.4
   tool.position.lerp(other,.5)
   tool.position.z+=.08
   tool.rotation.x=-.83+.61*reach
  }else{
   parts.forEach((coin,i)=>{
    const u=ease(count-i,.23,.79)
    coin.position.copy(tool.position).lerp(other,u)
    coin.position.y+=.19+.066*((4-i)*(1-u)+i*u)+.24*Math.sin(pi*u)
    coin.rotation.z=pi*2*u
    coin.rotation.x=.18
   })
  }
 }else if(action==='key'){
  const twist=ease(t,.33,.5)*ease(t,.78,.67)
  tool.rotation.z=-pi*.5*twist
  tool.position.z+=.14*ease(t,.23,.31)*ease(t,.87,.79)
  const lock=parts[0]
  const grip=hand
  lock.position.copy(grip.applyEuler(new T.Euler(-1.32,0,.14)).add(arm.position).add(f.pelvis.position)).divideScalar(L)
  lock.position.z+=1.02
  parts[1].rotation.z=tool.rotation.z
 }else if(action==='rule'){
  parts[1].rotation.z=pi*(1-ease(t,.21,.39)*ease(t,.85,.7))
  parts[2].rotation.z=-pi*(1-ease(t,.34,.49)*ease(t,.72,.61))
 }else{
  const tilt=ease(t,.22,.41)*ease(t,.82,.68)
  tool.position.x+=.23
  tool.rotation.z=-2.79*tilt+.09*Math.sin(52*t)*tilt
  parts.forEach((drop,i)=>{
   const start=.365+i*.009,age=(t-start)*4.4
   const x=.23+.17*Math.sin(i*31)
   drop.position.set(tool.position.x+x+age*.42,tool.position.y-.28-1.6*age-6*age*age,tool.position.z+.12*Math.cos(i*17))
   drop.visible=age>=0&&drop.position.y>.02
   drop.scale.y=1.6+age
  })
 }
}



export const tokmondActions=[
 ['Zeigen',2.4,'point'],['Nicken',2,'nod'],['Winken',2.8,'wave'],
 ['Drehen',3.2,'spin'],['Hüpfen',2.4,'jump'],['Einsinken',4,'sink'],
 ['Schaufeln',4,'dig'],['Rutschen',3.2,'slide'],['Plan hochhalten',3.6,'plan'],
 ['Knopf drücken',2.8,'button'],['Tuch wegziehen',4,'cloth'],
 ['Schaufel hinter dem Rücken verstecken',3.6,'hideShovel',0],
 ['Kopf langsam drehen',4.8,'slowTurn',1]
].map(([name,duration,action,role])=>({name,duration,action,role}))

function moonProps(f,action,L){
 const g=group(f.root),tool=group(g),parts=[]
 g.scale.setScalar(L)
 const cyan=0x65f4ff,orange=0xff6419,stone=0x7e889f
 if(action==='jump'||action==='slide'){
  const shadow=mesh(g,new T.CircleGeometry(1,32),0x0b141f,0,.002,0)
  shadow.rotation.x=-pi/2
  shadow.material.transparent=true
  shadow.material.depthWrite=false
  shadow.scale.set(f.antenna?1.54:.95,.76,1)
  shadow.material.side=T.DoubleSide
 }
 if(action==='plan'){
  box(tool,0x114f90,0,0,0,1.96,1.24,.045)
  for(const s of [-1,1]){
   box(tool,cyan,0,s*.57,.026,1.86,.017,.01)
   box(tool,cyan,s*.92,0,.026,.017,1.14,.01)
   box(tool,0xf4f3df,s*.985,0,0,.06,1.29,.08)
  }
  for(let i=-4;i<=4;i++)box(tool,0x367db3,.2*i,0,.024,.009,1.1,.005)
  for(let i=-2;i<=2;i++)box(tool,0x367db3,0,.2*i,.024,1.8,.009,.005)
  for(const [x,y,r] of [[-.48,-.09,.26],[.46,.17,.19],[.48,-.31,.1]]){
   mesh(tool,new T.TorusGeometry(r,.024,6,24),cyan,x,y,.045)
   box(tool,gold,x,y,.05,.083,.083,.025)
  }
  box(tool,cyan,-.02,.04,.05,.48,.035,.02).rotation.z=.28
  box(tool,cyan,.47,-.12,.05,.035,.15,.02)
 }else if(action==='button'){
  const h=f.antenna?1.77:2.55
  g.position.set(f.arms[1].position.x,h*L,1.32*L)
  box(g,iron,0,-h/2,.12,.17,h,.19)
  box(g,stone,0,-h+.055,.12,.7,.11,.62)
  box(g,iron,0,0,.06,.65,.82,.22)
  box(g,stone,0,0,-.06,.55,.72,.05)
  mesh(tool,new T.CylinderGeometry(.187,.187,.18,18),0xee3723,0,0,-.16).rotation.x=pi/2
  parts.push(box(g,0xff4311,0,.28,-.091,.32,.067,.028))
 }else if(action==='dig'||action==='hideShovel'){
  box(tool,wood,0,-.43,0,.081,1.98,.081)
  mesh(tool,new T.TorusGeometry(.166,.04,6,14),orange,0,.7,0)
  box(tool,stone,0,-1.56,0,.58,.58,.08)
  box(tool,iron,0,-1.84,0,.58,.05,.1)
  for(const s of [-1,1])box(tool,iron,s*.275,-1.52,.055,.04,.5,.13)
  if(action==='dig')for(let i=0;i<16;i++)parts.push(mesh(g,new T.DodecahedronGeometry(.06+i%3*.02),stone,0,0,0))
 }else if(action==='sink'||action==='slide'){
  for(let i=0;i<28;i++)parts.push(mesh(g,new T.DodecahedronGeometry(.1+.033*(i%4)),i%2?stone:0xbec5ce,0,0,0))
 }else if(action==='cloth'){
  const h=f.antenna?1.19:1.9
  const stand=group(g,f.antenna?.88:.54,0,-.36)
  box(stand,iron,0,h/2,1.38,.54,h,.52)
  for(const y of [.07,h])box(stand,stone,0,y,1.38,1.06,.14,1.02)
  mesh(stand,new T.OctahedronGeometry(.39),cyan,0,h+.5,1.38).scale.y=1.28
  const fabric=mesh(tool,new T.PlaneGeometry(1,1,32,14),0xd52b36,0,0,0)
  fabric.material.side=T.DoubleSide
  fabric.frustumCulled=false
  parts.push(fabric)
 }
 return {g,tool,parts}
}

function moon(f,action,t,move,pose,L){
 const robot=!!f.antenna,w=ease(t,0,.21)*ease(t,1,.79)
 const motion={feet:[0,0],rise:0}
 let pitch=0,yaw=0,left=.12*w,right=left,spread=.14*w,offset=0,turn=0
 const open=ease(t,.22,.59)
 const sink=ease(t,.11,.63)*ease(t,.97,.74)
 const scoop=(2*t)%1
 const dig=ease(scoop,0,.34)*ease(scoop,.67,.36)
 const toss=ease(scoop,.38,.68)*ease(scoop,1,.78)
 const press=ease(t,.33,.46)*ease(t,.71,.58)
 switch(action){
  case 'hideShovel':{
   const hide=ease(t,.17,.52), sweep=Math.sin(pi*hide)
   right=.82-2.53*hide
   spread=.36+.68*sweep-.68*ease(t,.41,.53)
   left=.12+.35*sweep
   motion.lean=.14*sweep
   yaw=-.48*ease(t,.02,.19)+.48*ease(t,.48,.69)
   pitch=-.08*hide
   break
  }
  case 'point':
   right=1.57*w; yaw=.49*w; motion.turn=.14*w; pitch=-.08*w; break
  case 'nod':
   pitch=w*(.12-.33*Math.cos(t*5*pi)); motion.lean=.14*pitch; break
  case 'wave':
   right=2.78*w; spread=(.42+.37*Math.sin(7*pi*t))*w; yaw=.16*w; break
  case 'spin':
   turn=2*pi*ease(t,.08,.92); yaw=.39*Math.sin(2*pi*t); spread=.68*w; break
  case 'jump':{
   const u=Math.max(0,Math.min(1,(t-.23)/.5))
   const air=4*u*(1-u)
   motion.dip=.23*(ease(t,0,.16)*ease(t,.23,.16)+ease(t,.73,.8)*ease(t,1,.8))
   motion.rise=.88*L*air
   motion.feet.fill(motion.rise)
   spread=.15+1.23*air; left=right=1.09*air-.48*motion.dip; pitch=-.23*air
   break
  }
  case 'sink':
   motion.rise=-f.legs[0].position.y*.84*sink
   spread=sink*(1.15+.29*Math.sin(t*35)); pitch=.46*sink; yaw=.34*sink*Math.sin(t*17)
   left=right=.64*sink
   break
  case 'slide':
   offset=L*1.22*(ease(t,.04,.44)-ease(t,.58,.98))
   motion.lean=-.24*Math.sin(t*2*pi)*w
   spread=w*(1.14+.24*Math.sin(t*18)); pitch=.23*w
   break
  case 'dig':
   motion.dip=.34*dig; motion.lean=.39*dig
   left=.73+.52*dig; right=1.08+.31*dig+.57*toss; pitch=.41*dig-.19*toss
   break
  case 'plan':
   left=right=.31+(robot?1.19:.95)*w; spread=(robot?-.21:.38); pitch=-.13*w; break
  case 'button':
   right=(1.34+.076*press)*w; spread=0; motion.lean=.18*press; yaw=.31*w; pitch=.18*w; break
  case 'cloth':
   right=1.89+.74*Math.sin(pi*open)-1.25*open
   spread=(robot?-.29:-.055)*(1-open)+1.15*open; yaw=.36*open; pitch=.17*open
 }
 move(f,()=>0,0,1,t,pose,motion)
 f.pose?.(false)
 f.head.rotation.set(pitch,yaw,0)
 if(robot)f.antenna.rotation.z=.19*Math.sin(18*t)*w
 f.arms[0].rotation.set(-left,0,['wave','cloth','hideShovel'].includes(action)?-.12:-spread)
 f.arms[1].rotation.set(-right,0,spread)
 if(action==='spin'||action==='slide'){
  for(const part of [f.pelvis,...f.legs]){
   part.position.applyAxisAngle(new T.Vector3(0,1,0),turn)
   part.position.z+=offset
   part.rotateOnWorldAxis(new T.Vector3(0,1,0),turn)
  }
 }
 if(action==='sink')for(const leg of f.legs){
  leg.scale.y=1-.84*sink
  leg.position.y=leg.rest.y*leg.scale.y
 }
 if(f.item){f.hiddenItem=f.item;f.item.visible=false}
 if(['point','nod','wave','spin'].includes(action))return
 const cache=f.actionTools??={}
 const {g,tool,parts}=cache[action]??=moonProps(f,action,L)
 g.visible=true
 if(action==='jump'||action==='slide'){
  const shadow=g.children[1]
  shadow.position.z=offset/L
  shadow.material.opacity=.62-.42*motion.rise/L
  shadow.rotation.x=-pi/2+.11
  if(action==='jump')return
 }
 function grip(i){
  const arm=f.arms[i]
  return new T.Vector3(robot?0:i?6:-6,-L,robot?0:19).applyEuler(arm.rotation).add(arm.position).applyEuler(f.pelvis.rotation).add(f.pelvis.position).divideScalar(L)
 }
 const hand=grip(1)
 if(action==='plan'){
  tool.position.copy(hand).lerp(grip(0),.5)
  tool.position.z+=.13
  tool.rotation.x=-.96*(1-w)
 }else if(action==='button'){
  tool.position.z=.117*press
  parts[0].material.color.setHex(t>.45&&t<.91?0x24ff86:0xff4311)
 }else if(action==='hideShovel'){
  const hide=ease(t,.17,.52)
  tool.position.copy(hand)
  tool.rotation.set(-.32*(1-hide),0,.29-.43*hide)
  tool.scale.setScalar(.91)
 }else if(action==='dig'){
  tool.position.copy(hand)
  tool.rotation.x=-.38-1.08*toss
  tool.scale.y=robot?.59:.95
  parts.forEach((stone,i)=>{
   const age=(scoop-.59-i*.004)*2
   stone.visible=age>=0&&age<.67
   stone.position.set(hand.x+.21*Math.sin(i*37),hand.y-.26+(1.7+i%4*.22)*age-8*age*age,hand.z+1.65*tool.scale.y+age*(1.3+i%3*.6))
   if(stone.position.y<0)stone.visible=false
  })
 }else if(action==='cloth'){
  const geo=parts[0].geometry,pos=geo.attributes.position
  for(let j=0;j<=14;j++)for(let i=0;i<=32;i++){
   const v=j/14,a=i*pi/16,r=.09+.74*Math.sin(v*pi*.53)+.035*Math.cos(8*a)
   const pull=ease(t,.22+.13*v,.59+.14*v)
   const x=(robot?.88:.54)+r*Math.cos(a),y=(robot?1.19:1.9)+1.08-v*1.26,z=1.02+r*Math.sin(a)
   pos.setXYZ(j*33+i,x*(1-pull)+(hand.x+.42*r*Math.cos(a))*pull,y*(1-pull)+(hand.y-v*1.28)*pull,z*(1-pull)+(hand.z+.53*r*Math.sin(a))*pull)
  }
  pos.needsUpdate=true
  geo.computeVertexNormals()
 }else{
  parts.forEach((stone,i)=>{
   const a=i*2.4,r=robot?1.47:.92
   if(action==='sink'){
    stone.position.set(r*Math.cos(a),.04+.21*sink*(1+Math.sin(23*t+i)),r*Math.sin(a))
    stone.scale.setScalar(sink*1.35)
   }else{
    const u=(t*5+i*.23)%1
    stone.position.set(Math.sin(a)*.67,.43*u*(1-u),offset/L-Math.sign(.5-t)*u*1.23)
    stone.scale.setScalar((1-u)*Math.abs(Math.sin(t*2*pi))*.71)
   }
  })
 }
}

