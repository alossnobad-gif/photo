import {wetland} from './ecology.js'
import {examples} from '../data.js'
export function candidate(value){
 const name=value.trim().replace(/\.[a-z0-9]{2,5}$/i,'')
 if(/^(普通)?翠鸟$|^common kingfisher$|^kingfisher$|^alcedo atthis$/i.test(name))return examples[0]
 const local=wetland.find(row=>row.aliases.includes(name.toLowerCase()))
 if(local)return local
 if(/白鹭|little egret/i.test(name))return examples[1]
 return examples.find(row=>row.name===name||row.latin.toLowerCase()===name.toLowerCase())
}
export function suggest(filename){
 if(/翠鸟|kingfisher|alcedo atthis/i.test(filename))return examples[0].name
 const local=wetland.find(row=>row.aliases.some(a=>a.length>1&&filename.toLowerCase().includes(a)))
 return local?.name||examples.find(row=>filename.includes(row.name))?.name||(/鱼/.test(filename)?'小鱼':filename)
}
export function accession(job){
 const land=job.kind==='landscape',match=!land&&candidate(job.name)
 return {...job,land,name:match?.name||job.name,category:match?.category||job.category||'动物',
 latin:match?.latin||(job.latin==='LOCAL PHOTO'?'待核实':job.latin),
 habitat:match?.habitat||job.habitat||'',rarity:match?.rarity||job.rarity||'常见',
 description:match?.description||job.description||'本地导入，资料待核实。',
 confirmedAt:Date.now(),resident:match===examples[0]?'kingfisher':match===examples[1]?'egret':match?.resident||null}
}
