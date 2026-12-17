import React,{useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {landscape,seconds} from './landscape-shot'

export default function Relief({item}){
 const host=useRef(),api=useRef(),bar=useRef()
 const [mode,setMode]=useState('loading')
 useEffect(()=>{
 const el=host.current,scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.03,60)
 let r
 try{r=new T.WebGLRenderer({antialias:true})}catch{setMode('error');return}
 r.setPixelRatio(Math.min(devicePixelRatio,1.6));el.append(r.domElement)
 const orbit=new OrbitControls(camera,r.domElement)
 orbit.enableDamping=true;orbit.maxPolarAngle=2;orbit.minPolarAngle=1.18
 orbit.maxAzimuthAngle=.62;orbit.minAzimuthAngle=-.62;orbit.minDistance=1.65;orbit.maxDistance=16
 orbit.maxTargetRadius=4;orbit.screenSpacePanning=true
 const observer=new ResizeObserver(()=>{
 camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix()
 r.setSize(el.clientWidth,el.clientHeight)
 })
 observer.observe(el)
 let active=true,frame
 const texture=new T.TextureLoader().load(item.src,tex=>{
 if(!active)return
 const shot=landscape(scene,tex)
 let elapsed=0,start=0,playing=false
 function play(){
 if(elapsed>=seconds)elapsed=0
 start=performance.now()-elapsed*1000
 playing=true;orbit.enabled=false;setMode('playing')
 }
 function pause(){
 playing=false;orbit.enabled=true;setMode(elapsed>=seconds?'ended':'paused')
 }
 api.current=()=>playing?pause():play()
 function interact(){
 if(playing)pause()
 }
 r.domElement.addEventListener('pointerdown',interact,true)
 r.domElement.addEventListener('wheel',interact,true)
 function render(now){
 if(playing){
 elapsed=Math.min(seconds,Math.max(0,(now-start)/1000))
 const f=elapsed/seconds
 orbit.target.copy(shot.pose(camera,f))
 bar.current.style.transform='scaleX('+f+')'
 if(f>=1){shot.foreground.visible=false;pause()}
 }else orbit.update()
 r.render(scene,camera);frame=requestAnimationFrame(render)
 }
 play()
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){
 orbit.target.copy(shot.pose(camera,0));pause()
 }
 frame=requestAnimationFrame(render)
 },undefined,()=>{if(active)setMode('error')})
 texture.colorSpace=T.SRGBColorSpace
 return ()=>{active=false;cancelAnimationFrame(frame);orbit.dispose();observer.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});texture.dispose();r.dispose();r.domElement.remove()}
 },[item.src])
 return <><div className="relief" ref={host}/><div className="film-bar"><button onClick={()=>api.current?.()} disabled={mode==='loading'||mode==='error'}>{{loading:'加载中',playing:'暂停',paused:'继续',ended:'重播',error:'无法播放，请查看原图'}[mode]}</button><span>动态风光 · 6 秒</span><div><i ref={bar}/></div></div></>
}
