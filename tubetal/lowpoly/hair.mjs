export const HAIRSTYLES={
  w:['Bob','Glatt und lang','Hochsteckfrisur','Zöpfe','Seitenscheitel','Locken','Pixie','Pferdeschwanz','Halboffen','Flechtkranz'],
  m:['Kurzschnitt','Seitenscheitel','Tolle','Undercut','Locken','Zurückgekämmt','Dutt','Stirnfransen','Irokesenschnitt','Langer Zopf'],
};
const hash=s=>{let h=2166136261;for(const c of String(s??''))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;};
export function hairStyleFor(resident={},cut){
  const explicit=String(resident.hairStyle??resident.haarfrisur??'').match(/^([wm])[-:]([1-9]|10)$/i);
  if(explicit)return {cut:explicit[1].toLowerCase(),index:+explicit[2]-1};
  const c=cut??resident.geschlecht??resident.gender??resident.sex;
  const h=hash(resident.name??resident.id??'resident');
  const sex=/^(weiblich|female|w|f)$/i.test(c)?'w':/^(männlich|maennlich|male|m)$/i.test(c)?'m':h%2?'m':'w';
  return {cut:sex,index:Math.floor(h/2)%10};
}

const cache=new Map();
// Positions follow the resident rig, facing +Z.
export function hairParts(T,style,color=0x4a3222,helmet=false){
  if(!style||!HAIRSTYLES[style.cut]||!Number.isInteger(style.index))return [];
  const key=style.cut+':'+style.index+':'+color+':'+helmet;
  if(cache.has(key))return cache.get(key);
  const out=[], add=(geo,x,y,z,rx=0,ry=0,rz=0,c=color)=>out.push({geo,color:c,x,y,z,rx,ry,rz});
  const blob=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,c=color)=>{
    const g=new T.IcosahedronGeometry(1,1);g.scale(sx,sy,sz);add(g,x,y,z,rx,ry,rz,c);
  };
  const box=(x,y,z,a,b,c,rx=0,ry=0,rz=0)=>add(new T.BoxGeometry(a,b,c),x,y,z,rx,ry,rz);
  const cap=(theta=1.65)=>add(new T.SphereGeometry(.134,10,5,0,Math.PI*2,0,theta),0,.55,-.012,-.35);
  const tail=()=>{blob(0,.46,-.135,.07,.13,.06,.22);blob(0,.36,-.16,.045,.08,.04,.16);};
  const tie=()=>blob(0,.55,-.145,.052,.025,.048,0,0,0,0xb99860);
  cap(style.cut==='m'&&[0,3,8].includes(style.index)?1.35:1.67);
  if(style.cut==='w')switch(style.index){
    case 0:
      blob(0,.50,-.09,.12,.115,.065);
      for(const s of [-1,1])blob(s*.108,.50,0,.043,.10,.065,0,0,s*.08);
      break;
    case 1:
      blob(0,.44,-.105,.105,.19,.055);
      for(const s of [-1,1])blob(s*.10,.46,-.035,.037,.145,.05,0,0,s*.10);
      break;
    case 2:
      blob(0,.655,-.07,.083,.086,.078);blob(0,.626,-.07,.072,.022,.07,0,0,0,0xb99860);
      break;
    case 3:
      for(const s of [-1,1])for(let i=0;i<5;i++)
        blob(s*(.094-i*.004),.53-i*.043,-.055-i*.008,.038-i*.003,.043,.038-i*.003,0,0,s*(i%2?.28:-.28));
      break;
    case 4:
      blob(-.033,.633,.067,.105,.054,.072,0,0,-.35);
      blob(-.105,.51,-.015,.035,.092,.054);
      blob(0,.49,-.10,.10,.095,.055);
      break;
    case 5:
      for(let i=0;i<12;i++){
        const a=i*Math.PI*2/12;blob(Math.sin(a)*.098,.606+Math.cos(a*2)*.018,Math.cos(a)*.078-.025,.052,.052,.052);
      }
      blob(0,.52,-.105,.11,.11,.06);break;
    case 6:
      blob(-.042,.638,.071,.086,.037,.058,0,0,-.32);
      blob(-.112,.55,-.02,.028,.065,.062);
      break;
    case 7: tie();tail();break;
    case 8:
      blob(0,.58,-.135,.069,.061,.061);
      blob(0,.47,-.115,.11,.13,.05);
      blob(0,.60,-.18,.042,.035,.045,0,0,0,0xb99860);break;
    case 9:
      blob(0,.48,-.10,.105,.13,.055);
      for(let i=0;i<7;i++){
        const a=-1.25+i*2.5/6;blob(Math.sin(a)*.11,.625+Math.cos(a)*.028,-.02+Math.cos(a)*.075,.035,.032,.035);
      }
      break;
  }else switch(style.index){
    case 0: blob(0,.625,-.015,.105,.035,.105);break;
    case 1: blob(-.026,.638,.05,.106,.039,.073,0,0,-.22);break;
    case 2: blob(0,.655,.070,.088,.078,.073,-.38);break;
    case 3: blob(0,.650,-.035,.10,.048,.095);
      box(.068,.629,.04,.014,.025,.07,0,.3,0);break;
    case 4:
      for(let i=0;i<9;i++){const a=i*Math.PI*2/9;blob(Math.sin(a)*.078,.645+Math.cos(a*2)*.018,Math.cos(a)*.065-.01,.045,.047,.045);}
      break;
    case 5: blob(0,.645,-.04,.10,.042,.116,.16);break;
    case 6: blob(0,.645,-.105,.063,.071,.059);blob(0,.61,-.12,.045,.023,.04,0,0,0,0xb99860);break;
    case 7:
      for(let i=0;i<4;i++)blob(-.075+i*.05,.622,.079,.039,.047,.04,0,0,-.3);
      break;
    case 8:
      for(let i=0;i<4;i++)blob(0,.655+Math.sin(i*Math.PI/3)*.035,.09-i*.065,.035,.075,.05);
      break;
    case 9:tie();tail();break;
  }
  // The transparent Tokmond helmet has an inner radius of 0.17.
  // Keep the entire hairstyle inside its shell, including long braids.
  if(helmet)for(let i=0;i<out.length;i++){
    const p=out[i],g=p.geo.clone(),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(p.rx,p.ry,p.rz));
    m.setPosition(p.x,p.y,p.z);g.applyMatrix4(m);
    const a=g.attributes.position,v=new T.Vector3(),centre=new T.Vector3(0,.56,0);
    for(let j=0;j<a.count;j++){
      v.fromBufferAttribute(a,j).sub(centre);
      if(v.length()>.165)v.setLength(.165);
      v.add(centre);a.setXYZ(j,v.x,v.y,v.z);
    }
    a.needsUpdate=true;g.computeVertexNormals();
    out[i]={geo:g,color:p.color,x:0,y:0,z:0,rx:0,ry:0,rz:0};
  }
  cache.set(key,out);return out;
}
export function dressHair(T,p,style,color){
  if(!p?.grp||!style)return;
  for(const m of p.grp.children)if(m.userData.hair||m.geometry?.parameters?.radius===.133)m.visible=false;
  for(const q of hairParts(T,style,color)){
    const m=new T.Mesh(q.geo,new T.MeshStandardMaterial({color:q.color,flatShading:true}));
    m.position.set(q.x,q.y,q.z);m.rotation.set(q.rx,q.ry,q.rz);m.castShadow=true;m.userData.hair=true;p.grp.add(m);
  }
}