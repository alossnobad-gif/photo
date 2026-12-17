import * as T from 'three'

export function landscapeFeatures({area,scene,rock,part,wood,rand}){
 if(area===1){
 // Low walkway along the west bank, clear of the fishing path.
 const board=new T.BoxGeometry(1.42,.105,.32)
 const material=new T.MeshStandardMaterial({map:wood})
 const planks=new T.InstancedMesh(board,material,32)
 const temp=new T.Object3D()
 for(let i=0;i<32;i++){
 const z=i*.34-5,x=-4.65+.2*Math.sin(z)
 temp.position.set(x,.55,z);temp.updateMatrix();planks.setMatrixAt(i,temp.matrix)
 if(i%4===0)for(const side of [-1,1])part(null,3,0x77502d,x+.63*side,.27,z,.081,1.55,.081)
 }
 planks.castShadow=planks.receiveShadow=true;scene.add(planks)
 for(let i=0;i<14;i++)rock(0x284937,4.9+rand()*2,.01,rand()*8-4,.74,.22,.78)
 }
 if(area!==2)return ()=>{}
 // Keep the view down the channel open. Spray falls in a parabolic arc
 // against the distant falls and spreads into mist near the surface.
 for(let i=0;i<64;i++){
  const z=rand()*12-6,sign=i%2===0?1:-1
  rock(i%3?0x274843:0x344733,sign*(4.45+rand()*2)+.52*Math.sin(z),.01,z,.39+rand()*.62,.14+rand()*.49,.69)
 }
 const geometry=new T.BufferGeometry()
 const scatter=new Float32Array(720*3)
 for(let i=0;i<scatter.length;i++)scatter[i]=rand()
 geometry.setAttribute('position',new T.BufferAttribute(scatter,3))
 const time={value:0}
 const mist=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time;
   varying float opacity;
   void main(){
    float age=fract(position.y+time*(.47+.15*position.z));
    vec3 p=vec3(-4.6+position.x*4.1,6.1-6.2*age*age,-13.75+2.*age+position.z*.55);
    opacity=smoothstep(.0,.4,age)*.13;
    if(position.x>.49){
     p.x=-4.8+(position.x-.49)*9.;
     p.y=age*.8;
     p.z=-12.+(age+position.z)*1.8;
     opacity=.038*(1.-age);
    }
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=(position.x>.49?670.:120.)/max(1.,-v.z);
   }`,
  fragmentShader:`varying float opacity;
   void main(){
    float falloff=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.75,.94,1.,opacity*falloff);
   }`
 }))
 mist.frustumCulled=false
 scene.add(mist)
 return t=>{time.value=t}
}

export {heron} from './egret.js'
