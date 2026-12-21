// Coordinates in turnaround units, feet at zero, front +Z.
export function ruler(T,id,skin) {
 const j=id==='jarl', k=id==='kometzki', b=!j&&!k
 const root=new T.Group(), legs=[],arms=[], mats=new Map()
 const cloth=j?0x325337:k?0xeee7db:0x293248, hair=j?0xb84418:k?0x593725:0x42241b
 const gold=0xe6a638, iron=0x80858b, leather=0x603921, orange=0xee6618, black=0x1d1b20
 const group=(p,x,y,z)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 let p=root
 function mesh(geo,c,x,y,z){
  if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,flatShading:true,metalness:c===gold||c===iron?.38:0,roughness:.61}))
  const m=new T.Mesh(geo,mats.get(c));p.add(m);m.position.set(x,y,z);m.castShadow=true;return m
 }
 const box=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z)
 const oval=(c,x,y,z,w,h,d)=>{let m=mesh(new T.DodecahedronGeometry(1,1),c,x,y,z);m.scale.set(w,h,d);return m}
 const ring=(c,y,a,r,h,d=1,x=0,z=0)=>{let m=mesh(new T.CylinderGeometry(a,r,h,16),c,x,y,z);m.scale.z=d;return m}
 function rod(c,a,b,r,t=r){
  const u=new T.Vector3(...a),v=new T.Vector3(...b),dir=v.clone().sub(u)
  const m=mesh(new T.CylinderGeometry(t,r,dir.length(),9),c,...u.lerp(v,.5).toArray())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m
 }
 function path(c,...pts){for(let i=1;i<pts.length;i++)rod(c,pts[i-1].slice(0,3),pts[i].slice(0,3),pts[i-1][3],pts[i][3])}
 const coin=(x,y,z,r)=>{rod(0xad7521,[x,y,z-6],[x,y,z+3],r);rod(gold,[x,y,z+3],[x,y,z+8],r,r*.82)}
 const hip=k?203:155,shoulder=k?347:302, h=k?434:j?414:375
 const body=oval(cloth,0,(hip+shoulder)/2,0,k?78:99,(shoulder-hip)/2+42,k?58:77)
 ring(cloth,shoulder-22,k?72:85,k?76:96,81,.76)
 ring(cloth,hip+43,k?76:94,k?72:93,88,.8)
 ring(cloth,hip+21,k?73:88,k?70:98,70,.79)
 ring(skin,shoulder+41,35,39,65)
 for(const s of [-1,1]){
  const leg=group(root,s*42,hip,0);legs.push(leg);p=leg
  const pants=k?cloth:j?0x403221:0x202534,shoe=k?cloth:j?leather:black
  const boot=b?31:78
  rod(pants,[0,0,0],[s*6,boot-hip,0],k?34:41,k?27:24)
  ring(shoe,boot/2-hip,24,22,boot,1,s*6)
  ring(k?iron:0x261d19,6-hip,27,28,10,1.74,s*9,18)
  oval(shoe,s*9,19-hip,19,28,18,49)
  if(!b)ring(k?orange:0x885834,boot-hip,k?27:29,k?27:33,k?9:23,1,s*6)
  if(k){box(orange,s*32,-25,0,10,63,33);oval(iron,s*4,-89,25,20,23,11)}
  p=root
  const arm=group(root,s*(k?74:83),shoulder,0);arms.push(arm);p=arm
  const glove=k?iron:skin
  oval(cloth,0,-13,0,31,36,35)
  rod(cloth,[0,0,0],[s*9,-59,3],31,27)
  rod(j?skin:cloth,[s*9,-52,3],[s*6,-111,15],27,20)
  ring(j?leather:k?iron:0xe9e5e0,-107,23,22,j?38:10,1,s*6,15)
  oval(glove,s*6,-133,19,21,26,22)
  if(k)ring(orange,-18,33,33,13)
 }
 p=root
 if(k){
  ring(iron,382,60,55,17)
  ring(iron,226,79,79,20,.8);box(iron,0,226,64,32,24,8)
  box(orange,-32,340,56,30,17,6)
  for(let i=0;i<3;i++){box([0xb32c24,0x327595,orange][i],18+i*13,343,57,10,14,5);coin(18+i*13,329,59,6)}
  box(cloth,0,316,-80,119,155,60)
  for(const s of [-1,1]){
   box(orange,s*63,301,24,16,128,34)
   box(iron,s*71,225,12,23,32,31)
   box(iron,s*29,281,-113,23,39,9)
   path(iron,[s*64,267,-26,6],[s*83,270,-77,6],[s*32,309,-126,6])
  }
  box(iron,0,362,-112,59,25,9)
  box(cloth,0,292,-114,109,91,9)
  for(const s of [-1,1]){box(iron,s*27,292,-121,29,18,7);box(iron,s*27,266,-121,26,6,7)}
 }else{
  for(const s of [-1,1]){
   for(let i=0;i<10;i++){
    const f=i/10
    const link=mesh(new T.TorusGeometry(6,2.4,4,8),gold,s*62*(1-f),316-91*f,43+32*Math.sin(f*1.57))
    link.scale.y=1.36;link.rotation.z=-s*.53;link.rotation.y=i%2?.92:0
   }
   if(b){
    box(0xfaf1e4,s*14,305,62,23,57,7).rotation.z=-s*.46
    box(0x38435a,s*40,282,56,22,87,18).rotation.z=-s*.5
    box(cloth,s*66,184,53,35,11,10).rotation.y=s*.65
    rod(cloth,[s*40,177,-35],[s*49,80,-61],48,20)
   }
  }
  coin(0,211,75,18)
  if(b){box(black,0,295,64,15,51,8);coin(0,180,74,5)}
  if(j){
   ring(leather,190,92,90,23,.84);box(iron,0,190,77,32,26,6);box(leather,6,190,81,31,15,6)
   ring(cloth,132,97,99,23,.79)
   ring(0xb19264,118,98,100,12,.79)
   // Pleated cape with continuous woven border.
   const point=(i,f)=>[i*(6+4*f),350-f*(260+7*Math.cos(i*.8)), -87-25*f+Math.pow(i/12,2)*39+Math.cos(i*1.6)*(6+5*f)]
   for(const [a,d,c] of [[0,.94,0x972728],[.94,.96,gold],[.96,1,0x972728]]){
    const verts=[]
    for(let i=-12;i<12;i++){
     const A=point(i,a),B=point(i+1,a),C=point(i,d),D=point(i+1,d)
     verts.push(...A,...B,...C,...C,...B,...D)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
    mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,flatShading:true}),0,0,0)
   }
   for(let i=-8;i<=8;i++)rod(i%2?0x926844:0x765034,[i*11,351,-61],[i*13,272+Math.abs(i)*6,-107+Math.abs(i)*4],23,1)
   for(const s of [-1,1]){
    oval(0x725037,s*71,340,-7,51,33,63)
    for(let i=0;i<10;i++)rod([0x956941,0x68432e,0xab8053][i%3],[s*(52+i*5),356,-48+i*10],[s*(74+i*6),308+i%3*8,-61+i*12],20,1)
    coin(s*57,333,60,14)
   }
  }
 }
 const head=group(root,0,h,0);p=head
 oval(skin,0,0,0,k?47:57,60,49)
 oval(skin,0,-12,25,40,30,31)
 ring(skin,-23,k?42:51,k?37:43,50,.92,0,4)
 oval(skin,0,-37,24,36,21,32)
 oval(hair,0,14,-16,k?50:j?50:60,57,j?35:46)
 for(const s of [-1,1]){
  oval(skin,s*(k?46:56),-3,0,12,18,10)
  oval(hair,s*(k?39:48),17,16,8,28,12)
  oval(0xfff6e8,s*19,4,47,15,10,7)
  oval(k?0x295776:black,s*17,5,53,5,6,3)
  oval(0xffffff,s*17-1,7,56,1.6,1.6,1)
  rod(hair,[s*6,12,53],[s*35,k?16:23,38],6,5)
  if(!k)path(hair,[0,-17,62,7],[s*16,-19,63,12],[s*36,-30,53,7],[s*49,j?-40:-20,42,1])
 }
 rod(0x772e21,[-16,k?-29:-32,53],[0,-32,57],1.6);rod(0x772e21,[0,-32,57],[17,k?-26:-32,53],1.6)
 oval(k?skin:0xd97055,0,-6,57,k?10:16,13,15)
 if(b){
  ring(black,42,80,78,10,.89)
  ring(0x212737,88,60,51,90)
  ring(0xb52a26,57,54,53,20)
 }else if(k){
  rod(hair,[10,43,23],[-28,70,42],23,3)
  let glass=mesh(new T.SphereGeometry(76,32,24),new T.MeshPhongMaterial({color:0xbcecff,transparent:true,opacity:.115,depthWrite:false,shininess:85}),0,7,0)
  glass.castShadow=false
  glass.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    diffuseColor.a=.07+.85*edge;
    outgoingLight+=vec3(.32,.68,.85)*edge;
    #include <opaque_fragment>`)
  }
  rod(iron,[44,65,0],[51,109,0],5,2)
  oval(new T.MeshBasicMaterial({color:0xff3123}),51,109,0,9,9,9)
 }else{
  rod(hair,[0,-28,28],[0,-99,48],47,4)
  oval(0xcd511a,0,-61,55,25,35,16)
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)oval(i%2?hair:0xd65b20,s*(38-i%2*4),-38-i*15,56,10,15,12)
   ring(gold,-80,11,11,8,1,s*36,56)
   path(0xf6dfab,[s*41,46,0,17],[s*67,62,0,13],[s*73,80,0,8],[s*61,107,0,1])
   rod(gold,[s*47,50,0],[s*53,54,0],19,18)
  }
  mesh(new T.SphereGeometry(57,14,6,0,Math.PI*2,0,Math.PI/2),iron,0,23,0)
  ring(gold,25,58,59,14)
  path(gold,[0,1,60,7],[0,30,59,8],[0,65,39,8],[0,81,0,8],[0,65,-39,8],[0,25,-57,8])
  for(let i=-3;i<=3;i++)oval(gold,58*Math.sin(i*.39),25,58*Math.cos(i*.39),4,4,4)
 }
 p=group(root,0,shoulder,0)
 const folded=p
 for(const s of [-1,1]){
  const x=s*(k?74:83), y=s*11-54
  oval(cloth,x,-13,0,31,36,35)
  rod(cloth,[x,-5,0],[x,y,55],32,26)
  oval(j?skin:cloth,x,y,55,28,27,28)
  rod(j?skin:cloth,[x,y,55],[s*42,y+2,91],27,24)
  rod(j?leather:cloth,[s*47,y,90],[-s*15,y+17,99+s*9],26,20)
  rod(j?0x92623d:k?iron:0xffffff,[-s*10,y+16,99+s*13],[-s*19,y+18,100+s*9],22)
  oval(k?iron:skin,-s*37,y+24,105+s*6,24,13,14)
  if(k)box(orange,x+s*27,-20,17,7,22,32)
 }
 function pose(idle){folded.visible=idle;arms.forEach(a=>a.visible=!idle)}
 pose(true)
 root.scale.setScalar(.00155)
 return {root,head,body,arms,legs,pose}
}

