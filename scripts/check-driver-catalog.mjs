import assert from 'node:assert/strict';
import { profiles } from './search-pages.mjs';
import { driverKind,loftKey,flexKey,matchesDriver } from '../src/lib/driverCatalog.mjs';
const rows=profiles.flatMap(({profile:p,bagItems,sources})=>bagItems
  .filter(c=>c.category==='Driver' && c.model_name && sources.some(s=>s.source_url) && p.season_year)
  .map(c=>({name:p.display_name,model:c.model_name,year:String(p.season_year),
    shaft:[c.shaft_model,c.shaft_flex].join(' '),kind:driverKind(c.model_name,c.spec_label),
    loft:loftKey(c.loft_label),flex:flexKey(c.shaft_flex)})));
const count=(filters)=>rows.filter(row=>matchesDriver(row,{query:'',...filters})).length;
assert.equal(driverKind('r7 Mini Driver','1W'),'ミニ');
assert.equal(driverKind('ミニドライバー','1W'),'ミニ');
assert.equal(driverKind('Qi4D','Mini'),'ミニ');
assert.equal(loftKey('9 degrees'),loftKey('９度'));
assert.notEqual(loftKey('9°+'),loftKey('9°'));
assert.notEqual(loftKey('9°→8°'),loftKey('9°'));
assert.equal(flexKey('硬さR'),'R');
assert.ok(count({query:'Qi4D'})>0);
assert.equal(count({query:'Ｑｉ－４Ｄ'}),count({query:'Qi4D'}));
assert.equal(count({query:'トリプルダイヤモンド'}),count({query:'◆◆◆'}));
assert.equal(count({query:'Triple Diamond'}),count({query:'◆◆◆'}));
assert.equal(count({query:'Qi4D',loft:'9°'}),rows.filter(r=>/qi4d/i.test(r.model)&&r.loft==='9°').length);
assert.equal(count({flex:'S'}),rows.filter(r=>r.flex==='S').length);
for(const f of [{},{kind:'ミニ'},{query:'Qi4D',loft:'9°'},{query:'Qi4D',kind:'ミニ'},{flex:'S'}]) console.log(f,count(f));
