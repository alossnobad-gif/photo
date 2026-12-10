import React,{useState} from 'react';
import {LibraryPicker} from './PhotoLibrary';
import {libraryRequest} from './library-request';
import {formatPhotoDate} from './photo-date';
import {photoPreview} from './photo-preview';
import './species-observations.css';

export function ObservationFields({location='',note='',onChange}){
 return <>
  <label>观察地点<input value={location} onChange={e=>onChange('observationLocation',e.target.value)} maxLength={150} placeholder="例如：沙河水库，可留空"/></label>
  <label>本次观察备注<textarea value={note} onChange={e=>onChange('observationNote',e.target.value)} maxLength={3000} placeholder="例如：看到它在水面捕鱼，可留空"/></label>
 </>;
}

export default function SpeciesObservations({item,onSaved,onBusyChange}){
 const [adding,setAdding]=useState(false),[picking,setPicking]=useState(false),[file,setFile]=useState(null);
 const [uploaded,setUploaded]=useState(null),[fields,setFields]=useState({}),[busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState('');
 const observations=Array.isArray(item.observations)?item.observations:[];
 const references=new Set([item.photo,...observations.map(row=>row.photo)]);
 const change=(key,value)=>setFields(prev=>({...prev,[key]:value}));
 function reset(){setAdding(false);setPicking(false);setFile(null);setUploaded(null);setFields({});setError('');}
 function select(item){
  setPicking(false);setFile(null);setError('');
  if(references.has(item.photo)){setUploaded(null);setError('这张照片已在这个物种中，请另选一张');return;}
  setUploaded(item);change('takenAt',item.takenAt||'');
 }
 function chooseFile(event){
  const selected=event.target.files?.[0];
  setError('');setUploaded(null);change('takenAt',undefined);
  if(selected?.size>50*1024*1024){event.target.value='';setFile(null);setError('本地照片最大支持 50 MB');return;}
  setFile(selected||null);
 }
 async function save(event){
  event.preventDefault();
  if(busy||!file&&!uploaded)return;
  setBusy(true);onBusyChange?.(true);setError('');setStatus('');
  try{
   let image=uploaded;
   if(!image){const body=new FormData();body.append('photo',file);image=await libraryRequest('/api/upload',{method:'POST',body});setUploaded(image);}
   const result=await libraryRequest('/api/collection/'+encodeURIComponent(item.id)+'/observations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo:image.photo,expectedLatin:item.latin,...fields,takenAt:fields.takenAt??image.takenAt??''})});
   onSaved(result);
   setStatus((result.observations?.length||0)>observations.length?'已添加观察记录，封面保持不变':'这张照片已在这个物种中，未重复添加');
   reset();
  }catch(e){setError(e.message);}
  finally{setBusy(false);onBusyChange?.(false);}
 }
 return <section className="species-observations" aria-label="观察记录">
  <div className="species-observations-heading"><h3>观察记录 · {observations.length}</h3>{!adding?<button type="button" className="crop-entry" onClick={()=>{setAdding(true);setStatus('');}}>添加观察记录</button>:null}</div>
  <p className="muted">同一物种的再次相遇会记录在这里，不改变封面或图鉴解锁数。</p>
  {status?<p role="status">{status}</p>:null}
  {adding?<form className="species-observation-form" onSubmit={save}>
   <fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}>
    <button type="button" className="crop-entry" onClick={()=>setPicking(!picking)}>{picking?'收起图库':'从图库选观察照片'}</button>
    {picking?<LibraryPicker kind="species" onSelect={select} onCancel={()=>setPicking(false)}/>:null}
    <label>上传观察照片<input type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile}/></label>
    {uploaded?<p className="muted">已选照片{uploaded.name?'：'+uploaded.name:''}</p>:null}
    <label>观察日期<input type="date" value={fields.takenAt??''} onChange={e=>change('takenAt',e.target.value)}/></label>
    <p className="muted">不填写时优先读取照片的拍摄日期。</p>
    <ObservationFields location={fields.observationLocation} note={fields.observationNote} onChange={change}/>
    <div className="species-observation-buttons"><button className="primary" disabled={!file&&!uploaded} type="submit">{busy?'正在保存…':'保存观察记录'}</button><button type="button" onClick={reset}>取消</button></div>
   </fieldset>
   {error?<p className="error" role="alert">{error}</p>:null}
  </form>:null}
  {observations.length?<ol>{observations.map(row=><li key={row.id}>
   <a href={row.photo} target="_blank" rel="noreferrer" aria-label="打开观察原图"><img src={photoPreview(row.photo)} loading="lazy" decoding="async" alt={item.name+'观察照片'}/></a>
   <div><time dateTime={row.takenAt||undefined}>{formatPhotoDate(row.takenAt)}</time>{row.location?<p>{row.location}</p>:null}{row.note?<p>{row.note}</p>:null}</div>
  </li>)}</ol>:!adding?<p className="muted">还没有追加的观察记录。</p>:null}
 </section>;
}
