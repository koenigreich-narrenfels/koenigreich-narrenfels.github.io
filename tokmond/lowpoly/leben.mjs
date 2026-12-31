// Town life for the live pages: new rulers, new residents, daily walks and encounters (NF-GOLIVE-03).
// Positions are flat town coordinates; Tokmond bends them in the shader like everything else.
import {companion,crowd} from './crew.mjs'
import {ruler} from './rulers.mjs'
import {cities,gesture,resetBody} from './animationen/gesten.mjs'   // copy of Filmbibliothek/animationen, never edit it here
import {paths} from './routes.mjs'
import {encounters,interact} from './social.mjs'
import {gespraech} from './gespraeche.mjs'
import {wardrobeParts,wardrobeLook} from './wardrobe.mjs'
import {hairParts,hairStyleFor} from './hair.mjs'
import {stadtFigur} from '../koenigreich-bilder/figur/stadtfigur.mjs'
import {lookLesen} from '../koenigreich-bilder/figur/look.mjs'

const SCALE=.85, NEAR_ZOOM=2.2, TAG_ZOOM=6
// Residents with a look code wear the designer figure: coarse for everybody, the full one for up to FEIN_MAX people near the camera.
// Measured 2026-12-31 with 104 of them: unbaked figures cost 40 % of the frame rate, these 10 %; building one takes 5 ms (coarse) or 25 ms.
const FEIN_ZOOM=3, FEIN_MAX=16, BAU_PAUSE=120
const HEAD_Y=.545, HAIR_TIP=.3

export function bindPair(o){
  const {THREE:T,town}=o, space=town==='tokmond'
  const {K,H,faceMat,steam,mayorLabel,manniLabel}=o
  const chief=ruler(T,space?'kometzki':town==='instad'?'jarl':'mayor',faceMat)
  const worker=companion(T,space?'bolzen':town==='instad'?'olaf':'manni')
  for(const [old,f,keep] of [[K,chief,[...steam,mayorLabel]],[H,worker,[manniLabel]]]){
   for(const c of old.grp.children)if(!keep.includes(c))c.visible=false
   old.grp.add(f.root)
  }
  // Gestures from the shared library: window.NFGesten.play(n) by hand; on the live page a quiet ruler plays one now and then.
  const clips=cities[town], tracks=[null,null], auto=globalThis.LIVE&&!/[?&]film/.test(location.search)
  let now=0, next=20, turn=0
  globalThis.NFGesten={
   liste:clips.map(({name,duration,role})=>({name,duration,role})),
   play(n,role='beide'){
    if(!clips[n-1]||!['chef','begleiter','beide'].includes(role))return false
    if(role!=='begleiter')tracks[0]={index:n-1,start:now}
    if(role!=='chef')tracks[1]={index:n-1,start:now}
    return true
   },
   stop(){tracks.fill(null)}
  }
  const quiet=f=>[...f.arms,...f.legs].every(a=>Math.abs(a.rotation.x)<.12)
  return t=>{
   now=t
   for(const [old,f] of [[K,chief],[H,worker]]){
    resetBody(f)
    for(const part of ['arms','legs'])old[part].forEach((a,i)=>f[part][i].quaternion.copy(a.quaternion))
    f.head.quaternion.copy(old.head.quaternion)
   }
   if(worker.hammer)worker.hammer.visible=o.hammer.visible
   if(chief.hat)chief.hat.visible=!K.hatOff
   chief.pose(K.arms.every(a=>Math.abs(a.rotation.x)<.12))
   if(space){worker.antenna.rotation.z=.25*Math.sin(t*4);worker.legs.forEach(l=>l.rotation.set(0,0,0))}
   if(auto&&t>next){   // standing still: a gesture without tools, every 25 to 40 s, the two take turns
    const role=turn++%2, old=role?H:K, fit=clips.flatMap((c,i)=>!c.action&&(c.role==null||c.role===role)?[i]:[])
    if(fit.length&&quiet(old))tracks[role]={index:fit[Math.floor(Math.random()*fit.length)],start:t}
    next=t+25+15*Math.random()
   }
   tracks.forEach((track,role)=>{
    if(!track)return
    if(auto&&!quiet(role?H:K)||!gesture(role?worker:chief,town,role,track.index,t-track.start))tracks[role]=null   // walking or talking comes first
   })
  }
 }

