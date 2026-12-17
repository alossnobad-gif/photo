import * as T from 'three'

const {sin,cos,PI,abs}=Math
const {smoothstep,clamp}=T.MathUtils
const rings=40,sides=28
const spine=new T.CatmullRomCurve3([
 // X, half depth and half width from the caudal peduncle to the mouth.
 [-.19,.002,.002],[-.173,.026,.012],[-.135,.025,.014],[-.068,.043,.026],
 [.04,.069,.04],[.115,.072,.044],[.187,.061,.041],[.248,.042,.03],
 [.287,.021,.016],[.3,.007,.004],[.3,0,0]
].map(p=>new T.Vector3(...p)))
const axis=x=>.008*sin((x-.16)*14)-.003
const attr=(values,n=3)=>new T.Float32BufferAttribute(values,n)

// One wraparound texture for all fish. Pigment follows the local body depth,
// while gill covers, eyes and mouth are drawn in physical profile coordinates.
function skin(){
 const w=640,h=448,bytes=new Uint8ClampedArray(w*h*4)
 let seed=815
 function noise(){seed=seed*16807%2147483647;return seed/2147483647}
 const point=new T.Vector3()
 for(let i=0;i<w;i++){
  const {x,y:depth}=spine.getPoint((i+.5)/w,point)
  for(let j=0;j<h;j++){
   const angle=abs((j+.5)/h-.5)*2*PI
   const elevation=cos(angle),y=elevation*depth+axis(x)
   const back=smoothstep(elevation,.25,.99),belly=smoothstep(-elevation,.1,.95)
   const row=angle*8,scale=(x*77-.1*cos(row*PI*2)+.5*(Math.floor(row)%2)+18)%1
   const rim=smoothstep(scale,.63,.99)
   const keel=smoothstep(elevation,.79,.99)
   const stripe=1-smoothstep(abs(y-axis(x)-depth*.068),.002,.009)
   const gold=1-smoothstep(abs(y-axis(x)-depth*.22),.002,.008)
   const cover=.182+9*(y+.002)**2
   const scaled=1-smoothstep(x,cover-.016,cover)
   const flash=sin(Math.floor(x*77)*91+Math.floor(row)*42)**9
   const foil=((29+flash*31)*sin(PI*scale)*sin(PI*(row%1))-56*rim+11*sin(90*row))*scaled
   const grain=17*(noise()-.5)+foil+9*cos(angle*15)
   const flank=scaled*(.75+.25*cos(x*466))
   let r=161-87*back+59*belly+grain+flank*(46*gold-103*stripe)
   let g=188-90*back+32*belly+grain+flank*(15*gold-102*stripe)
   let b=192-120*back+9*belly+grain-flank*(46*gold+82*stripe)
   r-=21*keel;g-=24*keel;b-=12*keel
   const d=x-cover
   if(abs(d)<.02){
    const reflection=(65*sin(d*460)+11)*(1-smoothstep(abs(d),.002,.013))*(1-abs(elevation)**3)
    r+=reflection;g+=reflection*.95;b+=reflection*.74
   }
   if(d>0&&x<.236){
    const operculum=sin((x+.42*y)*140)*sin((x-.37*y)*167)*28
    r+=operculum;g+=operculum;b+=operculum*.85
   }
   if(x>.2){
    const eye=Math.hypot(x-.242,y-.013)
    if(eye<.023){
     const iris=1-smoothstep(eye,.018,.023)
     r=iris*227;g=iris*194;b=iris*117
     if(eye<.015){r=7;g=18;b=22}
     if(Math.hypot(x-.247,y-.019)<.0032){r=255;g=255;b=248}
    }else if(x>.265&&abs(y-.001-9*(x-.265)**2)<.0016){r=65;g=63;b=52}
   }
   const n=(j*w+i)*4
   bytes[n]=r;bytes[n+1]=g;bytes[n+2]=b;bytes[n+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(bytes.buffer),w,h)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// The phase lag increases toward the tail. Two relative morphs span the full
// travelling wave, letting each fish use the same mesh with independent timing.
function flex(geometry,stroke=[]){
 const p=geometry.attributes.position
 geometry.computeVertexNormals()
 geometry.morphTargetsRelative=true
 geometry.morphAttributes.position=[0,PI/2].map(offset=>{
  const data=[]
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),s=clamp((.3-x)/.6,0,1),phase=offset-5.8*s
   const amplitude=.004+.082*s**2.25
   const slope=(5.8*amplitude*cos(phase)-.1845*s**1.25*sin(phase))/.6
   const paddle=stroke[i]||0
   data.push(-z*slope,paddle*.5*cos(offset),amplitude*sin(phase)+paddle*sin(offset))
  }
  return attr(data)
 })
 // Precompute matching normal deltas so highlights move with the scales.
 geometry.morphAttributes.normal=geometry.morphAttributes.position.map(delta=>{
  const surface=new T.BufferGeometry()
  surface.setIndex(geometry.index)
  surface.setAttribute('position',attr(p.array.map((value,i)=>value+delta.array[i])))
  surface.computeVertexNormals()
  return attr(surface.attributes.normal.array.map((value,i)=>value-geometry.attributes.normal.array[i]))
 })
 return geometry
}

function body(){
 const geom=new T.BufferGeometry(),positions=[],indices=[],uv=[]
 for(let i=0;i<=rings;i++){
  const u=i/rings,{x,y,z}=spine.getPoint(u)
  for(let j=0;j<=sides;j++){
   const v=j/sides,angle=(v-.5)*PI*2
   positions.push(x,axis(x)+y*cos(angle),z*sin(angle))
   uv.push(u,v)
   if(i<rings&&j<sides){
    const a=i*(sides+1)+j,b=a+sides+1
    indices.push(a,a+1,b,b,a+1,b+1)
   }
  }
 }
 geom.setIndex(indices)
 geom.setAttribute('position',attr(positions))
 geom.setAttribute('uv',attr(uv,2))
 return flex(geom)
}

function fins(){
 const geom=new T.BufferGeometry(),positions=[],indices=[],colors=[],stroke=[]
 const ray=new T.Color(0xe7b246),membrane=new T.Color(0x839ca1),tint=new T.Color()
 function fan(rays,base,edge,side=0){
  const first=positions.length/3,segments=rays*3
  for(let i=0;i<=segments;i++){
   const u=i/segments,rib=i%3===0
   const start=base(u),end=edge(u)
   for(let j=0;j<=4;j++){
    const v=j/4
    positions.push(...start.map((p,k)=>p+(end[k]-p)*v))
    tint.copy(membrane).lerp(ray,(rib?.91:.48)*(1-.4*v))
    if(v===1)tint.multiplyScalar(.55)
    colors.push(tint.r,tint.g,tint.b,(rib?.89:.53)*(1-.22*v**3))
    stroke.push(side*v*.024)
    if(i<segments&&j<4){
     const n=first+5*i+j
     indices.push(n,n+1,n+5,n+5,n+1,n+6)
    }
   }
  }
 }
 fan(20,u=>[-.159,.045*(u-.5)+.005,0],u=>[-.232-.068*(2*u-1)**2,.157*(u-.5)+.006,0])
 fan(10,u=>[.046-.104*u,.049-.029*u,0],u=>[-.009-.088*u,.112-.06*u**.82,0])
 fan(8,u=>[-.043-.071*u,-.042+.025*u,0],u=>[-.082-.07*u,-.091+.056*u**.55,0])
 for(const side of [-1,1]){
  fan(8,u=>[.174-.008*u,-.015-.024*u,side*.03],u=>[.074+.042*u,-.028-.046*u,side*(.068+.012*sin(u*PI))],side)
  fan(6,u=>[.063-.043*u,-.063,side*.014],u=>[-.004-.031*u,-.095+.028*u,side*.031],side*.42)
 }
 geom.setIndex(indices)
 geom.setAttribute('position',attr(positions))
 geom.setAttribute('color',attr(colors,4))
 return flex(geom,stroke)
}

let shared
function makeModel(){
 const scales=new T.MeshPhongMaterial({map:skin(),specular:0x899caa,shininess:56})
 const veil=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,shininess:23})
 veil.forceSinglePass=true
 const template=new T.Group()
 template.add(new T.Mesh(body(),scales),new T.Mesh(fins(),veil))
 scales.addEventListener('dispose',()=>{if(shared===template)shared=null})
 return template
}

export function minnow(rand=Math.random){
 const g=(shared??=makeModel()).clone()
 const rate=1.4+rand()*.52
 let phase=rand()*PI*2,last=0
 function update(t,effort=.35){
  const power=clamp(effort,0,1)
  phase+=(t-last)*2*PI*(rate+2.9*power)
  last=t
  const swing=(.21+.79*power)*(.87+.13*sin(t*rate*3))
  for(const mesh of g.children){
   mesh.morphTargetInfluences[0]=swing*cos(phase)
   mesh.morphTargetInfluences[1]=swing*sin(phase)
  }
 }
 return {g,update}
}
