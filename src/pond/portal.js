import * as T from 'three'
export function portal(scene,canvas,camera,live,wood,animals,newcomers,egret){
 const gate=new T.Group()
 gate.position.set(3.14,.12,-5.8);gate.rotation.y=-.22;gate.scale.setScalar(.87);scene.add(gate)
 const frame=new T.Mesh(new T.TorusGeometry(1.24,.105,12,64,Math.PI),new T.MeshStandardMaterial({map:wood}))
 frame.position.y=1.25;gate.add(frame)
 const glow=new T.MeshBasicMaterial({color:0xffdf8e})
 const rim=new T.Mesh(new T.TorusGeometry(1.09,.018,8,64,Math.PI),glow)
 rim.position.y=1.25;gate.add(rim)
 for(const sign of [-1,1]){
 const post=new T.Mesh(new T.CylinderGeometry(.14,.2,1.7),frame.material)
 post.position.set(sign*1.24,.44,0);gate.add(post)
 const line=new T.Mesh(new T.CylinderGeometry(.022,.022,1.4),glow)
 line.position.set(sign*1.08,.55,0);gate.add(line)
 }
 const shape=new T.Shape();shape.moveTo(-1.1,0);shape.lineTo(1.1,0);shape.absarc(0,1.25,1.1,0,Math.PI);shape.closePath()
 const windowMesh=new T.Mesh(new T.ShapeGeometry(shape),new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,uniforms:{time:{value:0}},
 vertexShader:'varying vec2 p; void main(){p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float time;
 varying vec2 p;
 void main(){
  float edge=1.1-length(vec2(p.x,max(p.y-1.25,0.)));
  float band=sin(8.*p.x+time+.38*p.y)*.5+.5;
  float veil=.58+.22*cos(9.*p.x-time*.7)+.1*sin(23.*p.x+time);
  float light=exp(-max(0.,edge)*7.)+.28*exp(-p.y*1.58);
  vec3 color=mix(vec3(.28,.85,.69),vec3(1.,.95,.64),light+band*.14);
  gl_FragColor=vec4(color,veil*.45+light);
 }`
 }))
 windowMesh.material.depthWrite=false;windowMesh.renderOrder=3;windowMesh.position.y=-.14;windowMesh.scale.y=1.06;gate.add(windowMesh)
 const ornament=new T.Mesh(new T.TorusGeometry(1.43,.009,6,60,Math.PI),glow)
 ornament.position.y=1.25
 gate.add(ornament)
 const gem=new T.OctahedronGeometry(.093)
 for(let i=1;i<12;i++){
  const a=i*Math.PI/12
  const star=new T.Mesh(gem,glow)
  star.position.set(1.43*Math.cos(a),1.25+1.43*Math.sin(a),0)
  star.rotation.z=a-Math.PI/2
  star.scale.setScalar(i===6?1.4:.42)
  star.scale.y*=1.8
  gate.add(star)
 }
 const ray=new T.Raycaster(),pos=new T.Vector2()
 function down(e){pos.set(e.clientX,e.clientY)}
 function up(e){
 if(Math.hypot(e.clientX-pos.x,e.clientY-pos.y)>6)return
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-b.left)*2/b.width-1,1-2*(e.clientY-b.top)/b.height),camera)
 // Exclude stowed flight feathers and invisible prey from picking.
 const hit=obj=>ray.intersectObject(obj,true).some(({object})=>{
  for(let p=object;p;p=p.parent)if(!p.visible)return false
  return true
 })
 for(const {model,record} of newcomers){
 if(hit(model)){live.current.onPhoto(record);return}
 }
 if(egret&&hit(egret)){live.current.onPhoto(live.current.seen.egret);return}
 for(const [i,animal] of animals.entries()){
 if(animal?.visible&&hit(animal)){if(i===0&&newcomers.length)live.current.onPhoto(newcomers[0].record);else if(i===3||i>=4)live.current.onPhoto(i===3?live.current.seen.dragonfly:live.current.seen.fish)
 else live.current.observe(0);return}
 }
 if(gate.visible&&ray.intersectObject(gate,true).length)live.current.enter('图鉴收藏')
 }
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up)
 return {update(t){gate.visible=!live.current.naturalView;windowMesh.material.uniforms.time.value=t},dispose(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)}}
}
