import {riverbed} from './riverbed'
import {ecosystem} from './ecology'
import {landscapeFeatures,heron} from './wetlands'
import {arrivals} from './arrivals'
import {portal} from './portal'
import {valley,driftwood} from './valley'
import {minnow} from './minnows'
import {kingfisherFactory} from './kingfisher'
import {hunt,swim,contact} from './hunt'
import {bark} from './nature'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Reflector} from 'three/addons/objects/Reflector.js'

export function world(host,live){
 const {seen,area}=live.current
 const renderer=new T.WebGLRenderer({antialias:false})
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const slow=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 const canvas=renderer.domElement
 host.append(canvas)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.04,120)
 const orbit=new OrbitControls(camera,canvas)
 orbit.minDistance=1.4;orbit.maxDistance=13;orbit.maxPolarAngle=1.48;orbit.enableDamping=true
 orbit.maxTargetRadius=5;orbit.enablePan=false
 const reset=()=>{
 const narrow=host.clientWidth/host.clientHeight<.92
 orbit.target.set(narrow?-.55:0,1.88,0)
 camera.position.set(narrow?-3.15:area===1?-2.4:area===2?1.2:0,narrow?3.55:area===1?3.92:3.1,narrow?8.35:7.2)
 orbit.update()
 }
 reset()
 let narrow=host.clientWidth/host.clientHeight<.92
 const resize=()=>{
 renderer.setPixelRatio(slow?Math.min(1,1550/host.clientWidth):Math.min(Math.max(1.25,devicePixelRatio),1.75))
 renderer.setSize(host.clientWidth,host.clientHeight)
 camera.aspect=host.clientWidth/host.clientHeight;camera.fov=camera.aspect<.64?54:45;camera.updateProjectionMatrix()
 if(narrow!==(camera.aspect<.92)){narrow=!narrow;reset();live.current.resetView?.()}
 }
 resize();const observer=new ResizeObserver(resize);observer.observe(host)
 const sky=new T.Color(),sun=new T.DirectionalLight(0xffedbd,2.4),ambient=new T.HemisphereLight(0xfff9ef,0x85acaa,1.7)
 sun.position.set(6,9,4);scene.add(sun,ambient);scene.background=sky;scene.fog=new T.FogExp2(sky,.044)
 let seed=235+area*907
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const {sin,cos,PI}=Math,tau=2*PI
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 const geo=[new T.IcosahedronGeometry(1,1),new T.ConeGeometry(1,1,9),new T.SphereGeometry(1,20,14),new T.CylinderGeometry(.72,1,1,8),new T.CircleGeometry(1,24,.18,5.92)]
 const materials=new Map(),batches=geo.map(()=>[]),tmp=new T.Object3D()
 function part(parent,k,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
 if(!parent){
 tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
 batches[k].push([tmp.matrix.clone(),new T.Color(color)]);return
 }
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color}))
 const m=new T.Mesh(geo[k],materials.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');parent.add(m);return m
 }
 const rock=(...p)=>part(null,0,...p)
 const atmosphere=valley(scene,area,rand)
 renderer.shadowMap.enabled=!slow
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.25,far:36})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.022
 for(let i=0;i<115;i++){
 const a=i*2.4,r=7.5+rand()*1.6
 if(sin(a)<.05)continue
 const s=.25+rand()*.65
 rock([0x263d37,0x254644,0x182d2d,0x495c2e][i%4],r*cos(a),-.09,r*sin(a),s,s*rand()+.12,s*.87,a)
 }
 const caustics=riverbed(scene)
 let lotus
 if(seen.lotus)for(let i=0;i<(area===1?170:64);i++){
 const a=i*2.4,r=(area===1?2.55:3.5)+rand()*2,x=r*cos(a),z=r*sin(a),s=.17+rand()*.26
 part(null,4,i%2?0x578b36:0x80a93d,x,.026+rand()*.025,z,s,s,s,0,a,-PI/2)
 if(i===0)lotus=new T.Vector3(x,.2,z)
 if(i%5===0){
 for(let j=0;j<14;j++){
 const b=j*2.4,l=j<7?.14:.07
 part(null,0,j<7?0xff84ab:0xffccda,x+l*cos(b),j<7?.15:.21,z-l*sin(b),.17,.047,.073,j<7?.47:1,b)
 }
 rock(0xffb71a,x,.27,z,.08,.05,.08)
 }
 }
 if(seen.reed)for(let i=0;i<18;i++){
 const a=i*2.4,x=4.9*cos(a),z=4.9*sin(a)
 if(z>2&&Math.abs(x)<3.1)continue
 for(let j=0;j<24;j++){
 const u=x+rand()-.5,v=z+rand()-.5,h=.5+rand()*1.1
 part(null,1,j%2?0x8aa633:0x47782c,u,h*.45,v,.053,h,.022,rand()-.5,a)
 if(j%4===0){part(null,3,0x879638,u,h/2,v,.016,h,.016);part(null,3,0x813f1b,u,h,v,.047,.34,.047)}
 }
 }
 const wood=bark(rand)
 const landscape=landscapeFeatures({area,scene,rock,part,wood,rand})
 driftwood(scene,wood,rand)
 batches.forEach((items,k)=>{
 if(!items.length)return
 const mesh=new T.InstancedMesh(geo[k],new T.MeshLambertMaterial({side:T.DoubleSide}),items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});mesh.receiveShadow=true;mesh.castShadow=k!==4;scene.add(mesh)
 })
 const shader=Reflector.ReflectorShader
 const lake=new Reflector(new T.CircleGeometry(21,90),{
 textureWidth:slow?320:1024,textureHeight:slow?320:1024,multisample:0,
 shader:{...shader,uniforms:{...shader.uniforms,t:{value:0},wind:{value:1},light:{value:1},strike:{value:0},hit:{value:new T.Vector2()},clarity:{value:0}},
 vertexShader:'varying vec3 surface;\n'+shader.vertexShader.replace('vUv =','surface=(modelMatrix*vec4(position,1.)).xyz; vUv ='),
 fragmentShader:'varying vec3 surface;uniform float t,wind,light,strike;uniform vec2 hit;uniform float clarity;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 p=vUv.xy/vUv.w;
 vec2 q=surface.xz;
 vec2 delta=q-hit;
 float d=length(delta);
 float ripple=sin(d*39.-strike*42.)*exp(-8.*abs(d-strike))*step(0.,strike)*exp(-strike);
 q+=vec2(sin(q.y*4.3+t*.4)+sin(q.x*3.7+t*.21),cos(q.x*5.-t*.31)+sin(q.y*5.2+t*.46))*.048;
 vec2 n=vec2(0.);
 for(int j=0;j<5;j++){
 float i=float(j)+1.;
 vec2 dir=vec2(cos(i*1.91),sin(i*1.91));
 n+=dir*sin(dot(q,dir)*i*i*1.52+t*i*1.32+sin(q.x*4.+t+q.y*i))*.014;
 }
 n=n*wind+delta/max(.01,d)*ripple*.43;
 vec3 eye=normalize(cameraPosition-surface);
 vec3 normal=normalize(vec3(n.x,1.,n.y));
 float fres=pow(1.-max(0.,dot(eye,normal)),3.);
 float shine=pow(max(dot(reflect(-eye,normal),normalize(vec3(.19,.41,-.92))),0.),360.);
 vec4 base=texture2D(tDiffuse,p+.064*n);
 `).replace('blendOverlay( base.rgb, color ), 1.0','base.rgb*(.51+.45*fres)+light*(vec3(.002,.082,.074)+shine*1.58+.26*abs(ripple)), mix(.61+.38*fres-.39*clarity,1.,smoothstep(6.,12.,length(surface.xz)))')}})
 lake.rotation.x=-PI/2;lake.material.transparent=true;lake.material.depthWrite=false;scene.add(lake)
 const ball=(parent,c,...args)=>part(parent,2,c,...args)
 const factory=kingfisherFactory()
 const hunter=factory.create(),bird=hunter.model
 scene.add(bird)
 const dive=hunt(hunter,minnow(rand))
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshPhongMaterial({
  color:0xbcf4ff,specular:0xffffff,shininess:42,transparent:true,depthWrite:false,opacity:.73}),132)
 spray.frustumCulled=false;spray.renderOrder=3;scene.add(spray)
 const school=Array.from({length:9},()=>{
  const fish=minnow(rand)
  scene.add(fish.g)
  return fish
 })
 const shoal=swim(school,dive.target)
 const fly=group(scene),vanes=[]
 ball(fly,0xd74219,0,0,0,.27,.025,.024)
 ball(fly,0x5a2218,.215,0,0,.05,.04,.05)
 for(const s of [-1,1])for(const h of [-1,1])vanes.push(ball(fly,0xd8f9eb,.09+.054*h,0,s*.2,.054,.008,.225,0,h*s*.2))
 const drops=new T.BufferGeometry(),positions=new Float32Array(1800)
 for(let j=0;j<positions.length;j++)positions[j]=rand()*18-9
 drops.setAttribute('position',new T.BufferAttribute(positions,3))
 const rain=new T.Points(drops,new T.PointsMaterial({size:.045,color:0xe9fbff,transparent:true,opacity:.74}))
 scene.add(rain)
 const rings=Array.from({length:26},()=>{const ring=new T.Mesh(new T.RingGeometry(.96,1,40),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xc5ffff}));ring.rotation.x=-PI/2;ring.renderOrder=2;scene.add(ring);return ring})
 const whiteBird=seen.egret?heron({scene,group,part,ball}):null
 const chick=factory.create()
 chick.model.scale.setScalar(.56)
 chick.model.position.set(-2.15,1.8,.63)
 scene.add(chick.model)
 fly.visible=!!seen.dragonfly
 const newcomers=arrivals(scene,factory,wood,live.current.records)
 const strike=new T.Vector2(dive.target.x-.08,dive.target.z)
 lake.material.uniforms.hit.value.copy(strike)
 const gate=portal(scene,canvas,camera,live,wood,[bird,null,null,fly,...school.map(f=>f.g)],newcomers,whiteBird?.egret)

 const start=performance.now()
 let previousPhase=null
 let last=start,focus=-1,passage=null,trackingScale=1
 const anchors=[bird,{position:new T.Vector3(4.9,1,0)},{position:lotus},fly,school[0].g,whiteBird?.egret]
 const offset=new T.Vector3()
 live.current.resetView=()=>{focus=-1;live.current.resetSelection()}
 function frame(now){
 if(document.hidden||live.current.sleeping||!atmosphere.ready()||!factory.ready())return
 if(slow&&now-last<40)return
 const t=(now-start)/1000,dt=T.MathUtils.clamp((now-last)/1000,0,.1);last=now
 const {weather}=live.current
 const {fish,phase,chick:hatched}=ecosystem(seen,Date.now())
 chick.model.visible=hatched
 if(hatched){
  chick.model.rotation.y=-.36+.19*sin(t*2)
  chick.pose({t,yaw:.37*sin(t*1.6),pitch:.06+.15*sin(t*3.8),gape:.12*Math.max(0,sin(t*3))})
 }
 whiteBird?.update(t,phase,fish>0)
 landscape(t)
 caustics(t)
 live.current.fish=fish
 const {code=0,wind=6}=weather||{}
 const wet=code>=51,snow=code>=71&&code<=77||code===85||code===86
 const date=new Date(),hour=date.getHours()+date.getMinutes()/60
 const day=T.MathUtils.smoothstep(hour,5,7)*(1-T.MathUtils.smoothstep(hour,17,19))
 const light=(.53+.47*day)*(wet?.71:code>=3?.84:1)
 sky.set(0x203967).lerp(new T.Color(code>=3?0xb6c8d0:0xbde9fb),day)
 scene.fog.color.copy(sky);scene.fog.density=code===45||code===48?.135:wet?.053:.011
 ambient.intensity=2.13*light;sun.intensity=2.61*light;sun.position.x=9*cos((hour-6)*PI/12)
 sun.color.set(day<.1?0xa9c9ff:day<1?0xffad66:0xffedc2)
 const u=lake.material.uniforms
 u.clarity.value=focus===4?1:focus===0?.36:0
 u.t.value=t;u.strike.value=fish?phase-(contact-.06):4;u.light.value=light;u.wind.value=Math.min(3,.5+wind/16+(wet?.6:0))
 atmosphere(t,day,wet,code===45||code===48);rain.visible=wet;rain.material.size=snow?.085:.042
 if(wet){
 for(let i=1;i<positions.length;i+=3){
 positions[i]-=dt*(snow?1.1:8)
 if(positions[i]<0)positions[i]+=9
 }
 drops.attributes.position.needsUpdate=true
 }
 // Fire once on crossing the surface. Never replay missed splashes after a pause.
 if(previousPhase!==null&&phase-previousPhase<.45){
  for(const [at,strength] of [[contact-.06,1],[contact+.45,.67],[12.97,whiteBird?.42:0]]){
   if(strength&&previousPhase<at&&phase>=at)live.current.splash?.(strength)
  }
 }
 previousPhase=phase
 const impact=phase-contact
 const flying=dive.update(t,phase)
 shoal(t,phase,fish,!!whiteBird)
 const smooth=T.MathUtils.smoothstep
 spray.visible=fish>0&&impact>=-.06&&impact<1.98
 if(spray.visible){
  for(let i=0;i<spray.count;i++){
   const exit=i>=62
   const a=i*2.39996,p=impact+(exit?-.42:.06)-.025*(i%8)
   const speed=.48+(i%17)*.065,r=.025+p*speed
   const dy=1.32+(i%13)*.268
   tmp.position.set(strike.x+(exit?.57:0)+r*cos(a)+.19*p,p*dy-4.905*p*p,strike.y+r*sin(a))
   const size=.004+.003*(i%5)
   tmp.scale.set(size,size*(1+.52*Math.abs(dy-9.81*p)),size)
   if(p<0||tmp.position.y<0)tmp.scale.setScalar(0)
   tmp.rotation.set(0,-a,-Math.atan2(speed,dy-9.81*p),'YXZ')
   tmp.updateMatrix()
   spray.setMatrixAt(i,tmp.matrix)
  }
  spray.instanceMatrix.needsUpdate=true
 }
 fly.position.set(2*cos(t*.71),.85+.3*sin(t*2.2),1.45*sin(t*1.21))
 fly.rotation.y=Math.atan2(-1.75*cos(t*1.21),-1.42*sin(t*.71))
 vanes.forEach((v,i)=>v.rotation.x=(i<2?1:-1)*.43*sin(t*63))
 rings.forEach((ring,i)=>{
 if(i<4){
  const p=(impact+.06-[0,.13,.46,.61][i])/1.6
  ring.visible=fish>0&&p>0&&p<1
  ring.position.set(strike.x+(i>1?.57:0),.014,strike.y)
  ring.scale.setScalar(.04+1.65*Math.max(0,p)**.79)
  ring.material.opacity=(1-p)**2*.54
 }else{
  const p=(t*1.4+i*.479)%1
  ring.visible=wet
  ring.position.set(4.5*sin(i*43),.02,3.8*cos(i*17))
  ring.scale.setScalar(.37*p+.03);ring.material.opacity=(1-p)*.53
 }
 })
 if(focus>=0&&focus!==5){
 offset.copy(camera.position).sub(orbit.target)
 if(focus===0){
  // Keep the complete wingspan and splash in shot, preserving manual zoom.
  const room=smooth(phase,6.61,7.28)*(1-smooth(phase,12.12,12.87))
  const scale=1+room*.48
  offset.multiplyScalar(scale/trackingScale)
  trackingScale=scale
  orbit.target.copy(bird.position)
  orbit.target.y=Math.max(.32,orbit.target.y)
 }
 else orbit.target.lerp(anchors[focus].position,1-Math.exp(-dt*6))
 camera.position.copy(orbit.target).add(offset)
 camera.position.y=Math.max(camera.position.y,.26)
 }
 if(passage){
 const u=smooth(now,passage.start,passage.start+940)
 camera.position.lerpVectors(passage.eye,new T.Vector3(3.04,1.22,-5.36),u)
 orbit.target.lerpVectors(passage.aim,new T.Vector3(3.14,1.22,-5.8),Math.min(1,u*2))
 orbit.minDistance=.12
 }
 orbit.update()
 const radius=Math.hypot(camera.position.x,camera.position.z)
 camera.position.y=Math.max(camera.position.y,(radius-7)*.77)
 camera.updateMatrixWorld()
 newcomers.forEach(b=>b.update(t))
 gate.update(t)
 const mark=live.current.marker
 if(mark){
  const pt=offset.set(3.14,2.77,-5.8).project(camera)
  mark.style.left=(50+pt.x*50)+'%'
  mark.style.top=(50-pt.y*50)+'%'
  mark.hidden=focus!==-1||Math.abs(pt.x)>.72||pt.y>.51||pt.y<-.42||pt.z>1||camera.position.z<-3
 }
 const tag=live.current.pin
 if(tag){
  const pt=offset.copy(bird.position)
  pt.y+=.63
  pt.project(camera)
  tag.style.left=(50+pt.x*50)+'%'
  tag.style.top=(50-pt.y*50)+'%'
  tag.hidden=flying||focus!==-1||Math.abs(pt.x)>.71||pt.y>.51||pt.y<-.36||pt.z>1
 }
 renderer.render(scene,camera)
 if(canvas.dataset.ready!=='yes'){canvas.dataset.ready='yes';live.current.ready?.()}
 }

 renderer.setAnimationLoop(frame)
 return {pass(){
 focus=-1;orbit.enabled=false
 passage={eye:camera.position.clone(),aim:orbit.target.clone(),start:performance.now()}
 },view(i){

 focus=i;trackingScale=1
 if(i<0||!anchors[i]?.position){focus=-1;reset()}
 else{orbit.target.copy(anchors[i].position)
 if(i===0)orbit.target.y=Math.max(.32,orbit.target.y)
 if(i===5){orbit.target.y=1.12;orbit.target.x-=.3}
 const distance=Math.max(i===5?3.35:2.8,(i===5?2.72:1.55)/camera.aspect)
 camera.position.copy(orbit.target).add(i===0?new T.Vector3(.18,.43,Math.max(2.38,2.23/camera.aspect)):
  i===4?new T.Vector3(.4,Math.max(1.21,.95/camera.aspect),1.39):new T.Vector3(0,i===5?.45:1.1,distance))}
 },zoom(s){camera.position.sub(orbit.target).multiplyScalar(s).add(orbit.target);orbit.update()},
 dispose(){
 gate.dispose();renderer.setAnimationLoop(null);observer.disconnect();orbit.dispose()
 scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
 sun.shadow.dispose();lake.dispose();renderer.dispose();canvas.remove()
 }}
}
