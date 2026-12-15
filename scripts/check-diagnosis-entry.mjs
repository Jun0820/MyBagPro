import assert from 'node:assert/strict';
import {build} from 'esbuild';
const bundle=await build({entryPoints:['src/lib/diagnosisEntry.ts'],format:'esm',write:false,bundle:true});
const {diagnosisDestination,diagnosisPaths,hasDiagnosisPreview}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
for(const path of ['/diagnosis',...Object.values(diagnosisPaths)]) {
  assert.equal(hasDiagnosisPreview(path),true);
  assert.equal(diagnosisDestination(path+'?auth=register&next=diagnosis&returnTo=/mypage'),path);
}
for(const path of ['/mypage','/diagnosis/iron','/result/driver','https://example.org','//example.org']) {
  assert.equal(hasDiagnosisPreview(path),false);
  assert.equal(diagnosisDestination(path),'/diagnosis');
}
assert.equal(diagnosisDestination('/diagnosis/driver?source=compare&profileSlug=abc&auth=login'),'/diagnosis/driver?source=compare&profileSlug=abc');
console.log('PASS: diagnosis entry, comparison context, return paths and auth parameter cleanup');
