import assert from 'node:assert/strict';
import {usageRanking} from '../src/lib/usageRanking.mjs';
import {profiles} from './search-pages.mjs';
const sample=profiles.map(({profile:p,bagItems,sources})=>({
  slug:p.slug, category:p.category,seasonYear:p.season_year,type:p.profile_type==='tour_pro'?'Tour Pro':'',
  sources:sources.map(s=>({url:s.source_url})),ball:p.ball_name,
  clubs:bagItems.map(c=>({...c,model:c.model_name,shaftModel:c.shaft_model,shaftBrand:c.shaft_brand,shaftFlex:c.shaft_flex,specLabel:c.spec_label}))
}));
for(const k of ['Driver','Fairway Wood','Utility','Iron','Wedge','Putter','Shaft','Ball']){
  const {rows,count,total}=usageRanking(sample,k);
  assert.ok(count<=total && rows.length);
  for(const [,players] of rows){
    assert.ok(players.length>=2 && players.length<=count);
    assert.equal(new Set(players.map(p=>p.slug)).size,players.length);
  }
  console.log(k,count,total,rows[0][0],rows[0][1].length);
}
const club={category:'Iron',brand:'PING',model:'i230'};
const a={seasonYear:2026,type:'Tour Pro',slug:'a',sources:[{url:'https://example.com'}],clubs:[club,club]};
const group=[a,a,{...a,slug:'b'},{...a,slug:'c',sources:[]},{...a,slug:'d',seasonYear:2025}];
assert.equal(usageRanking(group,'Iron').rows[0][1].length,2);
