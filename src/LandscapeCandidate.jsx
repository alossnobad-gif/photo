import React,{useState} from 'react';
import {planLandscapeCandidate} from './landscape-candidate';

export default function LandscapeCandidate({candidate,current,onUse}){
 const [confirmation,setConfirmation]=useState('');
 if(!candidate)return null;
 const {conflict,fields}=planLandscapeCandidate(current,candidate);
 const signature=JSON.stringify([current?.province,current?.city,current?.location,fields]);
 const awaiting=conflict&&confirmation===signature;
 function useCandidate(){
  if(conflict&&!awaiting){setConfirmation(signature);return;}
  onUse(fields);setConfirmation('');
 }
 return <section className="landscape-candidate" aria-label="地点识别候选">
  <b>地点候选 · 待核实</b>
  <p>{[candidate.province,candidate.city,candidate.location].filter(Boolean).join(' · ')}</p>
  <small>{typeof candidate.confidence==='number'?'地点置信度 '+Math.round(candidate.confidence*100)+' 分':'地点置信度未提供'} · 模型自评</small>
  {candidate.evidence?.length?<ul>{candidate.evidence.map((text,i)=><li key={i}>{text}</li>)}</ul>:null}
  {onUse&&conflict?<p role={awaiting?'status':undefined}>{awaiting?'确认后将整组替换地点栏，候选未提供的字段会清空；保存后才生效。':'候选与当前填写的地点不同，或缺少匹配依据；不会把两组地点混填。'}</p>:null}
  {onUse?<button type="button" className="crop-entry" onClick={useCandidate}>{awaiting?'确认替换地点栏':conflict?'用候选替换地点栏':'填入候选地点'}</button>:null}
  {awaiting&&onUse?<button type="button" className="crop-entry" onClick={()=>setConfirmation('')}>取消替换</button>:null}
  <p>候选不会自动计入足迹、相册或海报。核实后可填入并保存，不确定可以留空。</p>
 </section>;
}