export function leben(o){
 const {THREE:T,town,scene,camera,plots,stadt,isRoad,N,person,dressFor,mulberry32,hashName,pick,SHIRT,HAIR,nameLabel,shadows,figs}=o
 const space=town==='tokmond', plain=new T.Color(space?0xefe8db:town==='instad'?0x396451:0x366ca0)
 const TINTS=[0xffffff,0xebb195,0xaedaff,0xfde5b1].map(c=>new T.Color(c).multiply(plain))
 const population=crowd(T,town,400,{dyed:true,customHair:true})
 for(const b of population.root.children)b.castShadow=shadows
 scene.add(population.root)
 const walkers=new Map(), active=[], rows=[], v=new T.Vector3()
 let route, social, clock=180, then=performance.now(), nextSync=0, key='', nextTags=0, nextBau=0

 // The job outfit: everything dressFor() adds to the old figure, baked into one mesh, plus the coat colour.
 function outfit(c){
  const r=mulberry32(hashName(c.name)), shirt=pick(r,SHIRT), p=person(shirt,pick(r,HAIR)), look=p.look
  if(!look){
   const base=new Set();p.grp.traverse(m=>base.add(m))
   dressFor(p,c.beruf,c);p.grp.updateMatrixWorld(true)
   const parts=[];p.grp.traverse(m=>{if(m.isMesh&&m.visible&&!base.has(m))parts.push(m)})
   if(town==='instad'&&hairStyleFor(c,wardrobeLook(town,c.beruf,c)?.wear.cut).cut==='m'){
    const m=new T.Mesh(new T.DodecahedronGeometry(1),new T.MeshBasicMaterial({color:p.hair??0x5b3524}))
    m.scale.set(.08,.04,.05);m.position.set(0,.44,.06);m.updateMatrixWorld();parts.push(m)   // chin of the round head, below the smile
   }
   const coat=p.body.material.color
   return {gear:bakeGear(T,parts),coat:coat.getHex()===new T.Color(shirt).getHex()?null:coat.clone()}
  }
  dressFor(p,c.beruf,c)
  if(p.look.penguin)return {keep:p}   // the penguin stays a penguin and walks with its own figure
  figs.delete(p)
  const l=p.look
  return {gear:bakeGear(T,lookParts(T,l)),coat:l.fixed===undefined?null:new T.Color(l.fixed)}
 }

 function sync(){
  const k=(isRoad.navi?.stand??'')+stadt.citizens.map(c=>c.name+'|'+c.beruf+'|'+c.plot+'|'+JSON.stringify([c.outfitId,c.hairStyle,c.geschlecht,c.look])+'|'+(plots.find(p=>p.id===c.plot)?.house?.uuid??'')).join('\n')
  // old doorstep figures: rebuilt together with their house, so hide them on every pass
  for(const p of plots)for(const f of p.house?.children??[])if(f.userData.citizen||f===p.house.userData.res&&p.owner&&!p.house.userData.anon)f.visible=false
  if(k===key)return
  key=k
  isRoad.navi?.haeuser()
  route=paths(plots,isRoad,N,o.trail)
  const seen=new Set()
  stadt.citizens.forEach((c,i)=>{
   if(!plots.some(p=>p.id===c.plot&&p.house))return
   seen.add(c.name)
   let w=walkers.get(c.name)
   const appearance=JSON.stringify([c.outfitId,c.hairStyle,c.geschlecht,c.look]);
   if(w&&(w.beruf!==c.beruf||w.appearance!==appearance)){drop(w);w=null}
   if(!w){
    const look=lookLesen(c.look)?.stadt===town?c.look:null, fit=look?{}:outfit(c), grp=new T.Group()
    grp.scale.setScalar(SCALE);scene.add(grp)
    if(fit.gear){fit.gear.castShadow=shadows;grp.add(fit.gear)}
    if(fit.keep)grp.add(fit.keep.grp)
    w={name:c.name,beruf:c.beruf,appearance,look,grob:null,fein:null,grp,keep:fit.keep,gear:fit.gear,arms:[new T.Object3D(),new T.Object3D()],tint:fit.coat??TINTS[hashName(c.name)%4]}
    walkers.set(c.name,w)
   }
   w.display=c.alias||c.name
   if(w.plot!==c.plot){w.plot=c.plot;w.meet=null;w.delay=0}
   try{w.sample=route(c.plot,i,c.name);w.sample?.(0)}
   catch{w.sample=null}   // no road reaches this plot: the resident waits at the door
   w.fern=o.fern?.(c.name)??null;if(w.fern)w.sample=null   // away in the story: stands there, not in town
   w.door=route.door(c.plot)
  })
  for(const w of [...walkers.values()])if(!seen.has(w.name))drop(w)
  rows.length=0;for(const w of walkers.values()){w.i=rows.length;w.meet=null;w.nextMeet=0;if(w.sample)rows.push(w)}
  social=encounters(rows,isRoad,remember);social.advance(clock)
 }
 // the last talk stays with both of them; clock starts at 180 s so there already is one when the page opens
 function remember({talk,start,both:[p,q]}){
  if(!talk)return
  const chat=gespraech(town,p.display,q.display,start);if(!chat.length)return
  p.talk={partner:q.display,ich:'a',chat};q.talk={partner:p.display,ich:'b',chat}
 }
 function drop(w){
  scene.remove(w.grp);w.grob?.dispose();w.fein?.dispose();w.gear?.geometry.dispose();w.gear?.material.dispose()
  w.tag?.removeFromParent()   // the page forgets labels without a parent
  walkers.delete(w.name)
 }

 // Designer figures: one is built per pass, so a town full of them never stops the picture.
 function bauen(w,art){
  w[art]=stadtFigur(T,w.look,w.beruf,art==='fein');w[art].mesh.castShadow=shadows;w[art].mesh.visible=false;w.grp.add(w[art].mesh)
 }
 function figuren(now){
  const nah=[]
  for(const w of walkers.values())if(w.look&&w.grp.visible&&camera.zoom>=FEIN_ZOOM){
   v.copy(w.grp.position);o.project(v);w.weg=Math.max(Math.abs(v.x),Math.abs(v.y))-(w.fein?1:0);if(w.weg<(w.fein?.5:1.1))nah.push(w)   // who has the full figure keeps it while in view
  }
  nah.sort((a,b)=>a.weg-b.weg).length=Math.min(nah.length,FEIN_MAX)
  let frei=now>nextBau
  for(const w of walkers.values()){
   if(!w.look)continue
   if(!w.grob&&frei){bauen(w,'grob');frei=false}
   const soll=nah.includes(w)
   if(w.fein&&!soll){w.fein.mesh.removeFromParent();w.fein.dispose();w.fein=null}
   if(!w.fein&&soll&&w.grob&&frei){bauen(w,'fein');frei=false;nextBau=now+BAU_PAUSE}
   if(w.grob)w.grob.mesh.visible=!w.fein
   if(w.fein)w.fein.mesh.visible=true
  }
 }

 let warten=!!isRoad.navi   // free world: the first walk starts on the navigation mesh, so nobody jumps when it arrives
 if(warten){isRoad.navi.fertig().finally(()=>{warten=false});setTimeout(()=>{warten=false},8000)}
 function step(){
  if(warten)return
  const now=performance.now(), dt=Math.min(.25,Math.max(0,(now-then)/1000));then=now;clock+=dt
  if(now>nextSync){nextSync=now+1000;sync()}
  if(!route)return
  social.advance(clock)
  active.length=0
  for(const w of walkers.values()){
   const echt=w.fern??(w.sample?social.sample(w,clock):{...w.door,angle:0,moving:false}), s=o.weiche?o.weiche(echt,w.name):echt   // Tubetal: people step aside for the bus; null = not on foot now
   w.grp.visible=!!s;if(!s){w.state=echt;w.grp.position.set(echt.x,-9,echt.z);continue}
   w.state=s
   const y=s.y??o.height(s.x,s.z)
   w.grp.position.set(s.x,y,s.z);w.grp.rotation.set(0,s.angle,0)
   for(const a of w.arms)a.rotation.set(0,0,0)
   interact(T,w,s)
   const swing=s.moving?.54*Math.sin(s.step):0
   if(w.keep){w.keep.state=s.moving?o.walkState:o.idleState;continue}
   if(w.look){const f=w.fein??w.grob;f?.pose(swing,s.meeting?w.arms:null);continue}
   active.push({x:s.x,y,z:s.z,scale:SCALE,yaw:s.angle,swing,lean:w.grp.rotation.x,arms:s.meeting?w.arms:null,tint:w.tint})
  }
  figuren(now)
  population.update(active,camera.position,camera.zoom>=NEAR_ZOOM?Infinity:0)
  if(now>nextTags){nextTags=now+150;tags()}
 }

 // Away in the story (Northumbria): the sign always shows, in the size of the house signs; one that would cover another moves up.
 function fernTag(w,used){
  if(!w.tag){w.tag=nameLabel(w.display);w.grp.add(w.tag)}
  const kx=camera.zoom*2/(camera.right-camera.left), ky=camera.zoom*2/(camera.top-camera.bottom), bx=w.tag.scale.x*SCALE*kx, by=w.tag.scale.y*SCALE*ky
  let y=1.05;const ort=()=>o.project(v.set(w.grp.position.x,w.grp.position.y+y*SCALE,w.grp.position.z)), voll=u=>u.bx&&Math.abs(u.x-v.x)<(u.bx+bx)/2&&Math.abs(u.y-v.y)<(u.by+by)/2
  for(ort();y<4&&used.some(voll);ort())y+=.12
  used.push({x:v.x,y:v.y,bx,by});w.tag.position.y=y;w.tag.visible=true
 }

 // Names over the walkers, only close up and never on top of each other.
 function tags(){
  const used=[]
  for(const w of walkers.values()){
   const chosen=w.name===step.selected;let show=camera.zoom>=TAG_ZOOM||chosen
   if(w.fern){fernTag(w,used);continue}
   if(show){
    v.set(w.grp.position.x,w.grp.position.y+.75,w.grp.position.z);o.project(v)
    show=Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05&&(chosen||!used.some(u=>Math.abs(u.x-v.x)<.17&&Math.abs(u.y-v.y)<.05))
   }
   if(show){
    used.push(v.clone())
    if(!w.tag){w.tag=nameLabel(w.display);w.tag.scale.multiplyScalar(.6);w.tag.position.y=1.12;w.grp.add(w.tag)}
   }
   if(w.tag)w.tag.visible=show
  }
 }
 // for atlas.mjs: who walks where, whose name always shows, and the way home
 step.walkers=walkers;step.crowd=population.root;step.selected=null
 step.goHome=name=>{
  const w=walkers.get(name);if(!w?.sample)return
  social.end(w,clock);const s=w.sample(clock-(w.delay||0))
  w.delay=(w.delay||0)-s.returnOffset;w.nextMeet=clock+s.untilHome-s.returnOffset+1
 }
 // read-only check from the console: who is where, who meets, camera
 globalThis.__leben={walkers,camera,rows,isRoad,clock:()=>clock,seek:s=>{clock+=s}}
 return step
}

