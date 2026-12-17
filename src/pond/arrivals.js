import * as T from 'three'
import {tilt} from './kingfisher'

// The original bird hunts on the left. Confirmed records get a separate
// approach path, perch and raycast target. Older photos remain in the roll.
export function arrivals(scene,factory,wood,records){
 const sites=[[2.04,1.48,.99],[.04,1.05,-2.87],[-3.58,1.3,-1.49],[3.42,1.6,-1.92]]
 function limb(start,end,width){
 const delta=end.clone().sub(start)
 const mesh=new T.Mesh(new T.CylinderGeometry(width*.6,width,delta.length(),10),new T.MeshStandardMaterial({map:wood}))
 mesh.position.lerpVectors(start,end,.5)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 mesh.castShadow=true;scene.add(mesh)
 }
 return records.slice(0,sites.length).map((record,i)=>{
 const perch=new T.Vector3(...sites[i]),sign=perch.x<0?-1:1
 const joint=perch.clone().add(new T.Vector3(.68*sign,-.42,0))
 limb(joint.clone().add(new T.Vector3(.63*sign,-1.9,-.18)),joint,.133)
 limb(joint,perch.clone().add(new T.Vector3(-.24*sign,-.37,0)),.078)
 limb(joint,joint.clone().add(new T.Vector3(.22*sign,.52,-.12)),.047)
 const {model,pose}=factory.create()
 model.scale.setScalar(.87);scene.add(model)
 const path=new T.CatmullRomCurve3([
 new T.Vector3(-5,4.8,-5),new T.Vector3(-2,3.8,-2.6),
 new T.Vector3(2.5,2.43,-1.8),perch.clone().add(new T.Vector3(1.08*sign,.25,.11)),perch])
 return {model,record,update(t){
 const u=Math.min(1,Math.max(0,t-i*.63)/3.45),f=1-(1-u)**1.45
 model.visible=t>=i*.63
 const v=path.getTangent(f),spread=1-T.MathUtils.smoothstep(u,.88,1)
 const flight=1-T.MathUtils.smoothstep(u,.76,.99)
 const brake=Math.sin(Math.PI*T.MathUtils.smoothstep(u,.76,.98))
 model.position.copy(path.getPoint(f))
 const roll=.22*Math.sin(f*6)*flight
 model.rotation.set(roll,Math.atan2(-v.z,v.x),flight*(Math.asin(v.y)-tilt)+brake*.23,'YXZ')
 pose({t:t+i,spread,flight,brake,roll,stroke:t*31+i,
  pitch:flight*tilt-(1-flight)*(.14+.095*Math.sin(t*1.8+i)),
  yaw:.32*Math.tanh(3*Math.sin(t*1.7+i))*(1-flight),reach:flight})
 }}
 })
}
