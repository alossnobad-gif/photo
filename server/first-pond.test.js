import test from 'node:test';
import assert from 'node:assert/strict';
import {findPondRecords,habitatKey,clockFromSave,elapsedAt,pondLife} from '../src/pond/ecology.js';
const source=(name,category,id=name)=>({id,photo:'/photos/'+id+'.webp',name,category});
const bird=source('普通翠鸟','鸟类'),fish=source('鲫鱼','动物'),reeds=source('芦苇','植物');
const pond={id:'pond-one',photo:'/photos/a.webp',title:'清晨的池塘',tags:['湖泊']};
test('pond unlock derives from saved matching records and ignores demo, pending place, mismatched category and stray notes',()=>{
  assert.deepEqual(habitatKey(findPondRecords([
    {...bird,demo:true},{...fish,photo:''},source('芦苇','动物'),source('章鱼','动物'),
  ],[{...pond,title:'清晨风光',placeCandidate:{location:'某池塘'},description:'这也不是池塘标签'}])),[false,false,false,false]);
  const all=findPondRecords([bird,fish,reeds],[pond]);
  assert.deepEqual(habitatKey(all),[true,true,true,true]);
  assert.equal(all.pond,pond);
  assert.deepEqual(habitatKey(findPondRecords([{...bird,id:'replacement'},fish,reeds],[pond])),habitatKey(all));
  assert.equal(findPondRecords([source('麦穗鱼','动物')],[]).fish.name,'麦穗鱼');
});
test('without water no animals appear; without fish bird visits but cannot hunt; adding fish enables hunt',()=>{
  const dry=findPondRecords([bird,fish,reeds],[]);
  assert.equal(pondLife(dry,9).visibleBird,false);
  const noFish=findPondRecords([bird,reeds],[pond]);
  assert.equal(pondLife(noFish,5).visibleBird,true);
  assert.equal(pondLife(noFish,9).visibleBird,false);
  assert.equal(pondLife(noFish,9).dive,false);
  const withFish=findPondRecords([bird,fish,reeds],[pond]);
  assert.equal(pondLife(withFish,9).dive,true);
  assert.equal(pondLife(withFish,9).fishCount,3);
  assert.equal(pondLife(withFish,64).fishCount,4);
  assert.equal(pondLife(withFish,6400).fishCount,8);
  assert.equal(pondLife(findPondRecords([bird,fish],[pond]),6400).fishCount,3);
  assert.equal(pondLife(findPondRecords([bird,reeds],[pond]),6400).fishCount,0);
});
test('save: pauses survive refresh; bounded offline time; changed habitat invalidates old timeline',()=>{
  const key=[true,true,true,true], clock={v:1,key,elapsed:17,paused:false,at:1000};
  assert.equal(clockFromSave(clock,1001,key,true).elapsed,17.001);
  assert.equal(clockFromSave(clock,900000,key,true).elapsed,497);
  assert.equal(clockFromSave(clock,0,key,true).elapsed,17);
  assert.equal(clockFromSave(clock,5000,key,false).elapsed,17);
  assert.equal(clockFromSave(clock,900000,[true,true,false,true],true).elapsed,0);
  const paused=clockFromSave({...clock,paused:true},5000,key,true);
  assert.equal(elapsedAt(paused,9999),17);
  assert.equal(clockFromSave({...clock,elapsed:Infinity},5000,key,true).elapsed,0);
});
