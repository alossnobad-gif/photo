import React from 'react';
import {BookOpen,CircleHelp,Compass,Crosshair,Image,LoaderCircle,Mountain,Settings} from 'lucide-react';

const links=[[BookOpen,'图鉴收藏'],[Mountain,'风光足迹'],[Image,'图库与修图'],[Compass,'探索记录'],[LoaderCircle,'识别队列']];
export default function StationNav({active,onNavigate,waiting,onHelp,onSettings}){
 return <div className="station-nav">
  <button className="station-brand" aria-label="自然图鉴首页" aria-current={active==='自然观测站'?'page':undefined} onClick={()=>onNavigate('自然观测站')}>
   <Crosshair size={28}/><span>自然图鉴<small>NATURE ATLAS</small></span>
  </button>
  <nav aria-label="主导航">
   {links.map(([Icon,label])=><button key={label} aria-label={label} aria-current={active===label?'page':undefined} onClick={()=>onNavigate(label)}><Icon size={17}/><span>{label}</span>{label==='识别队列'&&waiting>0?<b aria-hidden="true">{waiting}</b>:null}</button>)}
  </nav>
  <div className="station-nav-tools">
   <button aria-label="识别帮助" title="识别帮助" onClick={onHelp}><CircleHelp size={19}/></button>
   <button aria-label="识别设置" title="识别设置" onClick={onSettings}><Settings size={19}/></button>
  </div>
 </div>;
}
