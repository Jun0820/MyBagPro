import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {profiles} from './search-pages.mjs';

const bundle = await build({entryPoints:['src/lib/playerSearch.ts'], bundle:true, write:false, format:'esm'});
const {findPlayer,indexPlayer} = await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const entries = profiles.map(({profile:p,bagItems})=>indexPlayer({
  name:p.display_name, kanaName:p.kana_name, slug:p.slug, seasonYear:p.season_year, ball:p.ball_name,
  clubs:bagItems.map(c=>({category:c.category, specLabel:c.spec_label, brand:c.brand, model:c.model_name, shaftModel:c.shaft_model}))
}));
for (const entry of entries) {
  assert.equal(findPlayer(entry,entry.setting.name).rank,0);
  for(const q of ['UT','ユーティリティ','Hybrid']) {
    const expected=entry.setting.clubs.find(c=>['Utility','Hybrid'].includes(c.category));
    assert.equal(findPlayer(entry,q)?.match,expected,entry.setting.slug);
  }
}
const sample=indexPlayer({name:'試験',slug:'test',ball:'PRO(プロ)V1x',clubs:[
  {category:'Driver',model:'G440 MAX',specLabel:'1W'},
  {category:'Fairway Wood',model:'G430',specLabel:'7W'},
  {category:'Putter',model:'Tour Putter'},
  {category:'Hybrid',model:'G440',specLabel:'4H'}
]});
assert.equal(findPlayer(sample,'G440 7W'),null);
assert.equal(findPlayer(sample,'Ｇ４３０ ７Ｗ').match.specLabel,'7W');
assert.equal(findPlayer(sample,'G440 4UT').match.specLabel,'4H');
assert.equal(findPlayer(sample,'Pro V1x').ballMatch,true);
assert.equal(findPlayer(sample,'G430 ドライバー'),null);
console.log(entries.length,'names and UT categories checked; G440 7W:',entries.filter(e=>findPlayer(e,'G440 7W')).length);

const shafts=indexPlayer({name:'テスト',slug:'shaft-test',clubs:[
  {category:'Iron',specLabel:'7I',model:'Rors Proto',shaftModel:'Project X',shaftFlex:'7.0'},
  {category:'Driver',specLabel:'1W',model:'Other',shaftModel:'Project X 60',shaftFlex:'X'}
]});
for(const q of ['Project X','PROJECT X 7.0','プロジェクトＸ','Project X 7I'])
  assert.equal(findPlayer(shafts,q)?.match?.specLabel,'7I',q);
assert.equal(findPlayer(shafts,'Project X 6.0'),null);
