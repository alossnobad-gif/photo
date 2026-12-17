import {wetland,recordsByKind,habitats} from './ecology'
import {openArchive,restore,persist} from './archive'
import {candidate,suggest,accession} from './recognition'
import React,{Suspense,useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,BookOpen,Camera,Check,ChevronLeft,ChevronRight,Compass,DoorOpen,Feather,FileImage,Footprints,Images,Leaf,Mountain,Pencil,ScanLine,Upload,Waypoints,X} from 'lucide-react'
import {examples} from '../data'
import {mountHall} from './hall'
import Relief from './Relief'
import './atlas.css'
import './interiors.css'

const names=['收录','图鉴收藏','风光足迹','识别队列','万物生境']
const icons=[Camera,BookOpen,Mountain,ScanLine,Leaf]
const groups=['万物厅','飞羽厅','林野厅','花木厅','山河厅']
const initial=examples.map((s,i)=>{
 const src=window.__atlasDemo?.[i]?.photo||s.photo
 return {...s,src,original:src,photo:src}
})
const scenes=[
 ['霜峰镜湖','冰川塑造的湖盆能蓄积融水。细小的岩粉散射光线，湖水因而显出青绿色。'],
 ['漓江晨岚','雨水沿石灰岩裂隙缓慢溶蚀，形成峰林。清晨湿润的空气冷却，水汽凝结为谷雾。'],
 ['潮汐岩岸','海浪持续冲刷岩缝。退潮后，岩石凹处留下潮池，为小型海洋生物提供短暂的栖息地。']
]
function useViews(){
 const [views,set]=useState([])
 useEffect(()=>{
 const img=new Image()
 img.onload=()=>set(scenes.map(([name,description],i)=>{
 const c=document.createElement('canvas');c.width=1024;c.height=510
 c.getContext('2d').drawImage(img,0,i*512+1,1024,510,0,0,1024,510)
 const src=c.toDataURL('image/jpeg',.95)
 return {name,description,id:'view'+i,src,photo:src,original:src,land:true,latin:'LANDSCAPE   /   0'+(i+1)}
 }))
 img.src=window.__atlasScenery||'/vistas.webp'
 return ()=>{img.onload=null}
 },[])
 return views
}

function Exhibit({rows,onPick,editable=false,start=0,onChange}){
 const ref=useRef(),api=useRef(),pick=useRef()
 pick.current=onPick
 const [at,select]=useState(start),[failed,fail]=useState(false)
 useEffect(()=>onChange(at),[at])
 const item=rows[at]||rows[0]
 useEffect(()=>{
 if(!rows.length)return
 try{
 api.current=mountHall(ref.current,'图库与修图',rows,(i,clicked)=>{
 select(i);if(clicked)pick.current(rows[i])
 },true,select)
 api.current.select(start,false)
 }catch(e){console.error(e);fail(true)}
 return ()=>api.current?.dispose()
 },[])
 function next(d){
 const i=(at+rows.length+d)%rows.length;select(i);api.current?.select(i,false)
 }
 if(!item)return <div className="empty-wall">这里还没有展品</div>
 return <>
 <div className="hall" ref={ref}/>
 {failed&&<button className="flat-print" onClick={()=>onPick(item)}><img src={item.src} alt={item.name}/></button>}
 <div className="walk-pad">{[['KeyW','↑'],['KeyA','←'],['KeyS','↓'],['KeyD','→']].map(([code,label])=><button key={code} aria-label={code} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);api.current?.press(code,true)}} onLostPointerCapture={()=>api.current?.press(code,false)}>{label}</button>)}</div>
 <div className="guide-plaque">
 <small>{String(at+1).padStart(2,'0')}　/　{String(rows.length).padStart(2,'0')}　·　{editable?'摄影原片':item.land?'风光':'物种档案'}</small>
 <h2>{item.name}</h2>
 {!editable&&<><i>{item.latin}</i><p>{item.description||'尚未填写介绍'}</p></>}
 <button className="gold" onClick={()=>onPick(item)}>{item.land&&!editable?<Compass size={16}/>:<Pencil size={16}/>} {editable?'修图':item.land?'进入风景':'编辑物种'}</button>
 </div>
 <div className="stepper"><button aria-label="上一幅" onClick={()=>next(-1)}><ChevronLeft/></button>
 <span>拖动转向　·　WASD 行走</span><button aria-label="下一幅" onClick={()=>next(1)}><ChevronRight/></button></div>
 </>
}

