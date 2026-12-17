import * as T from 'three'

// A shallow gravel bed catches bands of refracted light beneath the shoal.
// Keep the caustics in world space so orbiting does not move the pattern.
export function riverbed(scene){
 const map=new T.TextureLoader().load(window.__gravel||'/gravel.webp')
 map.colorSpace=T.SRGBColorSpace
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(8,8)
 map.anisotropy=4
 const material=new T.MeshLambertMaterial({map,color:0x7ccbc0})
 const time={value:0}
 material.onBeforeCompile=shader=>{
  shader.uniforms.time=time
  shader.fragmentShader='uniform float time;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 p=vMapUv*14.;
   p+=vec2(sin(p.y*1.6+time)+sin(p.x-.6*time),cos(p.x*1.2+time)+cos(p.y*.81+.8*time))*.4;
   float caustic=abs(sin(p.x*2.+sin(p.y+time))+cos(2.2*p.y+.8*time)+.58*sin(p.x*3.4+p.y*2.3-time));
   diffuseColor.rgb*=.69+.85*exp(-caustic*6.);
  `)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(42,42),material)
 floor.position.y=-.88
 floor.rotation.x=-Math.PI/2
 floor.receiveShadow=true
 scene.add(floor)
 return t=>{time.value=t}
}
