import React,{useEffect,useState} from 'react';
let dictionary;
function loadDictionary(){return dictionary??=import('./species-pinyin').catch(error=>{dictionary=null;throw error;});}
export default function SpeciesPronunciation({name}){
 const [result,setResult]=useState(null);
 const hasChinese=typeof name==='string'&&/\p{Script=Han}/u.test(name);
 useEffect(()=>{if(!hasChinese)return;let current=true;loadDictionary().then(({speciesPinyin})=>{if(current)setResult({name,text:speciesPinyin(name)});}).catch(()=>{if(current)setResult({name,error:true});});return()=>{current=false;};},[name,hasChinese]);
 if(!hasChinese)return null;
 const value=result?.name===name?result:null;
 return <p className="species-pronunciation" aria-label={name+'的拼音'}><span>读音</span>{value?.error?<button type="button" onClick={()=>location.reload()}>拼音加载失败，刷新重试</button>:<span lang="zh-Latn">{value?.text||'正在加载拼音…'}</span>}</p>;
}
