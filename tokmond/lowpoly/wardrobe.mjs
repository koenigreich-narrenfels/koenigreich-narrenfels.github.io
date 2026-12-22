import { designs } from './wardrobe-data.mjs';

const colors = [
  ['dunkelblau',0x243b62],['marineblau',0x24395b],['nachtblau',0x202c52],['indigoblau',0x394680],['indigo',0x394680],
  ['blaugrau',0x677d91],['rußblau',0x455b70],['rauchblau',0x65819a],['taubenblau',0x829bad],['kobaltblau',0x285cb8],
  ['hellblau',0x92c9e6],['blau',0x467cba],['violett',0x7955a2],['pflaumen',0x73456b],['lavendel',0xa48ac4],['lila',0x875cb3],
  ['bordeaux',0x752d43],['burgunder',0x702d42],['weinrot',0x81374b],['karminrot',0xa52b37],['korallrot',0xe36c58],
  ['tomatenrot',0xd44732],['rostrot',0xa34b32],['rostfarb',0xa45b3a],['rot',0xc53e3d],
  ['dunkelgrün',0x294e3b],['olivgrün',0x687341],['olivfarb',0x697044],['oliv',0x697044],['moosgrün',0x567447],
  ['fichtengrün',0x31543d],['salbeigrün',0x88a78c],['salbei',0x88a78c],['mintgrün',0x8bc9b2],['grün',0x48835a],
  ['petrol',0x286b75],['türkis',0x319c9c],['fischblau',0x4b8db2],
  ['dunkelgrau',0x41444d],['graphitgrau',0x484c54],['anthrazit',0x373a42],['basaltgrau',0x50545c],['schiefergrau',0x68727e],
  ['staubgrau',0x88867f],['rußgrau',0x4c4946],['silbergrau',0xa6a9ae],['grau',0x777b83],
  ['schwarz',0x26252b],['dunkel',0x45424a],['weiß',0xe9e9e3],['weiss',0xe9e9e3],['elfenbein',0xe8dec4],['creme',0xe5d4af],
  ['sand',0xc3a574],['beige',0xc7b394],['ocker',0xb4833e],['honiggelb',0xd4a03e],['gelb',0xe0b744],
  ['orange',0xde7537],['gold',0xc9a14b],['kupfer',0xb66e46],['braun',0x76513a],['leder',0x75513c],
  ['schiefer',0x667280],['tonrot',0xa9533c],['teerbraun',0x584033],['teer',0x51453c],['asch',0x85817c],
].sort((a,b)=>b[0].length-a[0].length);

