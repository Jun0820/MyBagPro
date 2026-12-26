// Offline checks. Never request an affiliate URL.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { profiles } from './search-pages.mjs';
import { clubSearch, driverVariant, retailNotice } from '../src/lib/clubSearch.mjs';

const source=fs.readFileSync('src/utils/affiliate.ts','utf8').replaceAll('import.meta.env','({})');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
for(const hostname of ['mybagpro.jp','www.mybagpro.jp','golfid.jp','www.golfid.jp']){
  const golf=hostname.endsWith('golfid.jp');
  const ctx={exports:{},window:{location:{hostname}}};
  vm.runInNewContext(js,ctx);
  const {getAffiliateUrl,campaignUrl}=ctx.exports;
  const tag=golf?'golfidjp-22':'mybagprojp-22';
  assert.equal(new URL(campaignUrl('AMAZON')).searchParams.get('tag'),tag);
  for(const [brand,model,asin,store,yahoo] of [
    ['PING','G440 MAX','B0DT5RB5Z5','victoriagolf/108781680014',null],
    ['Srixon','ZXi LS','B0DGJWPR9D','golfplaza72/zxilsdr-diamanazxi50s','aprice/4907913414800'],
    ['Callaway','QUANTUM MAX FAST','B0GF1455KS','r-golf/6010861416','alpen-group/6010861416'],
  ]){
    const base={brand,model:model+' Driver',loft:'10.5°',category:'Driver',specLabel:'1W'};
    const lookup=ctx.exports.driverListing;
    for(const bad of [{loft:'9°'},{loft:''},{category:'Fairway Wood'},{brand:'other'},{model:model+' Prototype'},{specLabel:'3W'}])
      assert.equal(lookup({...base,...bad}),undefined);
    const item=lookup(base);
    if(golf){assert.equal(item,undefined);continue;}
    assert.equal(item.AMAZON,'https://www.amazon.co.jp/dp/'+asin+'?tag='+tag);
    const r=new URL(item.RAKUTEN);
    for(const param of ['pc','m'])assert.equal(r.searchParams.get(param),'https://item.rakuten.co.jp/'+store+'/');
    if(!yahoo){assert.equal(item.YAHOO,null);continue;}
    const y=new URL(item.YAHOO);
    assert.equal(y.searchParams.get('vc_url'),'https://store.shopping.yahoo.co.jp/'+yahoo+'.html');
    assert.equal(y.searchParams.get('sid'),'3789994');
    assert.equal(y.searchParams.get('pid'),'892759777');
  }
  let n=0;
  for (const {profile,bagItems} of profiles) for(const c of bagItems){
    const club={brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label};
    if(!club.model || club.category==='Wedge' || retailNotice(profile.slug,club)) continue;
    const search=clubSearch(profile.slug,club);
    const variant=search.params.search_trial==='category_20261217'?null:driverVariant(club);
    const brand=variant?.brand||club.brand||'',term=variant?.term||search.term;
    const query=(brand+' '+term).trim().replace(/\s+/g,' ');
    const [amazon,rakuten,yahoo]=['AMAZON','RAKUTEN','YAHOO'].map(id=>new URL(getAffiliateUrl(brand,term,id)));
    assert.equal(amazon.origin,'https://www.amazon.co.jp');
    assert.equal(amazon.searchParams.get('tag'),tag);
    assert.equal(amazon.searchParams.get('k'),query);
    assert.equal(rakuten.origin,'https://hb.afl.rakuten.co.jp');
    assert.equal(rakuten.searchParams.get('pc'),rakuten.searchParams.get('m'));
    assert.equal(decodeURIComponent(rakuten.searchParams.get('pc')),'https://search.rakuten.co.jp/search/mall/'+query);
    assert.equal(yahoo.origin,'https://ck.jp.ap.valuecommerce.com');
    assert.equal(yahoo.searchParams.get('sid'),golf?'3789995':'3789994');
    assert.equal(yahoo.searchParams.get('pid'),golf?'892759779':'892759777');
    const dest=new URL(yahoo.searchParams.get('vc_url'));
    assert.equal(dest.origin,'https://shopping.yahoo.co.jp');
    assert.equal(dest.searchParams.get('p'),query);
    n++;
  }
  assert.ok(n>0);
  console.log(hostname,n,'club queries, three shops verified');
}
