import * as T from 'three'
import {minnow} from './minnows.js'

const {sin, cos, PI, sqrt} = Math
const {smoothstep, lerp} = T.MathUtils
const V = (x,y,z) => new T.Vector3(x,y,z)

function mesh(parent, geometry, material){
 const m = new T.Mesh(geometry,material)
 m.castShadow = m.receiveShadow = true
 parent.add(m)
 return m
}

// A tapered elliptical sweep along a sagittal profile. The neck reuses its
// vertex buffers, including the ring radii, throughout a strike.
function profile(parent,material,rows,n=18,m=14){
 const geometry = new T.BufferGeometry()
 const points = rows.map(row => V(...row))
 const path = new T.CatmullRomCurve3(points)
 const index=[],uv=[],vertices=new T.BufferAttribute(new Float32Array((n+1)*m*3),3)
 geometry.setAttribute('position',vertices)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i*m+j,b=i*m+(j+1)%m
  index.push(a,b,a+m,b,b+m,a+m)
 }
 for(let i=0;i<=n;i++)for(let j=0;j<m;j++)uv.push(j/m,i/n)
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(index)
 mesh(parent,geometry,material)
 const p=V(),prev=V(),next=V(),up=V(),out=V()
 function refresh(){
  for(let i=0;i<=n;i++){
   const t=i/n,u=t*(rows.length-1),k=Math.min(Math.floor(u),rows.length-2)
   const h=lerp(rows[k][3],rows[k+1][3],u-k)
   const w=lerp(rows[k][4],rows[k+1][4],u-k)
   path.getPoint(t,p)
   path.getPoint(Math.max(0,t-.001),prev)
   path.getPoint(Math.min(1,t+.001),next).sub(prev).normalize()
   up.set(-next.y,next.x,0).normalize()
   out.crossVectors(next,up).multiplyScalar(w)
   up.multiplyScalar(h)
   for(let j=0;j<m;j++){
    const a=2*PI*j/m,c=cos(a),s=sin(a)
    vertices.setXYZ(i*m+j,p.x+c*up.x+s*out.x,p.y+c*up.y+s*out.y,p.z+s*out.z)
   }
  }
  vertices.needsUpdate=true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
 }
 refresh()
 return {points,refresh}
}

