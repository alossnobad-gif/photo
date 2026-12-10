import {randomUUID} from 'node:crypto';
export const speciesKey=value=>String(value||'').trim().toLowerCase().replace(/\s+/g,' ');
export const speciesObservations=item=>Array.isArray(item?.observations)?item.observations:[];
export const speciesPhotoRefs=item=>[item?.photo,...speciesObservations(item).map(row=>row?.photo)].filter(Boolean);
export function saveSpecies(items, input, replace=false){
 const latin=String(input.latin||'').trim();const name=String(input.name||'').trim();
 if(!name||!latin||!input.photo) throw new Error('需要物种名称、学名和照片');
 const key=speciesKey(latin),existing=items.find(x=>speciesKey(x.latin||x.key)===key);
 if(existing&&!replace)return {duplicate:existing};
 if(existing?.photo===input.photo)return {item:existing,items};
 const now=new Date().toISOString();
 const item=existing?{...existing,photo:input.photo,takenAt:input.takenAt??'',updated:now}:{...input,name,latin,key,id:randomUUID(),discovered:now,updated:now};
 return {item,items:existing?items.map(x=>x.id===existing.id?item:x):[item,...items]};
}

export function addSpeciesObservation(items,id,input){
 const existing=items.find(item=>item.id===id);
 if(!existing)return {error:'这条收藏已不存在，请重新打开图鉴',status:404};
 if(input.expectedLatin!==undefined&&speciesKey(input.expectedLatin)!==speciesKey(existing.latin))return {error:'物种学名已变更，请重新核对后再添加观察',status:409};
 const observations=speciesObservations(existing);
 if(speciesPhotoRefs(existing).includes(input.photo))return {item:existing,items,alreadyRecorded:true};
 const now=new Date().toISOString();
 const observation={id:randomUUID(),photo:input.photo,takenAt:input.takenAt||'',location:input.location||'',note:input.note||'',created:now};
 const item={...existing,observations:[observation,...observations],updated:now};
 return {item,items:items.map(row=>row.id===id?item:row),observation};
}

export function editSpecies(items,id,input){
 const existing=items.find(item=>item.id===id);
 if(!existing)return {error:'这条收藏已不存在',status:404};
 const name=String(input.name||'').trim(),latin=String(input.latin||'').trim();
 if(!name||!latin||name.length>100||latin.length>150)return {error:'请填写完整的物种名称和学名',status:400};
 const key=latin.toLowerCase().replace(/\s+/g,' ');
 if(items.some(item=>item.id!==id&&String(item.latin||'').trim().toLowerCase().replace(/\s+/g,' ')===key))return {error:'这个学名已在另一条收藏中，请核实后再保存',status:409};
 const item={...existing,...input,name,latin,key,id:existing.id,photo:existing.photo,discovered:existing.discovered,updated:new Date().toISOString()};
 return {item,items:items.map(row=>row.id===id?item:row)};
}
