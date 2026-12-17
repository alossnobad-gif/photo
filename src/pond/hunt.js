import * as T from 'three'
import {tilt} from './kingfisher.js'

const {sin,cos,PI}=Math
const {smoothstep:step,lerp}=T.MathUtils
const pulse=(p,a,b,c,d)=>step(p,a,b)*(1-step(p,c,d))
export const perch=new T.Vector3(-1.62,2.01,.65)
export const contact=8.5,landing=12.28,swallow=13.96
export const egretTarget=new T.Vector3(1.32,-.125,-1.52)

// Time, position, velocity. Hermite interpolation preserves speed and heading
// across the dive and the much tighter turn under the surface.
const keys=[
 [7.04, -1.62,2.01,.65, 0,0,0],
 [7.32, -1.38,2.13,.59, 1.37,.45,-.33],
 [7.69, -.83,2.16,.39, 1.63,-.43,-.62],
 [8.08, -.21,1.77,.11, 1.42,-1.63,-.49],
 [contact, .25,.69,0, 1.16,-4.02,0],
 [8.77, .61,-.29,0, 1.74,-1.92,0],
 [8.86, .79,-.34,0, 2.1,1.17,0],
 [9.12, 1.12,.42,-.03, .86,3.78,-.49],
 [9.53, 1.34,1.94,-.56, -.08,2.43,-2.12],
 [9.98, .85,2.58,-1.63, -2.31,.35,-1.36],
 [10.64, -.94,2.44,-1.89, -3.63,-.3,.59],
 [11.26, -3.07,2.24,-.98, -1.96,.02,2.48],
 [11.65, -3.11,2.36,.13, 1.94,.08,2.38],
 [12, -2.1,2.16,.641, 2.89,-.62,.21],
 [landing, -1.62,2.01,.65, 0,0,0]
]
export function flightPath(phase,pos,velocity){
 if(phase<=keys[0][0]||phase>=landing){
  pos.copy(perch);velocity.set(0,0,0)
  return
 }
 const end=keys.findIndex(row=>row[0]>=phase)
 const a=keys[end-1],b=keys[end],h=b[0]-a[0],u=(phase-a[0])/h
 for(let j=1;j<=3;j++){
  const slope=(b[j]-a[j])/h,initial=a[j+3],last=b[j+3]
  const c2=3*slope-2*initial-last,c3=initial+last-2*slope
  pos.setComponent(j-1,a[j]+h*u*(initial+u*(c2+u*c3)))
  velocity.setComponent(j-1,initial+u*(2*c2+3*u*c3))
 }
}

