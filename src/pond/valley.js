import * as T from 'three'

// Four inward-facing matte paintings meet at the waterline. Mirroring alternating
// walls keeps the tree line continuous as the camera orbits across a corner.
export function valley(scene,area,rand){
 const texture=new T.TextureLoader()
 let pending=2
 function settled(){pending--}
 const backdrop=texture.load(window.__regions?.[area]||'/region-'+area+'.webp',settled,undefined,settled)
 const foliage=texture.load(window.__bank||'/bank.webp',settled,undefined,settled)
 for(const map of [backdrop,foliage])map.colorSpace=T.SRGBColorSpace
 const bank=new T.MeshBasicMaterial({map:foliage,side:T.DoubleSide,alphaTest:.44,fog:false})
 // Taper the exposed ends so no square edges show where ferns meet water.
 bank.onBeforeCompile=program=>{
  program.fragmentShader=program.fragmentShader.replace('#include <alphatest_fragment>',`
   float edge=min(vMapUv.x,1.-vMapUv.x);
   if(edge < .03+.13*vMapUv.y+.013*sin(80.*vMapUv.y+45.*vMapUv.x))discard;
   #include <alphatest_fragment>`)
 }
 const hills=new T.MeshBasicMaterial({map:backdrop,side:T.DoubleSide,fog:false})
 const line=[.887,.58,.744][area]
 const elevation=area===1?7.4:9.5
 const height=elevation/line
 // Extend the high sky for portrait and low-angle close-up views.
 const wall=new T.PlaneGeometry(28,elevation+19,1,24)
 const uv=wall.attributes.uv
 for(let i=0;i<uv.count;i++){
  const y=(uv.getY(i)*(elevation+19)+height-elevation)/height
  uv.setY(i,y<=.83?y:.83+.17*(1-Math.exp(-5.88*(y-.83))))
 }
 for(let i=0;i<4;i++){
  const face=new T.Mesh(wall,hills)
  face.rotation.y=i*Math.PI/2+(area===1?-.27:area===2?.15:0)
  face.position.set(0,(elevation+19)/2,-14).applyEuler(face.rotation)
  if(i%2)face.scale.x=-1
  scene.add(face)
 }
 // Irregular islands of ferns flank the perch. Layering them at different
 // distances leaves the open water clear while giving the shore parallax.
 const plane=new T.PlaneGeometry()
 function patch(x,z,w,h,angle,offset=-.12){
  const fronds=new T.Mesh(plane,bank)
  fronds.position.set(x,h/2+offset,z)
  fronds.rotation.y=angle
  fronds.scale.set(w,h,1)
  scene.add(fronds)
 }
 for(let i=0;i<24;i++){
  const a=i*2.4,r=7.6+rand()*2
  if(Math.cos(a)>.65)continue
  patch(r*Math.sin(a),-r*Math.cos(a),(i%2?-1:1)*(3+rand()*3),.72+rand()*1.44,-a)
 }
 patch(-3.83,.08,4.1,1.53,.38,-.41)
 patch(-3.64,1.21,3.48,1.55,-.11,-.25)
 patch(4.45,-1.67,-4.32,1.49,-.56,-.39)
 patch(4.58,.59,-4.4,2.22,-.87,-.31)
 patch(4.77,-5.43,-4.1,1.88,.07,-.28)
 patch(2.37,-5.39,2.6,1.38,.07,-.3)
 if(area===2){
  for(const sign of [-1,1]){
   for(let i=0;i<6;i++){
    patch(sign*(5.15+rand()),-5+i*1.27,-sign*4.3,1.4+rand()*.94,-sign*.97,-.28)
   }
  }
 }
 patch(-2.1,3.98,5.28,3.23,.11)
 patch(2.05,4.19,-5.4,3.45,-.11)

 // Sunlit pollen and a very faint glow around each speck.
 const geometry=new T.BufferGeometry()
 const points=new Float32Array(3*152)
 for(let j=0;j<points.length;j+=3){
  points[j]=(rand()-.5)*15
  points[j+1]=rand()*4.75
  points[j+2]=rand()*10-6
 }
 geometry.setAttribute('position',new T.BufferAttribute(points,3))
 const t={value:0}
 const dust=new T.Points(geometry,new T.ShaderMaterial({
  uniforms:{t},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float t;varying float glow;
   void main(){
    vec3 p=position;
    float a=p.z*14.+p.x;
    p.x+=.27*sin(a+t*.51);
    p.y+=.2*cos(a+t*.76);
    vec4 v=modelViewMatrix*vec4(p,1.);
    glow=pow(.5+.5*cos(t*1.3+a),2.)*.79+.08;
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((115.+58.*sin(a))/(-v.z),3.,36.);
   }`,
  fragmentShader:`varying float glow;
   void main(){
    float d=length(gl_PointCoord-.5);
    gl_FragColor=vec4(1.,.89,.46,glow*(.42*exp(-d*8.)+.96*(1.-smoothstep(.04,.14,d))));
   }`
 }))
 scene.add(dust)
 const night=new T.Color(.13,.28,.56)
 const update=(time,day,wet,fog)=>{
  t.value=time
  hills.color.copy(night).lerp(new T.Color(1,1,1),day).multiplyScalar(fog?.48:wet?.63:1)
  bank.color.copy(hills.color)
  dust.visible=!wet
 }
 update.ready=()=>pending===0
 return update
}

export function driftwood(scene,wood,rand){
 const bark=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.036})
 const accent=new T.MeshStandardMaterial({color:0x829d44,side:T.DoubleSide})
 function branch(path,width,end){
  const spine=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
  const tube=new T.TubeGeometry(spine,35,1,12)
  const attr=tube.attributes.position
  const temp=new T.Vector3()
  for(let i=0;i<=35;i++){
   const origin=spine.getPointAt(i/35)
   const r=T.MathUtils.lerp(width,end,i/35)
   for(let j=0;j<=12;j++){
    const n=i*13+j
    temp.fromBufferAttribute(attr,n).sub(origin).multiplyScalar(r*(.95+.075*rand())).add(origin)
    attr.setXYZ(n,temp.x,temp.y,temp.z)
   }
  }
  tube.computeVertexNormals()
  const stick=new T.Mesh(tube,bark)
  stick.castShadow=stick.receiveShadow=true
  scene.add(stick)
 }
 branch([[-4.3,-.4,.5],[-3.37,.81,.58],[-2.73,1.13,.74],[-2.32,1.47,.61],[-1.81,1.52,.65],[-1.48,1.57,.65],[-1.2,1.54,.61]],.26,.053)
 branch([[-2.78,1.13,.74],[-2.84,1.44,.71],[-2.78,1.75,.72],[-2.84,2,.73]],.096,.017)
 branch([[-2.86,1.43,.72],[-3.16,1.79,.75],[-3.35,1.86,.73]],.042,.013)
 branch([[-2.39,1.4,.62],[-2.2,1.29,.75],[-1.96,1.31,.9],[-1.82,1.26,.95]],.064,.012)
 const leaf=new T.SphereGeometry(1,10,6)
 const leaves=new T.InstancedMesh(leaf,accent,86)
 const temp=new T.Object3D()
 for(let i=0;i<86;i++){
  const [x,y,z]=i<13?[-2.84,1.96,.73]:i<26?[-3.28,1.84,.73]:i<35?[-1.9,1.29,.9]:[-2.51,1.48,.73]
  const a=i*2.4,s=.063+rand()*.09
  temp.position.set(x+Math.cos(a)*.11,y+Math.sin(a)*.08,z+rand()*.09)
  temp.scale.set(s,.018,s*.42)
  temp.rotation.set(rand()*3,rand(),a)
  if(i>=35){
   temp.position.x+=(rand()-.5)*.68
   temp.position.y+=(temp.position.x-x)*.44
   temp.scale.multiplyScalar(.51)
  }
  temp.updateMatrix()
  leaves.setMatrixAt(i,temp.matrix)
  leaves.setColorAt(i,new T.Color(i%3?0x98cd75:0xffea68))
 }
 scene.add(leaves)
}
