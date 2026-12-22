import { designs } from '../../lowpoly/wardrobe-data.mjs';
import { HAIRSTYLES } from '../../lowpoly/hair.mjs';

export function setAppearance(c,values,city){
  const outfit=String(values.outfitId??''), hair=String(values.hairStyle??''), cut=String(values.geschlecht??'');
  const match=outfit.match(/^(tubetal|instad|tokmond):(\d{1,2})$/);
  if(outfit&&(!match||match[1]!==city||+match[2]<1||+match[2]>50))throw Error('Ungültiges Outfit');
  if(hair&&!/^[wm]-(?:[1-9]|10)$/.test(hair))throw Error('Ungültige Frisur');
  if(cut&&!['weiblich','männlich'].includes(cut))throw Error('Ungültiger Schnitt');
  for(const [key,value] of Object.entries({outfitId:outfit,hairStyle:hair,geschlecht:cut})){
    if(value)c[key]=value;else delete c[key];
  }
}
export function appearanceRecords(citizens){
  return citizens.filter(c=>c.outfitId||c.hairStyle||c.geschlecht)
    .map(c=>[c.name,{outfitId:c.outfitId,hairStyle:c.hairStyle,geschlecht:c.geschlecht}]);
}
export function restoreAppearance(citizens,records,city){
  for(const [name,values] of records??[]){
    const c=citizens.find(x=>x.name===name);
    if(c&&values)try{setAppearance(c,values,city);}catch{ /* Ignore invalid saved values. */ }
  }
}
export function installAppearance({city,citizens,refresh}){
  const button=document.getElementById('appearanceBtn');
  if(!button)return;
  const dialog=document.createElement('dialog');
  dialog.className='resident-appearance';
  dialog.innerHTML='<form><h3>Bewohner-Stil</h3><label>Bewohner<select name="resident"></select></label><label>Outfit<select name="outfitId"></select></label><label>Schnitt<select name="geschlecht"></select></label><label>Frisur<select name="hairStyle"></select></label><p><button type="submit">Speichern</button> <button type="button" name="close">Schließen</button></p><output></output></form>';
  const style=document.createElement('style');
  style.textContent='.resident-appearance{color:#f3e7d2;background:#252932;border:1px solid #687386;border-radius:8px;min-width:300px;max-width:90vw}.resident-appearance label{display:grid;gap:4px;margin:10px 0}.resident-appearance select{font:inherit;padding:5px}.resident-appearance::backdrop{background:#0008}';
  document.head.append(style);document.body.append(dialog);
  const form=dialog.querySelector('form'), f=form.elements;
  const option=(select,value,text)=>select.add(new Option(text,value));
  option(f.outfitId,'','Automatisch');
  designs[city].forEach(([job],i)=>{for(let j=0;j<2;j++){
    const n=i*2+j+1;option(f.outfitId,city+':'+String(n).padStart(2,'0'),String(n).padStart(2,'0')+' · '+job);
  }});
  option(f.geschlecht,'','Automatisch');option(f.geschlecht,'weiblich','Weiblich');option(f.geschlecht,'männlich','Männlich');
  option(f.hairStyle,'','Automatisch');
  for(const cut of ['w','m'])HAIRSTYLES[cut].forEach((name,i)=>option(f.hairStyle,cut+'-'+(i+1),(cut==='w'?'Frau':'Mann')+' · '+name));
  const selected=()=>citizens().find(c=>c.name===f.resident.value);
  const show=()=>{const c=selected();for(const k of ['outfitId','geschlecht','hairStyle'])f[k].value=c?.[k]??'';};
  button.onclick=()=>{
    f.resident.replaceChildren();for(const c of [...citizens()].sort((a,b)=>a.name.localeCompare(b.name,'de')))option(f.resident,c.name,c.alias||c.name);
    show();form.querySelector('output').textContent=f.resident.length?'':'Keine Bewohner vorhanden.';dialog.showModal();
  };
  f.resident.onchange=show;f.close.onclick=()=>dialog.close();
  form.onsubmit=e=>{
    e.preventDefault();const c=selected();if(!c)return;
    setAppearance(c,{outfitId:f.outfitId.value,geschlecht:f.geschlecht.value,hairStyle:f.hairStyle.value},city);
    refresh();dialog.close();
  };
}