// The overlapping scapulars, coverts and flight feathers share a single draw.
// A curved quill splits each vane into two fans of fine diagonal barbs.
function plumage(parent,random){
 const w=128,h=256,pixels=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=Math.abs((x+.5)/w*2-1),v=y/h
  const barb=.93+.036*cos((v-.075*u-.06*u*u)*420)+.061*random()
  const tone=(u<.018?1:barb)*(.91+.09*v)*(.95+.05*u)
  pixels.set([249*tone,252*tone,255*tone,255],4*(y*w+x))
 }
 const map=new T.DataTexture(pixels,w,h)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 const idx=[],pos=[],uv=[],colors=[]
 function feather(from,to,side,width,bow,light,curl=0){
  const first=pos.length/3
  const axis=to.clone().sub(from)
  const across=V(-axis.y,axis.x,0).normalize()
  const n=width<.012?10:14,m=width<.012?2:6
  for(let i=0;i<=n;i++){
   const t=i/n,curve=4*t*(1-t)
   const span=width*Math.pow(curve,.58)*(.65+.6*t)
   const mid=from.clone().lerp(to,t)
   mid.y+=bow*curve
   mid.z+=side*curl*curve
   for(let j=0;j<=m;j++){
    const u=2*j/m-1
    pos.push(mid.x+span*u*across.x,mid.y+span*u*across.y,mid.z+side*span*(.17-.17*u*u))
    uv.push(j/m,t)
    const shade=light*(.79+.21*t-.12*u*u)
    colors.push(.94*shade,.98*shade,shade)
    if(j<m&&i<n){
     const a=first+i*(m+1)+j
     idx.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)
    }
   }
  }
 }
 for(const s of [-1,1]){
  // Long primaries lie under shorter overlapping secondaries.
  for(let row=0;row<3;row++)for(let j=0;j<16;j++){
   const v=j/15,layer=row*.023
   const tipX=.063+.81*v-.14*row*v-.06*row+.028*random()
   const tipY=-.248-.204*v+.12*row*v+.023*row+.075*v**5+.017*random()
   const from=V(-.28+.31*v,.02+.237*sin(1.5*v),s*(.108+.095*sin(v*PI)+layer))
   const to=V(tipX,tipY,s*(.135+.086*sin(v*PI)+layer-.096*v**4))
   feather(from,to,s,.082-row*.005,.021+.125*v,.77+.16*v+.037*random(),.086-row*.016)
  }
  for(let i=0;i<56;i++){
   const v=random()
   const from=V(-.323+.35*v,.081+.175*sin(2*v),s*(.098+.094*random()))
   const to=V(.28+.53*v,-.016-.24*v+.084*random(),s*(.212-.031*v+.077*random()))
   feather(from,to,s,.013+.017*random(),.023+.084*v,.93+.036*random(),.106)
  }
  // Long loose plumes on the chest and over the back.
  for(let j=0;j<110;j++){
   const t=random(),z=random()
   const start=V(-.259+.297*t,.176+.04*random(),s*(.04+.124*z))
   const end=V(.58+.38*t,-.16-.32*t+.11*random(),s*(.08+.154*z))
   feather(start,end,s,.001+.004*random(),.161+.047*random(),1,.065)
  }
  for(let i=0;i<80;i++){
   const t=random(),z=random()
   const start=V(-.498+.18*z,.18+.11*t,s*(.007+.145*z))
   const end=V(-.43+.396*t,-.15-.222*t+.08*random(),s*(.05+.15*z))
   feather(start,end,s,.001+.004*random(),-.051*random(),.91,.019)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(idx)
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.computeVertexNormals()
 mesh(parent,geometry,new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.88}))
}