export function hunt(rig,prey){
 const {model,pose,grip}=rig
 const velocity=new T.Vector3()
 grip.add(prey.g)
 function update(t,p){
  const flight=pulse(p,7.04,7.41,11.94,landing)
  const crouch=pulse(p,6.72,7.04,7.04,7.24)+.69*pulse(p,12.2,12.34,12.34,12.56)
  const intent=pulse(p,4.84,6.69,7.08,7.46)
  const brake=pulse(p,11.88,12.14,12.14,landing)
  const lift=pulse(p,7,7.21,7.73,8.17)
  const returnFlight=pulse(p,8.96,9.29,12.23,12.46)
  const spread=lift+returnFlight*(1-.48*pulse(p,10.35,10.65,10.75,10.99))
  // Distinct powered strokes, glide, recovery and a last braking stroke.
  const stroke=2*PI*((p-7)*4.37+.22*sin((p-7)*3.1)+.6*step(p,8.97,9.37))
  const roll=.38*pulse(p,9.24,9.8,9.8,10.54)+.56*pulse(p,10.73,11.44,11.44,11.94)
  const look=.31*Math.tanh(4*sin(t*1.08))*cos(t*.83)+.085*sin(t*.41)
  const catchHold=pulse(p,8.45,8.5,13.91,swallow)
  const toss=pulse(p,13.16,13.57,13.75,14.24)
  const swallowFish=step(p,13.48,swallow)
  const beat=sin(stroke-.7)
  flightPath(p,model.position,velocity)
  const speed=Math.hypot(velocity.x,velocity.z)
  const pathPitch=Math.atan2(velocity.y,speed)
  const heading=Math.atan2(-velocity.z,velocity.x)
  const aim=step(p,7.04,7.37)*(1-step(p,11.97,landing))
  const pitch=lerp(-.115+.049*sin(t*2.81)-intent*.39-.18*pulse(p,12.57,13.09,13.09,13.33)+toss*.81,tilt,flight)
  const yaw=look*(1-intent)*(1-flight)*(1-catchHold)-.29*pulse(p,12.09,12.48,13.15,13.55)
  const probe=step(p,5.17,5.36)-step(p,5.74,5.96)
  model.position.y-=.038*crouch+.019*beat*spread
  model.position.x+=.044*crouch
  model.rotation.set(roll,lerp(-.13+.3*intent,heading,aim),flight*(pathPitch-tilt)+.41*brake-.094*crouch,'YXZ')
  pose({t,spread,flight,stroke,brake,roll,yaw,pitch,crouch,
   reach:probe*.68+flight,
   gape:.125*pulse(p,8.38,8.48,8.49,8.56)+.065*catchHold+.25*pulse(p,13.26,13.54,13.78,13.98)})
  prey.g.visible=p>=contact&&p<swallow
  if(prey.g.visible){
   const wriggle=Math.exp(-(p-contact)*.74)
   const turn=step(p,13.18,13.54)
   prey.g.rotation.set((.8+.21*sin(t*19)*wriggle)*(1-turn),lerp(1.44,PI,turn),.15*sin(t*15)*wriggle,'ZXY')
   prey.g.position.set(-.49*swallowFish,-.004+.026*toss,0)
   prey.g.scale.setScalar(.7*(1-step(swallowFish,.54,1)))
   prey.update(t,.78*wriggle)
  }
  return p>7&&p<12.46
 }
 // Derive the strike from the bill itself so the last free-swimming frame
 // and the first frame held in the bill agree even when the rig changes.
 update(0,contact)
 const target=prey.g.getWorldPosition(new T.Vector3())
 update(0,0)
 return {target,update}
}

export function swim(school,target){
 // Combine a meandering shoal centre, local turns and a burst away from impact.
 const ahead=new T.Vector3(),away=new T.Vector3()
 function at(out,i,t,p,leader,egret){
  const a=t*.37+i*2.4+.43*sin(t*.77+i)
  const radius=.61+.183*i+.21*sin(t*.66+i)
  out.set(.8*cos(t*.54)+radius*cos(a),-.27-.071*sin(t*1.24+i)-.015*i,
   .61*sin(t*.42)+radius*.71*sin(a))
  const escape=pulse(p,8.4,8.88,9.05,11.62)
  if(escape){
   away.copy(out).sub(target).setY(0).normalize()
   out.addScaledVector(away,escape*.72);out.y-=escape*.14
  }
  if(i===leader){
   const to=egret?egretTarget:target
   const k=egret?13:contact
   const blend=step(p,k-2.36,k-.13)
   out.lerp(to,blend)
   out.z+=blend*(k-p)*.38
  }
 }
 return (t,p,count,hasEgret)=>{
  const egret=hasEgret&&p>=10.15&&p<13
  const leader=(p>=5.9&&p<contact)||egret?count-1:-1
  for(const [i,{g,update}] of school.entries()){
   g.visible=i<count
   if(!g.visible)continue
   at(g.position,i,t,p,leader,egret)
   at(ahead,i,t+.012,p+.012,leader,egret)
   ahead.sub(g.position)
   const speed=ahead.length()/.012
   g.rotation.set(.082*sin(t*3+i),Math.atan2(-ahead.z,ahead.x),
    T.MathUtils.clamp(Math.atan2(ahead.y,Math.hypot(ahead.x,ahead.z)),-.42,.42),'YXZ')
   const scale=.79+.095*sin(i*1.34)
   g.scale.setScalar(i===leader?lerp(scale,.7,step(p,(egret?13:contact)-2,(egret?13:contact)-.16)):scale)
   update(t,Math.min(1,.14+.49*speed))
  }
 }
}
