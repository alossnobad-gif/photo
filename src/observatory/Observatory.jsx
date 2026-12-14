import React,{lazy,Suspense} from 'react';
import {ArrowRight,BookOpen,Camera,Crosshair,Feather,Focus,Layers3,Mountain,Move,Orbit} from 'lucide-react';
import {sortCollection} from '../collection-sort';
import {photoPreview} from '../photo-preview';
import {formatPhotoDate} from '../photo-date';
const WireGlobe=lazy(()=>import('./WireGlobe'));

export default function Observatory({items,loading,error,onNavigate,onOpen}){
 const visible=sortCollection(items,'newest').slice(0,3);
 const added=items.reduce((n,row)=>n+(Array.isArray(row.observations)?row.observations.length:0),0);
 const categories=new Set(items.map(x=>x.category).filter(Boolean)).size;
 const stats=[[Feather,items.length,'已解锁物种'],[Camera,added,'追加观察'],[Layers3,categories,'已记录类别']];
 return <div className="station">
  <section className="station-hero" aria-labelledby="station-title">
   <div className="station-lead">
    <h2 id="station-title">自然观测站</h2>
    <p>每一次相遇，都值得记录。</p>
    <div className="station-actions">
     <button className="station-cta" onClick={()=>onNavigate('图鉴收藏')}><BookOpen size={20}/> 浏览图鉴 <ArrowRight size={15}/></button>
     <button className="station-secondary" onClick={()=>onNavigate('风光足迹')}><Mountain size={20}/> 风光足迹</button>
    </div>
    <div className="station-caption"><span>FIELD OBSERVATORY</span><small>自然图鉴 · 个人野外观测档案</small></div>
   </div>
   <Suspense fallback={<div className="station-scope station-scope-loading" aria-hidden="true"><Orbit/></div>}><WireGlobe/></Suspense>
   <aside className="station-instructions" aria-label="地球交互说明">
    <div><Focus size={17}/><strong>观测视角</strong><small>3D 球体 · 地貌示意</small></div>
    <div><Move size={17}/><strong>探索方式</strong><small>拖动或用方向键旋转</small></div>
    <div><Crosshair size={17}/><strong>操作面板</strong><small>缩放 · 重置视角</small></div>
   </aside>
  </section>
  <section className="station-telemetry" aria-label="个人观测统计">
   {stats.map(([Icon,value,label])=><div key={label}><Icon aria-hidden="true"/><div><strong>{loading||error?'—':value.toLocaleString('zh-CN')}</strong><span>{label}</span></div></div>)}
  </section>
  <section className="station-files" aria-labelledby="station-files-title">
   <div className="station-files-head"><div><h2 id="station-files-title">野外档案</h2><p>最近拍摄的图鉴记录</p></div><button onClick={()=>onNavigate('图鉴收藏')}>全部图鉴 <ArrowRight size={16}/></button></div>
   {error?<p className="station-empty" role="alert">暂时无法读取图鉴。<span>{error}</span></p>:loading?<p className="station-empty" role="status">正在读取你的档案…</p>:visible.length?
    <div className="station-records">{visible.map((item,index)=><button className="station-specimen" key={item.id} onClick={()=>onOpen(item)} aria-label={`查看物种：${item.name}`}>
     <img alt="" src={photoPreview(item.photo)} decoding="async" loading="lazy"/>
     <div className="station-specimen-copy"><div className="station-index"><span>档案 / {String(index+1).padStart(2,'0')}</span><span>{item.category}</span></div><h3>{item.name}</h3><i>{item.latin}</i><div className="station-specimen-date">{formatPhotoDate(item.takenAt)} <ArrowRight size={17}/></div></div>
    </button>)}</div>:
    <div className="station-empty"><Camera size={29}/><div><strong>还没有物种档案</strong><span>从图库选一张照片，就能开始记录第一次相遇。</span></div><button className="station-secondary" onClick={()=>onNavigate('图库与修图')}>打开图库 <ArrowRight size={16}/></button></div>}
  </section>
  <div className="station-foot"><span>保持好奇，轻轻靠近。</span><span>NATURE ATLAS / 01</span></div>
 </div>;
}
