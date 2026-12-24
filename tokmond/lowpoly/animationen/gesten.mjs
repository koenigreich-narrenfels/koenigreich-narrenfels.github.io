import {actions,instadActions,tokmondActions,animateAction} from './handlungen.mjs'
// Key poses in radians. Arms forward, outward, gaze yaw/pitch, lean, stride.
const poses={
 _:[], a:[.2,2.6,.1,.4,.3,-.2], b:[.1,2.3,.1,1,.1,-.1],
 c:[2.6,.2,.4,.1,-.3,-.2], d:[2.3,.1,1,.1,-.1,-.1],
 e:[1.5,1.5,.1,.1,0,.2], f:[.6,.6,.2,.2,0,.52],
 g:[2.7,2.7,.6,.6,0,-.52], h:[.3,.3,1.5,1.5,0,-.2],
 i:[.1,1.6,.1,.15,.55], j:[1.6,.1,.15,.1,-.55],
 k:[0,0,0,0,-.85,.1,.12], l:[0,0,0,0,.85,.1,-.12],
 m:[.2,.2,.1,.1,0,.58], n:[.1,.1,0,0,0,-.55],
 o:[1,1,1,1,0,0], p:[.1,.1,.65,.65,0,.1],
 q:[.8,-.4,.15,.1,.2,0,-.06,.55], r:[-.4,.8,.1,.15,-.2,0,.06,-.55],
 s:[.2,.75,.2,.1,.23,.55,.09], t:[.75,.2,.1,.2,-.23,.55,-.09],
 u:[.1,.1,1.7,.3,-.65,0,.18], v:[.1,.1,.3,1.7,.65,0,-.18],
 w:[1.9,1.9,.05,.05,0,-.15], x:[-.55,-.55,.3,.3,0,.32],
 y:[1.3,2.2,.1,.3,.4,-.23], z:[2.2,1.3,.3,.1,-.4,-.23]
}
export const cities={
 tubetal:`abab Marktplatzgruß
cdcd Linker Morgengruß
kli Weg weisen
jei Breite abmessen
fwm Kiste anheben
ewf Kiste abstellen
aiasi Nägel einschlagen
cjt Holz spalten
tsst Boden absuchen
fefef Wasser pumpen
xeg Sack hochwerfen
nge Ball auffangen
hpoh Publikum begrüßen
mnm Zustimmen
klkl Ablehnen
mmo Ratlos fragen
iia Meldung einfordern
jkc Turm zeigen
eset Bretter sortieren
yiyis Dach flicken
zjzjt Zaun streichen
qrqr Wachmarsch
qukr Seitlich ausweichen
rvql Stolpern
khl Platz freigeben
pgpg Jubeln
ghm Verbeugen
avav Markt ausrufen
coab Gäste hereinbitten
tef Korb füllen
siy Brunnenkurbel
wfwf Glockenseil ziehen
keel Lieferung prüfen
omom Schimpfen
lix Fortscheuchen
ehp Waren präsentieren
qirj Boten einweisen
uov Waage prüfen
sew Rechnung vorzeigen
kmt Münze suchen
zeyez Teig kneten
xeex Wagen schieben
gws Fahne senken
jsi Reihe abzählen
panp Ruhe fordern
rhqh Festtanz
nkm Regen prüfen
cagb Abschied winken
fom Ernte begutachten
xgom Feier eröffnen`,
 instad:`cadb Hafengruß
kjj Backbord zeigen
lii Steuerbord zeigen
exex Rudern
fwfw Anker lichten
gwfx Anker werfen
ztez Netz flicken
feoh Netz ausbreiten
xeoh Netz auswerfen
eeff Fang einholen
tjsi Fische zählen
nck Mast prüfen
dyw Segel setzen
wsef Segel einrollen
uhvh Seegang ausgleichen
kvlu Riff suchen
qerx Boot anschieben
yzey Tau winden
cfcf Axtschläge
ayea Hammer schwingen
jwi Schild heben
wij Schild schwenken
emew Deckung wechseln
qqrr Stampfen
qcr Axtparade
rgqh Siegestanz
nga Horn heben
gogn Schlachtruf
hkjl Mannschaft mustern
icjb Angriff befehlen
oeex Rückzug rufen
ktfj Spur verfolgen
jzj Speer anlegen
xyis Speer werfen
rjq Ausfallschritt
quv Balance auf Planke
ssitt Deck schrubben
tfe Holz aufladen
weg Last über Kopf
vsut Fass rollen
aece Becher tauschen
yng Anstoßen
pmmp Ehrengruß
kcvl Horizont absuchen
hnho Sturm begrüßen
fwom Beute betrachten
utvs Ruder verteilen
xwgo Feuer anfachen
jric Schildwall rufen
bhda Flotte verabschieden`,
 tokmond:`abmn Funkgruß
nlnk Sternsuche
kji Sektor markieren
yzyz Antenne richten
esies Konsole bedienen
tjete Schalterreihe prüfen
fwg Sonde starten
newf Sonde bergen
yewz Schleuse entriegeln
heex Schleuse schließen
qhrh Mondgang
uqvr Taumeln
hgwh Schweben andeuten
nmnm Höhenmesser prüfen
kslt Krater vermessen
twe Gestein analysieren
sfw Probe entnehmen
ejfi Probe einsortieren
iwi Laser justieren
zwy Optik kalibrieren
pgem Countdown
xgnh Raketenstart verfolgen
lunv Komet ausweichen
wmm Schutz suchen
keklel Radar ablesen
jijij Ziele wechseln
ayby Notsignal
coeo Landung einweisen
hefe Sinkflug anzeigen
fwho Aufstieg freigeben
vvuu Kurs korrigieren
rweq Rover bremsen
eqer Rover lenken
azba Satellit grüßen
stfe Kabel verbinden
exhp Kabel lösen
wyiy Schraube drehen
cjce Modul befestigen
msem Akku prüfen
ziyj Sternbild zeichnen
nwg Sonnenblende öffnen
gwem Sonnenblende schließen
vklu Rundblick
qpra Patrouille
ygzg Solarpaneele entfalten
hwep Paneele einklappen
lnic Flugbahn melden
fofo Druck prüfen
gvgu Schwerelos tanzen
dbca Rückflug winken`
}
for(const town in cities) cities[town]=cities[town].split('\n').map(line=>{
 const cut=line.indexOf(' '), keys='_'+line.slice(0,cut)+'_'
 return {name:line.slice(cut+1),keys,duration:(keys.length-1)*.44}
})


