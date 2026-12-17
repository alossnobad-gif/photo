import * as T from 'three'

const {sin,cos,PI,sqrt,max,min}=Math
const {lerp,smoothstep}=T.MathUtils
const unit=.00106, originX=600, originY=566
export const tilt=.76
const vector=(x,y,z=0)=>new T.Vector3(x,y,z)

// Stations are in plumage atlas coordinates: height, left and right silhouette,
// and transverse radius. The two flanks meet at the breastbone and spine.
const trunk=[
 [190,776,806,30],[220,677,927,133],[260,630,1008,181],
 [313,573,1041,205],[380,492,1046,234],[460,430,1037,253],
 [530,390,1018,252],[610,329,978,233],[688,285,920,211],
 [758,244,844,181],[812,228,738,147],[848,218,655,118],
 [871,220,550,82],[880,241,464,57],[882,313,389,29],[883,340,348,1]
]
const skull=[
 [24,866,886,4],[29,805,948,68],[44,761,991,114],
 [76,713,1060,161],[119,682,1112,196],[157,658,1130,210],
 [193,645,1129,210],[223,633,1124,200],[251,623,1101,188],
 [284,650,1062,176],[310,704,1046,161],[338,798,1015,115],
 [357,880,969,70],[367,905,910,2]
]
const folded=[
 [307,797,805,2],[319,689,858,22],[355,583,893,44],[396,516,885,62],
 [460,429,851,69],[531,357,801,61],[596,302,719,57],[672,249,583,47],
 [743,222,488,33],[809,221,359,22],[851,205,261,9],[857,206,210,1]
]
function section(profile,y){
 let i=1
 while(i<profile.length-1&&profile[i][0]<y)i++
 const a=profile[i-1],b=profile[i]
 const f=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
 return [1,2,3].map(j=>lerp(a[j],b[j],f))
}

function grid(columns,rows,sample){
 const vertices=[],uv=[],indices=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
  const [x,y,z,u,v]=sample(i/columns,j/rows)
  vertices.push(x,y,z);uv.push(u,1-v)
  if(i&&j){
   const k=j*(columns+1)+i,a=k-columns-2
   indices.push(a,a+1,k,k,k-1,a)
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setIndex(indices)
 geom.computeVertexNormals()
 return geom
}
function shell(profile,cx,cy,side=0){
 const curve=new T.CatmullRomCurve3(profile.map(([y,l,r,d])=>vector((l+r)/2,y,d)))
 const width=new T.CatmullRomCurve3(profile.map(([y,l,r])=>vector((r-l)/2,y)))
 return grid(56,48,(s,v)=>{
  const a=s*PI*2
  const row=curve.getPoint(v),y=row.y
  const x=row.x+cos(a)*width.getPoint(v).x
  let z=sin(a)*row.z
  let u=x,w=y
  if(side){
   const [left,right,radius]=section(trunk,y)
   const depth=radius*sqrt(max(0,1-((2*x-right-left)/(right-left))**2))
   const seat=depth+14+row.z*.42
   z=side*(seat+z*.63)
   // Stay inside the outer edge of the dark flight feathers.
   u=lerp(x,row.x,.038)
  }else if(profile===trunk){
   // The exposed underwing is warm flank plumage. Use the blue mantle
   // along the spine and sample feather grain from the breast below it.
   const [l,r]=section(folded,y)
   const [back,chest]=section(trunk,y)
   const f=Math.acos(-cos(a))/PI
   u=lerp(back+12,chest-16,f)
   if(y>306&&y<860){
    const flank=lerp(r+18,chest-16,(f-.27)/.73)
    u=lerp(u,flank,smoothstep(f,.21,.34)*smoothstep(y,306,345))
   }
   if(y>=790){
    // Keep the rump and abdomen inside the feather tract, clear of the feet.
    const k=smoothstep(y,790,873)
    u=lerp(u,lerp(247,685,f),k)
    w=lerp(y,823,k)
   }
  }else{
   u=lerp(x,row.x,.018)
   w=max(27,y)
  }
  return [x-cx,cy-y,z,u/1536,w/1024]
 })
}

// Cross-sections perpendicular to the bill. A thin seam separates the mandibles.
function mandible(lower){
 return grid(24,30,(s,v)=>{
  const a=PI*2*s,x=1038+v*(lower?462:475)
  const seam=198+4*(1-v)**2
  const h=(1-v)**.78*(lower?29:57)
  const y=seam+(lower?1:-1)*(1+h*(.5+.5*cos(a)))
  return [x-1060,199-y,45*sin(a)*(1-v)**.9,x/1536,(seam+(y-seam)*.82)/1024]
 })
}

function mesh(parent,geometry,material,x=0,y=0,z=0){
 const obj=new T.Mesh(geometry,material)
 obj.position.set(x,y,z)
 obj.castShadow=true
 parent.add(obj)
 return obj
}
function joint(parent,x=0,y=0,z=0){
 const pivot=new T.Group()
 pivot.position.set(x,y,z);parent.add(pivot)
 return pivot
}
function filament(parent,points,width,mat){
 mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>vector(...p))),7,width,5),mat)
}

