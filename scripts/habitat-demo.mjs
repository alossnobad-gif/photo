// Run from the project root. The single-file demo uses only public assets
// and a read-only local adapter for the original management tools.
import fs from 'node:fs'
import {dirname} from 'node:path'
import {build} from 'esbuild'
import {examples} from '../src/data.js'

const output = process.argv[2] || 'dist/habitat.html'
const font = 'mashanzheng-subset.ttf'
const result = await build({
  entryPoints: ['src/main.jsx'],
  bundle: true,
  minify: true,
  write: false,
  outdir: 'dist',
  external: ['/' + font]
})
const get = ext => result.outputFiles.find(x => x.path.endsWith(ext)).text
const embed = (file, type='image/webp') =>
  'data:' + type + ';base64,' + fs.readFileSync('public/' + file).toString('base64')
const assets = {
  __plumes: {alcedo:embed("alcedo.webp"), remiges:embed("remiges.webp")},
  __regions: [0, 1, 2].map(i => embed('region-' + i + '.webp')),
  __gravel: embed('gravel.webp'),
  __bank: embed('bank.webp'),
  __wetland: Object.fromEntries(['fish', 'reed', 'lotus', 'dragonfly'].map(
    (kind, i) => [kind, embed('wet-' + i + '.webp')]
  )),
  __atlasScenery: embed('vistas.webp'),
  __atlasDemo: examples.map(row => ({...row, photo: embed(row.photo, 'image/jpeg')}))
}

function useLocalData(){
  const realFetch = window.fetch.bind(window)
  window.fetch = async (path, opts={}) => {
    const url = String(path)
    if (url.startsWith('blob:') || url.startsWith('https://api.open-meteo.com/')) {
      return realFetch(path, opts)
    }
    if ((opts.method || 'GET') !== 'GET') {
      return Response.json({error:'离线演示不支持保存，请使用完整系统'}, {status:403})
    }
    const records = window.__atlasDemo
    const state = window.__atlasState || {collection:records, files:records, places:[]}
    switch (url.split('?')[0]) {
      case '/api/collection': return Response.json(state.collection)
      case '/api/landscapes': return Response.json(state.places.map(
        v => ({...v, title:v.name, photo:v.src})
      ))
      case '/api/baidu/import-jobs': return Response.json({jobs:[]})
      case '/api/library':
        return Response.json({
          items: state.files.map(row => ({
            ...row, name:row.name+'.jpg', thumbnail:row.src||row.photo,
            url:row.src||row.photo, created:row.discovered
          })),
          maxMegabytes:150, rawExtensions:[]
        })
      case '/api/status':
      case '/api/settings': return Response.json({recognition:false, provider:'离线演示'})
      default: return Response.json([])
    }
  }
}

const license = fs.readFileSync('public/mashanzheng-license.txt', 'utf8')
const css = get('.css').replaceAll('/' + font, embed(font, 'font/ttf'))
const js = 'Object.assign(window,' + JSON.stringify(assets) + ');(' + useLocalData + ')();' + get('.js')
fs.mkdirSync(dirname(output), {recursive:true})
fs.writeFileSync(output, `<!doctype html><html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>万物生境 · 本地模拟</title>
<!-- ${license} -->
<style>${css}</style><body><div id="root"></div>
<script>${js.replaceAll('</script','<\\/script')}</script></body></html>`)
