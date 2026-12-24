// All dimensions before scaling are millimetres. Forward +Z.
export function companion(T,id){
 const robo=id==='bolzen', olaf=id==='olaf'
 const root=new T.Group(), arms=[],legs=[]
 function group(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
 let p=root
 const skin=0xf1ad7f, iron=0x9ca9b9, dark=0x283448, gold=0xffb517, blue=0x25568e, tan=0x97633b,
 leather=0x57321e, orange=0xf1681d, hair=olaf?0xe29b39:0x67341c, white=0xeee9dd, cyan=0x43f4ff
 const head=group(root,0,robo?314:521,0)
 const body=group(root,0,0,0)
 p=body
 function shape(geo,c,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:true}))
  p.add(m);m.position.set(x,y,z);return m
 }
 const box=(c,x,y,z,w,h,d)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z)
 const blob=(c,x,y,z,w,h,d)=>{let m=shape(new T.IcosahedronGeometry(1,1),c,x,y,z);m.scale.set(w,h,d);return m}
 const cyl=(c,x,y,z,a,b,h,n=12)=>shape(new T.CylinderGeometry(a,b,h,n),c,x,y,z)
 const disc=(c,x,y,z,r,d)=>{const m=cyl(c,x,y,z,r,r,d);m.rotation.x=Math.PI/2;return m}
 const bolt=(c,x,y,z,r,d)=>{const m=cyl(c,x,y,z,r,r,d);m.rotation.z=Math.PI/2;return m}
 function panel(c,x,y,z,w,h,d,b){
  const path=new T.Shape()
  for(const [i,[u,v]] of [[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]].entries())path[i?'lineTo':'moveTo'](u,v)
  return shape(new T.ExtrudeGeometry(path,{depth:d,bevelSize:3,bevelThickness:4,bevelSegments:1}),c,x,y,z-d/2)
 }
 let antenna,hammer
 if(robo){
  panel(white,0,163,0,101,81,143,17)
  cyl(dark,0,253,0,45,45,40)
  panel(dark,0,177,76,71,35,10,7)
  for(let i=0;i<3;i++)disc([0xff4631,gold,cyan][i],(i-1)*39,179,87,12,8)
  for(let i=0;i<4;i++)box(dark,0,128-i*8,73,71,4,7)
  panel(iron,0,166,-80,76,55,14,9)
  for(let i=0;i<6;i++)box(dark,0,135+i*12,-91,102,6,6)
  p=head
  panel(iron,0,0,0,113,68,143,22)
  panel(white,0,2,20,115,68,112,20)
  panel(0x102234,0,2,81,103,54,10,19)
  for(const s of [-1,1]){
   bolt(dark,s*122,0,0,35,18);bolt(orange,s*135,0,0,26,12)
   panel(cyan,s*45,9,91,13,24,3,11)
   box(cyan,s*10,-22,93,22,4,4).rotation.z=s*.28
  }
  antenna=group(head,55,72,0);p=antenna
  cyl(orange,0,5,0,12,18,14);cyl(dark,0,39,0,4,7,67);blob(0xff3c24,0,78,0,16,16,16)
  for(const s of [-1,1]){
   p=group(root,s*88,45,0);legs.push(p)
   const track=panel(dark,0,0,0,108,41,70,21);track.geometry.translate(0,0,-35);track.rotation.y=Math.PI/2;track.position.z=0
   for(let i=-1;i<=1;i++){bolt(iron,s*37,0,i*65,27,9);bolt(dark,s*44,0,i*65,14,7)}
   for(let i=-3;i<=3;i++)box(0x344055,0,i*11,109-Math.max(0,Math.abs(i)-1)*5,71,6,10)
   p=group(root,s*126,208,0);arms.push(p)
   bolt(orange,0,0,0,29,44)
   cyl(dark,0,-41,0,15,16,76);cyl(iron,0,-69,0,24,21,48)
   for(const t of [-1,1])box(dark,t*15,-107,0,12,37,24).rotation.z=t*.25
  }
 }else{
  const tunic=olaf?tan:blue
  blob(tunic,0,299,0,130,148,99)
  cyl(tunic,0,286,0,112,122,169).scale.z=.8
  cyl(leather,0,224,0,127,126,35).scale.z=.82
  box(iron,0,224,105,46,31,9);box(leather,4,224,111,30,15,7)
  cyl(skin,0,423,0,54,54,84)
  if(olaf){
   cyl(tan,0,185,0,117,136,51).scale.z=.8
   cyl(0xd4aa70,0,157,0,136,137,12).scale.z=.8
   cyl(0x485c49,0,401,0,75,124,53).scale.z=.81
   disc(gold,0,389,93,16,9)
  }else{
   blob(white,0,360,0,129,75,92)
   for(const s of [-1,1]){box(blue,s*65,375,65,28,92,16).rotation.z=-s*.18;disc(gold,s*62,353,83,9,7)}
   box(blue,0,319,87,133,98,24)
   panel(orange,0,306,105,48,31,5,9)
   box(leather,0,318,112,78,4,3)
  }
  p=head
  shape(new T.SphereGeometry(1,20,14),skin,0,0,0).scale.set(105,114,99)
  blob(hair,0,10,-32,109,106,82)
  blob(hair,0,-74,19,95,58,66)
  blob(0xf3a06f,0,-8,99,17,14,15)
  for(let i=-6;i<6;i++){
   const lip=n=>new T.Vector3(n*2.6,-57+n*n*.35,106)
   const a=lip(i),b=lip(i+1),m=a.clone().lerp(b,.5)
   cyl(0x922f1e,m.x,m.y,m.z,2.6,2.6,a.distanceTo(b)+1).rotation.z=Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2
  }
  for(const s of [-1,1]){
   blob(skin,s*101,-2,2,21,29,16)
   blob(0x141318,s*35,10,94,10,19,7)
   blob(white,s*37,18,101,3,3,2)
   blob(0xfa8d79,s*62,-17,80,13,8,6)
   box(0x754723,s*39,39,91,43,10,13).rotation.z=-s*.12
   blob(hair,s*28,-31,106,33,10,12).rotation.z=-s*.32
   blob(hair,s*75,-45,60,21,48,28).rotation.z=-s*.48
   if(olaf){
    for(let i=0;i<5;i++)blob(hair,s*(98-i%2*10),-20-i*26,33+i*7,19,24,18)
    cyl(leather,s*96,-112,59,17,17,14)
   }
  }
  if(olaf){
   blob(tan,0,56,-7,115,87,111)
   cyl(leather,0,56,0,115,116,26)
   for(let i=-3;i<=3;i++)disc(gold,115*Math.sin(i*.39),55,115*Math.cos(i*.39),5,6)
   cyl(hair,0,-107,51,58,8,83,8)
  }else{
   shape(new T.SphereGeometry(119,16,7,0,Math.PI*2,0,Math.PI/2),gold,0,54,0)
   cyl(gold,0,55,16,132,137,15,20)
   for(const i of [-1,0,1]){const rib=shape(new T.TorusGeometry(i?103:119,7,6,16,Math.PI),gold,i*57,55,0);rib.rotation.y=Math.PI/2}
   panel(0x253951,0,91,119,28,21,4,6);box(white,0,91,129,9,30,4);box(white,0,91,129,30,9,3)
  }
  for(const s of [-1,1]){
   p=group(root,s*61,184,0);legs.push(p)
   cyl(olaf?0x564133:blue,0,-50,0,58,44,124)
   const thigh=p
   p=thigh.knee=group(thigh,0,-80,0)
   blob(leather,0,0,0,43,35,43)
   cyl(leather,0,-43,0,45,40,90)
   cyl(olaf?tan:dark,0,-7,0,49,50,24)
   p=thigh.foot=group(p,0,-72,0)
   blob(leather,0,0,22,49,33,75)
   cyl(0x332622,0,-23,22,49,49,17).scale.z=1.5
   p=group(root,s*137,371,0);arms.push(p)
   const sleeve=olaf?tan:white
   blob(sleeve,0,-15,0,46,50,47);cyl(sleeve,0,-49,0,42,38,78)
   cyl(olaf?leather:blue,0,-84,0,41,41,21)
   cyl(skin,0,-124,0,36,29,73)
   cyl(leather,0,-155,0,33,34,26)
   blob(olaf?skin:0xc07b36,0,-191,6,34,40,38)
   blob(olaf?skin:0xc07b36,-s*22,-182,32,14,24,15)
   if(s===1){
    hammer=group(p,0,-187,0);hammer.rotation.y=.50;hammer.rotation.x=-.42;p=hammer
    cyl(tan,0,0,72,11,13,245).rotation.x=Math.PI/2
    panel(olaf?0x724123:iron,0,0,182,61,29,53,7)
    for(const t of [-1,1])box(olaf?iron:dark,t*46,0,182,10,65,66)
   }
  }
 }
 for(const part of [body,head,...arms,...legs,...legs.flatMap(l=>[l.knee,l.foot]),hammer,antenna].filter(Boolean)) bake(T,part)
 root.scale.setScalar(.001)
 return {root,head,arms,legs,body,hammer,antenna}
}

