import React,{useEffect,useRef,useState} from 'react'
import {ArrowLeft,ArrowRight,Feather,Layers,Minus,Plus,MapPin,Check} from 'lucide-react'
import {examples} from '../data'
import {mountHall} from './hall'
import './rooms.css'

const two=n=>String(n).padStart(2,'0')
const titles={'图库与修图':'光影展厅','图鉴收藏':'自然手札','风光足迹':'山河沙盘','探索记录':'足迹星图','识别队列':'暗房工作台','识别帮助':'识别指南','识别设置':'识别控制台'}
const chapters=['溪畔','浅滩','林缘','秋径','花野','苔林']
const defaultPages=examples.map((s,i)=>({...s,src:window.__atlasDemo?.[i]?.photo||s.photo}))
const guide=[
 ['选取照片','在图库选取照片，可逐张送入识别队列，也可以批量提交。'],
 ['区分类型','动植物选择物种识别，山川湖海选择风光识别。两种类型分别入库。'],
 ['核对结果','遇到低置信度或重复物种，请查看候选并核对照片，再决定如何收录。']
]
const settings=[['识别服务','在原设置面板检查服务连接与模型。'],['访问凭据','请仅在自己的系统中填写密钥。模拟展厅不会收集凭据。'],['人工收录','没有配置识别服务时，可从图库选择人工录入。']]

