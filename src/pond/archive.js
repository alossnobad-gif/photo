// Keep image bytes separate from the scene records. A blob URL is only valid
// in its original document, so every load builds fresh object URLs.
export function openArchive(){
 return new Promise((resolve,reject)=>{
 const request=indexedDB.open('nature-atlas-local-v1',1)
 request.onupgradeneeded=()=>request.result.createObjectStore('archive')
 request.onerror=()=>reject(request.error)
 request.onsuccess=()=>resolve(request.result)
 })
}
export function restore(db,media){
 return new Promise((resolve,reject)=>{
 const request=db.transaction('archive').objectStore('archive').get('state')
 request.onerror=()=>reject(request.error)
 request.onsuccess=()=>{
 const state=request.result
 if(!state)return resolve(null)
 const urls=new Map()
 for(const [key,blob] of state.bytes){
 const src=URL.createObjectURL(blob)
 urls.set(key,src);media.set(src,blob)
 }
 for(const list of Object.values(state.rows))for(const row of list){
 for(const field of ['src','photo','original'])row[field]=urls.get(row[field])||row[field]
 }
 resolve(state.rows)
 }
 })
}
export function persist(db,rows,media){
 const tx=db.transaction('archive','readwrite')
 tx.objectStore('archive').put({rows,bytes:[...media]},'state')
 return new Promise((resolve,reject)=>{
 tx.oncomplete=resolve
 tx.onabort=()=>reject(tx.error)
 })
}