// The hock bends backwards. Solve its position from the planted toes and
// the moving hip instead of rotating a rigid stick through the water.
function leg(egret,side,group,ball){
 const bone = new T.CylinderGeometry(1,1,1,9)
 const dark = new T.MeshStandardMaterial({color:0x252625})
 const upper=mesh(egret,bone,dark),lower=mesh(egret,bone,dark)
 const joint=ball(egret,0x292723,0,0,0,.039,.053,.031)
 const down=ball(egret,0xd4d8df,0,0,0,1,1,1)
 const toes=group(egret)
 for(const a of [-.63,0,.63,PI]){
  const l=a===PI?.11:.25
  profile(toes,new T.MeshStandardMaterial({color:0xd7b23c}),[
   [0,0,0,.023,.02],[-l*.4*cos(a),-.028,l*.4*sin(a),.014,.013],
   [-l*cos(a),-.047,l*sin(a),.004,.003]
  ],6,6)
 }
 const up=V(0,1,0),axis=V(),hip=V(),hock=V(),ankle=V()
 function segment(m,a,b,r,portion=1){
  axis.subVectors(b,a)
  m.position.copy(a).addScaledVector(axis,portion*.5)
  m.scale.set(r,axis.length()*portion,r)
  m.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 return (height,shift,lift)=>{
  hip.set(-.08,height-.09,side*.116)
  ankle.set(side*.168+shift,-.074+lift*.15,side*.152)
  const dx=ankle.x-hip.x,dy=ankle.y-hip.y,d=Math.hypot(dx,dy)
  const bend=sqrt(Math.max(.001,.561**2-.25*d*d))
  hock.lerpVectors(hip,ankle,.5)
  hock.x-=dy/d*bend
  hock.y+=dx/d*bend
  toes.position.copy(ankle)
  toes.rotation.z=.50*lift
  joint.position.copy(hock)
  segment(upper,hip,hock,.022)
  segment(lower,hock,ankle,.018)
  segment(down,hip,hock,.078,.35)
 }
}

export function heron({scene,group,ball}){
 let seed=961
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const egret=group(scene,2.65,0,-1.52)
 const body=group(egret,0,1.12)
 // Fine filaments run with the neck, independent of its curvature.
 const grain=new Uint8Array(256*256*4)
 for(let i=0;i<256;i++)for(let j=0;j<256;j++){
  const ridge=sin(i*2.8+2*cos(j*.13)+.31*j+i*.003*j)
  const shade=230+14*random()+10*ridge
  grain.set([shade,shade,shade,255],4*(j*256+i))
 }
 const down=new T.DataTexture(grain,256,256)
 down.wrapS=down.wrapT=T.RepeatWrapping
 down.generateMipmaps=true
 down.minFilter=T.LinearMipmapLinearFilter
 down.magFilter=T.LinearFilter
 down.needsUpdate=true
 const white=new T.MeshStandardMaterial({color:0xdde7ee,map:down,bumpMap:down,bumpScale:.003,roughness:.87})
 const slate=new T.MeshStandardMaterial({color:0x20242f,roughness:.48})
 profile(body,white,[
  [-.46,.126,0,.003,.003],[-.375,.071,0,.195,.136],[-.16,.029,0,.279,.224],
  [.05,-.002,0,.302,.262],[.29,-.048,0,.278,.226],[.48,-.11,0,.184,.149],
  [.63,-.22,0,.114,.103],[.81,-.34,0,.008,.011]
 ],35,28)
 plumage(body,random)

 const relaxed=[
  [-.20,1.129,0,.173,.144],[-.368,1.228,0,.197,.156],
  [-.49,1.361,0,.163,.13],[-.523,1.487,0,.128,.11],
  [-.478,1.64,0,.102,.091],[-.405,1.765,0,.104,.101],
  [-.401,1.91,0,.105,.092],[-.5,2.014,0,.102,.093],[-.63,2.052,0,.076,.078]
 ]
 const neck=profile(egret,white,relaxed,48,20)
 const head=group(egret)
 profile(head,white,[
  [-.196,-.01,0,.02,.017],[-.132,.004,0,.074,.072],[-.04,.013,0,.108,.108],
  [.058,.012,0,.117,.11],[.129,-.004,0,.094,.095],[.178,-.042,0,.026,.028]
 ],27,22)
 const jaw=group(head,-.137,-.026)
 profile(head,slate,[
  [-.72,-.008,0,.002,.001],[-.57,-.002,0,.012,.011],
  [-.29,.002,0,.031,.032],[-.169,.004,0,.046,.045],[-.093,.003,0,.02,.028]
 ])
 profile(jaw,new T.MeshStandardMaterial({color:0x353635}),[
  [-.578,.016,0,.002,.002],[-.36,.002,0,.009,.016],
  [-.12,-.006,0,.017,.035],[.06,-.009,0,.018,.056]
 ])
 const eyes=[]
 for(const side of [-1,1]){
  ball(head,0x30302c,-.114,.002,side*.077,.083,.031,.017,.15,side*-.46)
  const eye=group(head,-.073,.017,side*.101)
  eye.rotation.y=-side*.29
  ball(eye,0x5b5438,0,0,0,.033,.030,.011)
  ball(eye,0xf0d477,0,0,side*.006,.026,.025,.012)
  ball(eye,0x080b0c,-.003,.001,side*.015,.015,.016,.006)
  ball(eye,0xf9fdff,-.009,.008,side*.021,.004,.004,.003)
  eyes.push(eye)
  // Fine paired nape plumes trail behind the crown.
  profile(head,white,[
   [.07,.064,side*.026,.006,.005],[.246,.053,side*.04,.005,.005],
   [.466,-.021,side*.058,.004,.003],[side<0?.676:.741,side<0?-.19:-.252,side*.097,.001,.001]
  ],20,5)
 }
 const walk=[-1,1].map(side=>leg(egret,side,group,ball))
 const prey=minnow(random)
 head.add(prey.g)
 const ring=mesh(scene,new T.RingGeometry(.957,1,56),new T.MeshBasicMaterial({color:0xc9f3f7,transparent:true,depthWrite:false}))
 ring.rotation.x=-PI/2
 ring.position.set(1.32,.013,-1.52)
 ring.renderOrder=2
 ring.castShadow=ring.receiveShadow=false
 egret.traverse(node=>{if(node.isMesh)node.castShadow=node.receiveShadow=true})
 // First fold the neck into a tight S, then thrust almost straight down.
 // At impact, the open bill holds the minnow at world (1.32,-.125,-1.52).
 const poised=[
  [-.2,1.04],[-.382,1.06],[-.547,1.101],[-.689,1.212],
  [-.67,1.347],[-.593,1.486],[-.644,1.604],[-.8,1.621],[-.948,1.569]
 ]
 const thrust=[
  [-.19,.925],[-.356,.915],[-.506,.933],[-.659,.944],
  [-.797,.892],[-.88,.802],[-.947,.697],[-1.007,.591],[-1.082,.468]
 ]
 function update(t,phase=0,hasFish=false){
  const k=hasFish?phase:0
  const pulse=(a,b,c,d)=>smoothstep(k,a,b)*(1-smoothstep(k,c,d))
  const load=pulse(10.85,12.6,13.66,14.52)
  const strike=pulse(12.77,13,13.07,13.61)
  const swallow=pulse(14.22,14.61,14.88,15.44)
  const still=1-pulse(11,12.3,15.12,16.7)
  const gait=(hasFish?phase:t%19)
  const step=(a)=>{
   const f=smoothstep(gait,a,a+.78)
   const b=smoothstep(gait,a+4.6,a+5.38)
   return [f-b,sin(PI*f)+sin(PI*b)]
  }
  const left=step(.48),right=step(1.58)
  const stride=.5*(left[0]+right[0])
  egret.position.x=2.65-.27*stride
  const drift=.018*sin(t*.78)*still
  body.position.y=1.105-.082*load-.056*strike+.009*sin(t*1.78)*still-.013*(left[1]+right[1])
  body.rotation.z=-.016+drift+.173*load+.188*strike
  walk[0](body.position.y,.27*(stride-left[0]),left[1])
  walk[1](body.position.y,.27*(stride-right[0]),right[1])
  const yaw=(.11*sin(t*.84)+.123*Math.tanh(5*sin(t*1.17)))*still
  const reach=(.034*cos(t*1.7)+.066*sin(t*.64))*still
  neck.points.forEach((p,i)=>{
   const w=i/8
   p.set(
    lerp(lerp(relaxed[i][0],poised[i][0],load),thrust[i][0],strike)+w*reach,
    lerp(lerp(relaxed[i][1],poised[i][1],load),thrust[i][1],strike)+w*(reach*.85+.095*swallow),
    w*w*yaw*.35
   )
  })
  neck.refresh()
  head.position.copy(neck.points[8])
  const pitch=.34+.065*sin(t*1.46)*still+.37*load+.42*strike-.83*swallow
  head.rotation.set(0,yaw,pitch,'YXZ')
  const blink=1-.96*Math.pow(Math.max(0,cos(t*1.71+.6*sin(t)-1)),1300)
  for(const eye of eyes)eye.scale.y=blink
  const gulp=smoothstep(k,14.47,14.93)
  jaw.rotation.z=.29*pulse(12.81,12.94,13.01,13.11)+.095*pulse(13,13.13,14.34,14.82)+.22*swallow
  prey.g.visible=k>=13&&k<14.93
  if(prey.g.visible){
   prey.g.position.set(-.641+.621*gulp,-.03-.053*gulp,0)
   prey.g.rotation.set(.35*sin(t*14),1.33*(1-gulp),-.46*sin(t*12)*(1-gulp))
   prey.g.scale.setScalar(.7*(1-smoothstep(gulp,.62,1)))
   prey.update(t,.62*(1-gulp))
  }
  const age=k-12.97
  ring.visible=age>0&&age<1.28
  if(ring.visible){
   ring.scale.setScalar(.044+age*.47)
   ring.material.opacity=.54*(1-age/1.28)
  }
 }
 update(0)
 return {egret,update}
}