for(const clips of Object.values(cities))clips.push(...actions)
cities.instad.push(...instadActions)
cities.tokmond.push(...tokmondActions)

export function gesture(f,town,role,index,time,pose={}){
 const clip=cities[town][index]
 if(!clip||(clip.role!=null&&clip.role!==role)||time<0||time>=clip.duration)return false
 if(clip.action){animateAction(f,clip.action,time/clip.duration,moveBody,pose);return true}
 const {keys,duration}=clip
 const phase=time/duration, robot=!!f.antenna
 const power=({tubetal:[.94,1.04],instad:[1.06,.98],tokmond:[.9,1.08]})[town][role]
 const frame=(phase+(role?.024:-.014)*Math.sin(phase*Math.PI*2))*(keys.length-1)
 const i=Math.floor(frame),u=frame-i,a=poses[keys[i]],b=poses[keys[i+1]]
 const blend=robot?Math.min(1,u*1.65):u*u*(3-2*u)
 const v=k=>((a[k]||0)*(1-blend)+(b[k]||0)*blend)*power
 const weight=Math.min(1,frame,keys.length-1-frame)
 function set(part,x,y,z){
  const r=part.rotation
  r.set(r.x+(x-r.x)*weight,r.y+(y-r.y)*weight,r.z+(z-r.z)*weight)
 }
 f.pose?.(false)
 f.arms.forEach((arm,j)=>set(arm,-v(j),0,(j?1:-1)*v(j+2)))
 moveBody(f,v,frame,weight,phase,pose)
 set(f.head,v(5),v(4),v(6)+role*.055*Math.sin(frame*3))
 if(robot)f.antenna.rotation.z+=weight*.34*Math.sin(frame*5)
 if(f.hammer)f.hammer.visible=/Nagel|Nägel|Hammer|Axt|Holz spalten|Dach/.test(clip.name)
 return true
}