// Each pair is a root on the leading edge and the end of one overlapping
// flight feather. The shoulder, carpal bend and distal fan move independently.
const quills=[
 [52,79,52,495],[99,81,81,726],[150,98,129,796],[229,107,218,834],
 [283,110,313,858],[341,107,416,861],[393,99,512,851],[450,86,619,837],
 [520,67,713,819],[565,52,810,805],[626,41,930,784],[680,35,1027,761],
 [716,38,1132,741],[747,43,1243,715],[782,51,1361,686],[813,60,1467,648],
 [860,68,1572,603],[925,80,1652,524],[1025,101,1711,442],[1120,124,1739,355],
 [1150,129,1711,345]
]
function fan(parent,side,material){
 const wing=joint(parent)
 wing.rotation.z=tilt
 const hinge=joint(wing,145,18,side*115)
 const geometry=grid((quills.length-1)*6,15,(s,v)=>{
  const idx=s*(quills.length-1),k=min(quills.length-2,Math.floor(idx)),f=idx-k
  const [x,y,tx,ty]=quills[k].map((n,i)=>lerp(n,quills[k+1][i],f))
  const d=v*(1-.068*v**3*(1-Math.abs(2*f-1)))
  const u=lerp(x,tx,d),w=lerp(y,ty,d)
  return [152-w*.737,58*sin(d*PI)+5*cos(f*PI*2)-d*d*29,side*(u-56)*.696,u/1774,w/887]
 })
 mesh(hinge,geometry,material).name="primaries"
 const positions=geometry.attributes.position
 const rest=positions.array.slice()
 const normals=geometry.attributes.normal
 const baseNormals=normals.array.slice()
 // The outer primaries lag the forearm, bending most during recovery.
 return (spread,stroke,bank)=>{
  wing.visible=spread>.005
  if(!wing.visible)return
  const recovery=max(0,cos(stroke))
  const lift=.15+.99*sin(stroke)+bank*side
  hinge.rotation.set(-side*lift*spread,-side*(1.25*(1-spread)+.12+.22*recovery),.13*cos(stroke),'XYZ')
  hinge.scale.set(.26+.74*spread,spread,.51+.49*spread)
  for(let i=0;i<positions.count;i++){
   const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2]*side
   const tip=max(0,z-426),q=tip/765
   const flex=spread*q*(-.56*cos(stroke)-.46*recovery)
   const cf=cos(flex),sf=sin(flex)
   positions.setXYZ(i,x-.19*tip*recovery,y*cf+tip*sf,side*(z+tip*(cf-1)-y*sf))
   const ny=baseNormals[j+1],nz=baseNormals[j+2]*side
   normals.setXYZ(i,baseNormals[j],ny*cf+nz*sf,side*(nz*cf-ny*sf))
  }
  positions.needsUpdate=normals.needsUpdate=true
 }
}