function LeafPage({i,left,pages}){
 const s=pages[i]
 return <div className={'folio '+(left?'verso':'recto')}>
 <div className="folio-rule"><span>{left?'NATURAL HISTORY':'FIELD NOTES'}</span><span>{two(i+1)}　/　{chapters[i]||'观察'}</span></div>
 {left?<><div className="plate"><img src={s.src} alt={s.name} draggable={false}/></div><i>Fig. {two(i+1)}　·　{s.latin}</i></>:<>
 <Feather className="ink"/><h2>{s.name}</h2><i>{s.latin}</i>
 <h4>{s.category}　 /　{s.rarity}</h4>
 <p>{s.description}</p><h4>栖息环境</h4><p>{s.habitat}</p></>}
 <small>—　{two(2*i+(left?1:2))}　—</small></div>
}
function Book({index,move,near,pages}){
 const start=useRef(null),[drag,setDrag]=useState(0)
 return <div className="writing-desk" onPointerDown={e=>{start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
 onPointerMove={e=>{if(start.current!==null)setDrag(Math.max(-.95,Math.min(.95,(start.current-e.clientX)/(e.currentTarget.clientWidth*.48))))}}
 onPointerCancel={()=>{setDrag(0);start.current=null}}
 onPointerUp={e=>{
 if(start.current===null)return
 const dx=start.current-e.clientX
 const step=Math.abs(dx)>12?Math.sign(dx):e.clientX>(near&&innerWidth<=700?innerWidth/2:e.currentTarget.getBoundingClientRect().left+e.currentTarget.clientWidth/2)?1:-1
 move(step);start.current=null;setDrag(0)
 }}>
 <div className="volume">
 <div className="binding"/><div className="ribbon"/>
 {Array.from({length:pages.length+1},(_,i)=>{
 const turn=Math.max(0,Math.min(1,index+1+drag-i))
 const angle=i===0?180:i===pages.length?0:turn*180
 return <div key={i} className="paper" style={{transform:'translateZ('+(7-Math.abs(index+.5-i))+'px) rotateY(-'+angle+'deg)',transition:drag?'none':undefined}}>
 {i>0&&<LeafPage pages={pages} i={i-1}/>}
 {i<pages.length&&<LeafPage pages={pages} i={i} left/>}
 </div>
 })}
 </div></div>
}

function Console({nav,index,move,actions,setActions}){
 const queue=nav==='识别队列',list=queue?defaultPages:nav==='识别帮助'?guide:settings
 return <div className="light-table"><div className="reel">
 {list.map((row,i)=>{
 const angle=360*(i-index)/list.length
 return <div className="slide" key={i} style={{transform:'rotateY('+angle+'deg) translateZ(var(--radius))'}} aria-hidden={index!==i} onClick={()=>{if(i!==index)move(i-index)}}>
 <b>{queue?'FILM':nav==='识别设置'?'SYSTEM':'GUIDE'}　/　{two(i+1)}</b>
 {queue?<><img src={row.src} alt="" draggable={false}/><h2>{row.name}</h2>
 <button disabled={index!==i} tabIndex={index===i?0:-1} onClick={()=>setActions({...actions,[i]:!actions[i]})}>{actions[i]?<><Check/> 已核对 · 撤销</>:'模拟核对'}</button></>:<>
 <Layers size={52}/><h2>{row[0]}</h2><p>{row[1]}</p><button disabled={index!==i} tabIndex={index===i?0:-1} onClick={()=>move(1)}>下一张 →</button></>}
 </div>
 })}
 </div></div>
}

export default function Rooms({nav,desk,home,positions,entries,inspect}){
 const pages=entries||defaultPages
 const [n,setN]=useState(positions.current[nav]||0),[near,zoom]=useState(false),[actions,setActions]=useState({})
 const mount=useRef(),hall=useRef()
 const book=nav==='图鉴收藏',gallery=nav==='图库与修图',map=nav==='风光足迹',stars=nav==='探索记录',webgl=gallery||map||stars
 const total=book||stars?pages.length:nav==='识别帮助'||nav==='识别设置'?3:6
 const index=((n%total)+total)%total
 function move(delta){
 setN(x=>book?Math.min(total-1,Math.max(0,x+delta)):x+delta)
 }
 const [failed,fail]=useState(false)
 useEffect(()=>{
 if(!webgl)return
 try{hall.current=mountHall(mount.current,nav,pages,(i,close)=>{setN(i);zoom(close)})}catch(e){console.error(e);fail(true)}
 return ()=>hall.current?.dispose()
 },[nav])
 useEffect(()=>{positions.current[nav]=index;hall.current?.select(index,near)},[index,near])
 useEffect(()=>{
 function key(e){
 if(document.querySelector('.overlay')||e.target.matches('input,textarea,select'))return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 if(e.key==='Escape')near?zoom(false):home()
 }
 window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 },[near])
 const detail=gallery?pages[index].name:map?chapters[index]:stars?(pages[index].done?'新收录':chapters[index]||'观察')+' · '+pages[index].name:nav==='识别队列'?'已核对 '+Object.values(actions).filter(Boolean).length+' / 6':null
 return <section className={'room '+(book?'study':'')+(near?' closer':'')} aria-label={titles[nav]}>
 <div className="room-head"><button onClick={home} aria-label="返回"><ArrowLeft/></button><div><h1>{titles[nav]}</h1><small>模拟体验　/　{book?'拖动书页 · 点击翻页':gallery?'拖动转身 · 滚轮前进 · 点击看展':webgl?'旋转观察 · 点击标记':'切换卡片'}</small></div>
 <button className="manage" onClick={()=>desk(pages[index])}><Layers size={17}/> {book?"编辑物种":map?"返回相册":"返回队列"}</button></div>
 {book?<Book pages={pages} near={near} index={index} move={move}/>:webgl?<div className="hall" ref={mount}/>:<Console nav={nav} index={index} actions={actions} setActions={setActions} move={move}/>}
 {failed&&<div className="room-fail">当前设备无法加载 WebGL 2，请从右上角打开原功能。</div>}
 <div className="room-controls">
 {detail&&<div className="caption">{(map||stars)&&<MapPin size={16}/>} {detail}</div>}
 <div className="transport">
 <button aria-label="上一项" disabled={book&&!index} onClick={()=>move(-1)}><ArrowLeft size={20}/></button>
 {Array.from({length:total},(_,i)=>Math.abs(i-index)<(total>7?3:9)&&<button className="stop" key={i} aria-label={'第'+(i+1)+'项'} aria-pressed={index===i} onClick={()=>setN(i)}>{two(i+1)}</button>)}
 <button aria-label="下一项" disabled={book&&index===total-1} onClick={()=>move(1)}><ArrowRight size={20}/></button>
 {(webgl||book)&&<button aria-label={near?'缩小':'放大'} onClick={()=>zoom(!near)}>{near?<Minus size={18}/>:<Plus size={18}/>}</button>}
 </div></div></section>
}
