import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { transform } from 'esbuild';

// Exercise the actual handler with synthetic data, no network or real browser storage.
const source=readFileSync('src/context/DiagnosisContext.tsx','utf8');
const handler=source.slice(source.indexOf('const runDiagnosis ='),source.indexOf('const resetDiagnosis ='));
const {code}=await transform(handler+'\nrunDiagnosis;', {loader:'ts'});
const noop=()=>{};
for(const isLoggedIn of [false,true]) for(const mode of ['driver','ball','failure']){
  const events=[],writes=[],users=[],results=[];
  const profile={targetCategory:'Driver',name:'privacy-fixture',headSpeed:43,hasMeasurementData:true};
  const run=runInNewContext(code,{
    profile,user:{isLoggedIn,email:'test@example.invalid',history:[]},
    console:{error:noop},TargetCategory:{BALL:'Ball'},
    setIsAnalyzing:noop,setDiagnosisError:noop,setResultData:x=>results.push(x),
    setUser:x=>users.push(x),localStorage:{setItem:k=>writes.push(k)},
    trackEvent:(name,params)=>events.push([name,params]),
    translateDiagnosisError:()=> 'privacy-fixture',
    generateFittingDiagnosis:async()=>{if(mode==='failure') throw Error('test@example.invalid');return {result:{type:'Driver'}}}
  });
  const ok=await run(mode==='ball'?{profile:{...profile,targetCategory:'Ball'},ball:{name:'fixture'}}:undefined);
  assert.equal(ok,mode!=='failure');
  assert.deepEqual(writes,ok?['mybagpro_result_data']:[]);
  assert.equal(results.length,Number(ok));
  assert.equal(users.length,Number(ok&&isLoggedIn));
  if(users.length) assert.equal(users[0].history[0].result,results[0].result);
  assert.deepEqual(events.map(([name])=>name),['diagnosis_submit',ok?'diagnosis_success':'diagnosis_error']);
  assert.doesNotMatch(JSON.stringify(events),/privacy-fixture|example.invalid|head_speed|measurement_data|error_message|translated_error/);
}
const forbidden=/script\.google\.com\/macros|mybagpro_customer_data_backup|sendToGoogleSheets|VITE_GOOGLE_APPS_SCRIPT_URL/;
assert.doesNotMatch(source,forbidden);
if(process.argv.includes('--dist')){
  for(const f of readdirSync('dist/assets').filter(f=>f.endsWith('.js')))
    assert.ok(!forbidden.test(readFileSync('dist/assets/'+f,'utf8')),f);
}
console.log('PASS diagnosis privacy, results and history, guest/member × driver/ball/failure');
