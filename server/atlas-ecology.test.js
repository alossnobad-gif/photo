import test from 'node:test'
import assert from 'node:assert/strict'
import {recordsByKind, ecosystem, available, habitats} from '../src/pond/ecology.js'
import {accession} from '../src/pond/recognition.js'
import {examples} from '../src/data.js'

const record=name=>({...accession({name,kind:'species'}),confirmedAt:1000})
test('gallery examples, pending photos and landscapes do not supply food',()=>{
 const seen=recordsByKind([...examples,{name:'小鱼',resident:'fish'},accession({name:'鱼',kind:'landscape'})])
 assert.deepEqual(seen,{})
 assert.deepEqual(habitats.map(h=>available(h,seen)),[true,false,false])
 const state=ecosystem(seen,99000)
 assert.equal(state.phase,0)
 assert.equal(state.fish,0)
 assert.equal(state.chick,false)
})
test('independent habitat routes and fish predation',()=>{
 const seen=recordsByKind(['鲫鱼','蜻蜓'].map(record))
 assert.deepEqual(habitats.map(h=>available(h,seen)),[true,false,true])
 assert.equal(ecosystem(seen,1000).fish,4)
 assert.equal(ecosystem(seen,9600).fish,3)
 seen.egret=record('白鹭')
 assert.equal(ecosystem(seen,15000).fish,2)
 const plants=recordsByKind(['荷花','芦苇'].map(record))
 assert.deepEqual(habitats.map(h=>available(h,plants)),[true,true,false])
 assert.equal(ecosystem({...seen,...plants},9600).capacity,9)
})
test('breeding waits 48 seconds from last prerequisite and survives restore',()=>{
 const seen=recordsByKind(['小鱼','芦苇'].map(record))
 assert.equal(ecosystem(seen,100000).chick,false)
 seen.kingfisher={...record('翠鸟'),confirmedAt:10000}
 assert.equal(ecosystem(seen,57999).chick,false)
 assert.equal(ecosystem(JSON.parse(JSON.stringify(seen)),58000).chick,true)
})
