import {strict as assert} from 'node:assert';
import {build} from 'esbuild';
const built=await build({stdin:{contents:`
  export * from './src/lib/trialPlan';
  export * from './src/types/golf';
  export * from './src/data/golfBalls';
  export * from './src/lib/data';
  export * from './src/utils/affiliate';
  export * from './src/lib/diagnosisCandidates';
`,resolveDir:process.cwd()},define:{'import.meta.env':'{}'},bundle:true,format:'esm',write:false});
const {driverPlan,buildFallbackClubDiagnosis,calculateDiagnosis,getAffiliateUrl,getBrands,INITIAL_PROFILE,TargetCategory,DiagnosisMode,MissType}=await import('data:text/javascript;base64,'+Buffer.from(built.outputFiles[0].contents).toString('base64'));
const profile={...INITIAL_PROFILE,targetCategory:TargetCategory.DRIVER,brandPreferenceMode:'strict',preferredBrands:['Ping'],missTendencies:[MissType.SLICE]};
const plan=buildFallbackClubDiagnosis(profile);
assert.ok(plan.rankings[0].modelName.includes('SFT'));
assert.ok(plan.rankings.every(item=>item.brand==='Ping' && !item.shafts && !item.loft && !item.matchPercentage));
assert.equal(driverPlan({...profile,preferredBrands:['missing']}).rankings.length,0);
assert.equal(driverPlan({...profile,diagnosisMode:DiagnosisMode.SHAFT_ONLY}).rankings.length,0);
const unique=new Set();
for(const brand of getBrands('DRIVER')) for (const headSpeed of [39,42,50]) for(const miss of Object.values(MissType)){
  const data=driverPlan({...profile,preferredBrands:[brand],headSpeed,missTendencies:[miss]});
  for(const r of data.rankings){
    assert.equal(r.brand,brand);
    assert.doesNotMatch(r.modelName,/mini|ミニ|^ZXi[57]$|FW|フェアウェイ/i);
    unique.add(r.brand+' '+r.modelName);
  }
}
const ball={mode:'lite',headSpeed:42,priority:['spin'],approachStyle:'spin',ballHardness:80};
const result=calculateDiagnosis(ball);
for(let i=0;i<100;i++) assert.deepEqual(calculateDiagnosis({...ball,useMyBag:i%2===0}),result);
assert.ok(result.reasons.some(r=>r.includes('スピン')));
assert.notEqual(result.ball.name,calculateDiagnosis({...ball,headSpeed:52,priority:['distance'],approachStyle:'running'}).ball.name);
for(const speed of [37,40,43.5,44,47,49.5,50,56]){
  const r=calculateDiagnosis({...ball,headSpeed:speed});
  if(r.softAlternative)assert.ok(r.softAlternative.radar.feel>r.ball.radar.feel);
  if(r.hardAlternative)assert.ok(r.hardAlternative.radar.feel<r.ball.radar.feel);
}
for(const term of ['G440 MAX ドライバー','Pro V1x ゴルフボール']) for(const id of ['YAHOO','AMAZON','RAKUTEN']){
  const u=getAffiliateUrl('Brand',term,id);
  assert.ok(decodeURIComponent(decodeURIComponent(u)).includes('Brand '+term));
}
console.log('PASS',unique.size,'driver candidates, strict brands, shaft only, 100 repeat ball trials, feel alternatives and 3 retailers');
console.log([39,45,52].map(headSpeed=>driverPlan({...INITIAL_PROFILE,headSpeed}).rankings.map(r=>r.brand+' '+r.modelName)));
