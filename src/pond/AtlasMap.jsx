import React, {useEffect, useRef} from 'react'
import {ArrowRight, Bird, Camera, Check, Compass, Feather, LockKeyhole, MapPin, Upload, X} from 'lucide-react'
import {habitats, species, available} from './ecology'
import './habitatMap.css'

const thumbnails = {
 fish:'/wet-0.webp', reed:'/wet-1.webp', lotus:'/wet-2.webp', dragonfly:'/wet-3.webp',
 kingfisher:window.__atlasDemo?.[0]?.photo||'/demo-0.jpg',
 egret:window.__atlasDemo?.[1]?.photo||'/demo-1.jpg'
}

function NestReport({state}){
 const {missing, remaining, chick, status, fish, capacity} = state
 const needs = missing.map(k=>k==='kingfisher'?'另一只翠鸟':species[k])
 return <div className="eco-report">
  <Bird size={25} strokeWidth={1.45} aria-hidden="true"/>
  <div>
   <b>{status}</b>
   <span>{fish?'鱼群 '+fish+' / '+capacity+' 尾':'翠鸟暂不捕鱼'}</span>
   <p>{chick ? '幼鸟已离巢，在左岸枝头等候亲鸟。'
      : needs.length ? '育雏还需'+needs.join('、')+'。集齐 48 秒后，幼鸟就会出现在枝头。'
      : '育雏中，预计 '+remaining+' 秒后见到幼鸟。'}</p>
  </div>
 </div>
}

export default function AtlasMap({seen,area,change,close,simulate,upload,photos,state}){
 const dismiss = useRef(null)
 useEffect(()=>{
  const trigger = document.activeElement
  dismiss.current.focus({preventScroll:true})
  return ()=>trigger?.focus({preventScroll:true})
 },[])

 // Keep keyboard navigation local so the photo or recognition dialog can open above the map.
 function navigate(event){
  if(event.key==='Escape'){
   event.stopPropagation()
   close()
  }
  if(event.key!=='Tab')return
  const buttons=event.currentTarget.querySelectorAll('button:enabled')
  const first=buttons[0], last=buttons[buttons.length-1]
  if(event.target!==(event.shiftKey?first:last))return
  event.preventDefault()
  const next=event.shiftKey?last:first
  next.focus()
 }

 return <div className="pond-mask map-shade" onClick={close}>
  <dialog open className="eco-map" aria-modal="true" aria-label="生境地图" onClick={e=>e.stopPropagation()} onKeyDown={navigate}>
   <div className="map-title">
    <Compass size={32} strokeWidth={1.3} aria-hidden="true"/>
    <h2>生境地图</h2>
    <span>已解锁 <b>{habitats.filter(h=>available(h,seen)).length}</b> / {habitats.length}</span>
    <button ref={dismiss} onClick={close} aria-label="关闭地图"><X size={21}/></button>
   </div>
   <div className="regions">
    {habitats.map(({name,needs,detail},i)=>{
     const open=available(habitats[i],seen), here=area===i
     const Marker=here?MapPin:open?ArrowRight:LockKeyhole
     const missing=needs.filter(k=>!seen[k]).map(k=>species[k])
     return <button key={name} disabled={!open} aria-pressed={here} onClick={()=>{change(i);close()}}>
      <img alt="" src={window.__regions?.[i]||'/region-'+i+'.webp'}/>
      <small><Marker size={14} aria-hidden="true"/>{here?'所在生境':open?'可进入':'待解锁'}</small>
      <strong>{name}</strong>
      <span>{open?detail:<>还需收录 <em>{missing.join('、')}</em></>}</span>
     </button>
    })}
   </div>
   <NestReport state={state}/>
   <div className="map-row">
    <h3>生境收录</h3>
    <span>{Object.keys(species).filter(id=>seen[id]).length} / {Object.keys(species).length}</span>
    <button onClick={upload}><Upload size={16}/>上传自己的照片</button>
   </div>
   <div className="eco-grid">
    {Object.entries(species).map(([id,name])=>{
     const record=seen[id]
     const Action=record?Check:Camera
     return <button key={id} onClick={()=>record?photos(record):simulate(id)}>
      <img alt="" src={record?.src||window.__wetland?.[id]||thumbnails[id]}/>
      <span>{id==='kingfisher'?'翠鸟伙伴':name}</span>
      <small><Action size={14} aria-hidden="true"/>{record?'查看原片':'模拟拍摄'}</small>
     </button>
    })}
   </div>
   <p className="map-note"><Feather size={15} aria-hidden="true"/>确认入馆后，物种才会出现。芦苇庇护幼鱼，荷叶扩大鱼群容量，白鹭也会捕食小鱼。生长时间已加速。</p>
  </dialog>
 </div>
}
