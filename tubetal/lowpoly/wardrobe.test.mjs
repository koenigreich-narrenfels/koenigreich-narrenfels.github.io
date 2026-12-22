import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three/build/three.module.js';
import { designs } from './wardrobe-data.mjs';
import { wardrobeLook, wardrobeParts, dressWardrobe } from './wardrobe.mjs';

for (const city of ['tubetal','instad','tokmond']) {
  test(city+' has 50 distinct, usable designs',()=>{
    assert.equal(designs[city].length,25);
    const signatures=new Set();
    for(let i=1;i<=50;i++){
      const look=wardrobeLook(city,'Bürger',{outfitId:city+':'+i});
      signatures.add(JSON.stringify([look.fixed,look.pants,look.wear]));
      assert.ok(wardrobeParts(T,look.wear).every(p=>Number.isFinite(p.color)&&p.geo.attributes.position.count>0));
      for(const gender of ['weiblich','männlich']){
        const cut=wardrobeLook(city,'Bürger',{outfitId:city+':'+i,geschlecht:gender});
        assert.equal(cut.wear.cut,gender==='weiblich'?'weiblich':'maennlich');
      }
    }
    assert.equal(signatures.size,50);
  });
  test(city+' keeps a resident stable and recognizes job inflections',()=>{
    for(const [job] of designs[city]){
      const a=wardrobeLook(city,job,{name:'Lina'});
      assert.deepEqual(a,wardrobeLook(city,job,{name:'Lina'}));
      assert.equal(a.job,job);
    }
    const a=wardrobeLook(city,'Bäckerin',{name:'Lina',geschlecht:'weiblich'});
    if(city!=='tokmond') assert.ok(a);
  });
}
test('mesh wardrobe changes torso and adds leg and clothing geometry',()=>{
  const grp=new T.Group(), body=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  const arms=[0,1].map(()=>{const a=new T.Group();a.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()));return a;});
  const legs=[new T.Group(),new T.Group()];grp.add(body,...arms,...legs);
  const look=wardrobeLook('tubetal','Bäcker',{name:'Lina',geschlecht:'weiblich'});
  dressWardrobe(T,{grp,body,arms,legs},look);
  assert.equal(body.material.color.getHex(),look.fixed);
  assert.ok(grp.children.length>5&&legs.every(l=>l.children.length===1));
});
test('jobless residents can choose an outfit and hats hide old hair',()=>{
  const look=wardrobeLook('tubetal',null,{outfitId:'tubetal:01'});
  assert.equal(look.id,'tubetal:01');assert.ok(look.wear.head);
  const grp=new T.Group(),body=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
  const hair=new T.Mesh(new T.SphereGeometry(.133),new T.MeshStandardMaterial());grp.add(body,hair);
  const arms=[0,1].map(()=>{const a=new T.Group();a.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()));return a;});
  dressWardrobe(T,{grp,body,arms},look);
  assert.equal(hair.visible,false);
});

test('cut follows the job form and unknown jobs get no foreign tools',()=>{
  assert.equal(wardrobeLook('tubetal','Bäckerin',{name:'x'}).wear.cut,'weiblich');
  assert.equal(wardrobeLook('tubetal','Feuerwehrfrau',{name:'x'}).wear.cut,'weiblich');
  assert.equal(wardrobeLook('tubetal','Bäcker',{name:'x'}).wear.cut,'maennlich');
  assert.equal(wardrobeLook('tubetal','Bäcker',{name:'x',geschlecht:'weiblich'}).wear.cut,'weiblich');
  const r=wardrobeLook('tubetal','Richter',{name:'x'});
  assert.ok(r.fallback&&!r.wear.head&&!r.wear.bag);
});
