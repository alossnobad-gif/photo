import * as T from 'three'

const tau=Math.PI*2
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function mountHall(host,nav,records,pick,walk=false,notice=()=>{}){
 const gallery=nav==='图库与修图',stars=nav==='探索记录'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.05,100)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 const canvas=renderer.domElement
 host.append(canvas)
 let dirty=true,disposed=false
 const observer=new ResizeObserver(()=>{
 const {clientWidth:w,clientHeight:h}=host
 if(!w||!h)return
 renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true
 })
 observer.observe(host)
 scene.background=new T.Color(gallery?0x182321:stars?0x081525:0x112c2c)
 const objects=[],points=[],markers=[]
 function add(parent,geo,material,x,y,z){
 const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m
 }
 const basic=color=>new T.MeshBasicMaterial({color})
 const box=(p,c,x,y,z,w,h,d)=>add(p,new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}),x,y,z)
 function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 fn(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map})
 }
 const loader=new T.TextureLoader()
 const prints=records.map(s=>{
 const tex=loader.load(s.src,()=>{dirty=true})
 tex.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map:tex})
 })
 const sun=new T.DirectionalLight(0xffebc0,2.15);sun.position.set(-4,10,6)
 scene.add(sun,new T.HemisphereLight(0xfff7df,0x647378,1.8))
 if(gallery){
 const wall=paint(1024,768,c=>{
 const g=c.createRadialGradient(512,170,30,512,300,620)
 g.addColorStop(0,'#a49a7c');g.addColorStop(.44,'#52615a');g.addColorStop(1,'#142524')
 c.fillStyle=g;c.fillRect(0,0,1024,768)
 for(let i=0;i<26000;i++){c.fillStyle=i%2?'#ffffff0a':'#00000010';c.fillRect(Math.random()*1024,Math.random()*768,2,2)}
 })
 const wood=paint(1024,1024,c=>{
 for(let i=0;i<40;i++){
 c.fillStyle='hsl(28 29% '+(20+Math.random()*8)+'%)';c.fillRect(i*26,0,25,1024)
 for(let k=0;k<120;k++){c.fillStyle='#120a041c';c.fillRect(i*26+Math.random()*25,Math.random()*1024,1,Math.random()*184)}
 c.fillStyle='#1c1916';c.fillRect(i*26,Math.random()*980,26,2)
 }
 })
 const floor=add(scene,new T.PlaneGeometry(20,20),wood,0,-2.6,0);floor.rotation.x=-Math.PI/2
 box(scene,0x202b28,0,3.2,0,21,.2,21)
 for(let i=0;i<6;i++){
 const a=i*tau/6,g=new T.Group()
 g.position.set(-6*Math.sin(a),0,-6*Math.cos(a));g.rotation.y=a;scene.add(g)
 add(g,new T.PlaneGeometry(6.96,5.8),wall,0,.2,0)
 for(const h of [-2.49,2.89])box(g,0x1b1c19,0,h,.06,6.93,.19,.14)
 for(const x of [-3.3,3.3])box(g,0x8c7044,x,.1,.03,.026,5.6,.05)
 box(g,0x272219,0,-.02,.07,3.18,3.18,.14)
 box(g,0xc9a66d,0,0,.15,3.08,3.08,.035)
 add(g,new T.PlaneGeometry(3,3),basic(0xfffaed),0,0,.18)
 if(!records[i]){
 const sign=paint(1024,1024,c=>{
 c.fillStyle='#163b35';c.fillRect(0,0,1024,1024)
 c.strokeStyle='#cfb675';c.lineWidth=4;c.strokeRect(44,44,936,936)
 c.textAlign='center';c.fillStyle='#ead7ac';c.font='68px serif';c.fillText('万物生境',512,482)
 c.font='26px Georgia';c.fillText('N A T U R E   ·   A T L A S',512,568)
 })
 add(g,new T.PlaneGeometry(2.65,2.65),sign,0,0,.19)
 continue
 }
 const print=add(g,new T.PlaneGeometry(2.64,2.64),prints[i],0,0,.19)
 function fit(){
 const photo=prints[i].map.image
 if(!photo)return
 const ratio=photo.width/photo.height
 print.scale.set(Math.min(1,ratio),Math.min(1,1/ratio),1)
 }
 fit();prints[i].map.onUpdate=()=>{fit();dirty=true}
 print.userData.index=i;objects.push(print)
 const text=paint(750,266,c=>{
 c.fillStyle='#e5dec9';c.fillRect(0,0,750,266);c.fillStyle='#182e2b';c.font='bold 70px serif';c.fillText('0'+(i+1)+'    '+records[i].name,42,108)
 c.font='italic 44px serif';c.fillText(records[i].latin,46,198)
 })
 add(g,new T.PlaneGeometry(1.2,.425),text,2.42,-1.15,.04)
 box(g,0x211f19,0,2.16,.19,2.15,.095,.33)
 add(g,new T.BoxGeometry(2.05,.05,.17),basic(0xffe8ab),0,2.1,.26)
 const pool=add(g,new T.PlaneGeometry(4.5,2.2),paint(512,256,c=>{
 const glow=c.createRadialGradient(256,128,0,256,128,126);glow.addColorStop(0,'#ffe3a849');glow.addColorStop(1,'#ffe3a800')
 c.fillStyle=glow;c.fillRect(0,0,512,256)
 }),0,-2.585,1.55)
 pool.material.transparent=true;pool.rotation.x=-Math.PI/2
 }
 }else{
 if(stars){
 const field=new T.BufferGeometry(),xyz=[]
 for(let i=1;i<1800;i++)xyz.push(32*Math.sin(i*83.7),28*Math.cos(i*7.21),30*Math.sin(i*13.73))
 field.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 scene.add(new T.Points(field,new T.PointsMaterial({color:0xc8e5ff,size:.053})))
 const orb=add(scene,new T.SphereGeometry(2.65,48,30),new T.MeshBasicMaterial({color:0x285467,wireframe:true,transparent:true,opacity:.34}),0,0,0)
 orb.rotation.z=.32
 add(scene,new T.SphereGeometry(2.61,44,24),new T.MeshStandardMaterial({color:0x0b3043}),0,0,0)
 }else{
 const terrain=new T.PlaneGeometry(10,9,140,125);terrain.rotateX(-Math.PI/2)
 const v=terrain.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
 const x=v.getX(i),z=v.getZ(i)
 const ridge=Math.abs(x-1.15*Math.sin(z*1.42))
 const y=Math.min(1,ridge*.57)*(.75+.39*Math.sin(z*2+x)+.42*Math.cos(x*2+z*.42)+.09*Math.sin(x*9+z*6))-.24
 v.setY(i,y)
 colors.push(...new T.Color(y>1.07?0xd7cfa7:y>.73?0x8c9352:y>.23?0x417657:y>.04?0xb8a776:0x1e8086).toArray())
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals()
 add(scene,terrain,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}),0,0,0)
 box(scene,0x295e60,0,-.26,0,10,.48,9);box(scene,0x725133,0,-.6,0,10.14,.24,9.14)
 }
 for(let i=0;i<records.length;i++){
 const a=tau*i/records.length
 const p=new T.Vector3(Math.sin(a)*3.32,stars?1.65*Math.sin(2*a):1.74,Math.cos(a)*3.32)
 points.push(p)
 const pin=add(scene,new T.SphereGeometry(.16,16,12),basic(0xffce78),...p.toArray())
 if(!stars)add(scene,new T.CylinderGeometry(.024,.024,1.9),basic(0xeec787),p.x,.84,p.z)
 const image=new T.Sprite(new T.SpriteMaterial({map:prints[i].map}))
 image.position.copy(p);image.position.y+=.67;scene.add(image)
 markers.push(image)
 for(const o of [pin,image]){o.userData.index=i;objects.push(o)}
 }
 const path=new T.CatmullRomCurve3(points,true)
 add(scene,new T.TubeGeometry(path,100,.017,6,true),basic(0xffdb8b),0,0,0)
 }
 let yaw=0,target=0,pitch=gallery?0:.53,dist=gallery?-1.6:14,to=dist,chosen=0,down,raf
 function select(i,near){
 if(walk){
 auto=true;destination.set(-Math.sin(i*tau/6)*(near?2.5:0),0,-Math.cos(i*tau/6)*(near?2.5:0))
 }
 chosen=i;target=yaw+wrap(i*tau/(gallery?6:records.length)-yaw)
 to=gallery?(near?(camera.aspect<.7?1.65:2.65):0):near?7.7:14
 pitch=gallery?0:stars?.17:.57;dirty=true
 }
 const keys=new Set(),position=new T.Vector3(),destination=new T.Vector3()
 let auto=false,previous=performance.now(),facing=0
 function key(e){
 if(!walk||e.target.matches('input,textarea,select')||document.querySelector('.overlay'))return
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
 e.preventDefault()
 if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code)
 }
 }
 const release=()=>keys.clear()
 if(walk){window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',release)}
 const pointer=new T.Vector2(),ray=new T.Raycaster()
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,yaw,pitch};target=yaw}
 canvas.onpointermove=e=>{
 if(!down)return
 target=yaw=down.yaw+(e.clientX-down.x)*.0055
 pitch=T.MathUtils.clamp(down.pitch+(e.clientY-down.y)*.003,gallery?-.45:.06,gallery?.45:1.42);dirty=true
 }
 canvas.onpointercancel=()=>{down=null}
 canvas.onpointerup=e=>{
 if(!down)return
 const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>6;down=null
 if(moved){
 if(gallery&&!walk){
 const i=((Math.round(yaw*6/tau)%6)+6)%6
 if(i<records.length)pick(i,dist>1.5)
 }
 return
 }
 const rect=canvas.getBoundingClientRect()
 pointer.set((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height)
 ray.setFromCamera(pointer,camera)
 const hit=ray.intersectObjects(objects)[0]
 if(hit)pick(hit.object.userData.index,true)
 }
 canvas.onwheel=e=>{e.preventDefault();if(walk){auto=false;position.addScaledVector(new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),Math.sign(e.deltaY)*.4).clampLength(0,4.46);dirty=true;return}to=T.MathUtils.clamp(to+Math.sign(e.deltaY)*(gallery?-.38:.82),gallery?-1:6,gallery?3.6:22)}
 const aim=new T.Vector3()
 function render(){
 if(disposed)return
 raf=requestAnimationFrame(render)
 if(walk){
 const now=performance.now(),dt=Math.min(.08,(now-previous)/1000);previous=now
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 if(keys.size){
 auto=false;dirty=true
 target+=(held('ArrowLeft')-held('ArrowRight'))*dt*1.7
 const f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),r=held('KeyD')-held('KeyA')
 position.x+=dt*3*(r*Math.cos(yaw)-f*Math.sin(yaw))
 position.z+=dt*3*(-r*Math.sin(yaw)-f*Math.cos(yaw))
 position.clampLength(0,4.46)
 }
 if(auto){position.lerp(destination,.125);dirty=true;if(position.distanceTo(destination)<.006)auto=false}
 }
 if(!dirty&&Math.abs(target-yaw)+Math.abs(to-dist)<.0004)return
 yaw+=(target-yaw)*.12;dist+=(to-dist)*.13
 if(gallery){
 camera.position.set(-dist*Math.sin(yaw),.03,-dist*Math.cos(yaw))
 if(walk){
 camera.position.copy(position)
 let best=-2,idx=0
 objects.forEach((o,i)=>{
 const dir=o.getWorldPosition(new T.Vector3()).sub(position).normalize()
 const dot=-dir.x*Math.sin(yaw)-dir.z*Math.cos(yaw)
 if(dot>best){best=dot;idx=i}
 })
 if(facing!==idx){facing=idx;notice(idx)}
 }
 camera.rotation.set(pitch,yaw,0,'YXZ')
 camera.fov=camera.aspect<.7?78:56;camera.updateProjectionMatrix()
 }else{
 const unit=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 aim.copy(points[chosen]).multiplyScalar(Math.max(0,Math.min(1,(14-dist)/6)))
 camera.position.copy(aim).addScaledVector(unit,dist*Math.max(1,.68/camera.aspect));camera.lookAt(aim)
 markers.forEach((sprite,i)=>sprite.scale.setScalar(i===chosen?1.08:.68))
 }
 renderer.render(scene,camera);dirty=false
 }
 render()
 return {select,press(code,pressed){if(pressed)keys.add(code);else keys.delete(code)},dispose(){
 window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',release)
 disposed=true;cancelAnimationFrame(raf);observer.disconnect()
 scene.traverse(o=>{if(!o.isSprite)o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 renderer.dispose();canvas.remove()
 }}
}
