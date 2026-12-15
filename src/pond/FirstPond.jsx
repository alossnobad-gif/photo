import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowRight, BookOpen, Droplets, Feather, Fish, Leaf, Lock, Pause, Play, RefreshCw, Sun} from 'lucide-react';
import {libraryRequest} from '../library-request';
import {photoPreview} from '../photo-preview';
import {clockFromSave, elapsedAt, findPondRecords, habitatKey, POND_SAVE, POND_SLOTS, pondLife} from './ecology';
import PondScene from './PondScene';
import './pond.css';

const icons={pond:Droplets,reeds:Leaf,fish:Fish,bird:Feather};
const detail={
  pond:'收录池塘后，这里才会蓄水。',
  reeds:'芦苇为鱼群提供藏身和繁衍的地方。',
  fish:'小鱼让翠鸟有了留在这里的理由。',
  bird:'有鱼时会留下觅食；没有鱼只会短暂停留。',
};
function observe(life) {
  if (!life.pond) return '泥地还没有蓄水。带一张池塘或湿地的照片回来。';
  if (life.dive) return '翠鸟离开枝头，俯冲入水捕捉小鱼。';
  if (life.bird && !life.fish) return life.visibleBird ? '翠鸟短暂停留，水里还没有鱼。' : '没有找到食物，翠鸟暂时飞走了。';
  if (life.flight) return '翠鸟正沿着水面巡视。';
  if (life.breeding) return '芦苇边藏着小鱼，鱼群正在慢慢繁衍。';
  if (life.bird) return '翠鸟停在枝头，注视水面的动静。';
  if (life.fish) return '水下的小鱼正在游动。';
  return life.reeds?'岸边的第一丛芦苇随风摆动。':'池塘已经蓄水，等你带回更多发现。';
}

export default function FirstPond({onExplore}) {
  const [payload,setPayload]=useState(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
  const [now,setNow]=useState(()=>Date.now()),[clock,setClock]=useState(null);
  const payloadRef=useRef(null);
  useEffect(()=>{
    const ctl=new AbortController();
    let active=true, busy=false;
    async function refresh() {
      if(busy)return;
      busy=true;
      try {
        const [species, landscapes]=await Promise.all(['/api/collection','/api/landscapes'].map(path=>libraryRequest(path,{signal:ctl.signal})));
        if(!Array.isArray(species)||!Array.isArray(landscapes))throw Error('图鉴返回格式异常');
        if(!active)return;
        const records=findPondRecords(species,landscapes);
        const key=habitatKey(records);
        if(JSON.stringify(key)!==JSON.stringify(payloadRef.current?.key)){
          const stamp=Date.now();
          let raw=null;
          try { raw=JSON.parse(localStorage.getItem(POND_SAVE)); } catch {}
          const value=clockFromSave(raw,stamp,key,Boolean(records.pond));
          if(payloadRef.current&&JSON.stringify(raw?.key)!==JSON.stringify(key)) value.paused=Boolean(raw?.paused);
          payloadRef.current={key};
          setNow(stamp);
          setClock(value);
        }
        setPayload(records);
        setError('');
      } catch(e) { if(active)setError(e.message); }
      finally { busy=false; }
    }
    refresh();
    const timer=setInterval(refresh,15000);
    return ()=>{active=false;clearInterval(timer);ctl.abort();};
  },[attempt]);

  const canSave=Boolean(payload && clock && !error);
  useEffect(()=>{
    if(!canSave)return;
    function save() {
      try {
        const at=Date.now();
        localStorage.setItem(POND_SAVE,JSON.stringify({v:1,elapsed:elapsedAt(clock,at),paused:clock.paused,at,key:clock.key}));
      } catch {}
    }
    save();
    const timer=setInterval(save,4000);
    window.addEventListener('pagehide',save);
    document.addEventListener('visibilitychange',save);
    return ()=>{clearInterval(timer);if(JSON.stringify(payloadRef.current?.key)===JSON.stringify(clock.key))save();window.removeEventListener('pagehide',save);document.removeEventListener('visibilitychange',save);};
  },[clock,canSave]);

  useEffect(()=>{
    if(!clock || clock.paused)return;
    const t=setInterval(()=>setNow(Date.now()),200);
    return ()=>clearInterval(t);
  },[clock]);
  const life=useMemo(()=>pondLife(payload??{},clock&&payload?.pond?elapsedAt(clock,now):0),[payload,clock,now]);

  function toggle() {
    const at=Date.now();
    setNow(at);
    setClock(old=>({...old,elapsed:elapsedAt(old,at),at,paused:!old.paused}));
  }
  const settled=Boolean(payload && !error);
  return <section className="first-pond" aria-label="归野 · 初生之塘">
    <div className="pond-heading"><span className="pond-field-mark"><Leaf size={19}/> 我的世界</span><h2>归野 <span>·</span> 初生之塘</h2><span className="pond-chapter">第一章</span></div>
    <div className="pond-layout">
      <div className="pond-viewport" data-phase={life.dive?'hunt':life.visibleBird?'perched':'quiet'}>
        <PondScene life={life} paused={clock?.paused || !settled}/>
        <div className="pond-study-label"><Droplets size={15}/>{settled?(life.pond?'塘畔 · 水下观察':'尚未成塘'):'核对图鉴记录'}</div>
      </div>
      <aside className="pond-ledger" aria-label="塘畔生态笔记">
        <h3><BookOpen size={19}/> 塘畔生态笔记</h3>
        <p>你亲自拍下并收录的照片，决定这里长出什么。</p>
        {!payload&&!error?<p role="status">正在读取图鉴和风光足迹…</p>:null}
        {error?<div className="pond-fetch" role="alert">暂时无法核对图鉴{payload?'，保留上次画面':'，不显示解锁状态'}。<button onClick={()=>setAttempt(a=>a+1)}><RefreshCw size={14}/>重试</button></div>:null}
        <ol>{POND_SLOTS.map(({id,name,hint})=>{
          const Icon=icons[id], record=payload?.[id];
          return <li key={id} data-slot={id} data-unlocked={settled?String(Boolean(record)):undefined}>
            <div className="pond-ledger-thumb">{record?<img src={photoPreview(record.photo)} alt="" decoding="async"/>:<Icon size={22} strokeWidth={1.35}/>}</div>
            <div><strong>{name}</strong><small>{record?(record.title||record.name):settled?hint:'待核对'}</small><span>{detail[id]}</span></div>
            {settled&&!record?<Lock size={13} aria-label="尚未解锁"/>:null}
          </li>;
        })}</ol>
        <div className="pond-links"><button onClick={()=>onExplore('风光足迹')}>看风光足迹 <ArrowRight size={13}/></button><button onClick={()=>onExplore('图鉴收藏')}>看图鉴收藏 <ArrowRight size={13}/></button></div>
      </aside>
    </div>
    <div className="pond-console">
      <button onClick={toggle} disabled={!settled||!life.pond}>{clock?.paused?<Play size={17}/>:<Pause size={17}/>} {clock?.paused?'继续':'暂停'}</button>
      <span><Sun size={17}/> 场景时间：{life.day}</span>
      <span className="pond-event"><Feather size={17}/> {settled?observe(life):'核对收录记录后，才更新生态。'}</span>
    </div>
    <p className="pond-footnote">画面是虚拟生态，不是拍摄地的还原。照片来自你的图鉴；播放进度只保存在此浏览器。</p>
  </section>;
}
