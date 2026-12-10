// Build first. Uses the full local app, temporary test photos, and a stub model.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import sharp from 'sharp';

const project=process.cwd(), port=process.env.LANDSCAPE_TEST_PORT||3372;
const url='http://127.0.0.1:'+port;
const candidate={province:'北京',city:'北京',location:'故宫',confidence:.24,evidence:['红墙与屋顶']};
const model={title:'红墙暮色',confidence:.98,tags:['建筑地标'],description:'夕照掠过屋檐',placeCandidate:candidate};
const legacy={id:'legacy',photo:'/photos/aaa.jpeg',title:'旧足迹',province:'安徽',city:'黄山',location:'始信峰',takenAt:'2024-08-11',tags:['山川'],placeCandidate:{city:'黄山',location:'始信峰',confidence:.1},created:'2024-08-12T00:00:00.000Z'};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
async function waitFor(check){for(let i=0;i<100;i++){try{if(await check())return;}catch{}await new Promise(r=>setTimeout(r,60));}throw Error('Local application state did not settle');}
try{for(const width of [1440,390]){
 const dir=await fs.mkdtemp('/tmp/landscape-place-review-');
 await fs.symlink(path.join(project,'dist'),path.join(dir,'dist'));
 const data=path.join(dir,'.data');await fs.mkdir(path.join(data,'photos'),{recursive:true});
 for(const [name,color] of [['aaa','#668855'],['bbb','#557788']])await sharp({create:{width:180,height:220,channels:3,background:color}}).jpeg().toFile(path.join(data,'photos',name+'.jpeg'));
 await fs.writeFile(path.join(data,'landscapes.json'),JSON.stringify([legacy]));
 const stub=path.join(dir,'start.mjs');
 await fs.writeFile(stub,`const original=globalThis.fetch;globalThis.fetch=(input,opts)=>String(input).endsWith('/chat/completions')?Promise.resolve(Response.json({choices:[{message:{content:JSON.stringify(${JSON.stringify(model)})}}]})):original(input,opts);await import(${JSON.stringify(pathToFileURL(path.join(project,'server/index.js')).href)});`);
 const child=spawn(process.execPath,[stub],{cwd:dir,env:{...process.env,PORT:String(port),NODE_ENV:'production',DASHSCOPE_API_KEY:'fixture-model-key'},stdio:'ignore'});
 const page=await browser.newPage({viewport:{width,height:900}});
 const records=async()=>await (await fetch(url+'/api/landscapes')).json();
 const progress=page.getByRole('region',{name:'风光解锁进度'});
 const landmarks=progress.getByLabel('地标打卡点解锁进度');
 const cityFilter=page.getByLabel('筛选风光城市');
 try{
  await waitFor(async()=>(await fetch(url+'/api/status')).ok);
  await page.addInitScript(()=>{window.posterText=[];const orig=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(text,...args){window.posterText.push(text);return orig.call(this,text,...args);};});
  const response=await page.request.post(url+'/api/recognition-queue',{data:{photo:'/photos/bbb.jpeg',kind:'landscape',city:'上海',takenAt:'2025-07-16'}});
  assert.ok(response.ok(),await response.text());
  await waitFor(async()=>(await records()).length===2);
  const pending=(await records()).find(x=>x.photo==='/photos/bbb.jpeg');
  assert.deepEqual([pending.city,pending.province,pending.location,pending.placeCandidate.location],['上海','上海','','故宫']);
  await page.goto(url);await page.getByRole('button',{name:'风光足迹',exact:true}).click();
  const pendingCard=page.getByRole('button',{name:/红墙暮色/});await pendingCard.waitFor();assert.match(await pendingCard.innerText(),/上海 · 地点待确认/);
  assert.equal(await landmarks.getAttribute('value'),'1');
  assert.equal(await cityFilter.locator('option[value="北京"]').count(),0);
  await progress.getByRole('button',{name:'分享海报'}).click();
  let dialog=page.getByRole('dialog',{name:'分享风光足迹'});await dialog.getByAltText('风光分享海报').waitFor();
  const before=await page.evaluate(()=>window.posterText);assert.ok(before.some(x=>x==='上海'));assert.ok(!before.some(x=>x.includes('故宫')||x.includes('北京')));
  await dialog.getByRole('button',{name:'关闭'}).click();
  await pendingCard.click();dialog=page.getByRole('dialog',{name:'红墙暮色'});
  await dialog.getByRole('button',{name:'编辑风光资料'}).click();dialog=page.getByRole('dialog',{name:'编辑风光资料'});
  await dialog.getByRole('button',{name:'用候选替换地点栏'}).click();
  assert.equal(await dialog.getByLabel('城市／地区').inputValue(),'上海');assert.equal(await dialog.getByLabel('具体地点').inputValue(),'');
  await dialog.getByRole('button',{name:'取消替换'}).click();
  await dialog.getByRole('button',{name:'用候选替换地点栏'}).click();
  await dialog.getByRole('button',{name:'确认替换地点栏'}).click();
  assert.equal(await dialog.getByLabel('城市／地区').inputValue(),'北京');assert.equal(await dialog.getByLabel('具体地点').inputValue(),'故宫');
  assert.equal((await records()).find(x=>x.id===pending.id).city,'上海');
  await dialog.getByRole('button',{name:'保存风光'}).click();
  dialog=page.getByRole('dialog',{name:'红墙暮色'});await dialog.getByText('北京 · 故宫',{exact:true}).waitFor();
  const saved=await records();assert.equal(saved.length,2);
  assert.deepEqual([saved[0].id,saved[0].city,saved[0].location],[pending.id,'北京','故宫']);
  assert.deepEqual(saved[1],legacy);
  await dialog.getByRole('button',{name:'关闭'}).click();
  assert.equal(await landmarks.getAttribute('value'),'2');assert.equal(await cityFilter.locator('option[value="北京"]').count(),1);
  await page.evaluate(()=>window.posterText=[]);
  await progress.getByRole('button',{name:'分享海报'}).click();
  await page.getByRole('dialog',{name:'分享风光足迹'}).getByAltText('风光分享海报').waitFor();
  assert.ok((await page.evaluate(()=>window.posterText)).some(x=>x==='北京 · 故宫'));
  console.log('Landscape location pending, conflict, confirmation, album, counters, poster, and legacy data passed at '+width+' px');
 }finally{await page.close();if(child.exitCode===null){const exited=once(child,'exit');child.kill();await exited;}await fs.rm(dir,{recursive:true,force:true});}
}}finally{await browser.close();}
