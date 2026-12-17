import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {kingfisherFactory} from '../src/pond/kingfisher.js'
import {minnow} from '../src/pond/minnows.js'
import {contact,egretTarget,flightPath,hunt,landing,perch,swallow,swim} from '../src/pond/hunt.js'
import {ecosystem} from '../src/pond/ecology.js'

const vec=()=>new T.Vector3()
function scene(){
 const rig=kingfisherFactory({load:()=>new T.Texture()}).create()
 const prey=minnow()
 const dive=hunt(rig,prey)
 return {rig,prey,dive}
}

test('the hunter stays perched without confirmed fish and returns to the same branch',()=>{
 const {rig,prey,dive}=scene()
 for(const t of [2,7.7,8.5,10,13,28,100]){
  const {phase}=ecosystem({},t*1000)
  assert.equal(dive.update(t,phase),false)
  assert.ok(rig.model.position.equals(perch))
  assert.equal(prey.g.visible,false)
 }
 dive.update(landing,landing)
 assert.ok(rig.model.position.distanceTo(perch)<.055)
 dive.update(landing+.31,landing+.31)
 assert.ok(rig.model.position.equals(perch))
 assert.ok(prey.g.visible)
 dive.update(swallow,swallow)
 assert.equal(prey.g.visible,false)
})

test('the diving bird crosses the surface twice without a jump or a discontinuous velocity',()=>{
 const pos=vec(),velocity=vec(),last=perch.clone(),prevV=vec()
 let crossings=0
 for(let ms=6800;ms<12600;ms++){
  flightPath(ms/1000,pos,velocity)
  assert.ok(pos.distanceTo(last)<.006)
  assert.ok(velocity.distanceTo(prevV)<.06)
  if(last.y*pos.y<0)crossings++
  last.copy(pos)
  prevV.copy(velocity)
 }
 assert.equal(crossings,2)
 assert.ok(last.equals(perch))
})

test('the minnow enters the bill underwater at the actual point of contact',()=>{
 const {prey,dive}=scene()
 const school=Array.from({length:4},()=>minnow())
 const shoal=swim(school,dive.target)
 const seen={fish:{confirmedAt:1000},egret:{confirmedAt:1000}}
 for(const [time,target] of [[contact,dive.target],[13,egretTarget]]){
  const before=ecosystem(seen,time*1000+999)
  const after=ecosystem(seen,time*1000+1000)
  shoal(18,before.phase,before.fish,true)
  const last=school[before.fish-1].g
  assert.ok(last.position.distanceTo(target)<.002)
  assert.ok(target.y<-.1)
  if(time===contact){
   dive.update(18,before.phase)
   assert.equal(prey.g.visible,false)
   dive.update(18,after.phase)
   assert.equal(prey.g.visible,true)
   assert.ok(last.position.distanceTo(prey.g.getWorldPosition(vec()))<.003)
  }
  shoal(18.001,after.phase,after.fish,true)
  assert.equal(last.visible,false)
  assert.equal(after.fish,before.fish-1)
 }
})

test('independent wings articulate through a full pass without moving another bird',()=>{
 const factory=kingfisherFactory({load:()=>new T.Texture()})
 const main=factory.create(),mate=factory.create()
 const dive=hunt(main,minnow())
 mate.pose({t:2})
 const wing=main.model.getObjectByName('primaries')
 const mateWing=mate.model.getObjectByName('primaries')
 assert.notEqual(wing.geometry,mateWing.geometry)
 const vertices=mateWing.geometry.attributes.position.array.slice()
 for(let frame=0;frame<190;frame++){
  const p=frame/10
  dive.update(p,p)
  assert.ok(Number.isFinite(main.model.quaternion.length()))
  if(p===8.5)assert.equal(wing.parent.parent.visible,false)
  if(p===9.5){
   assert.ok(wing.parent.parent.visible)
   assert.notDeepEqual(wing.geometry.attributes.position.array,vertices)
  }
 }
 assert.deepEqual(mateWing.geometry.attributes.position.array,vertices)
})