export default function Atlas({Pond,Rooms,Editor,Species,Tools,Modal,Help}){
 const [tab,go]=useState(4),[section,group]=useState(0),[page,paginate]=useState(0),[book,read]=useState(false)
 const [files,store]=useState(initial),[collection,collect]=useState(initial),[added,add]=useState([]),[jobs,queue]=useState([])
 const [edit,setEdit]=useState(null),[info,setInfo]=useState(null),[tools,showTools]=useState(null),[help,showHelp]=useState(false)
 const [extra,showExtra]=useState(null)
 const [travel,visit]=useState(null),[original,compare]=useState(false),[history,explore]=useState(false)
 const [message,say]=useState(''),[submit,send]=useState(null),[kind,type]=useState('species'),[title,rename]=useState('')
 const [focus,highlight]=useState(0),[expanded,expand]=useState(false)
 const pages=useRef({}),input=useRef(),urls=useRef(new Map())
 const views=useViews()
 const places=[...added,...views].map(s=>{
 const edited=files.find(f=>f.id===s.id)
 return edited?{...s,src:edited.src,photo:edited.src}:s
 })
 const library=[...files,...views.filter(v=>!files.some(f=>f.id===v.id))]
 const exhibits=[collection,collection.filter(i=>i.category==='鸟类'),collection.filter(i=>['动物','昆虫'].includes(i.category)),collection.filter(i=>['菌类','植物'].includes(i.category)),places][section]
 const list=tab===0?library:exhibits
 const first=Math.min(page,Math.max(0,Math.ceil(list.length/6)-1))*6
 const visible=list.slice(first,first+6)
 const [revision,refresh]=useState(0)
 function reset(){showExtra(null);paginate(0);highlight(0);read(false);visit(null);compare(false);expand(false);explore(false)}
 function enter(i){reset();go(i);group(0);showTools(null);say('')}
 useEffect(()=>{if(!message)return;const id=setTimeout(()=>say(''),3800);return()=>clearTimeout(id)},[message])
 const archive=useRef(),epoch=useRef(0),skip=useRef(true)
 const [ready,loaded]=useState(false),[saving,status]=useState(''),[sighting,inspect]=useState(null)
 const [area,changeArea]=useState(0)
 const seen=recordsByKind(collection)
 function simulate(id){
 const preset=id==='kingfisher'?initial[0]:id==='egret'?initial[1]:wetland.find(row=>row.resident===id)
 const src=preset.src||window.__wetland?.[id]||'/wet-'+wetland.indexOf(preset)+'.webp'
 const item={...preset,id:'sample-'+id,name:preset.name,src,photo:src,original:src,simulated:true}
 store(old=>old.some(s=>s.id===item.id)?old:[item,...old])
 prepare(item)
 }
 const residents=collection.filter(item=>item.resident==='kingfisher')
 useEffect(()=>{
 let active=true
 async function init(){
 try{
 const db=await openArchive()
 if(!active){db.close();return}
 archive.current=db
 const saved=await restore(db,urls.current)
 if(saved&&active){store(saved.files);collect(saved.collection);add(saved.added);queue(saved.jobs)}
 }catch{archive.current=null;status('存储不可用，刷新会丢失更改')}
 if(active)loaded(true)
 }
 init()
 return ()=>{active=false;archive.current?.close();urls.current.forEach((_,url)=>URL.revokeObjectURL(url))}
 },[])
 useEffect(()=>{
 if(!ready||!archive.current)return
 if(skip.current){skip.current=false;return}
 const version=++epoch.current
 status('正在保存到本机…')
 Promise.resolve().then(()=>persist(archive.current,{files,collection,added,jobs},urls.current))
 .then(()=>{if(version===epoch.current)status('已保存到本机')})
 .catch(()=>{if(version===epoch.current)status('保存失败，请检查本机空间，暂勿刷新')})
 },[ready,files,collection,added,jobs])
 async function upload(e){
 const incoming=Array.from(e.target.files);e.target.value=''
 if(!incoming.length)return
 const accepted=[]
 for(const file of incoming){
 const src=URL.createObjectURL(file),img=new Image()
 img.src=src
 try{await img.decode();accepted.push({src,photo:src,original:src,id:'upload-'+src.slice(src.lastIndexOf('/')+1),uploaded:true,filename:file.name,name:file.name,latin:'LOCAL PHOTO'});urls.current.set(src,file)}
 catch{URL.revokeObjectURL(src)}
 }
 if(accepted.length){store(old=>[...accepted,...old]);reset();refresh(x=>x+1)}
 say('已载入 '+accepted.length+' 张'+(accepted.length<incoming.length?'，其余文件无法解码':' · 本地照片'))
 }
 function savePhoto(item,blob){
 urls.current.set(item.src,blob)
 const updated={...item,photo:item.src}
 store(old=>old.some(s=>s.id===item.id)?old.map(s=>s.id===item.id?updated:s):[...old,updated])
 collect(old=>old.map(s=>s.id===item.id?{...s,src:item.src,photo:item.src}:s))
 queue(old=>old.map(j=>j.id===item.id?{...j,src:item.src,photo:item.src}:j))
 setEdit(null);refresh(x=>x+1);say('已保存模拟修图')
 }
 function saveSpecies(item){
 collect(old=>old.map(s=>s.id===item.id?item:s));setInfo(null);refresh(x=>x+1);say('物种资料已更新')
 }
 function prepare(item){if(!item)return;send(item);type(item.land?'landscape':'species');rename(suggest(item.name))}
 function enqueue(){
 const job={...submit,name:title.trim(),kind,jobId:Date.now(),done:false}
 queue(old=>[job,...old]);send(null);enter(3)
 }
 function findJob(j){
 const land=j.kind==='landscape'
 const rows=land?places:j.category==='鸟类'?collection.filter(s=>s.category==='鸟类'):collection
 const idx=rows.findIndex(s=>s.id===j.id)
 enter(land?2:1)
 if(j.category==='鸟类'&&!land)group(1)
 if(idx<0)return
 if(land)visit(rows[idx])
 else {paginate(Math.floor(idx/6));highlight(idx%6)}
 }
 function confirm(job){
 const land=job.kind==='landscape'
 const item=accession(job)
 const prior=(land?places:collection).find(x=>x.id===job.id)
 const activate=prior&&!prior.jobId&&item.resident&&!land&&prior.name===item.name
 const exists=!!prior&&!activate
 if(activate)collect(old=>old.map(row=>row.id===item.id?item:row))
 else
 if(!exists)(land?add:collect)(old=>[item,...old])
 queue(old=>old.map(j=>j.jobId===job.jobId?{...item,done:true,repeat:exists}:j))
 say(exists?'这张照片已入馆，原记录保留':item.resident==='kingfisher'?'飞羽厅已收录 · 翠鸟将在初生之塘降落':'已加入'+(land?'风光足迹':'图鉴收藏'))
 }
 function openPhoto(item){
 highlight(Math.max(0,visible.findIndex(x=>x.id===item.id)))
 if(tab===0)setEdit(item)
 else if(item.land)visit(item)
 else setInfo(item)
 }
 const current=visible[focus]||visible[0]
 useEffect(()=>{
 if(window.__atlasDemo)window.__atlasState={files:library,collection,places}
 },[files,collection,views,added])
 const pending=jobs.filter(j=>!j.done).length
 const actions=tab===0?'批量与导入':tab===1?'收藏管理':tab===2?'相册管理':'队列管理'
 if(!ready)return <div className="world-loading">读取本地影集…</div>
 return <div className={'atlas '+(tab===4?'wild':'')}>
 <Suspense fallback={<div className="world-loading">正在进入生境…</div>}>
 {tab===4?<Pond area={area} changeArea={changeArea} seen={seen} simulate={simulate} upload={()=>enter(0)} enter={()=>enter(1)} residents={residents} onPhoto={inspect} active="初生之塘"/>:<>
 <nav className="atlas-nav" aria-label="自然图鉴">
 {names.map((name,i)=>{
 const Icon=icons[i]
 return <button key={name} aria-pressed={i===tab} onClick={()=>enter(i)}><Icon size={19}/>{name}{i===3&&pending>0&&<small>{pending}</small>}</button>
 })}</nav>
 <div className="atlas-stage" key={tab}>
 {tab>=2&&!travel&&!extra&&!history&&views[1]&&<img className="atlas-horizon" src={views[1].src} alt="" />}
 {travel?<>{!original&&<Relief item={travel}/>}{original&&<div className="original-view"><img src={travel.src} alt={travel.name}/></div>}
 <div className="view-actions"><button onClick={()=>{visit(null);compare(false)}}><ArrowLeft size={17}/>返回</button><b>{travel.name}</b><button onClick={()=>compare(!original)}>{original?'立体景深':'查看原图'}</button></div>
 <div className="stepper">{original?'滚动查看原片细节':'模拟景深 · 拖动自由浏览 · 滚轮缩放'}</div></>:
 extra?<Rooms nav={extra} positions={pages} home={()=>showExtra(null)} desk={()=>showExtra(null)}/>:book?<Rooms nav="图鉴收藏" entries={collection} positions={pages} home={()=>read(false)} desk={setInfo}/>:history?<Rooms entries={[...jobs.filter(j=>j.done),...collection].filter((v,i,a)=>a.findIndex(s=>s.id===v.id)===i)} nav="探索记录" positions={pages} home={()=>explore(false)} desk={()=>explore(false)}/>:<>
 {tab<2&&<Exhibit key={[tab,section,first,revision,visible.length].join('-')} rows={visible} onChange={highlight} start={Math.min(focus,Math.max(0,visible.length-1))} onPick={openPhoto} editable={tab===0}/>}
 <div className="atlas-strip" data-tab={tab}>
 {tab===0?<><button className="gold" onClick={()=>input.current.click()}><Upload size={16}/>上传照片</button>
 <button onClick={()=>prepare(current)}><ScanLine size={16}/>提交识别</button>
 <input type="file" accept="image/*" multiple hidden ref={input} onChange={upload}/></>:
 tab===1?<>{groups.map((name,i)=><button key={i} aria-pressed={i===section} onClick={()=>{reset();group(i)}}>{name}</button>)}<button onClick={()=>read(true)}><BookOpen size={16}/>手札</button></>:
 tab===2?<b>山河相册</b>:<><button onClick={()=>explore(true)}><Footprints size={17}/>探索记录</button><button onClick={()=>showHelp(true)}>识别帮助</button></>}
 {list.length>6&&tab<2&&<button onClick={()=>{highlight(0);paginate((page+1)%Math.ceil(list.length/6))}}>换展 {page+1}/{Math.ceil(list.length/6)}</button>}
 <button className="advanced" aria-expanded={expanded} onClick={()=>expand(!expanded)}>更多 <ChevronRight size={15}/></button>
 </div>
 {expanded&&<div className="extra-tools">{tab===2&&<button onClick={()=>{showExtra('风光足迹');expand(false)}}>山河沙盘</button>}
 {tab===3&&<button onClick={()=>{showExtra('识别队列');expand(false)}}>暗房底片</button>}
 <button onClick={()=>{showTools(names[tab]);expand(false)}}>{actions}</button>
 {tab===3&&<button onClick={()=>showTools('探索记录')}>探索统计</button>}
 <button onClick={()=>showHelp(true)}>识别帮助</button><button onClick={()=>showTools('设置')}>识别设置</button></div>}
 {tab===2&&<div className="album">{places.map((s,i)=><button key={s.id} onClick={()=>visit(s)}>
 <img src={s.src} alt=""/>
 <small>风光足迹　/　{String(i+1).padStart(2,'0')}</small>
 <strong>{s.name}<ArrowRight size={20}/></strong>
 <p>{s.description}</p>
 </button>)}</div>}
 {tab===3&&<section className="job-board">
 <div className="queue-heading">
 <div><h1>识别队列</h1><p>模拟识别，请核对照片名称和类型后再入馆。</p></div>
 <div className="queue-count"><b>{pending}</b> 待确认 <b>{jobs.length-pending}</b> 已确认</div>
 </div>
 {!jobs.length&&<div className="queue-empty">
 <Images size={40} strokeWidth={1.25}/><h2>还没有识别记录</h2>
 <button className="gold" onClick={()=>enter(0)}>前往收录，提交第一张照片 <ArrowRight size={16}/></button>
 </div>}
 {jobs.map(j=><div className="job" key={j.jobId}>
 <img src={j.src} alt=""/>
 <div><b>{j.name}</b><small>{j.kind==='landscape'?<Mountain size={14}/>:<Leaf size={14}/>}{j.kind==='landscape'?'风光':'物种'}　/　{j.done?(j.repeat?'重复观察':'已入馆'):'待确认'}</small></div>
 <span className="job-actions">
 {!j.done?<button className="gold" onClick={()=>confirm(j)}><Check size={16}/>确认入馆</button>:<button onClick={()=>findJob(j)}>查看展厅<ChevronRight size={15}/></button>}
 {j.done&&j.resident&&!j.repeat&&<button className="gold" onClick={()=>enter(4)}><Leaf size={16}/>回到生境</button>}
 </span>
 <button aria-label="移除记录" onClick={()=>queue(old=>old.filter(x=>x!==j))}><X size={17}/></button>
 </div>)}</section>}
 </>}
 </div>
 </>}
 </Suspense>
 {tab!==4&&<small className="sample-label"><Feather size={18}/> 模拟体验</small>}
 {saving&&<small role="status" className={'save-indicator '+(saving.includes('失败')||saving.includes('不可用')?'warn':'')}>{saving}</small>}
 {sighting&&<Modal className="field-sheet" title={sighting.name} onClose={()=>inspect(null)}>
 <div className="field-image">
 <a download={sighting.filename||sighting.name+(sighting.src.includes('webp')?'.webp':'.jpg')} href={sighting.original}>
 <img src={sighting.original} alt={sighting.name+'拍摄原图'}/>
 <span><FileImage size={16}/>下载原图</span>
 </a>
 </div>
 <div className="field-copy">
 <small><Feather size={16}/>{habitats[area].name}　/　{sighting.uploaded?'我的原片':'示例照片'}</small>
 <h2>{sighting.name}</h2><i>{sighting.latin}</i>
 <p>{sighting.description}</p><h4>栖息环境</h4><p>{sighting.habitat}</p>
 {sighting.note&&<p>{sighting.note}</p>}
 {sighting.resident==="kingfisher"&&residents.length>1&&<div className="perch-roll">{residents.map(s=><button key={s.id} aria-pressed={s.id===sighting.id} onClick={()=>inspect(s)}><img src={s.src} alt={s.name}/></button>)}</div>}
 <button className="primary full" onClick={()=>{findJob(sighting);inspect(null)}}>{sighting.category==='鸟类'?'前往飞羽厅':'前往万物厅'}<ArrowRight size={17}/></button>
 </div></Modal>}
 {edit&&<Editor preview Modal={Modal} item={edit} onClose={()=>setEdit(null)} onSaved={savePhoto}/>}
 {info&&<Species preview item={info} onClose={()=>setInfo(null)} onSaved={saveSpecies}/>}
 {submit&&<Modal className="field-sheet" title="提交识别" onClose={()=>send(null)}>
 <div className="field-image"><img src={submit.src} alt={submit.name}/></div>
 <div className="field-copy">
 <small><ScanLine size={17}/>模拟识别</small><h2>提交识别</h2>
 <div className="field-inputs">
 <label>类型<select value={kind} onChange={e=>type(e.target.value)}><option value="species">物种</option><option value="landscape">风光</option></select></label>
 <label>模拟候选名称<input value={title} onChange={e=>rename(e.target.value)}/></label>
 </div>
 {kind==='species'&&<><p>按文件名推荐，也可以选择或填写物种。</p>
 <div className="matches">{[...initial,...wetland].map(s=><button key={s.id||s.name} aria-pressed={candidate(title)?.name===s.name} onClick={()=>rename(s.name)}>{s.name}</button>)}</div></>}
 <button className="primary full" disabled={!title.trim()} onClick={enqueue}>送入识别队列<ArrowRight size={17}/></button></div>
 </Modal>}
 {help&&<Modal title="识别帮助" onClose={()=>showHelp(false)}><Help/></Modal>}
 {tools&&<Tools initial={tools==='设置'?'识别队列':tools} settings={tools==='设置'} leave={()=>{showTools(null);expand(false)}}/>}
 {message&&<div role="status" className="toast">{message}</div>}
 </div>
}
