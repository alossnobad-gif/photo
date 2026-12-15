import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {expect} from '@playwright/test';
import sharp from 'sharp';
const root=process.cwd();
const tmp=await mkdtemp(path.join(os.tmpdir(),'first-pond-ui-'));
const data=path.join(tmp,'.data');
await mkdir(path.join(data,'photos'),{recursive:true});
const {symlink}=await import('node:fs/promises');
await symlink(path.join(root,'dist'),path.join(tmp,'dist'),'dir');
const sample='/photos/aaaa-bbbb.png';
await sharp({create:{width:24,height:24,channels:3,background:'#637759'}}).png().toFile(path.join(data,sample));
const species=(id,name,category)=>({id,name,category,photo:sample,takenAt:'2026-10-01'});
const bird=species('bird','普通翠鸟','鸟类'),reed=species('reed','芦苇','植物'),fish=species('fish','鲫鱼','动物');
const pond={id:'pond',title:'测试池塘',tags:['湖泊'],photo:sample,takenAt:'2026-10-01'};
async function seed(rows=[],land=[]) {
  await Promise.all([writeFile(path.join(data,'collection.json'),JSON.stringify(rows)),writeFile(path.join(data,'landscapes.json'),JSON.stringify(land))]);
}
await seed();
const port=process.env.POND_TEST_PORT||'3821';
const url='http://127.0.0.1:'+port;
const server=spawn(process.execPath,[path.join(root,'server/index.js')],{cwd:tmp,env:{...process.env,PORT:port,NODE_ENV:'production'},stdio:['ignore','ignore','inherit']});
let browser;
try {
  let ok=false;
  for(let i=0;i<40;i++){try{if((await fetch(url+'/api/collection')).ok){ok=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}
  assert.equal(ok,true,'test server');
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  for (const width of [1440,390]){
    await seed();
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const enter=()=>page.getByRole('button',{name:'我的世界',exact:true}).click();
    const slot=id=>page.locator(`[data-slot="${id}"]`);
    await page.goto(url);
    await enter();
    await expect(slot('pond')).toHaveAttribute('data-unlocked','false');
    await expect(page.getByRole('button',{name:'暂停'})).toBeDisabled();
    await seed([bird,reed],[pond]);
    await page.getByRole('button',{name:'看图鉴收藏'}).click();
    await enter();
    await expect(slot('bird')).toHaveAttribute('data-unlocked','true');
    await expect(slot('fish')).toHaveAttribute('data-unlocked','false');
    await expect(page.getByText('翠鸟短暂停留，水里还没有鱼。')).toBeVisible();
    await seed([bird,reed,fish],[pond]);
    await page.getByRole('button',{name:'看风光足迹'}).click();
    await enter();
    await expect(slot('fish')).toHaveAttribute('data-unlocked','true');
    await expect.poll(()=>slot('fish').locator('img').evaluate(img=>img.complete && img.naturalWidth>0)).toBe(true);
    if(process.env.POND_SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.POND_SCREENSHOT_DIR,`pond-${width}.png`),fullPage:true,animations:'disabled'});
    await expect(page.locator('[data-phase="hunt"]')).toBeVisible({timeout:12000});
    await expect(page.getByText('翠鸟离开枝头，俯冲入水捕捉小鱼。')).toBeVisible();
    await page.getByRole('button',{name:'暂停'}).click();
    await page.reload();
    await enter();
    await expect(page.getByRole('button',{name:'继续'})).toBeEnabled();
    await page.getByRole('button',{name:'继续'}).click();
    await expect(page.getByRole('button',{name:'暂停'})).toBeEnabled();
    await page.getByRole('button',{name:'看图鉴收藏'}).click();
    await page.route('**/api/landscapes',r=>r.fulfill({status:503,json:{error:'isolated fixture error'}}));
    await enter();
    await expect(page.getByRole('alert').filter({hasText:'暂时无法核对图鉴'})).toBeVisible();
    await expect(slot('pond')).not.toHaveAttribute('data-unlocked','false');
    await page.unroute('**/api/landscapes');
    await page.getByRole('button',{name:'重试'}).click();
    await expect(slot('pond')).toHaveAttribute('data-unlocked','true');
    await seed([bird,reed],[pond]);
    await page.getByRole('button',{name:'看图鉴收藏'}).click();
    await enter();
    await expect(slot('fish')).toHaveAttribute('data-unlocked','false');
    await expect(slot('bird')).toHaveAttribute('data-unlocked','true');
    assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth))<=width,'no horizontal overflow');
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(`First Pond browser flows passed: ${width}px`);
  }
} finally {
  await browser?.close();
  server.kill();
  await rm(tmp,{recursive:true,force:true});
}
