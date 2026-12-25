// Ten collections per town. Each entry selects its own detailing and proportions.
const lists={
tubetal:`Obst|Apfel|Birne|Pflaume|Zitrone|KÃ¼rbis|Tomate|Kirschen|Quitte|Melone|Pfirsich
Backstube|Bauernbrot|Brezel|Sesamring|Baguette|Rosinenschnecke|MehlbrÃ¶tchen|Zopf|Stuten|Mohnstange|Fladen
TÃ¶pferei|Tonkrug|Milchkanne|Senftopf|Weinkaraffe|Schmalztiegel|Wasseramphore|Bauchvase|Honigtopf|Teekanne|Blumentopf
Garten|GieÃŸkanne|Laubrechen|Grabegabel|Pflanzkelle|Blumenhacke|Spaten|Besen|Heugabel|Sense|Dreschflegel
Schreibstube|Siegelbrief|Grundbuch|Marktordnung|Federkiel|Tintenfass|Schreibtafel|Pergamentrolle|Stempel|Kassenbuch|Lesepult
Zunft|Schusterhammer|HolzklÃ¼pfel|Stechbeitel|HandsÃ¤ge|Maurerkelle|Schraubzwinge|Holzhobel|WinkelmaÃŸ|Feile|Zollstock
Stoffe|WollknÃ¤uel|Garnspule|Leinenballen|Schneiderkissen|Stickrahmen|Stoffrolle|FÃ¤rberbÃ¼ndel|Nadelrolle|Wollstrang|Bortenband
Markt|Apfelstiege|Eierkorb|MÃ¶hrenkiste|Kartoffelsack|Traubenkorb|Kohlsteige|Pilzkorb|LauchbÃ¼ndel|Beerenkorb|KrÃ¤uterkasten
KÃ¼che|Bratpfanne|Suppenkelle|Nudelholz|Schneidebrett|Butterfass|Kochtopf|PfeffermÃ¼hle|KochlÃ¶ffel|Kuchenform|MÃ¶rser
Fest|Wimpelstange|Papierlaterne|Dorfkrone|Schellenstab|Tanzband|Maikranz|Zuckerstandschild|Rassel|Festkerze|Spielwindrad`,
instad:`Klingen|Bartaxt|Doppelaxt|Wurfaxt|Enterbeil|Langschwert|Saxmesser|Runendolch|Blattspeer|Harpune|Dreizack
Schildwall|Sonnenschild|Wolfsbuckler|Drachenschild|Eisschild|Rabenrundschild|Turmschild|KÃ¶nigsschild|Streifenschild|Kreuzschild|Dornenbuckler
Seefang|Hering|Kabeljau|Lachs|Scholle|Makrele|Aal|Rotbarsch|Hecht|Forelle|Heilbutt
Werft|Steuerruder|Paddel|Bootshaken|Schiffsanker|Taurolle|Poller|Takelblock|Segelnadel|Senklot|Wurfleine
Runen|Feuersteinrune|Froststele|Sonnenmonolith|Gezeitenstein|Ahnenplatte|Sturmsplitter|BÃ¤renobelisk|Nebelrune|Donnertafel|WÃ¤chterstein
Trinkhalle|Methorn|Jagdhorn|Kriegshorn|Silberhorn|Ochsenhorn|Drachenhorn|Signalhorn|Hirtenhorn|Muschelhorn|Jarlsruf
SchÃ¤tze|Bernsteinkette|Silberreif|Goldfibel|Bronzespange|Runenamulett|Jarlskrone|Halsring|Perlenarmband|Eisenring|Drachentaler
Schmiede|Amboss|Schmiedezange|SchlackenschÃ¶pfer|Nietenhammer|Blasebalg|Schleifstein|Eisenbarren|Gussform|Schmiedekeil|KettenstÃ¼ck
Schiffe|Drachenboot|Knarr|Fischerboot|FÃ¤hre|Langschiff|KÃ¼stensegler|RobbenjÃ¤ger|Lastkahn|SpÃ¤herboot|KÃ¶nigsbarke
Nordlicht|Pechfackel|Runenleuchte|Sturmlampe|Feuerschale|Signalfeuer|Eisleuchter|Talglicht|Wachfeuer|Kohlenkorb|Langhauslampe`,
tokmond:`Raumfahrt|Mondrakete|FrachtfÃ¤hre|Rettungskapsel|Testbooster|Orbiter|LandefÃ¤hre|AbfangjÃ¤ger|Tankrakete|Sternenkreuzer|Mikroshuttle
Satelliten|Wettersatellit|Navigationsrelais|Solarsammler|Spionagesonde|KommunikationswÃ¼rfel|Kartografiesonde|SonnenwÃ¤chter|Orbitallabor|Gravitationsmesser|Funkbake
Kristalle|Mondquarz|Plasmageode|Eiskristall|Sternensalz|Leuchtspat|Lavakern|Kobaltprisma|Sonnenstein|Neonit|Vakuumglas
Energie|Ionenakku|Plasmazelle|Fusionskern|Notstromblock|Photonenpatrone|Sauerstoffkartusche|KÃ¼hlmitteltank|AntimateriekÃ¤fig|Brennstoffstab|Ladekondensator
Instrumente|Strahlenscanner|FunkgerÃ¤t|Holografiepad|Spektralanalysator|Dosimeter|LuftprÃ¼fer|Orbitcomputer|Seismograf|Biomonitor|Sternennavigator
Rover|Bohrrover|Transportbuggy|Mondjeep|Kettenraupe|Erkundungsrad|Eissammler|Laserwagen|Antennenmobil|Reparaturrover|Marsquad
Werkstatt|Plasmaschneider|Laserbohrer|Greifklaue|Magnetsonde|SchweiÃŸpistole|Ionenlanze|DruckschlÃ¼ssel|Saugheber|Impulsgeber|Nanoinjektor
Drohnen|Kameradrohne|Paketcopter|Wartungskugel|Flugauge|Suchdrohne|MinenwÃ¤chter|Lichtdrohne|Probenflieger|Funkdrohne|Rettungscopter
Planeten|Ringplanet|Doppelmond|Roter Zwerg|Eiswelt|Gasriese|Kratermond|Komet|Lavamond|Wasserplanet|Asteroid
Station|RadarschÃ¼ssel|Mondflagge|Luftschleuse|Solarmast|Signalantenne|Teleskop|Landebake|Gravitationsring|Sauerstoffmodul|Andockturm`
}
export const inventory=Object.fromEntries(Object.entries(lists).map(([town,rows])=>[town,rows.split('\n').flatMap((line,g)=>{
 const [group,...items]=line.split('|')
 return items.map((name,i)=>({name,group,g,i}))
})]))
for(const items of Object.values(inventory))items.push({name:'Paket',group:'Versand',g:30,i:0})

