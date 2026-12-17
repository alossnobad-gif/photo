import * as T from 'three'

export const destinations=['图库与修图','图鉴收藏','风光足迹','探索记录','识别队列','识别帮助','识别设置']
export function stations(scene,canvas,camera,live,wood){
 const boxes=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32)
 const materials=new Map()
 const brass=0xe3ab55,black=0x20292b,green=0x164e43,ivory=0xffefc4
 const positions=[[-4,1.3],[-3.35,-2.7],[0,-4.55],[3.35,-2.7],[4,1.3],[2.8,4.1],[-2.8,4.1]]
 const items=positions.map(([x,z],index)=>{
 const root=new T.Group(),model=new T.Group()
 root.position.set(x,0,z);root.rotation.y=-x*.115
 scene.add(root);root.add(model);model.position.y=.41
 function piece(geometry,color,x,y,z,w,h,d,rx=0,rz=0,parent=model){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color:color||0xffffff,map:color?null:wood,roughness:.55,metalness:color===brass?.54:.04}))
 const o=new T.Mesh(geometry,materials.get(color))
 o.position.set(x,y,z);o.rotation.set(rx,0,rz);o.scale.set(w,h,d);parent.add(o)
 return o
 }
 const box=(...a)=>piece(boxes,...a),disc=(...a)=>piece(cylinder,...a)
 for(let j=-2;j<3;j++)box(null,0,.34,j*.24,1.54,.12,.229,0,0,root)
 for(const u of [-1,1])for(const v of [-1,1])disc(null,u*.68,.05,v*.48,.07,1,.07,0,0,root)
 if(index===0){
 box(black,0,.36,0,1.12,.66,.44)
 box(brass,0,.67,0,1.15,.12,.47)
 box(black,0,.77,0,.42,.14,.35)
 disc(black,-.41,.79,0,.093,.14,.093)
 for(const [c,z,r] of [[brass,.26,.31],[black,.38,.29],[brass,.51,.249],[0x142337,.54,.22],[0x286579,.555,.16]])disc(c,0,.34,z,r,.055+(c===black?.23:0),r,Math.PI/2)
 }else if(index===1||index===5){
 for(let j=0;j<4;j++){
 const x=(j-1.5)*.255,h=[.76,.95,.87,.68][j]
 box([green,0x803c28,0x1b3946,0x905e20][j],x,h/2,0,.248,h,.57)
 for(const y of [.12,h-.1,h-.16])box(brass,x,y,.29,.22,.027,.012)
 box(ivory,x,h+.01,-.02,.185,.02,.43)
 }
 }else if(index===2){
 for(const s of [-1,1]){
 box(null,.45*s,.52,0,.096,1.05,.11)
 box(s===1?green:0x89502b,0,.77+.32*s,0,1.27,.284,.16)
 box(ivory,.33*s,.77+.32*s,.088,.47,.04,.021)
 for(const k of [-1,1])box(ivory,.508*s,.77+.32*s+k*.061,.09,.16,.036,.027,0,-k*s*.85)
 }
 }else if(index===3){
 disc(null,0,.21,0,.13,.42,.13)
 for(const [c,y,z,r] of [[brass,.62,0,.525],[green,.67,.07,.47],[ivory,.7,.11,.41]])disc(c,0,y,z,r,.13,r,1.04)
 for(let j=0;j<12;j++){
 const a=j*Math.PI/6
 box(black,.35*Math.cos(a),.75+.29*Math.sin(a),.2-.17*Math.sin(a),.03,.035,.03)
 }
 box(0xbf4019,0,.75,.22,.059,.61,.045,-.53,-.42)
 }else if(index===4){
 for(const s of [-1,1])box(null,s*.32,.36,0,.07,.83,.075,0,s*.39)
 disc(black,0,.82,0,.19,1.19,.19,0,1.36)
 for(const s of [-1,1])disc(brass,s*.56,.82-.12*s,0,.24,.112,.24,0,1.36)
 }else{
 disc(black,0,.48,0,.421,.28,.421,Math.PI/2)
 for(let j=0;j<10;j++){
 const a=j*.6283
 box(brass,.4*Math.cos(a),.48+.4*Math.sin(a),0,.19,.16,.27,0,a)
 }
 disc(ivory,0,.48,.15,.17,.07,.17,Math.PI/2)
 }
 root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 return {root,model,anchor:new T.Vector3(x,1.88,z)}
 })
 const ray=new T.Raycaster(),pointer=new T.Vector2(),start=new T.Vector2()
 function down(e){start.set(e.clientX,e.clientY)}
 function up(e){
 if(!e.isPrimary||e.button!==0||start.distanceTo(pointer.set(e.clientX,e.clientY))>6)return
 const rect=canvas.getBoundingClientRect()
 pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
 ray.setFromCamera(pointer,camera)
 const hit=ray.intersectObjects(items.map(i=>i.root))[0]
 if(!hit)return
 let node=hit.object
 while(node.parent!==scene)node=node.parent
 live.current.enter(destinations[items.findIndex(i=>i.root===node)])
 }
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointerup',up)
 const screen=new T.Vector3()
 return {items,dispose(){canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointerup',up)},
 update(active,show){
 const rect=canvas.getBoundingClientRect(),placed=[]
 items.forEach(({model,anchor},index)=>{
 model.visible=active<0||active===index
 const el=live.current.labels[index]
 if(!el)return
 screen.copy(anchor).project(camera)
 const x=(screen.x+1)*rect.width*.5,y=(1-screen.y)*rect.height*.5
 const visible=show&&screen.z<1&&screen.z>0&&x>57&&x<rect.width-57&&y>100&&y<rect.height-165&&!placed.some(([a,b])=>Math.abs(a-x)<117&&Math.abs(b-y)<55)
 el.hidden=!visible
 if(visible){el.style.transform='translate(-50%,-100%) translate('+x+'px,'+y+'px)';placed.push([x,y])}
 })
 }}
}