// Torso pivots at the hips. Solve each knee against an ankle target in model space.
export function resetBody(f){
 if(f.actionTools)for(const {g} of Object.values(f.actionTools))g.visible=false
 if(f.hiddenItem){f.hiddenItem.visible=true;f.hiddenItem=null}
 if(!f.pelvis)return
 const {pelvis,legs}=f
 pelvis.position.set(0,legs[0].rest.y,0)
 pelvis.rotation.set(0,0,0)
 for(const leg of legs){
  leg.scale.y=1
  leg.position.copy(leg.rest)
  leg.knee?.quaternion.identity()
  leg.foot?.quaternion.identity()
 }
}
function moveBody(f,v,frame,w,phase,pose,motion){
 const {root,legs}=f,h=legs[0].position.y
 if(!f.pelvis){
  const pivot=f.pelvis=new root.constructor()
  pivot.position.y=h
  for(const part of [...root.children]){
   if(legs.includes(part)){part.rest=part.position.clone();continue}
   pivot.add(part);part.position.y-=h
  }
  root.add(pivot)
 }
 const pivot=f.pelvis, beat=Math.sin(frame*Math.PI),swing=Math.sin(phase*Math.PI*2)
 const turn=motion?(motion.turn||0)+(pose.turn||0):(pose.turn||0)*w+.48*v(4)+.11*(v(1)-v(0))+.16*swing*w
 const lean=motion?(motion.lean||0)+(pose.lean||0):(pose.lean||0)*w+.57*v(5)+.18*Math.max(0,v(0)+v(1)-3)*.25+.085*beat*w
 const side=motion?(motion.side||0)+(pose.side||0):(pose.side||0)*w+.14*swing*w+.6*v(6)+.048*(v(1)-v(0))
 const dip=motion?(motion.dip||0)+(pose.dip||0):(pose.dip||0)*w+w*(.075+.042*beat)+.26*Math.max(0,v(5))+.09*Math.abs(v(7))
 pivot.rotation.set(lean,turn,side,'YXZ')
 if(f.antenna){
  const roll=motion?0:65*w*(swing+.65*v(7)+(pose.step||0))
  pivot.position.set(-65*side,h-85*dip+(motion?.rise||0),roll)
  for(const leg of legs){
   leg.position.y=h+(motion?.feet[legs.indexOf(leg)]||0)
   leg.position.z=roll-Math.sign(leg.position.x)*turn*75
   leg.rotation.set(0,turn*.38,0)
  }
  return
 }
 const shift=-h*side*.85, back=-h*lean*.48
 pivot.position.set(shift,h*(1-dip)+(motion?.rise||0),back)
 for(const leg of legs){
  const sign=Math.sign(leg.rest.x), stride=Math.max(0,sign*(v(7)+(pose.step||0)*w))
  const step=motion?0:Math.max(0,sign*swing)**2*w
  const lift=h*(.12*step+.32*stride)
  const target=leg.rest.clone().set(leg.rest.x+sign*h*.095*step,-leg.foot.position.y-leg.knee.position.y,0)
  target.y=h-target.y+lift+(motion?.feet[legs.indexOf(leg)]||0)
  target.z=(motion?.footZ||0)+h*(.23*step+.55*stride)
  const hip=leg.rest.clone()
  hip.x+=shift
  hip.y=pivot.position.y
  hip.z+=back-turn*leg.rest.x*.46
  const a=-leg.knee.position.y,b=-leg.foot.position.y
  const axis=target.clone().sub(hip)
  const d=Math.min(a+b,axis.length())
  axis.normalize()
  hip.copy(target).addScaledVector(axis,-d)
  const forward=axis.clone().set(0,0,1)
  forward.addScaledVector(axis,-axis.z).normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  const thigh=axis.clone().multiplyScalar(along).addScaledVector(forward,Math.sqrt(Math.max(0,a*a-along*along)))
  const shin=axis.multiplyScalar(d).sub(thigh)
  const down=axis.clone().set(0,-1,0)
  leg.position.lerp(hip,w)
  const upper=leg.quaternion.clone().setFromUnitVectors(down,thigh.normalize())
  const lower=leg.quaternion.clone().setFromUnitVectors(down,shin.normalize())
  leg.quaternion.slerp(upper,w)
  leg.knee.quaternion.identity().slerp(upper.invert().multiply(lower),w)
  leg.foot.quaternion.identity().slerp(lower.invert(),w)
 }
}
