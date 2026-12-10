import test from 'node:test';
import assert from 'node:assert/strict';
import {planLandscapeCandidate} from '../src/landscape-candidate.js';

test('pending landscape candidates preserve compatible explicit fields and never silently mix places',()=>{
 assert.deepEqual(planLandscapeCandidate({}, {city:'北京',location:'故宫'}),
  {conflict:false,fields:{province:'北京',city:'北京',location:'故宫'}});
 assert.deepEqual(planLandscapeCandidate({city:'北京市'}, {city:'北京',location:'故宫'}),
  {conflict:false,fields:{province:'北京',city:'北京市',location:'故宫'}});
 assert.deepEqual(planLandscapeCandidate({city:'上海',location:'旧地点'}, {city:'北京'}),
  {conflict:true,fields:{province:'北京',city:'北京',location:''}});
 assert.deepEqual(planLandscapeCandidate({city:'上海'}, {location:'故宫'}),
  {conflict:true,fields:{province:'',city:'',location:'故宫'}});
 assert.deepEqual(planLandscapeCandidate({city:'上海',location:'旧地点'}, {city:'上海',location:'新地点'}),
  {conflict:true,fields:{province:'上海',city:'上海',location:'新地点'}});
});
