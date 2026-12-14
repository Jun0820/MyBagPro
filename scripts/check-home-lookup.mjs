import { strict as assert } from 'node:assert';
import { profiles } from './search-pages.mjs';
import { nameLookup } from '../src/lib/nameLookup.mjs';
const names=profiles.map(({profile:p})=>[p.slug,p.display_name,p.kana_name||'']);
const lookup=nameLookup(names);
for (const [slug,name,kana] of names) {
  for (const key of [name,kana,slug].filter(Boolean)) {
    const {matches,direct}=lookup(key);
    assert.ok(matches.some(m=>m.slug===slug),key);
    if (direct) assert.equal(direct.slug,slug);
  }
}
for (const q of ['渋野 日向子','しぶのひなこ','ｼﾌﾞﾉ ﾋﾅｺ','Ｈｉｎａｋｏ Ｓｈｉｂｕｎｏ']) assert.equal(lookup(q).direct?.slug,'hinako-shibuno');
for (const q of ['','・','原','G440','7W']) assert.equal(lookup(q).direct,undefined);
assert.ok(lookup('原').matches.length>1);
assert.equal(nameLookup([['a','東','ヒガシ'],['b','東','アズマ']])('東').direct,undefined);
console.log(names.length,'public names verified',names.filter(([,name])=>lookup(name).direct).length,'unique full names');
