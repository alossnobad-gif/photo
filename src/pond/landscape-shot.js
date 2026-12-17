import * as T from 'three'

export const seconds=6

// A fixed photo surface, with a travelling camera and a separate foreground.
export function landscape(scene,tex){
 const c=document.createElement('canvas');c.width=201;c.height=121
 const ctx=c.getContext('2d');ctx.filter='blur(4px)';ctx.drawImage(tex.image,0,0,201,121)
 const pixels=ctx.getImageData(0,0,201,121).data
 const ratio=tex.image.width/tex.image.height
 const grid=new T.PlaneGeometry(12,12/ratio,200,120),v=grid.attributes.position
 for(let i=0;i<v.count;i++){
 const x=v.getX(i),h=Math.floor(i/201)/120
 const shade=1-(pixels[4*i]+pixels[4*i+1]+pixels[4*i+2])/765
 v.setZ(i,x*x*.016+h*h*.81+shade*.32)
 }
 scene.add(new T.Mesh(grid,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})))
 const foreground=new T.Group()
 scene.add(foreground)
 const ink=new T.MeshBasicMaterial({color:0x252930,side:T.DoubleSide})
 const flock=Array.from({length:5},(_,i)=>{
 const bird=new T.Group()
 foreground.add(bird)
 const ellipsoid=(x,y,z,w,h,d)=>{
 const part=new T.Mesh(new T.SphereGeometry(1,12,8),ink)
 part.scale.set(w,h,d);part.position.set(x,y,z);bird.add(part)
 }
 ellipsoid(0,0,0,.097,.025,.03);ellipsoid(.084,.012,0,.033,.026,.025)
 ellipsoid(.124,.013,0,.038,.007,.01)
 const tail=new T.Mesh(new T.ConeGeometry(.043,.13,6),ink)
 tail.rotation.z=-Math.PI/2;tail.scale.z=.33;tail.position.x=-.107;bird.add(tail)
 const wings=[-1,1].map(sign=>{
 const pivot=new T.Group();bird.add(pivot)
 for(let j=0;j<8;j++){
 const feather=new T.Mesh(new T.SphereGeometry(1,8,6),ink)
 feather.scale.set(.024,.007,.145-j*.009)
 feather.position.set(.016-j*.012,0,sign*(.146-j*.008))
 feather.rotation.y=-sign*(.33-j*.03);pivot.add(feather)
 }
 return pivot
 })
 bird.scale.setScalar([.74,.49,.54,.42,.34][i])
 return {bird,wings}
 })
 const haze=new T.Mesh(new T.PlaneGeometry(14,2.8),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{t:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float t;
 void main(){
 float x=p.x-t*.023;
 float y=p.y-.48+.038*sin(x*26.)+.04*sin(x*11.);
 float a=exp(-y*y*29.)*(.065+.026*sin(x*33.+p.y*7.)+.025*cos(x*18.));
 gl_FragColor=vec4(.97,.98,1.,a);
 }`
 }))
 haze.position.set(0,-.08,1.14);foreground.add(haze)
 const target=new T.Vector3()
 function pose(camera,f){
 foreground.visible=true
 const t=seconds*f,ease=f*f*(3-2*f)
 const depth=Math.min(5.3,10.95/ratio,10.55/camera.aspect)
 camera.position.set(-.92+1.74*ease,-.18+.38*ease,.25+depth*(1-.125*ease))
 target.set(-.46+.92*ease,.1+.16*ease,.55)
 camera.lookAt(target)
 haze.material.uniforms.t.value=t
 flock.forEach(({bird,wings},i)=>{
 const side=i%2?1:-1,beat=t*(13.4+i*.56)+i*2.4
 const span=(camera.position.z-1.5)*.488*camera.aspect
 bird.position.set((f*3.32-1.41-i*.104)*span,.58+side*i*.14+.36*f+.075*Math.sin(t*1.9+i)+.016*Math.cos(beat),1.59+.17*i+.16*Math.sin(t+i))
 bird.rotation.set(.25*Math.sin(t+i),-.3+.25*Math.cos(i+t),.11*Math.sin(t*2+i))
 wings.forEach((w,j)=>w.rotation.x=(j?1:-1)*(.24+Math.sin(beat)*(.62+.32*Math.sin(t*2+i))))
 })
 return target
 }
 return {pose,foreground}
}
