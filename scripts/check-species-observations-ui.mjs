// Build first. Runs desktop/mobile paths against isolated real HTTP endpoints.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as sleep} from 'node:timers/promises';
import sharp from 'sharp';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const base='http://127.0.0.1:'+(process.env.TEST_PORT||3376);
try{
 for(const width of [1440,390]){
  const dir=await fs.mkdtemp('/tmp/observation-ui-'),project=process.cwd(),data=path.join(dir,'.data');
  await fs.symlink(path.join(project,'dist'),path.join(dir,'dist'));
  await fs.mkdir(path.join(data,'photos'),{recursive:true});
  for(const [file,color] of [['aaa','#668855'],['bbb','#557788'],['ccc','#aa8866']]){
   await sharp({create:{width:360,height:460,channels:3,background:color}}).jpeg().toFile(path.join(data,'photos',file+'.jpeg'));
  }
  const original={id:'original',key:'ardea cinerea',name:'苍鹭',latin:'Ardea cinerea',category:'鸟类',photo:'/photos/aaa.jpeg',discovered:'2020-01-02T00:00:00.000Z',takenAt:'2020-01-01',note:'物种原有备注',protection:'地方重点保护',protectionMethod:'manual-verified'};
  await fs.writeFile(path.join(data,'collection.json'),JSON.stringify([original]));
  await fs.writeFile(path.join(data,'recognition-queue.json'),JSON.stringify([{id:'review',kind:'species',status:'review',photo:'/photos/bbb.jpeg',fields:{takenAt:'2023-02-06'},result:{name:original.name,latin:original.latin,category:'鸟类',confidence:.95,uncertain:false},error:'该物种已在图鉴中，请确认是否替换照片'}]));
  const child=spawn(process.execPath,[path.join(project,'server/index.js')],{cwd:dir,env:{...process.env,PORT:new URL(base).port,NODE_ENV:'production',DASHSCOPE_API_KEY:''},stdio:'ignore'});
  const exit=once(child,'exit');
  let page;
  try{
   for(let i=0;i<100;i++){try{if((await fetch(base+'/api/status')).ok)break;}catch{}await sleep(25);}
   page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(e));
   await page.goto(base);
   await page.getByRole('button',{name:/^识别队列/}).click();
   await page.getByRole('button',{name:'查看并确认',exact:true}).click();
   const review=page.getByRole('dialog',{name:'选择图鉴照片'});
   await review.getByLabel('观察地点').fill('沙河水库');
   await review.getByLabel('本次观察备注').fill('在水边停留');
   await review.getByRole('button',{name:'添加为观察记录'}).click();
   await review.waitFor({state:'hidden'});
   await page.getByRole('button',{name:'已入库',exact:true}).click();
   await page.getByRole('button',{name:'查看已入库物种'}).click();
   const detail=page.getByRole('dialog',{name:'苍鹭'});
   await detail.getByText('沙河水库').waitFor();
   await detail.getByText('在水边停留').waitFor();
   await detail.getByText('物种原有备注').waitFor();
   await detail.getByRole('button',{name:'添加观察记录'}).click();
   await detail.getByLabel('上传观察照片').setInputFiles(path.join(data,'photos','ccc.jpeg'));
   await detail.getByLabel('观察日期').fill('2025-07-01');
   await detail.getByLabel('观察地点').fill('潮白河');
   await detail.getByLabel('本次观察备注').fill('日落又见');
   await detail.getByRole('button',{name:'保存观察记录'}).click();
   await detail.getByText('观察记录 · 2').waitFor();await detail.getByText('潮白河').waitFor();
   const items=await (await fetch(base+'/api/collection')).json();
   assert.equal(items.length,1);assert.equal(items[0].photo,original.photo);assert.equal(items[0].observations.length,2);
   assert.equal(items[0].observations[0].takenAt,'2025-07-01');
   assert.equal(items[0].note,original.note);
   assert.equal(errors.length,0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
   console.log('Species review and detail append passed at '+width);
  }finally{
   await page?.close();child.kill();await exit;await fs.rm(dir,{recursive:true,force:true});
  }
 }
}finally{await browser.close();}
