import test from 'node:test';import assert from 'node:assert/strict';import {speciesPinyin} from '../src/species-pinyin.js';
test('species pronunciation covers rare birds, extended characters and species-specific polyphony with tone marks',()=>{
 for(const [name,expected] of [['苍鹭','cāng lù'],['凤头鸊鷉','fèng tóu pì tī'],['䴙䴘','pì tī'],['白头鹎','bái tóu bēi'],['红胁蓝尾鸲','hóng xié lán wěi qú'],['黄鹡鸰','huáng jí líng'],['鸻','héng'],['鹨','liù'],['鹪鹩','jiāo liáo'],['重楼','chóng lóu'],['长尾山雀','cháng wěi shān què'],['冠鱼狗','guān yú gǒu']])assert.equal(speciesPinyin(name),expected,name);
 assert.equal(speciesPinyin('  苍鹭  '),'cāng lù');for(const name of [null,undefined,'','Ardea cinerea'])assert.equal(speciesPinyin(name),'');
});
