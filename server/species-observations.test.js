import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import sharp from 'sharp';
import {addSpeciesObservation,saveSpecies} from './store.js';

const cover='/photos/aaa.jpeg';
const old={
 id:'kingfisher',key:'alcedo atthis',name:'普通翠鸟',latin:'Alcedo atthis',category:'鸟类',
 photo:cover,takenAt:'2020-01-01',discovered:'2020-02-01T00:00:00.000Z',
 rarity:'稀有',note:'保留旧备注',description:'用户修订的介绍',habitat:'用户核实的环境',
 protection:'地方重点保护',protectionMethod:'manual-verified',protectionSource:'旧来源',
};
test('cover replacement changes only photo-specific data; existing observation details stay intact',()=>{
 const observed=addSpeciesObservation([old],old.id,{photo:'/photos/bbb.jpeg',takenAt:'2023-01-02',location:'地点',note:'观察备注'}).item;
 const updated=saveSpecies([observed],{name:'候选错误名',latin:'ALCEDO  ATTHIS',photo:'/photos/ccc.jpeg',takenAt:'2026-02-03',note:'',protection:'未核实',protectionMethod:'unverified'},true).item;
 assert.deepEqual({...updated,photo:observed.photo,takenAt:observed.takenAt,updated:observed.updated},observed);
 assert.equal(updated.photo,'/photos/ccc.jpeg');
 assert.equal(updated.takenAt,'2026-02-03');
 assert.equal(addSpeciesObservation([updated],old.id,{photo:updated.photo}).alreadyRecorded,true);
 assert.equal(addSpeciesObservation([updated],old.id,{photo:'/photos/bbb.jpeg',note:'重复提交不会重写'}).alreadyRecorded,true);
 assert.equal(updated.observations[0].note,'观察备注');
 assert.equal(Object.hasOwn(old,'observations'),false);
});

async function freePort(){
 const listener=net.createServer().listen(0,'127.0.0.1');await once(listener,'listening');
 const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));return port;
}
test('observation routes survive restart and keep working photos through library and queue cleanup',async()=>{
 const root=await fs.mkdtemp('/tmp/species-observations-'),data=path.join(root,'.data');
 const port=await freePort(),base='http://127.0.0.1:'+port;
 let child,exit;
 const route='/api/collection/'+old.id+'/observations';
 const json=(pathname,data,headers={})=>fetch(base+pathname,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
 async function start(){
  child=spawn(process.execPath,[fileURLToPath(new URL('./index.js',import.meta.url))],{cwd:root,env:{...process.env,PORT:String(port),NODE_ENV:'production',DASHSCOPE_API_KEY:''},stdio:'ignore'});
  exit=once(child,'exit');
  for(let attempts=0;attempts<100;attempts++){
   try{if((await fetch(base+'/api/status')).ok)return;}catch{}
   if(child.exitCode!==null)break;
   await sleep(25);
  }
  assert.fail('test server did not start');
 }
 async function stop(){if(child){child.kill();await exit;child=null;}}
 async function upload(bytes,library=false){
  const body=new FormData();body.append('photo',new Blob([bytes],{type:'image/jpeg'}),'observation.jpg');
  const response=await fetch(base+(library?'/api/library/upload':'/api/upload'),{method:'POST',body});assert.equal(response.status,200);return response.json();
 }
 try{
  await fs.mkdir(path.join(data,'photos'),{recursive:true});
  const jpg=async(color,date)=>sharp({create:{width:30,height:40,channels:3,background:color}}).jpeg().withExif({IFD2:{DateTimeOriginal:date+' 12:00:00'}}).toBuffer();
  await fs.writeFile(path.join(data,cover),await jpg('#668855','2020:01:01'));
  await fs.writeFile(path.join(data,'collection.json'),JSON.stringify([old]));
  await start();
  const bytes=await jpg('#557788','2026:02:03'),observed=await upload(bytes,true);
  const observation={photo:observed.photo,observationLocation:'沙河水库',observationNote:'捕鱼',expectedLatin:old.latin};
  assert.equal((await json(route,observation,{Origin:'https://foreign.example'})).status,403);
  assert.equal((await json(route,{...observation,expectedLatin:'Different species'})).status,409);
  assert.equal((await json(route,{...observation,takenAt:'1900-02-30'})).status,400);
  const first=await json(route,observation);assert.equal(first.status,200);const saved=await first.json();
  assert.equal(saved.photo,cover);assert.equal(saved.observations.length,1);assert.equal(saved.observations[0].takenAt,'2026-02-03');assert.equal(saved.observations[0].location,'沙河水库');
  const retry=await (await json(route,{...observation,observationNote:'重试不得覆盖'})).json();assert.deepEqual(retry.observations,saved.observations);
  const duplicate=await upload(await fs.readFile(path.join(data,observed.photo)));
  assert.equal((await (await json(route,{...observation,photo:duplicate.photo})).json()).observations.length,1);

  const queuePhoto=await upload(await jpg('#ff5555','2025:04:05'));
  const jobResponse=await json('/api/recognition-queue',{photo:queuePhoto.photo,kind:'species',recognitionMethod:'manual'});
  assert.equal(jobResponse.status,200);const jobData=await jobResponse.json();const job=jobData.job||jobData;
  const confirmed=await json('/api/recognition-queue/'+job.id+'/confirm',{name:old.name,latin:old.latin,category:old.category,appendObservation:true,speciesId:old.id,observationLocation:'另一个地点',observationNote:'队列手动添加'});
  assert.equal(confirmed.status,200);const updated=await confirmed.json();assert.equal(updated.saved.observations.length,2);

  const queueDraft=await json('/api/recognition-queue',{photo:observed.photo,kind:'species',recognitionMethod:'manual'});
  assert.equal(queueDraft.status,200);const draftData=await queueDraft.json();const draft=draftData.job||draftData;
  assert.equal((await json('/api/recognition-queue/'+draft.id+'/delete',{})).status,200);
  assert.equal((await fetch(base+observed.photo)).status,200);
  const library=await (await fetch(base+'/api/library')).json();assert.equal(library.items.find(x=>x.id===observed.id).recognition.species.status,'saved');
  assert.equal((await json('/api/library/delete-batch',{ids:[observed.id]})).status,200);
  assert.equal((await fetch(base+observed.photo)).status,200);

  const replacement=await upload(await jpg('#a86442','2026:03:04'));
  const swap=await json('/api/collection',{name:old.name,latin:old.latin,category:old.category,photo:replacement.photo,replace:true,speciesId:old.id,expectedPhoto:cover,note:'被忽略'});
  assert.equal(swap.status,200);assert.equal((await swap.json()).photo,replacement.photo);
  await stop();await start();
  const collection=await (await fetch(base+'/api/collection')).json();assert.equal(collection.length,1);
  const [item]=collection;assert.equal(item.id,old.id);assert.equal(item.discovered,old.discovered);assert.equal(item.protection,old.protection);
  assert.equal(item.protectionMethod,old.protectionMethod);assert.equal(item.note,old.note);assert.equal(item.takenAt,'2026-03-04');
  assert.equal(item.observations.length,2);assert.equal(item.observations[0].location,'另一个地点');assert.equal(item.observations[1].note,'捕鱼');
  const [raw]=JSON.parse(await fs.readFile(path.join(data,'collection.json'),'utf8'));assert.equal(raw.protectionSource,old.protectionSource);
 }finally{await stop();await fs.rm(root,{recursive:true,force:true});}
});