function bakeGear(T,parts){
 const xyz=[],nor=[],rgb=[],p=new T.Vector3(),nm=new T.Matrix3()
 // Round heads: the upper hair tips back about the cap centre, so brows and eyes stay free. Low braids stay put.
 const tip=new T.Matrix4().makeTranslation(0,.55,-.012).multiply(new T.Matrix4().makeRotationX(-HAIR_TIP)).multiply(new T.Matrix4().makeTranslation(0,-.55,.012))
 const short=parts.some(m=>m.userData.hair&&m.geometry.parameters?.thetaLength===1.35)   // short cuts already clear the forehead
 for(const m of parts){
  const c=m.material.color??new T.Color(0xffffff),g=m.geometry,a=g.attributes.position,n=g.attributes.normal,vc=m.material.vertexColors&&g.attributes.color
  let world=m.matrixWorld
  if(m.userData.hair&&!short){g.computeBoundingBox();if(g.boundingBox.getCenter(p).applyMatrix4(world).y>.56)world=tip.clone().multiply(world)}
  nm.getNormalMatrix(world)
  for(let i=0;i<(g.index?.count??a.count);i++){
   const j=g.index?g.index.getX(i):i
   p.fromBufferAttribute(a,j).applyMatrix4(world);xyz.push(p.x,p.y,p.z)
   p.fromBufferAttribute(n,j).applyMatrix3(nm).normalize();nor.push(p.x,p.y,p.z)
   rgb.push(...(vc?[vc.getX(j),vc.getY(j),vc.getZ(j)]:[c.r,c.g,c.b]))
  }
 }
 if(!xyz.length)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true}))
}

