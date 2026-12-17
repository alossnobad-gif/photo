import AtlasMap from './AtlasMap'
import {ecosystem,habitats,available} from './ecology'
import React,{useEffect,useRef,useState} from 'react'
import {soundscape} from './soundscape'
import {Seal,GateMark} from './FieldMarks'
import {CloudSun,CloudRain,Moon,Sun,BookOpen,Mouse,Move,ChevronDown,ChevronRight,Fish,Eye,EyeOff,VolumeX,Volume2,ArrowRight,Plus,Minus,Scan,MapPin,X,Binoculars,Map,Feather} from 'lucide-react'
import Art from './Art'

import {world} from './world'
import './pond.css'

const names=['普通翠鸟','芦苇','荷花','蜻蜓','小鱼','白鹭']
function label(c){
 if(c<1)return '晴'
 if(c<=3)return '多云'
 if(c<=48)return '雾'
 if(c>=95)return '雷雨'
 if(c>=71&&c<=77||c===85||c===86)return '雪'
 return '雨'
}
export default function Pond({enter,sleeping,residents=[],onPhoto,area,changeArea,seen,simulate,upload}){
 const mount=useRef(),engine=useRef(),live=useRef({fish:5,labels:[]})
 const [map,showMap]=useState(false)
 const choices=[true,seen.reed,seen.lotus,seen.dragonfly,seen.fish,seen.egret]
 live.current.area=area;live.current.seen=seen
 const [observing,toggle]=useState(false),[crossing,cross]=useState(false)
 const timerRef=useRef()
 function pass(){
 if(timerRef.current)return
 cross(true);engine.current?.pass()
 timerRef.current=setTimeout(()=>enter('图鉴收藏'),1050)
 }
 useEffect(()=>()=>clearTimeout(timerRef.current),[])
 live.current.records=residents;live.current.onPhoto=onPhoto
 live.current.enter=pass
 const [date,setDate]=useState(new Date()),[focus,setFocus]=useState(-1),[error,fail]=useState(false)
 const [status,setStatus]=useState('当地天气'),[weather,setWeather]=useState(null),[panel,open]=useState(false)
 const [enabled,enable]=useState(false)
 live.current.sleeping=sleeping||map||panel
 const state=ecosystem(seen,date.getTime())
 const fish=state.fish
 useEffect(()=>{
 setFocus(-1);toggle(false)
 try{engine.current=world(mount.current,live)}catch(e){console.error(e);fail(true)}

 const timer=setInterval(()=>{
 setDate(new Date())

 },1000)
 return ()=>{clearInterval(timer);engine.current?.dispose()}
 },[area])
 useEffect(()=>{
 if(!enabled)return
 let active=true
 const ctl=new AbortController()
 function stop(message){
 if(!active)return
 live.current.weather=null;setWeather(null);setStatus(message);enable(false)
 }
 function refresh(){
 if(!navigator.geolocation)return stop('定位不可用')
 navigator.geolocation.getCurrentPosition(async({coords})=>{
 if(!active)return
 try{
 const params=new URLSearchParams({latitude:coords.latitude.toFixed(1),longitude:coords.longitude.toFixed(1),current:'weather_code,temperature_2m,wind_speed_10m'})
 const r=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:AbortSignal.any([ctl.signal,AbortSignal.timeout(12000)])})
 if(!r.ok)throw Error()
 const {current:c}=await r.json()
 if(![c.weather_code,c.temperature_2m,c.wind_speed_10m].every(Number.isFinite))throw Error()
 if(!active)return
 const data={code:c.weather_code,wind:c.wind_speed_10m,temp:Math.round(c.temperature_2m)}
 live.current.weather=data;setWeather(data);setStatus(label(data.code)+' '+data.temp+'°C')
 }catch{stop('天气不可用')}
 },()=>stop('定位失败'),{timeout:12000,maximumAge:600000})
 }
 setStatus('同步中…');refresh()
 const repeat=setInterval(refresh,900000)
 return ()=>{active=false;ctl.abort();clearInterval(repeat)}
 },[enabled])
 function view(i){setFocus(i);engine.current?.view(i)}
 const [immersive,hide]=useState(false),[audible,listen]=useState(false)
 const [ready,loaded]=useState(-1)
 live.current.ready=()=>loaded(area)
 live.current.naturalView=(immersive||focus>=0)&&!crossing
 const stopAudio=useRef(null)
 live.current.splash=strength=>stopAudio.current?.splash(strength)
 function sound(){
  if(audible){stopAudio.current?.();stopAudio.current=null}
  else stopAudio.current=soundscape()
  listen(!audible)
 }
 useEffect(()=>()=>stopAudio.current?.(),[])
 useEffect(()=>{
  function onKey(e){
   if(e.key!=='Escape'||map||document.querySelector('.overlay'))return
   if(panel)open(false)
   else if(immersive)hide(false)
   else if(focus>=0)view(-1)
   else toggle(false)
  }
  window.addEventListener('keydown',onKey)
  return ()=>window.removeEventListener('keydown',onKey)
 },[panel,map,immersive,focus])
 function observe(i){toggle(true);view(i)}
 live.current.observe=observe
 live.current.resetSelection=()=>setFocus(-1)
 const night=date.getHours()<6||date.getHours()>=18
 const Weather=weather?.code>=51?CloudRain:weather?.code>=1?CloudSun:night?Moon:Sun
 const Audio=audible?Volume2:VolumeX
 const count=habitats.filter(h=>available(h,seen)).length
 const region=habitats[area].name
 const art=window.__regions?.[area]||'/region-'+area+'.webp'
 const busy=ready!==area&&!error
 return <section inert={sleeping||undefined} className={['pond',crossing?'crossing':'',immersive?'quiet':''].join(' ')} aria-label={region}>
  <div className="pond-world" ref={mount}/>
  {(busy||error)&&<div className="arriving" style={{backgroundImage:'linear-gradient(#09232877,#051e24b8),url("'+art+'")'}}>
   <Seal/><b>{region}</b>
   <small role="status">{error?'无法加载 3D 画面，请检查 WebGL 2 支持':'正在进入生境…'}</small>
  </div>}
  <div className="field-ui" inert={map||panel||immersive||undefined}>
   <div className="pond-head">
    <div className="wild-brand"><Seal/><div><strong>万物生境</strong><small>WILD ATLAS</small></div></div>
    <button className="open-map glass" onClick={()=>showMap(true)}><Map size={19}/>生境地图 <small>{count} / {habitats.length}</small></button>
    <button className="local glass" onClick={()=>open(true)} aria-label={'当地天气，'+status}>
     <Weather size={21}/><time>{date.toTimeString().slice(0,5)}</time><span>{status}</span><ChevronDown size={15}/>
    </button>
    {typeof AudioContext!=='undefined'&&<button className="glass round" aria-label={audible?'关闭自然音效':'开启自然音效'} title={audible?'关闭自然音效':'开启自然音效'} aria-pressed={audible} onClick={sound}><Audio size={21}/></button>}
    <button className="glass round" aria-label="隐藏界面" title="隐藏界面" onClick={()=>hide(true)}><EyeOff size={20}/></button>
   </div>
   {!busy&&!error&&<>
    <button className="field-pin" ref={el=>{live.current.pin=el}} onClick={()=>residents.length?onPhoto(residents[0]):observe(0)}>
     <Feather size={16}/>{names[0]}
    </button>
    <button className="field-pin gate-pin" ref={el=>{live.current.marker=el}} onClick={pass}>
     <BookOpen size={16}/>图鉴收藏
    </button>
   </>}
   <div className="tools">
    <button className="round glass" aria-label="观察生物" title="观察生物" aria-pressed={observing} onClick={()=>{toggle(!observing);if(observing)view(-1)}}><Binoculars size={23}/></button>
    <div className="zoom glass">{[[Plus,'拉近',.78],[Minus,'拉远',1.28],[Scan,'全景',0]].map(([Icon,title,s])=><button key={title} title={title} aria-label={title} onClick={()=>s?engine.current?.zoom(s):view(-1)}><Icon size={20}/></button>)}</div>
   </div>
   {!observing?<div className="field-caption" key={region}>
    <div className="chapter"><i/>HABITAT 0{area+1}<i/></div>
    <h1>{region}</h1>
    <div className="life-row">
     <button className="life-report" onClick={()=>showMap(true)}>
      <Fish size={21}/>{fish?state.status+'　·　鱼群 '+fish+' 尾':<>翠鸟缺少食物 <em>收录小鱼</em></>}<ChevronRight size={16}/>
     </button>
     {residents.length>0&&<button className="resident-badge" onClick={()=>onPhoto(residents[0])}><img src={residents[0].src} alt=""/>原片 · {residents.length}</button>}
    </div>
   </div>:<div className="pond-bottom">
    <div className="mission">{focus<0?'选择生物跟随观察':names[focus]+(focus===4?' · '+fish+' 尾':'')}<button onClick={()=>{toggle(false);view(-1)}}>返回全景 <X size={15}/></button></div>
    <div className="species-bar">{names.map((n,i)=>choices[i]&&<button aria-pressed={focus===i} key={n} onClick={()=>view(focus===i?-1:i)}><span>{i===5?<Feather color="#354943"/>:<Art i={i}/>}</span>{n}</button>)}</div>
   </div>}
   {!observing&&<div className="gestures"><Move size={16}/>拖动旋转 <i/><Mouse size={16}/>滚轮缩放</div>}
   <button className="passage" onClick={pass} title="穿越林门，前往图鉴收藏"><GateMark/>穿越林门 <ArrowRight size={20}/></button>
  </div>
  {immersive&&<button className="glass round restore" aria-label="显示界面" title="显示界面 (Esc)" onClick={()=>hide(false)}><Eye size={20}/></button>}
  {map&&<AtlasMap seen={seen} area={area} change={changeArea} close={()=>showMap(false)} simulate={simulate} upload={upload} photos={onPhoto} state={state}/>}
 {panel&&<div className="pond-mask" onClick={()=>open(false)}><div className="pond-sheet" role="dialog" aria-modal="true" aria-label="当地天气" onClick={e=>e.stopPropagation()}>
 <button autoFocus className="dismiss" aria-label="关闭" onClick={()=>open(false)}><X/></button>
 <MapPin/><h2>当地天气</h2>
 <p>{weather?status+' · 风速 '+weather.wind+' km/h':'当前使用默认晴天。'} 光照跟随设备当地时间。</p>
 <p>授权后每 15 分钟向 <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> 发送保留一位小数的经纬度，获取天气估计。本应用不保存坐标。</p>
 <button className="go" onClick={()=>{if(enabled){live.current.weather=null;setWeather(null);setStatus('当地天气')}enable(!enabled);open(false)}}>{enabled?'停止同步':'授权定位并同步'}</button>
 </div></div>}
 </section>
}