export function animateParcel(parcel,seconds,action='both'){
 const body=parcel.getObjectByName('Karton'), lid=body.getObjectByName('Deckel')
 const t=Math.max(0,Math.min(1,seconds/1.6))
 const tilt=action==='lift'?0:.135*Math.sin(6*Math.PI*t)*Math.sin(Math.PI*t)**2
 body.rotation.z=tilt
 body.position.y=-.325+.46*Math.abs(Math.sin(tilt))
 const u=Math.max(0,Math.min(1,(seconds-(action==='both'?1.5:0))/1.18))
 lid.rotation.x=action==='shake'?0:-1.08*u*u*(3-2*u)
}

export function prop(T,town,index){
 const {name,g,i}=inventory[town][index]
 const root=new T.Group();root.name=name
 const [base,edge,metal,light]={
 tubetal:[0x94502d,0xf5bd50,0x697781,0xffe6ae],
 instad:[0x633825,0xe3aa45,0x8199ab,0xe4e9dc],
 tokmond:[0xe8ecf1,0xff6a23,0x273953,0x42ebff]}[town]
 const c=[0xdd4439,0x9dbd44,0x794896,0xf2d641,0xff8024,0xc52724,0xab2046,0xe7bd43,0x338755,0xff9976][i]
 const mats=new Map(),pi=Math.PI,t=pi*2,n=3+i%5
 function mesh(geo,color,x,y,z){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,flatShading:true,metalness:color===metal?.55:.06,roughness:.65}))
  const m=new T.Mesh(geo,mats.get(color));root.add(m);m.position.set(x,y,z);m.castShadow=true;return m
 }
 const box=(col,x,y,z,w,h,d,r=0)=>{const m=mesh(new T.BoxGeometry(w,h,d),col,x,y,z);m.rotation.z=r;return m}
 const cyl=(col,x,y,z,r,h,b=r,s=12)=>mesh(new T.CylinderGeometry(r,b,h,s),col,x,y,z)
 const ball=(col,x,y,z,w,h=w,d=w)=>{const m=mesh(new T.DodecahedronGeometry(1,1),col,x,y,z);m.scale.set(w,h,d);return m}
 const ring=(col,x,y,z,r,w=.055)=>mesh(new T.TorusGeometry(r,w,6,24),col,x,y,z)
 const rim=(col,y,r,w)=>ring(col,0,y,0,r,w).rotation.x=pi/2
 const around=(count,r,fn)=>{for(let k=0;k<count;k++)fn(Math.sin(t*k/count)*r,Math.cos(t*k/count)*r,k)}
 const pair=fn=>{fn(-1);fn(1)}
 const bar=(h=1.5)=>cyl(base,0,0,0,.056,h)
 const disk=(col,x,y,z,r,h=.12,s=16)=>cyl(col,x,y,z,r,h,r,s).rotation.x=pi/2
 const panel=(x,y,w,h)=>{box(0x244888,x,y,0,w,h,.08);for(let j=0;j<=4;j++)box(light,x+w*(j/4-.5),y,.045,.015,h,.01);box(light,x,y,.045,w,.02,.01)}
 const jewel=(x,y,z,r)=>mesh(new T.OctahedronGeometry(r),c,x,y,z)
 if(g===30){
  const body=new T.Group(),lid=new T.Group()
  body.name='Karton';lid.name='Deckel'
  root.add(body);body.add(lid);lid.position.set(0,.56,-.36)
  const kraft=0xc37b42,tape=0xf5c384
  body.add(box(kraft,0,.025,0,.92,.05,.72))
  pair(s=>{
   body.add(box(kraft,0,.28,s*.34,.92,.56,.04),box(kraft,s*.44,.28,0,.04,.56,.64))
   body.add(box(tape,0,.28,s*.362,.13,.56,.008))
  })
  body.add(box(0xfff9df,.25,.32,.366,.25,.16,.01))
  for(let j=0;j<9;j++)body.add(box(0x302336,.16+j*.022,.32,.373,j%3?.009:.017,.09,.006))
  lid.add(box(0xe39c59,0,.045,.36,1,.09,.8),box(tape,0,.048,.36,.135,.098,.805))
  animateParcel(root,0)
  return root
 }
 const a=.26+i*.022
 switch(({tubetal:0,instad:10,tokmond:20})[town]+g){
 case 0:
  ball(c,0,0,0,.49,[.48,.5,.61,.36,.33,.41,.45,.55,.72,.44][i])
  if(i===1)ball(c,0,.36,0,.32,.4)
  if(i===4)around(9,.32,(x,z)=>ball(c,x,0,z,.23,.39))
  if(i===6)ball(c,.7,0,0,.4)
  cyl(base,0,.52,0,.04,.48).rotation.z=-.2;ball(0x429643,.21,.69,0,.23,.07,.12);break
 case 1:{
  const bread=i===8?base:0xd98b38
  if([1,2,4].includes(i)){ring(bread,0,0,0,.4,.16);if(i===1)pair(s=>ring(bread,s*.24,.14,0,.25,.1));if(i===4)ring(edge,0,0,0,.16,.13)}
  else ball(bread,0,0,0,[.72,0,0,1.3,0,.48,.9,.83,1.1,.75][i],i===9?.14:.34,.41)
  for(let j=0;j<n;j++)if(i===6)ball(edge,(j-1)*.44,0,0,.32,.37,.38);else if(![1,2,4].includes(i))box(light,(j-(n-1)/2)*.16,.22,.17,.055,.16,.23,-.4)
  if(i===2)around(16,.4,(x,y)=>ball(light,x,y,.16,.025))
  break}
 case 2:{
  const h=[.85,1.2,.53,1.4,.4,1.28,1,.65,.71,.76][i],r=[.32,.2,.39,.13,.43,.22,.18,.33,.24,.52][i]
  cyl(i%2?light:base,0,h*.25,0,.48,h*.5,.34);cyl(i%2?light:base,0,h*.75,0,r,h*.5,.48)
  rim(edge,h,r);rim(c,h*.47,.47,.033)
  if([0,1,5,8].includes(i))ring(base,.45,h*.55,0,.23)
  if(i===5)ring(base,-.45,h*.55,0,.23)
  if(i===8)cyl(light,-.52,.46,0,.08,.54,.15).rotation.z=.85
  if([2,4,7,8].includes(i))cyl(edge,0,h+.06,0,.1,.13,r+.05)
  break}
 case 3:case 5:
  if(g===3&&!i){cyl(0x469675,0,0,0,.4,.7);ring(metal,.4,0,0,.28);cyl(metal,-.58,.12,0,.06,.85,.14).rotation.z=.89;break}
  bar(i===9?2:1.55)
  if(g===3){
   if([1,2,7].includes(i)){const count=i===1?10:i===2?4:3;box(metal,0,.7,0,.93,.1,.1);for(let j=0;j<count;j++)cyl(metal,-.42+.84*j/(count-1),.87,0,.012,i===1?.26:.58,.048)}
   else if(i===8||i===4)box(metal,.38,.72,0,i===8?1.1:.55,.17,.07,i===8?.28:0)
   else if(i===9)box(base,.23,1.16,0,.13,.91,.12,-.5)
   else cyl(i===6?edge:metal,0,.88,0,i===3?.08:.36,.55,.15,i===6?14:4)
  }else{
   if(i<2)box(i?base:metal,0,.68,0,i?.86:.63,i?.44:.25,.3)
   if([2,3,4,8].includes(i))box(metal,0,.83,0,[0,0,.14,.52,.45,0,0,0,.23][i],.86,.08)
   if(i===3||i===8)for(let k=0;k<8;k++)box(light,i===3?.27:0,.48+k*.1,.05,i===3?.1:.22,.04,.04,.35)
   if(i===5||i===7)box(metal,.36,.7,0,.81,.1,.13)
   if(i===5)box(metal,.36,-.4,0,.81,.1,.13)
   if(i===6){box(base,0,0,0,1.35,.39,.43);box(metal,0,.2,0,.12,.66,.33,.5)}
   if(i===9)for(let k=0;k<14;k++)box(light,0,k*.13-.86,.055,.1,.018,.02)
  }break
 case 4:
  if(i===3){bar();for(let j=0;j<9;j++)pair(s=>box(light,.11*s,j*.09,0,.34,.09,.04,s*.53))}
  else if(i===4||i===7){cyl(metal,0,0,0,.33,.32);cyl(i===7?base:0x172446,0,.28,0,.17,i===7?.65:.16)}
  else if(i===6){box(light,0,0,0,.9,1,.05);pair(s=>cyl(base,0,.5*s,0,.11,1.12).rotation.z=pi/2)}
  else{box(i===0?light:base,0,0,0,1,i===0?.66:1.27,.14);box(i===5?metal:light,0,0,.08,.84,i===0?.55:1.1,.03)
   for(let j=0;j<i+1;j++)box(base,0,.38-j*.09,.11,.62,.028,.02)
   if(i===0)disk(c,0,0,.14,.14)
   if(i===9)box(base,0,-.8,0,.39,.9,.4)
  }break
 case 6:
  if(i===4||i===8)ring(base,0,0,0,.53,i===4?.045:.15)
  else if(i===0||i===3)ball(c,0,0,0,.52,i?.28:.53,.48)
  else{cyl(c,0,0,0,a,i===9?.3:1.05);pair(s=>cyl(base,0,s*(i===9?.16:.53),0,a+.08,.06))}
  if(i!==4)for(let k=0;k<n;k++)rim(light,(k-(n-1)/2)*.07,i===0||i===3?.49:a,.02)
  break
 case 7:{
  const hue=[0xc82e24,0xffedcd,0xff7423,0xc79955,0x563984,0x82bd47,0xcc7744,0x64aa40,0xb63871,0x368459][i]
  if(i%2)cyl(base,0,0,0,.59,.56,.45);else box(base,0,0,0,1.24,.52,.85)
  for(let j=0;j<6;j++){const x=j%3*.34-.34,z=j<3?.16:-.16
   ball(hue,x,.34,z,.17,[.18,.24,.41,.2,.13,.26,.12,.54,.15,.32][i])
   if([2,6,7,9].includes(i))ball(i===6?base:0x509843,x,i===6?.47:.73,z,.19,.1)
  }
  if([1,4,6,8].includes(i))ring(edge,0,.24,0,.62,.04)
  break}
 case 8:
  if(i===3){box(base,0,0,0,.88,1.2,.13);ring(base,0,.69,0,.13);break}
  if([0,1,7].includes(i)){bar();if(i===7)ball(base,0,.76,0,.23,.34,.09);else disk(metal,0,.77,0,i?.27:.49,i?.31:.18)}
  else if(i===2){bar();cyl(edge,0,0,0,.22,1.07)}
  else{const h=[0,0,0,0,1,.62,1.25,0,.23,.47][i]
   cyl(i===5?metal:base,0,0,0,i===6?.19:.51,h,i===9?.28:i===6?.27:.44,i===8?8:16)
   rim(edge,h/2,i===6?.21:.51);if(i===4||i===9)bar();if(i===6)ball(base,0,.68,0,.26)
   if(i===5)pair(s=>ring(metal,s*.53,0,0,.13))
  }break
 case 9:
  if(i===2||i===5){rim(edge,0,.49,.09);around(i===2?6:10,.49,(x,z)=>cyl(i===2?edge:c,x,.13,z,.01,.34,.13));break}
  bar()
  if([0,4,6].includes(i))box(c,.42,.49,0,.87,i===4?.12:.49,.05,i===4?.22:0)
  else if(i===8){cyl(light,0,.03,0,.16,1.45);ball(edge,0,.9,0,.08,.17)}
  else if(i===9||i===3)around(i===9?4:7,.32,(x,y,k)=>box(k%2?edge:c,x,y+.68,0,.17,.51,.1,-k*t/(i===9?4:7)+.3))
  else ball(c,0,.65,0,i===1?.43:.24,.39)
  if(i===6){pair(s=>box(light,.42+s*.21,.48,.04,.12,.43,.02,-.33));ring(light,.42,.49,.06,.17,.028)}
  break
 case 10:
  bar(i>6?2.3:1.55)
  if(i<4){box(metal,0,.62,0,.44,.28,.2);const blade=s=>box(metal,s*.31,.59,0,.24,[.73,.55,.42,.65][i],.11,s*.15)
   blade(1);if(i===1)blade(-1);if(i===3)cyl(metal,0,.87,0,0,.37,.09)}
  else{
   const h=[0,0,0,0,1.34,.62,.48,.56,.64,.59][i]
   if(i<7)box(edge,0,.15,0,.65,.1,.17)
   cyl(metal,0,(i<7?.15:.98)+h/2,0,0,h,i===7?.2:.14,4)
   if(i===9||i===8)pair(s=>cyl(metal,s*.21,1.24,0,0,.6,.078).rotation.z=i===8?s*.61:0)
  }break
 case 11:
  if(i===5)box(base,0,0,0,1,1.55,.14)
  else{disk(base,0,0,0,.68,.15,12+i);ring(metal,0,0,.08,.65)}
  around(i+3,.39,(x,y,j)=>box(j%2?edge:c,x,y,.095,.105,.48,.036,-j*t/(i+3)))
  if(i===8)pair(s=>box(light,0,0,.14,.12,1.2,.06,s*pi/4))
  ball(metal,0,0,.12,.19)
  if(i===9)cyl(metal,0,0,.4,0,.52,.14).rotation.x=pi/2
  break
 case 12:{
  const h=[.22,.34,.29,.46,.24,.1,.41,.19,.28,.39][i],col=[metal,0x938753,0xe68870,base,0x48759a,0x354849,0xd6462b,0x597349,0x928879,0x696754][i]
  ball(col,0,0,0,.83,h,.19)
  cyl(col,-.87,0,0,.04,h*1.35,h,4).rotation.z=-pi/2
  pair(s=>ball(0x161b22,.57,h*.26,.13*s,.052))
  for(let j=0;j<n;j++)box(light,-.45+j*.13,h*.36,.16,.026,h*.63,.04,-.35)
  break}
 case 13:
  if(i<3||i===7){bar(2);if(i===2)ring(metal,.13,.95,0,.16);else if(i===7)ring(metal,0,1,0,.1);else box(base,0,-.8,0,i?.31:.55,.9,.09)}
  if(i===3){bar();ring(metal,0,.78,0,.16);box(metal,0,.44,0,1,.11,.14);pair(s=>box(metal,s*.28,-.55,0,.77,.13,.16,s*.57))}
  if(i===4||i===9)for(let k=0;k<(i===4?7:4);k++)ring(edge,0,0,k*.105,.44+k*.012,.065)
  if(i===5){bar();cyl(base,0,0,0,.24,1);cyl(metal,0,.55,0,.35,.15)}
  if(i===6){disk(base,0,0,0,.35,.32);ring(metal,0,0,.19,.26);ring(edge,0,.39,0,.12)}
  if(i===8){cyl(metal,0,0,0,.24,.65,.01);ring(edge,0,.39,0,.12)}break
 case 14:
  cyl(metal,0,0,0,a,.95+i*.08,.61,4+i%4).rotation.y=pi/(4+i%4)
  box(edge,0,0,.55,.07,.8,.07)
  for(let k=0;k<2+i%4;k++)box(i%2?light:edge,(k%2?1:-1)*.14,k*.15-.24,.55,.39,.066,.06,(i%3-1)*.61+(k%2?-.4:.4))
  break
 case 15:
  for(let k=0;k<=12;k++){
   const u=k/12,r=.035+u*a
   const x=Math.sin(u*(1+i*.12)),y=u*u*(.55+i*.09)
   ball(k===11||k===5?edge:i%2?light:base,x,y,0,r,r,r)
  }break
 case 16:
  if(i===9||i===4)disk(edge,0,0,0,.47)
  else ring(i%2?metal:edge,0,0,0,.5,i===8?.13:.055)
  around(i+4,.48,(x,y,k)=>{if(i===5)cyl(edge,x,y,0,0,.28,.09);else ball(k%2?edge:c,x,y,.048,.077)})
  if(i===0||i===4)jewel(0,-.48,.13,.2)
  if(i===2||i===3)box(metal,0,0,.09,.07,1.15,.06,.65)
  break
 case 17:
  if(i===0){box(metal,0,.3,0,1.22,.21,.53);cyl(metal,0,-.08,0,.23,.65,.5,6);cyl(metal,.79,.3,0,0,.46,.16).rotation.z=-pi/2}
  if(i===1)pair(s=>box(metal,0,0,0,.081,1.5,.1,s*.31))
  if(i===2||i===3){bar();if(i===2)ball(metal,0,.75,0,.36,.19,.36);else box(metal,0,.72,0,.64,.24,.24)}
  if(i===4){ball(base,0,0,0,.43,.65,.22);cyl(metal,0,.71,0,.07,.42,.16)}
  if(i===5){disk(metal,0,0,0,.56,.28);disk(base,0,0,.17,.12)}
  if(i===6||i===7){box(metal,0,0,0,1,.35,.51);if(i===7)box(base,0,.18,0,.74,.03,.35)}
  if(i===8)cyl(metal,0,0,0,.28,.79,.02,4)
  if(i===9)for(let j=0;j<5;j++)ring(metal,0,j*.32,0,.22).rotation.y=j%2*pi/2
  break
 case 18:
  ball(base,0,0,0,1+a,.23,.38)
  pair(s=>box(base,s*(.94+a),.16,0,.12,.67,.15,-s*.59))
  if([0,1,4,5,9].includes(i)){cyl(base,0,.73,0,.035,1.58);box(c,0,.94,0,.98,1,.06);for(let k=-2;k<3;k++)box(light,k*.2,.94,.04,.08,1,.04)}
  for(let k=0;k<n;k++)disk(k%2?edge:metal,(k-(n-1)/2)*.28,.07,.35,.13)
  if(i===0||i===9)ball(edge,1+a,.55,0,.22,.11,.11)
  break
 case 19:
  cyl(i%2?metal:base,0,0,0,a*.6,.5+i*.075,i%2?.33:.12,n)
  cyl(metal,0,.33+i*.032,0,a,.24,.14,n)
  around(n,a*.55,(x,z,k)=>ball(i===5?0x72e7ff:k%2?edge:0xff6935,x,.54+i*.035,z,.12,.21+k*.035))
  if([1,2,9].includes(i)){pair(s=>box(metal,s*a,.83,0,.04,1,.06));cyl(metal,0,1.32,0,.04,.23,a+.08)}
  break
 case 20:
  cyl(base,0,0,0,a,1.36,a,10);cyl(edge,0,.92,0,.03,.49,a)
  disk(metal,0,.31,a,.16);disk(light,0,.31,a+.065,.11)
  around(n,a,(x,z,k)=>{cyl(metal,x,-.71,z,.12,.33,.16);if(i!==2)box(edge,x*1.25,-.44,z*1.25,.12,.6,.23).rotation.y=t*k/n})
  if(i%2)pair(s=>box(base,s*(a+.2),-.26,0,.61,.41,.13,-s*.55))
  break
 case 21:
  box(metal,0,0,0,.65,.51,.49);disk(light,0,0,.25,.19)
  pair(s=>panel(s*(.35+a),0,a*2,.45+i*.034))
  for(let k=0;k<n;k++)cyl(edge,(k-(n-1)/2)*.08,.34,0,.02,.28+k*.078)
  if(i%2)cyl(base,0,-.37,0,.15,.23,a)
  break
 case 22:
  ball(metal,0,0,0,.64,.19,.56)
  around(n,.29,(x,z,k)=>{const h=.39+.56*(k+1)/n
   cyl(c,x,h/2,z,.135,h,.18,5).rotation.z=-x
   cyl(light,x*(1+h/2),h+.07,z,0,.21,.14,5).rotation.z=-x})
  jewel(0,.84,0,a*.6);cyl(c,0,.44,0,.19,.82,.22,6);break
 case 23:
  cyl(i%2?light:c,0,0,0,a,1,a,n+2)
  pair(s=>cyl(metal,0,s*.53,0,a+.07,.18,a+.07,n+2))
  for(let k=0;k<n;k++)rim(base,k*.8/(n-1)-.4,a+.01,.026)
  cyl(edge,0,.67,0,a/2,.13)
  if(i===7)around(6,.5,(x,z)=>cyl(metal,x,0,z,.045,1.12))
  break
 case 24:
  box(metal,0,0,0,2*a,1.14,.24);box(0x163557,0,.16,.13,a*1.78,.57,.04)
  for(let k=0;k<n;k++)box(light,(k/(n-1)-.5)*a*1.42,.09,.16,.046,.09+.3*Math.abs(Math.sin(k+i)),.03)
  pair(s=>disk(s===1?edge:c,s*a*.53,-.36,.14,.08))
  if(i%2)cyl(base,-.15,.76,0,.026,.55)
  break
 case 25:
  box(base,0,0,0,1.46,.39,.61);box(metal,.24,.31,0,.61,.34,.52);box(light,.24,.33,.27,.54,.22,.03)
  for(let k=0;k<2+i%4;k++)pair(s=>{const x=k*1.12/(1+i%4)-.56;disk(metal,x,-.19,s*.34,.24,.19);disk(edge,x,-.19,s*.44,.114)})
  if(i%2)panel(-.41,.33,.51,a)
  else cyl(metal,-.46,.39,0,.045,.36+a)
  if([0,5,6].includes(i))cyl(edge,.93,0,0,.02,.55,.18).rotation.z=-pi/2
  break
 case 26:
  box(metal,0,-.27,0,.22,.63,.24,-.2);box(base,0,.1,0,.85,.39,.34)
  cyl(edge,.51,.1,0,.14,.34,.17).rotation.z=-pi/2
  cyl(i%2?metal:light,.83,.1,0,i===7?.31:.03,a,.13,n).rotation.z=-pi/2
  if([2,6].includes(i))pair(s=>box(metal,.89,.1+s*.21,0,.49,.09,.12,-s*.42))
  for(let k=0;k<n;k++)box(metal,k*.08-.31,.11,.18,.04,.2,.04)
  break
 case 27:
  ball(base,0,0,0,.41,a,.34);disk(metal,0,0,.29,.24);disk(light,0,0,.36,a*.42)
  around(n,.67,(x,z,k)=>{box(metal,x/2,0,z/2,.07,.07,.7).rotation.y=t*k/n;ring(i%2?edge:metal,x,0,z,.23,.041).rotation.x=pi/2;cyl(light,x,0,z,.077,.14)})
  if(i%2)box(edge,0,-a,0,.38,.28,.34)
  break
 case 28:
  ball(i===3?light:c,0,0,0,.58,.58,.58)
  if(i===0||i===4)for(let k=0;k<(i?3:1);k++)ring(edge,0,0,0,.79+k*.09,.046).rotation.set(1.23,.26,0)
  if(i===1||i===7)ball(base,.64,.33,0,a*.61)
  if(i===6)cyl(light,-.9,.13,0,.33,1.44,.01).rotation.z=1.36
  around(i+3,.39,(x,y,k)=>ball(i===7?edge:i%2?metal:base,x,y,.39,.05+k*.006))
  break
 case 29:
  cyl(metal,0,-.61,0,.29,.24,.58,8);cyl(base,0,0,0,.071,1.27)
  if(i===0)cyl(base,0,.49,0,.66,.28,.13).rotation.x=.74
  if(i===1){box(edge,.49,.49,0,.98,.63,.05);disk(base,.49,.49,.03,.19)}
  if(i===2||i===7){ring(metal,0,.31,0,.67,.13);ring(light,0,.31,.11,.64,.046);if(i===2)disk(base,0,.31,0,.57)}
  if(i===3)pair(s=>panel(s*.54,.47,1,.76))
  if(i===4)for(let j=0;j<4;j++)rim(edge,.14+j*.18,.45-j*.09)
  if(i===5)cyl(metal,0,.51,0,.26,1.41,.15).rotation.z=-1.1
  if(i===6){ball(edge,0,.54,0,.31);rim(light,.49,.37)}
  if(i===8)pair(s=>cyl(base,s*.22,.05,0,.21,1.19))
  if(i===9)for(let j=0;j<4;j++)box(j%2?base:metal,0,j*.32-.35,0,.61,.26,.56)
  break
 }
 const bounds=new T.Box3().setFromObject(root),size=bounds.getSize(new T.Vector3())
 const center=bounds.getCenter(new T.Vector3())
 for(const child of root.children)child.position.sub(center)
 root.scale.setScalar(1/Math.max(...size.toArray()))
 return root
}

export function equip(T,f,town,index){
 if(f.item)release(f.item)
 f.item=null
 if(index<0)return
 const item=f.item=prop(T,town,index)
 const [x,y,z,size]=f.antenna?[0,-110,47,114]:f.hammer?[0,-187,68,168]:[6,-133,55,126]
 item.scale.multiplyScalar(size)
 item.position.set(x,y,z)
 f.arms[1].add(item)
}
export function release(item){
 item.removeFromParent()
 const mats=new Set()
 item.traverse(o=>{if(o.isMesh){o.geometry.dispose();mats.add(o.material)}})
 for(const m of mats)m.dispose()
}
