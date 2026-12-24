// Public town controls (NF-ATLAS-03): free camera, bird's-eye map, resident and house selection.
// Positions are flat town coordinates; `bend` maps them onto Tokmond's moon, elsewhere it changes nothing.
const CSS=`
#atlas{position:fixed;top:16px;right:300px;width:212px;z-index:5;background:rgba(255,255,255,.93);border-radius:14px;padding:8px;font:600 13px system-ui;color:#2d3a2e;box-shadow:0 4px 14px rgba(0,0,0,.15)}
#atlas[hidden]{display:none}
#atlas canvas{display:block;width:100%;aspect-ratio:1;border-radius:9px;cursor:crosshair;background:#b9cbd6;touch-action:manipulation}
#atlas div{display:flex;gap:5px;margin-top:6px}
#atlas button,#card button{font:600 13px system-ui;border:0;border-radius:999px;padding:6px 10px;cursor:pointer;background:#e8ece6;color:#2d3a2e}
#atlas button{flex:1;padding:6px 4px}
#card button.on{background:#2d3a2e;color:#fff}
#card .talk{width:300px;max-width:100%;box-sizing:border-box;margin:8px auto 0;border-radius:12px;overflow:hidden;background:#ece5dd;font-size:14px;line-height:1.3;text-align:left}
#card .talk header{background:#1f6f5c;color:#fff;padding:6px 10px;font-weight:700;overflow-wrap:anywhere}#card .talk header small{color:#d6ebe5;font-weight:400}
#card .talk ol{list-style:none;margin:0;padding:8px;display:flex;flex-direction:column;gap:5px;max-height:min(34vh,230px);overflow-y:auto}
#card .talk li{max-width:80%;box-sizing:border-box;padding:5px 9px;border-radius:10px;background:#fff;color:#1d2a22;align-self:flex-start;border-top-left-radius:2px;overflow-wrap:anywhere}
#card .talk li.ich{background:#d9f7c5;align-self:flex-end;border-top-left-radius:10px;border-top-right-radius:2px}
#card .talk li small{font-weight:700;font-size:11px;color:#1f6f5c}#card .talk li.ich small{color:#4d6b1c}
#card .talk:empty{display:none}
#card .akt{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin-top:7px}
#hud button.karte{margin:5px 6px 0 0;padding:3px 11px;border-radius:999px;background:#2d3a2e;color:#fff;font:700 12px system-ui;border:1px solid #2d3a2e;pointer-events:auto;cursor:pointer}
@media(max-width:700px){#atlas{right:auto;left:50%;transform:translateX(-50%);width:min(82vw,300px);z-index:30}#card{bottom:92px;width:min(86vw,360px);box-sizing:border-box;z-index:20}#atlas button,#card button{min-height:36px}}
`
const PX=512