// Tokmond describes jobs as look options (hat, apron, prop) instead of meshes.
function lookParts(T,l){
 const mesh=p=>{const m=new T.Mesh(p.geo,new T.MeshBasicMaterial({color:p.color}));
   m.position.set(p.x,p.y,p.z);m.rotation.set(p.rx,p.ry,p.rz);m.userData.hair=hair.includes(p);m.updateMatrixWorld();return m}
 const hair=l.wear?.head||l.hat&&l.hat!=='headset'?[]:hairParts(T,l.hairStyle,l.hairColor,true)
 if(l.wear){
  const parts=[...wardrobeParts(T,l.wear),...hair];
  if(l.pants!==undefined)for(const s of [-1,1])parts.push({geo:new T.BoxGeometry(.076,.105,.076),color:l.pants,x:s*.05,y:.103,z:0,rx:0,ry:0,rz:0});
  return parts.map(mesh);
 }
 const out=hair.map(mesh),add=(geo,c,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);m.updateMatrixWorld();out.push(m)}
 const cyl=(a,b,h)=>new T.CylinderGeometry(a,b,h,10),box=(w,h,d)=>new T.BoxGeometry(w,h,d)
 if(l.hat==='cap'||l.hat==='beret'){add(new T.SphereGeometry(.137,10,6,0,Math.PI*2,0,Math.PI/2),l.hatColor,0,HEAD_Y+.035,0);if(l.hat==='cap')add(box(.17,.016,.09),l.hatColor,0,HEAD_Y+.045,.15)}
 if(l.hat==='chef'){add(cyl(.12,.115,.06),0xffffff,0,HEAD_Y+.09,0);add(new T.SphereGeometry(.13,8,6),0xffffff,0,HEAD_Y+.18,0)}
 if(l.hat==='straw'){add(cyl(.22,.22,.014),0xe3c77a,0,HEAD_Y+.07,0);add(cyl(.1,.13,.1),0xe3c77a,0,HEAD_Y+.12,0)}
 if(l.hat==='headset'){add(new T.TorusGeometry(.135,.016,6,14,Math.PI),0x22252e,0,HEAD_Y-.02,0);for(const s of [-1,1])add(box(.04,.08,.07),0x22252e,s*.14,HEAD_Y-.03,0)}
 if(l.apron!==undefined)add(box(.18,.2,.02),l.apron,0,.3,.115)
 if(l.vest!==undefined)add(box(.24,.17,.2),l.vest,0,.33,0)
 if(l.tie)add(box(.035,.12,.015),0xb3262a,0,.33,.115)
 if(l.scope)add(new T.TorusGeometry(.06,.009,5,12),0x33404f,0,.36,.105)
 const prop={polish:[box(.03,.06,.03),0xe0457b],wrench:[box(.025,.14,.02),0x9aa3ad],scissors:[box(.02,.1,.015),0xc9d0d8],book:[box(.09,.12,.03),0x8a3b2a],
  bag:[box(.14,.12,.06),0x8a5a2b],guitar:[box(.11,.26,.04),0xa8622a],board:[box(.12,.09,.012),0x2f8f4e],wrap:[cyl(.02,.035,.12),0xe9cf9a]}[l.prop]
 if(prop)add(...prop,.13,.27,.11)
 return out
}