// Flatten rigid parts only. Independent pivots remain animatable.
function bake(T,part){
 const xyz=[],rgb=[],nor=[],pos=new T.Vector3(),nm=new T.Matrix3(),ab=new T.Vector3(),ac=new T.Vector3()
 for(const m of [...part.children]){
  if(!m.isMesh)continue
  m.updateMatrix();nm.getNormalMatrix(m.matrix)
  const g=m.geometry,a=g.attributes.position,start=xyz.length
  for(let i=0;i<(g.index?.count??a.count);i++){
   const j=g.index?g.index.getX(i):i
   pos.fromBufferAttribute(a,j).applyMatrix4(m.matrix)
   xyz.push(pos.x,pos.y,pos.z);rgb.push(...m.material.color.toArray())
   if(m.userData.smooth){pos.fromBufferAttribute(g.attributes.normal,j).applyMatrix3(nm).normalize();nor.push(pos.x,pos.y,pos.z)}
  }
  if(!m.userData.smooth)for(let i=start;i<xyz.length;i+=9){   // flat: one face normal per triangle
   ab.set(xyz[i+3]-xyz[i],xyz[i+4]-xyz[i+1],xyz[i+5]-xyz[i+2]);ac.set(xyz[i+6]-xyz[i],xyz[i+7]-xyz[i+1],xyz[i+8]-xyz[i+2])
   ab.cross(ac).normalize();for(let k=0;k<3;k++)nor.push(ab.x,ab.y,ab.z)
  }
  part.remove(m);g.dispose();m.material.dispose()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
 mesh.castShadow=true;part.add(mesh);return mesh
}

// One batch per moving part and town style. Inputs in world units.
// dyed: coat vertices are marked (-1) and take the instance tint as their full colour, so skin and trim keep theirs.
export function waveResident(arms,seconds){
 const t=seconds/2.8
 if(t<0||t>=1)return false
 const u=Math.min(1,t/.2,(1-t)/.2), lift=u*u*(3-2*u)
 arms[1].rotation.set(-2.87*lift,0,(.58+.36*Math.sin(8*Math.PI*t))*lift)
 return true
}

export function crowd(T,style,capacity,{dyed=false,customHair=false}={}){
 const root=new T.Group(), parts=[], tmp=new T.Object3D()
 const space=style==='tokmond',north=style==='instad'
 const coat=space?0xefe8db:north?0x396451:0x366ca0,trim=space?0xe87325:north?0xe1b75c:0xedb34a
 const skin=0xe6a57d,brown=0x5b3524,ink=0x272533
 const materials=new T.MeshStandardMaterial({vertexColors:true}),plain=new T.Color(coat)   // normals come from bake(): smooth skin, flat rest
 if(dyed)materials.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>',
  `vColor=vec3(1.);
#ifdef USE_INSTANCING_COLOR
 vColor=color.r<0.?instanceColor:color;
#endif`)}
 function part(x,y,sign,make){
  const g=new T.Group()
  function add(geo,c,x,y,z){const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));if(dyed&&c===coat)m.material.color.r=-1;m.position.set(x,y,z);g.add(m);return m}
  const box=(c,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),c,x,y,z)
  const tube=(c,y,a,b,h,n=8)=>add(new T.CylinderGeometry(a,b,h,n),c,0,y,0)
  const gem=(c,x,y,z,w,h,d)=>add(new T.DodecahedronGeometry(1),c,x,y,z).scale.set(w,h,d)
  make(box,tube,gem,add)
  const mesh=bake(T,g);mesh.material.dispose()
  const batch=new T.InstancedMesh(mesh.geometry,materials,capacity)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.count=0;batch.frustumCulled=false
  root.add(batch);parts.push({batch,x,y,sign})
 }
 part(0,0,0,(box,tube,gem,add)=>{
  tube(coat,282,111,118,225).scale.z=.8
  tube(brown,222,121,121,29).scale.z=.81;box(trim,0,222,99,36,26,8)
  tube(trim,380,86,111,40)
  if(customHair){   // round face of the owner's reference (gesicht-referenz-bewohner.png), same head as the hair rig
   const soft=m=>{m.userData.smooth=true;return m},ball=(c,x,y,z,w,h,d,geo=new T.IcosahedronGeometry(1,1))=>{const m=add(geo,c,x,y,z);m.scale.set(w,h,d);return m}
   soft(add(new T.SphereGeometry(123,18,12),skin,0,548,-12))
   soft(tube(space?trim:coat,420,66,92,44,12))   // collar up to the chin: no neck (Tokmond: trim, pale tints read as skin)
   for(const s of [-1,1]){
    ball(0x141318,s*45,550,97,17,28,9)
    ball(0xffffff,s*45+7,561,104,6,6,3,new T.IcosahedronGeometry(1,0))
    soft(ball(0xf08d86,s*76,507,76,19,12,9,new T.SphereGeometry(1,8,4)))
    soft(ball(skin,s*120,540,-6,13,24,16,new T.SphereGeometry(1,6,4)))
    box(brown,s*47,579,97,54,13,14).rotation.z=-s*.12
   }
   soft(ball(0xe0987c,0,530,110,17,15,13))
   add(new T.TorusGeometry(21,5,5,10,Math.PI),0xa8433c,0,508,101).rotation.z=Math.PI
  }else{
  tube(skin,479,104,82,134,10)
  gem(skin,0,439,36,72,48,61)
  gem(brown,0,501,-29,113,86,86)
  for(const s of [-1,1]){
   gem(0x141318,s*36,484,88,14,22,8)
   gem(0xffffff,s*36+5,492,96,4,4,3)
   gem(0xf08d86,s*58,452,68,14,10,9)
   gem(skin,s*94,476,0,15,24,14)
   box(brown,s*36,516,91,36,8,16).rotation.z=-s*.12
  }
  gem(skin,0,468,96,17,14,14)
  add(new T.TorusGeometry(17,4,4,8,Math.PI),0xa8433c,0,449,90).rotation.z=Math.PI
  }
  if(space){
   box(0x9ca5b2,0,327,-100,161,182,54)
   if(!customHair)tube(coat,557,83,124,71)
   for(const s of [-1,1])box(trim,s*(customHair?124:104),customHair?530:491,0,35,111,100)
   box(trim,0,327,89,85,36,8)
  }else if(north){
   if(!customHair){tube(brown,578,31,115,91);tube(trim,538,119,119,24)}
   if(!customHair)gem(0xc97637,0,412,56,81,43,51)   // with own hair the beard comes with the outfit (men only)
   for(const s of [-1,1])gem(brown,s*89,371,0,58,51,95)
  }else{
   if(!customHair){tube(trim,543,132,132,14);tube(coat,578,83,108,62)}
   box(trim,0,321,89,12,95,9)
  }
 })
 for(const s of [-1,1]){
  part(s*132,355,s,(box,tube,gem)=>{
   tube(coat,-65,38,31,141,6);tube(trim,-132,34,35,20,6)
   gem(skin,0,-160,0,33,41,33)
  })
  part(s*55,186,-s,(box,tube)=>{
   tube(space?coat:ink,-65,49,39,144,6)
   box(space?0x768298:brown,0,-152,15,77,65,112)
  })
 }
 part(0,0,null,(box,tube)=>{
  box(coat,0,290,0,273,243,156)
  box(skin,0,476,0,165,161,157)
  tube(north?brown:coat,565,72,120,72,6)
  for(const s of [-1,1])box(ink,s*55,85,0,70,170,84)
 })
 const anchor=new T.Vector3(),offset=new T.Vector3()
 function update(people,eye,cutoff=6){
  if(people.length>capacity)throw Error('crowd capacity')
  for(const {batch} of parts)batch.count=0
  for(const a of people){
   anchor.set(a.x,a.y??0,a.z)
   const far=anchor.distanceToSquared(eye)>cutoff*cutoff
   const yaw=a.yaw??0,scale=(a.scale??1)*.001
   tmp.scale.setScalar(scale)
   for(const {batch,x,y,sign} of parts){
    if(far!==(sign===null))continue
    tmp.position.copy(anchor).add(offset.set(x*Math.cos(yaw),y,-x*Math.sin(yaw)).multiplyScalar(scale))
    const arm=y===355?a.arms?.[x<0?0:1].rotation:null   // free arm pose (wave, talk) instead of the walk swing
    tmp.rotation.set((a.lean??0)+(arm?arm.x:sign*(a.swing??0)),yaw,arm?arm.z:0,'YXZ');tmp.updateMatrix()
    batch.setMatrixAt(batch.count,tmp.matrix)
    batch.setColorAt(batch.count,a.tint??(dyed?plain:materials.color))
    batch.count++
   }
  }
  for(const {batch} of parts){
   batch.visible=batch.count>0;batch.instanceMatrix.needsUpdate=true
   if(batch.instanceColor)batch.instanceColor.needsUpdate=true
  }
 }
 return {root,update,dispose(){for(const {batch} of parts){batch.dispose();batch.geometry.dispose()}materials.dispose()}}
}

