import assert from 'node:assert/strict'
import test from 'node:test'
import {accession,suggest} from '../src/pond/recognition.js'

test('local kingfisher recommendations keep original and edited media distinct',()=>{
 const name=suggest('2026_翠鸟-02.jpg')
 const record=accession({name,id:'other',kind:'species',src:'edit',original:'camera'})
 assert.equal(record.name,'普通翠鸟')
 assert.equal(record.category,'鸟类')
 assert.equal(record.latin,'Alcedo atthis')
 assert.ok(record.habitat&&record.description)
 assert.equal(record.resident,'kingfisher')
 assert.deepEqual([record.id,record.src,record.original],['other','edit','camera'])
})
test('two observations of a single species have independent identities',()=>{
 const ids=['photo1','photo2']
 const rows=ids.map(id=>accession({id,name:'翠鸟',kind:'species'}))
 assert.deepEqual(rows.map(r=>r.id),ids)
 assert.ok(rows.every(r=>r.resident==='kingfisher'))
})
test('landscapes do not spawn birds and egrets are distinct from kingfishers',()=>{
 assert.equal(accession({kind:'landscape',name:'翠鸟'}).resident,null)
 assert.equal(accession({kind:'species',name:'DSC_0112.jpg'}).resident,null)
 assert.equal(accession({kind:'species',name:'白鹭'}).resident,'egret')
})