export function kingfisherFactory(loader=new T.TextureLoader()){
 let pending=2
 const settled=()=>pending--
 function plumage(file){
  const map=loader.load(globalThis.__plumes?.[file]||'/'+file+'.webp',settled,undefined,settled)
  map.anisotropy=4
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.0014,roughness:.72,side:T.DoubleSide})
 }
 const plumageMat=plumage('alcedo'),primaryMat=plumage('remiges')
 const eyeMat=new T.MeshPhysicalMaterial({color:0x0e0a0d,roughness:.18,clearcoat:1})
 const catchlight=new T.MeshBasicMaterial({color:0xe2f5fd})
 const foot=new T.MeshStandardMaterial({color:0xbc461a,roughness:.65})
 const horn=new T.MeshStandardMaterial({color:0x312420})
 const bodyGeo=shell(trunk,originX,originY),headGeo=shell(skull,839,249)
 const covers=[shell(folded,787,371,-1),shell(folded,787,371,1)]
 const sphere=new T.SphereGeometry(1,20,16)
 const upper=mandible(false),lower=mandible(true)
 const rectrix=grid(8,16,(s,v)=>{
  const x=409-v*340+26*(s-.5),y=662+v*(292-11*(s-.5)**2)+33*(s-.5)
  return [x-409,662-y,(s-.5)*44,(x+6)/1536,(y-8)/1024]
 })
 function create(){
  const model=new T.Group()
  const rig=joint(model)
  rig.scale.setScalar(unit)
  const body=mesh(rig,bodyGeo,plumageMat)
  const head=joint(rig,234,301)
  mesh(head,headGeo,plumageMat)
  const bill=joint(head,221,50)
  mesh(bill,upper,plumageMat)
  const jaw=mesh(bill,lower,plumageMat)
  const grip=joint(bill,318,0)
  grip.scale.setScalar(1/unit)
  const feet=joint(rig,-10,-218)
  const eyes=[],wings=[]
  for(const side of [-1,1]){
   const eye=joint(head,141,96,side*176)
   mesh(eye,sphere,eyeMat).scale.set(32,32,25)
   mesh(eye,sphere,catchlight,6,11,side*23).scale.set(4.3,4.3,2.8)
   eyes.push(eye)
   const cover=mesh(rig,covers[side<0?0:1],plumageMat,187,195)
   wings.push({cover,fly:fan(rig,side,primaryMat)})
   const z=side*52,x=side*-27
   filament(feet,[[x-32,-14,z],[x-19,-94,z],[x+23,-159,z]],14,foot)
   for(let i=-1;i<=1;i++){
    const a=x+100-15*Math.abs(i),b=z+i*30
    filament(feet,[[x+14,-155,z],[x+60,-165,z+i*20],[a,-186,b]],8,foot)
    filament(feet,[[a-6,-184,b],[a+9,-196,b],[a+11,-215,b]],4,horn)
   }
   filament(feet,[[x+24,-157,z],[x-18,-167,z],[x-34,-194,z]],8,foot)
  }
  const tail=joint(rig,-191,-96)
  const rectrices=Array.from({length:9},(_,i)=>mesh(tail,rectrix,plumageMat,0,4-Math.abs(i-4)*3,(i-4)*18))
  function pose({t,spread=0,stroke=0,flight=0,roll=0,yaw=0,pitch=0,crouch=0,gape=0,brake=0,reach=0}){
   const breath=sin(t*4.9)*.006+sin(t*7.5)*.002
   body.scale.y=1+breath
   body.scale.z=1+breath*.58-.06*flight
   head.position.set(234+reach*41,301+breath*158-crouch*47+reach*19,0)
   head.rotation.set(-roll*.8,yaw,pitch,'YXZ')
   jaw.rotation.z=-gape
   grip.position.y=-gape*137
   // Flex the hocks while the toes stay on the branch during the squat.
   feet.position.set(-10-7*crouch,-218+34*crouch,0)
   feet.rotation.z=-flight*1.15+brake*.4
   const blink=(t+sin(t*1.21)*.21)%3.91
   for(const eye of eyes)eye.scale.y=1-.97*max(0,1-Math.abs(blink-2.06)/.075)
   tail.rotation.z=.07*sin(t*3.14)*(1-flight)+.16*flight+.39*brake
   rectrices.forEach((feather,i)=>{feather.rotation.y=(i-4)*(.009+.065*brake+.015*spread)})
   for(const {cover,fly} of wings){
    cover.scale.set(1-spread*.32,1-spread*.25,1-.37*spread)
    fly(spread,stroke,roll*.52)
   }
  }
  return {model,pose,grip}
 }
 return {create,ready:()=>pending===0}
}