export function atlas(o){
 const {THREE:T,scene,renderer,camera,controls,plots,stadt,N,ANON,card,showCard,life,onSelect,bend=v=>v,globe=null,extra=()=>[],ort=null}=o
 const view=renderer.domElement, HEAD=.35
 const start={pos:camera.position.clone(),target:controls.target.clone(),zoom:2.6}   // 2.6: where the page's opening flight ends
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
 const button=(text,title,fn)=>{const b=el('button',text);b.type='button';b.title=title;b.setAttribute('aria-label',title);b.onclick=fn;return b}
 const walker=()=>selected&&life()?.walkers.get(selected.name)
 const project=(x,y,z)=>bend(new T.Vector3(x,y,z)).project(camera)
 const facing=(x,z)=>!globe||bend(new T.Vector3(x,0,z)).sub(globe).normalize().dot(camera.getWorldDirection(new T.Vector3()))<-.05
 let selected=null, plot=null, follow=false, goal=null, zoomTo=null, spin=0, flight=null, still=0, then=performance.now(), nextMap=0, cardKey='', status=null, talk=null, track=null

 // ---- camera: drag moves, right drag or Q/E turns and tilts, wheel or +/- zooms; two fingers turn, tilt and zoom
 controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.PAN,RIGHT:T.MOUSE.ROTATE}
 controls.minPolarAngle=.23;controls.maxPolarAngle=1.48;controls.maxZoom=46;controls.enableDamping=true   // the town glides on after a drag
 const release=()=>{follow=false;life()&&paintTrack()}
 // buttons, keys and wheel only set where to go; step() glides there
 function zoom(f){
  if(goal)goal.zoom=null
  zoomTo=Math.min(controls.maxZoom,Math.max(controls.minZoom,(zoomTo??camera.zoom)*f))
 }
 function turn(a){flight=null;spin+=a}
 function place(pos,target,z){
  release();goal=null;spin=0;zoomTo=z
  flight={target:target.clone(),to:new T.Spherical().setFromVector3(pos.clone().sub(target))}
 }
 const reset=()=>place(start.pos,start.target,start.zoom)
 function overview(){   // the whole town from above, compass direction unchanged
  const d=camera.position.clone().sub(controls.target),s=new T.Spherical().setFromVector3(d);s.phi=.23
  const fit=Math.min(camera.right-camera.left,camera.top-camera.bottom)/(N*(globe?1:1.3))
  place(new T.Vector3().setFromSpherical(s).add(start.target),start.target,Math.max(controls.minZoom,fit))
 }
 addEventListener('keydown',e=>{
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='q')turn(-.13);else if(k==='e')turn(.13);else if(k==='+')zoom(1.35);else if(k==='-')zoom(1/1.35)
 })
 view.addEventListener('wheel',e=>{   // before OrbitControls, which would zoom in hard steps
  e.preventDefault();e.stopImmediatePropagation()
  const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?100:1)*(e.ctrlKey?10:1)
  zoom(Math.pow(.95,Math.max(-300,Math.min(300,d))/100))
 },{passive:false,capture:true})

 // ---- selection
 function select(c,home=false){
  const h=plots.find(p=>p.id===c.plot);if(!h)return
  selected=c;plot=h;follow=!home
  goal=home?{x:h.x+1,z:h.z+1,zoom:Math.max(camera.zoom,8)}:{zoom:Math.max(camera.zoom,10)}
  paint()
 }
 function house(h){
  const people=stadt.citizens.filter(c=>c.plot===h.id)
  if(people.length===1)return select(people[0],true)
  selected=null;plot=h;follow=false;goal={x:h.x+1,z:h.z+1,zoom:Math.max(camera.zoom,8)};paint()
 }
 function clear(){selected=null;plot=null;follow=false;goal=null;paint()}
 function paintTrack(){if(track){track.textContent=follow?'Lösen':'Folgen';track.classList.toggle('on',follow)}}
 const household=()=>plot?stadt.citizens.filter(c=>c.plot===plot.id):[]
 const keyOf=()=>[plot?.id,plot?.owner===ANON,selected?.name,...household().map(c=>c.name+'|'+c.alias+'|'+c.beruf)].join('\n')
 function paint(){
  cardKey=keyOf();status=talk=track=null
  if(life())life().selected=selected?.name??null
  onSelect(selected)
  if(!plot){card.style.display='none';return}
  const people=household()
  if(selected)showCard({...selected,plot:null})   // this resident alone, even in a shared house
  else if(people.length)showCard(people[0])
  else if(plot.owner===ANON)showCard({anon:true})
  else{card.replaceChildren(el('b','Noch frei'),el('div','Hier wohnt gerade niemand.'));card.style.display='block'}
  status=el('small');talk=el('div',null,'talk');card.append(status,talk)
  const act=el('div',null,'akt')
  if(selected){
   if(walker()){
    track=button('','Kamera folgt diesem Bewohner',()=>{follow=!follow;goal=follow?{zoom:null}:null;paintTrack()})
    act.append(track);paintTrack()
   }
   act.append(button('Haus','Zum Grundstück springen',()=>select(selected,true)))
   if(walker()?.sample)act.append(button('Heimgehen','Zum eigenen Haus schicken',()=>{life().goHome(selected.name);follow=true;goal={zoom:null};paintTrack()}))
  }
  act.append(button('✕','Auswahl schließen',clear));card.append(act)
  if(people.length>1){
   card.append(el('small',`Haus ${plot.id} · ${people.length} Bewohner`))
   const row=el('div',null,'akt')
   for(const c of people){const b=button(c.alias||c.name,'Bewohner auswählen',()=>select(c));b.classList.toggle('on',c===selected);row.append(b)}
   card.append(row)
  }
  paintStatus()
 }
 function paintStatus(){
  if(!status)return
  const a=walker()?.state?.activity, text=`Grundstück ${plot.id}`+(a?' · '+a:'')
  if(status.textContent!==text)status.textContent=text
  const w=walker(), t=w?.talk, live=!!w?.state?.meeting?.chat, key=t?`${live}|${t.partner}|${t.chat.map(z=>z.text).join('|')}`:''
  if(talk.dataset.key===key)return
  talk.dataset.key=key
  if(!t){talk.replaceChildren();return}
  // chat window: the partner on the left, the selected resident on the right; names and texts are set as text only
  const head=el('header',t.partner), list=el('ol');head.append(el('small',live?'redet gerade':'zuletzt geredet'))
  let last=null
  for(const z of t.chat){
   const ich=z.von===t.ich, li=el('li',null,ich?'ich':null)
   if(z.von!==last)li.append(el('small',ich?selected.alias||selected.name:t.partner))
   li.append(z.text);list.append(li);last=z.von
  }
  talk.replaceChildren(head,list)
 }

 // ---- a tap picks the resident under it, else the house (dragging is not a tap)
 const ray=new T.Raycaster(), pointers=new Map();let multi=false
 view.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,button:e.button});multi=pointers.size>1;if(multi){zoomTo=flight=null;if(goal)goal.zoom=null}})
 view.addEventListener('pointermove',e=>{
  const d=pointers.get(e.pointerId);if(!d||pointers.size>1||Math.hypot(e.clientX-d.x,e.clientY-d.y)<=6)return
  flight=null;if(d.button===2)spin=0
  else if(goal||follow){goal=null;release()}   // the user moves the map himself
 })
 view.addEventListener('pointercancel',e=>pointers.delete(e.pointerId))
 view.addEventListener('pointerup',e=>{
  const d=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(!d||multi||d.button!==0||Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)return
  pick(e.clientX,e.clientY,e.pointerType==='touch')
 })
 function pick(x,y,touch){
  const unit=innerHeight*camera.zoom/(camera.top-camera.bottom)   // pixels per tile
  const near=(px,py,pz)=>{const v=project(px,py,pz);return {d:Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y),z:v.z}}
  let hit=null,depth=Infinity
  if(globe){   // the moon is bent in the shader, so houses are picked on screen
   let best=Math.max(28,unit*.95)
   for(const h of plots)if(h.house&&facing(h.x+1,h.z+1)){const n=near(h.x+1,.6,h.z+1);if(n.d<best){best=n.d;hit=h}}
  }else{
   ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
   const owners=new Map(plots.filter(h=>h.house).map(h=>[h.house,h]))
   const shown=a=>{if(!a.object.isMesh)return false;for(let q=a.object;q;q=q.parent)if(!q.visible)return false;return true}
   const a=ray.intersectObjects([...owners.keys()],true).find(shown)
   for(let q=a?.object;q&&!hit;q=q.parent)hit=owners.get(q)??null
   if(hit)depth=a.point.project(camera).z
  }
  let who=null,best=Math.max(touch?20:11,unit*.32)
  const offer=(c,px,py,pz)=>{
   if(!c||!facing(px,pz))return
   const n=near(px,py+HEAD,pz);if(n.d<best&&n.z<depth+.004){best=n.d;who=c}
  }
  for(const w of life()?.walkers.values()??[])if(w.state)offer(stadt.citizens.find(c=>c.name===w.name),w.state.x,w.grp.position.y,w.state.z)
  for(const {c,x:px,y:py,z:pz} of extra())offer(c,px,py,pz)
  if(who)select(who);else if(hit)house(hit);else if(plot)clear()
 }

 // ---- markers in the town: house frame and a ring under the chosen resident
 const frame=new T.Box3Helper(new T.Box3(),0xffb400);frame.material.depthTest=false;frame.renderOrder=990;frame.visible=false
 const ring=new T.Mesh(new T.RingGeometry(.24,.31,28).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffb400,depthTest:false,transparent:true}))
 ring.renderOrder=989;ring.visible=false
 const yard=new T.Mesh(new T.RingGeometry(1.42,1.58,4,1,Math.PI/4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffb400}))   // thick border: the frame lines are one pixel wide
 yard.visible=false;scene.add(frame,ring,yard)

 // ---- bird's-eye map: the real town from above as a picture, moving dots on top
 document.head.append(el('style',CSS))
 const panel=el('section');panel.id='atlas';panel.setAttribute('aria-label','Live-Stadt von oben')
 const mini=el('canvas');mini.width=mini.height=PX;const g=mini.getContext('2d')
 const picture=el('canvas');picture.width=picture.height=PX
 const top=new T.OrthographicCamera(-N/2,N/2,N/2,-N/2,.1,300);top.up.set(0,0,-1);top.position.set(N/2,150,N/2);top.lookAt(N/2,0,N/2)
 const onMap=(x,z)=>{const v=bend(new T.Vector3(x,0,z));return [v.x*PX/N,v.z*PX/N]}
 function offMap(x,z){const q=new T.Vector3(x,0,z);for(let i=0;i<25;i++){const v=bend(q.clone());q.x+=x-v.x;q.z+=z-v.z};return q}
 const row=(...b)=>{const d=el('div');d.append(...b);return d}
 panel.append(mini,
  row(button('+','Näher heran',()=>zoom(1.35)),button('−','Weiter weg',()=>zoom(1/1.35)),button('⟲','Nach links drehen (Q)',()=>turn(-.26)),button('⟳','Nach rechts drehen (E)',()=>turn(.26))),
  row(button('Übersicht','Ganze Stadt von oben',overview),button('Zurücksetzen','Startansicht',reset)))
 const hud=document.getElementById('hud'), toggle=el('button','🗺️ Live-Stadt','karte')
 toggle.type='button';toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',!panel.hidden);layout();nextMap=0}
 hud.append(toggle);document.body.append(panel)
 if(ort){   // a second place far outside the town map: one button goes there and back
  const reise=el('button','','karte'), dort=()=>Math.abs(controls.target.x-ort.x)<Math.abs(controls.target.x-start.target.x)
  reise.type='button'
  const malen=()=>{const text=dort()?`🏠 Zurück nach ${ort.zurueck}`:`⛵ Nach ${ort.name}`;if(reise.textContent!==text)reise.textContent=text};malen();setInterval(malen,400)
  reise.onclick=()=>{if(plot)clear();if(dort())return reset()
   const target=new T.Vector3(ort.x,0,ort.z);place(start.pos.clone().sub(start.target).add(target),target,ort.zoom)}
  hud.append(reise)
 }
 panel.hidden=innerWidth<1000;toggle.setAttribute('aria-expanded',!panel.hidden)
 function layout(){   // beside the resident list; under the town sign where both do not fit
  const r=hud.getBoundingClientRect();panel.style.top='16px'
  if(panel.getBoundingClientRect().left<r.right+8)panel.style.top=r.bottom+8+'px'
 }
 new ResizeObserver(layout).observe(hud);addEventListener('resize',layout);layout()
 mini.onclick=e=>{
  const q=offMap(N*e.offsetX/mini.clientWidth,N*e.offsetY/mini.clientHeight)
  let h=null,best=1.5;for(const p of plots)if(p.house){const d=Math.hypot(p.x+1-q.x,p.z+1-q.z);if(d<best){best=d;h=p}}
  if(h)house(h);else{release();goal={x:Math.min(N,Math.max(0,q.x)),z:Math.min(N,Math.max(0,q.z)),zoom:Math.max(camera.zoom,4)}}
 }
 let townKey='',due=0
 function photograph(){
  const target=new T.WebGLRenderTarget(PX,PX,{samples:4});target.texture.colorSpace=T.SRGBColorSpace
  const old=renderer.getRenderTarget(),auto=renderer.autoClear,back=scene.background,fog=scene.fog,hidden=[]
  try{
   const moving=new Set([life()?.crowd,frame,ring,yard,...[...life()?.walkers.values()??[]].map(w=>w.grp)])
   scene.traverse(q=>{if(q.visible&&(q.isSprite||moving.has(q))){hidden.push(q);q.visible=false}})
   scene.background=null;if(fog){fog.keep=[fog.near,fog.far];fog.near=1e4;fog.far=2e4}
   renderer.autoClear=true;renderer.setRenderTarget(target);renderer.render(scene,top)
   const px=new Uint8Array(PX*PX*4);renderer.readRenderTargetPixels(target,0,0,PX,PX,px)
   const ctx=picture.getContext('2d'),img=ctx.createImageData(PX,PX)
   for(let i=0;i<PX;i++)img.data.set(px.subarray(i*PX*4,(i+1)*PX*4),(PX-1-i)*PX*4)
   ctx.putImageData(img,0,0)
  }finally{
   renderer.setRenderTarget(old);renderer.autoClear=auto;scene.background=back;target.dispose()
   if(fog){[fog.near,fog.far]=fog.keep;delete fog.keep}
   for(const q of hidden)q.visible=true
  }
 }
 function drawMap(now){
  const k=plots.map(p=>p.house?.uuid??'').join()
  if(k!==townKey){townKey=k;due=now+1200}   // the town changed: new picture once the house stands
  if(now>due){due=now+300000;photograph()}   // and every 5 minutes for daylight and new landmarks
  g.clearRect(0,0,PX,PX);g.drawImage(picture,0,0)
  if(plot){
   g.beginPath();for(const [x,z] of [[0,0],[2,0],[2,2],[0,2]])g.lineTo(...onMap(plot.x+x,plot.z+z));g.closePath()
   g.strokeStyle='#ffcb32';g.lineWidth=6;g.stroke()
  }
  const dot=(w,sel)=>{
   g.beginPath();g.arc(...onMap(w.state.x,w.state.z),sel?11:5,0,Math.PI*2)
   g.fillStyle=sel?'#ff3e16':'#183243';g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()
  }
  const me=walker();for(const w of life()?.walkers.values()??[])if(w.state&&w!==me)dot(w,false)
  if(me?.state)dot(me,true)
  g.beginPath();g.arc(controls.target.x*PX/N,controls.target.z*PX/N,20,0,Math.PI*2);g.strokeStyle='#fff';g.lineWidth=6;g.stroke()
 }

 const d=new T.Vector3()
 return {select,house,clear,pick,plots,bend,get plot(){return plot},get idle(){return !goal&&!flight&&!spin&&zoomTo===null},target:controls.target,overview,reset,get selected(){return selected},get follow(){return follow},step(){   // every frame, before the controls update
  const now=performance.now(),dt=Math.min(.1,(now-then)/1000);then=now
  const w=walker()
  if(selected&&!goal&&follow)goal={zoom:null}
  if(!goal&&!flight)still=now
  const k=1-Math.exp(-dt*6*Math.min(1,.1+(now-still)/400))   // sets off gently, arrives gently
  if(goal){
   flight=null
   const x=follow&&w?.state?w.state.x:goal.x??plot.x+1, z=follow&&w?.state?w.state.z:goal.z??plot.z+1
   bend(d.set(x,0,z)).sub(controls.target);const left=d.length();d.multiplyScalar(k)
   controls.target.add(d);camera.position.add(d)
   if(goal.zoom){zoomTo=goal.zoom;goal.zoom=null}
   if(!follow&&zoomTo===null&&left<.01)goal=null
  }
  if(flight||spin){
   const s=new T.Spherical().setFromVector3(d.copy(camera.position).sub(controls.target))
   if(flight){
    const {target,to}=flight,a=to.theta-s.theta,round=Math.atan2(Math.sin(a),Math.cos(a))   // the short way round
    controls.target.lerp(target,k);s.theta+=round*k;s.phi+=(to.phi-s.phi)*k;s.radius+=(to.radius-s.radius)*k
    if(controls.target.distanceTo(target)<.01&&Math.abs(round)+Math.abs(to.phi-s.phi)<.002)flight=null
   }
   const part=Math.abs(spin)<.001?spin:spin*(1-Math.exp(-dt*9));s.theta+=part;spin-=part
   camera.position.setFromSpherical(s).add(controls.target)
  }
  if(zoomTo!==null){
   camera.zoom*=Math.pow(zoomTo/camera.zoom,goal||flight?k:1-Math.exp(-dt*9))
   if(Math.abs(zoomTo/camera.zoom-1)<.002){camera.zoom=zoomTo;zoomTo=null}
   camera.updateProjectionMatrix()
  }
  ring.visible=!!w?.state;if(ring.visible)ring.position.set(w.state.x,.09,w.state.z)
  frame.visible=yard.visible=!!plot?.house
  if(frame.visible){yard.position.set(plot.x+1,.3,plot.z+1);const h=plot.house.userData.h;frame.box.min.set(plot.x,.09,plot.z);frame.box.max.set(plot.x+2,Math.max(1,h>0?h:1.7),plot.z+2)}
  if(now<nextMap)return
  nextMap=now+100
  if(selected&&!stadt.citizens.includes(selected))selected=stadt.citizens.find(c=>c.name===selected.name)??null
  if(plot&&selected&&plot.id!==selected.plot)plot=plots.find(p=>p.id===selected.plot)??clear()??null
  if(plot&&keyOf()!==cardKey)paint();else paintStatus()
  if(!panel.hidden)drawMap(now)
 }}
}
