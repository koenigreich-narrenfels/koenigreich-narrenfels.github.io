import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three/build/three.module.js';
import { HAIRSTYLES, hairParts, hairStyleFor, dressHair } from './hair.mjs';

for(const cut of ['w','m'])test('ten distinct '+cut+' hairstyles',()=>{
  assert.equal(HAIRSTYLES[cut].length,10);
  const shapes=new Set();
  for(let index=0;index<10;index++){
    const parts=hairParts(T,{cut,index});
    assert.ok(parts.length&&parts.every(p=>p.geo.attributes.position.count>0));
    shapes.add(JSON.stringify(parts.map(p=>[p.geo.type,p.geo.attributes.position.count,p.x,p.y,p.z,p.rx,p.ry,p.rz])));
  }
  assert.equal(shapes.size,10);
});
test('hair stays inside the helmet',()=>{
  const centre=new T.Vector3(0,.56,0),v=new T.Vector3();
  for(const cut of ['w','m'])for(let index=0;index<10;index++)for(const p of hairParts(T,{cut,index},0x684733,true)){
    const a=p.geo.attributes.position;
    for(let i=0;i<a.count;i++)assert.ok(v.fromBufferAttribute(a,i).distanceTo(centre)<=.16501);
  }
});
test('explicit style wins and resident choice stays stable',()=>{
  assert.deepEqual(hairStyleFor({hairStyle:'w-10',name:'A'},'männlich'),{cut:'w',index:9});
  assert.deepEqual(hairStyleFor({haarfrisur:'m-1'}),{cut:'m',index:0});
  assert.deepEqual(hairStyleFor({name:'Lina'},'weiblich'),hairStyleFor({name:'Lina'},'weiblich'));
  assert.equal(hairStyleFor({name:'Lina'},'weiblich').cut,'w');
});
test('replacement hides old hair',()=>{
  const grp=new T.Group(),cap=new T.Mesh(new T.SphereGeometry(.133),new T.MeshBasicMaterial());
  grp.add(cap);dressHair(T,{grp},{cut:'w',index:3},0x684733);
  assert.equal(cap.visible,false);assert.ok(grp.children.slice(1).every(m=>m.userData.hair));
});