const normal = s => String(s??'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
const hash = s => {let h=2166136261; for(const c of String(s??'')) h=Math.imul(h^c.codePointAt(0),16777619); return h>>>0;};
const aliases = {aerztin:'arzt',aerzt:'arzt',baeuerin:'bauer',bauern:'bauer',polizistin:'polizist',feuerwehrfrau:'feuerwehr',
  fischerin:'fischer',koechin:'koch',kommandantin:'kommandant',skaldin:'skalde',faehrfrau:'faehrmann',hornblaeserin:'hornblaeser',
  raumpilotin:'raumpilot',astronautin:'astronaut',stationsleiterin:'stationsleiter',tavernenwirtin:'tavernenwirt',
  arztin:'arzt',elektrikerin:'elektriker',raketentechnikerin:'raketentechniker'};
function jobKey(s){let k=normal(s); if(aliases[k])return aliases[k]; if(k.endsWith('innen'))k=k.slice(0,-5);
  else if(k.endsWith('in'))k=k.slice(0,-2); return aliases[k]??k;}
const keys = new Map(Object.entries(designs).map(([city,rows])=>[city,rows.map(([job],i)=>({key:jobKey(job),i})).sort((a,b)=>b.key.length-a.key.length)]));
const palette = {
  tubetal:[0x5377a0,0x95634a,0x52785e,0x836791,0x9a6548],
  instad:[0x607447,0x826344,0x526378,0x785166,0x786c4f],
  tokmond:[0x486787,0x70858a,0x76587c,0x58766a,0x806454],
};
function describe(city,i,description,cut){
  const words=description.toLowerCase().match(/[\p{L}]+/gu)??[];
  const found=[]; for(const word of words){const c=colors.find(([name])=>word.startsWith(name)); if(c&&!found.includes(c[1]))found.push(c[1]);}
  const base=found[0]??palette[city][i%5], accent=found[1]??[0xc5a06b,0x656b78,0xe0d4b8,0x946549,0x798c73][i%5];
  const s=description.toLowerCase();
  const style=/latzhose/.test(s)?'overall':/schürze/.test(s)?'apron':/weste/.test(s)?'vest':/mantel|umhang|überwurf|parka/.test(s)?'coat':
    /overall|anzug|suit|kombi/.test(s)?'overall':/tunika|kleid|rock/.test(s)?'tunic':'jacket';
  const head=/helm|visier/.test(s)?'helmet':/schleier/.test(s)?'veil':/haube|mütze|kappe/.test(s)?'cap':
    /strohhut|binsenhut|filzhut|schleierhut/.test(s)?'straw':/kopftuch|haartuch|bandana/.test(s)?'scarf':null;
  const longHem=/kleid|rock/.test(s) && !/mantelrock|wollrock/.test(s);
  return {fixed:base,pants:found[2]??(style==='overall'?base:0x454450),
    wear:{style,accent,head,cut,pattern:i%6,longHem,space:city==='tokmond',
      stripes:/streif|kariert|borte|reflex|marken|gurte/.test(s),
      bag:/tasche|beutel|koffer|mappe|korb|box/.test(s),
      visor:/brille|visier|lampe|scanner|messgerät|messmodul|manometer/.test(s),
      strap:/gurt|kreuz|riemen|gürtel|bandage/.test(s)}};
}

// 0 = weiblich, 1 = maennlich. Stored choice first, then the job form (Baeckerin, Hausfrau), else male for a job.
function cutOf(job,resident){
  const sex=normal(resident.geschlecht??resident.gender??resident.sex);
  if(/^(weiblich|female|w|f)$/.test(sex))return 0;
  if(/^(maennlich|male|m)$/.test(sex))return 1;
  return normal(job).split(' ').some(w=>/..(in|frau)$/.test(w)&&!/^(pinguin|delfin)$/.test(w))?0:1;
}

// 50 designs per city. Explicit outfitId and cut are optional. Names keep the same look across reloads.
export function wardrobeLook(city,job,resident={}){
  const rows=designs[city]; if(!rows||(!job&&!resident.outfitId))return null;
  let index=-1;
  const match=String(resident.outfitId??'').match(new RegExp('^'+city+':(\\d{1,2})$'));
  if(match && +match[1]>=1 && +match[1]<=50) index=+match[1]-1;
  if(index<0){
    const normalized=' '+normal(job)+' ', k=jobKey(job);
    const group=keys.get(city).find(({key})=>k===key || normalized.includes(' '+key+' ') || jobKey(normal(job).split(' ')[0])===key);
    const cut=cutOf(job,resident);
    if(group)index=group.i*2+cut;
    else {
      const i=hash(normal(job))%rows.length, row=rows[i];
      const desc=row[cut+1], look=describe(city,i*2+cut,desc,cut===0?'weiblich':'maennlich');
      Object.assign(look.wear,{head:null,bag:false,visor:false,strap:false,stripes:false,...(look.wear.style==='apron'&&{style:'jacket'})});   // unknown job: plain clothes, no foreign tools
      return {...look,id:city+':'+normal(job).replace(/ /g,'-'),fallback:true};
    }
  }
  const row=rows[Math.floor(index/2)], slot=index%2;
  const cut=cutOf(job,resident)?'maennlich':'weiblich';
  return {...describe(city,index,row[slot+1],cut),id:city+':'+String(index+1).padStart(2,'0'),job:row[0]};
}

const partsCache=new Map();
// Coordinates use the shared 0.67-high resident rig, facing +Z.
export function wardrobeParts(T,w){
  if(!w)return [];
  const key=JSON.stringify(w); if(partsCache.has(key))return partsCache.get(key);
  const out=[], B=(x,y,z)=>new T.BoxGeometry(x,y,z), C=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n);
  const add=(geo,color,x,y,z,rx=0,ry=0,rz=0)=>out.push({geo,color,x,y,z,rx,ry,rz});
  const box=(c,x,y,z,a,b,d,rx=0,ry=0,rz=0)=>add(B(a,b,d),c,x,y,z,rx,ry,rz);
  const a=w.accent, dark=0x493e38, metal=0xb9bec4;
  if(w.style==='apron'){
    box(a,0,.265,.137,.17,.20,.018);
    for(const s of [-1,1])box(a,s*.055,.37,.11,.022,.09,.014,0,0,-s*.2);
  }else if(w.style==='vest'||w.style==='coat'||w.style==='jacket'||w.style==='tunic'){
    for(const s of [-1,1])box(a,s*.069,.32,.135,.065,.17,.018,0,0,s*.05);
    if(w.style==='coat')add(C(.107,.145,.12),a,0,.215,0);
    if(w.style==='tunic'||w.longHem)add(C(.105,.145,.075),a,0,.19,0);
  }else if(w.style==='overall'){
    box(a,0,.33,.14,.11,.12,.018);
    for(const s of [-1,1])box(a,s*.072,.38,.1,.025,.075,.016,0,0,-s*.12);
  }
  if(w.cut==='weiblich'){
    box(a,-.045,.355,.155,.032,.105,.012,0,0,-.42);
    box(a,.045,.355,.155,.032,.105,.012,0,0,.42);
  }else{
    for(const s of [-1,1])box(a,s*.042,.395,.092,.04,.034,.018,0,0,s*.23);
  }
  if(w.stripes)for(const y of [.24,.27])box(a,0,y,.15,.15,.012,.012);
  if(w.strap)box(a,0,.33,.15,.023,.20,.012,0,0,-.55);
  if(w.bag){box(dark,.115,.22,.11,.07,.08,.05);box(metal,.115,.24,.14,.024,.016,.012);}
  if(w.visor){box(metal,-.065,.375,.15,.045,.045,.02);box(0x39879a,-.065,.375,.164,.027,.027,.01);}
  box(dark,0,.205,.145,.20,.018,.014);
  box(metal,0,.205,.157,.028,.022,.012);
  // Alternating seam and pocket placement keeps neighbouring designs distinct.
  for(let i=0;i<1+w.pattern%3;i++)box(metal,.022,.285+i*.035,.17,.012,.012,.009);
  const side=w.pattern<3?-1:1;
  box(a,side*.075,.285,.171,.05,.043,.012);
  if(w.pattern%2)for(const s of [-1,1])box(a,s*.153,.30,.027,.014,.08,.04);
  else box(a,0,.403,.068,.14,.018,.07);
  if(w.space){
    box(metal,-.065,.375,.138,.036,.035,.012);
    if(w.pattern%2)box(a,.09,.33,.14,.045,.065,.018);
  }else if(w.head){
    if(w.head==='straw'){add(C(.20,.20,.014),a,0,.62,0);add(C(.09,.12,.085),a,0,.664,0);}
    else if(w.head==='helmet'){add(new T.SphereGeometry(.14,8,4,0,Math.PI*2,0,Math.PI/2),a,0,.59,0);add(C(.145,.145,.02),dark,0,.595,0);}
    else if(w.head==='veil'){add(C(.13,.15,.035),a,0,.62,0);add(C(.13,.15,.12),a,0,.555,-.02);}
    else {add(new T.SphereGeometry(.136,8,4,0,Math.PI*2,0,Math.PI/2),a,0,.59,-.01);
      if(w.head==='cap')box(a,0,.60,.14,.14,.014,.06);
      if(w.head==='scarf')box(a,0,.48,-.10,.07,.14,.035);}
  }
  partsCache.set(key,out); return out;
}

export function dressWardrobe(T,p,look){
  if(!look||!p.body)return;
  p.body.material=p.body.material.clone();p.body.material.color.set(look.fixed);
  for(const arm of p.arms){const m=arm.children[0];m.material=m.material.clone();m.material.color.set(look.fixed);}
  if(look.wear.head)for(const m of p.grp.children)if(m.userData.hair||m.geometry?.parameters?.radius===.133)m.visible=false;
  for(const part of wardrobeParts(T,look.wear)){
    const m=new T.Mesh(part.geo,new T.MeshStandardMaterial({color:part.color,flatShading:true}));
    m.position.set(part.x,part.y,part.z);m.rotation.set(part.rx,part.ry,part.rz);m.castShadow=true;p.grp.add(m);
  }
  for(const leg of p.legs??[]){
    const m=new T.Mesh(new T.BoxGeometry(.076,.105,.076),new T.MeshStandardMaterial({color:look.pants}));
    m.position.y=-.057; m.castShadow=true;leg.add(m);
  }
}