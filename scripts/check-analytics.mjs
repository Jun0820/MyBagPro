import {playerSeo} from '../src/lib/profileHighlights.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function loadAnalytics(host, env = {}) {
  const calls = [], scripts = [];
  const location = new URL(`https://${host}/pros/test?utm_source=newsletter&code=secret#access_token=secret`);
  const window = { location, dataLayer: [], gtag: (...args) => calls.push(args) };
  const context = { window, URL, Date, exports: {}, document: {
    createElement: () => ({}), head: { appendChild: s => scripts.push(s) },
  } };
  const source = fs.readFileSync('src/lib/analytics.ts', 'utf8').replaceAll('import.meta.env', JSON.stringify({VITE_GA_MEASUREMENT_ID: 'G-TEST', DEV: false, ...env}));
  vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}}).outputText, context);
  return { api: context.exports, calls, scripts, window };
}

for (const [host, brand] of [['www.mybagpro.jp','mybagpro'],['mybagpro.jp','mybagpro'],['golfid.jp','golfid'],['www.golfid.jp','golfid']]) {
  const { api, calls, scripts, window } = loadAnalytics(host);
  api.initAnalytics(); api.initAnalytics();
  assert.equal(scripts.length, 1);
  assert.equal(calls.filter(x => x[0] === 'config').length, 1);
  assert.equal(calls.find(x => x[0] === 'config')[2].send_page_view, false);
  api.trackPageView('/pros/test','Selected player','route-a');
  api.trackPageView('/pros/test','Repeated effect','route-a');
  assert.equal(calls.filter(x => x[1] === 'page_view').length, 1);
  window.location = new URL(`https://${host}/articles/example`);
  api.trackPageView('/articles/example','Article','route-b');
  window.location = new URL(`https://${host}/pros/test`);
  api.trackPageView('/pros/test','Selected player','route-a');
  assert.equal(calls.filter(x => x[1] === 'page_view').length, 3, 'Back navigation is a new visit');
  api.trackEvent('click_affiliate_shop',{shop_id:'RAKUTEN',source_page:'pro_setting_detail'});
  const event = calls.at(-1)[2];
  assert.equal(event.site_brand,brand); assert.equal(event.shop_id,'RAKUTEN');
  assert.equal(event.site_hostname,host); assert.equal(event.page_path,'/pros/test');
  for (const call of calls.filter(x => x[2])) {
    assert.equal(call[2].debug_mode,undefined);
    assert.ok(!call[2].page_location.includes('secret'));
  }
  assert.ok(calls.find(x => x[0] === 'config')[2].page_location.includes('utm_source=newsletter'));
}
for (const host of ['localhost','test.vercel.app','mybagpro.jp.example.com']) {
  const {api,calls,scripts} = loadAnalytics(host); api.initAnalytics(); api.trackPageView('/','Test'); api.trackEvent('test');
  assert.equal(calls.length,0); assert.equal(scripts.length,0);
}
const empty = loadAnalytics('mybagpro.jp',{VITE_GA_MEASUREMENT_ID:''}); empty.api.initAnalytics(); assert.equal(empty.calls.length,0);
const debug = loadAnalytics('localhost',{DEV:true,VITE_GA_DEBUG:'true'}); debug.api.initAnalytics(); assert.equal(debug.calls.at(-1)[2].debug_mode,true);

// Run SeoManager's effects with controlled content requests to catch stale-route
// events, failure fallback, slow responses, and title timing without network calls.
async function seoFixture(path, fetchContent) {
  const effects=[], sends=[], timers=new Map(); let timerId=0;
  const document={title:''};
  const location={pathname:path,key:'navigation-1'};
  const context={exports:{}, document, window:{setTimeout: fn=>{timers.set(++timerId,fn);return timerId;},clearTimeout:id=>timers.delete(id)}, require:id=>({
    '../lib/profileHighlights.mjs':{playerSeo},
    '../lib/driverCatalog.mjs':{catalogDescription:'Drivers'},
    '../lib/driverGuides.mjs':{driverGuides:[]},
    '../data/qi4d-buy.json':{default:{path:'/clubs/drivers/qi4d-buy'}},
    react:{useEffect:fn=>effects.push(fn)},
    'react-router-dom':{useLocation:()=>location},
    '../config/brand':{getBrandConfig:()=>({name:'MyBagPro',mainCopy:'Home',description:'Description'})},
    '../lib/analytics':{initAnalytics:()=>{},trackPageView:(...args)=>sends.push(args)},
    '../lib/seo':{getSeoPath:p=>p,applySeo:seo=>{document.title=seo.title+' | MyBagPro';}},
    '../lib/articles':{fetchPublishedArticleBySlug:fetchContent},
    '../lib/contentProfiles':{fetchPublishedSettingProfileBySlug:fetchContent},
  })[id]};
  const source=fs.readFileSync('src/components/SeoManager.tsx','utf8').replaceAll('import.meta.env','{}');
  vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,context);
  context.exports.SeoManager();
  const cleanup=effects[1]();
  const flush=async()=>{for(let i=0;i<10;i++) await Promise.resolve();};
  return {sends,cleanup,timers,flush};
}
const article=await seoFixture('/articles/example',async()=>({title:'Actual article',excerpt:'Description'})); await article.flush();
assert.equal(article.sends.length,1); assert.equal(article.sends[0][1],'Actual article | MyBagPro');
const player=await seoFixture('/pros/example',async()=>({name:'選手',slug:'example',seasonYear:2026,summary:'テスト',clubs:[{category:'Driver',model:'G440 MAX',brand:'PING',specLabel:'1W'}]}));
await player.flush();
assert.equal(player.sends.length,1);
assert.equal(player.sends[0][1],'選手 クラブセッティング 2026年｜1WはPING G440 MAX | MyBagPro');
const failed=await seoFixture('/pros/example',async()=>{throw Error('offline')}); await failed.flush(); assert.equal(failed.sends.length,1);
let resolve;
const stale=await seoFixture('/articles/old',()=>new Promise(r=>{resolve=r})); stale.cleanup(); resolve({title:'Old article'}); await stale.flush(); assert.equal(stale.sends.length,0); assert.equal(stale.timers.size,0);
console.log('PASS: hostname separation, one manual pageview, back navigation, shop attribution, preview exclusion, production debug off, URL sanitization, dynamic title, failure fallback, stale route cancellation.');

// Simulated clicks only: no network requests or navigation.
for (const [host, expected] of [['www.mybagpro.jp','mybagprojp-22'],['mybagpro.jp','mybagprojp-22'],
  ['www.golfid.jp','golfidjp-22'],['golfid.jp','golfidjp-22']]) {
  const {api,calls}=loadAnalytics(host);
  const base='https://www.amazon.co.jp/s?k=private-query';
  for(const [href,status] of [
    [base+'&tag='+expected,'match'],[base,'missing'],[base+'&tag=','missing'],
    [base+'&tag=funrecipe02-22','legacy'],[base+'&tag=unexpected-value','mismatch'],
    [base+'&tag='+expected+'&tag='+expected,'duplicate'],
    [base.replace('co.jp','co.jp.example.org')+'&tag='+expected,'invalid'],['bad-url','invalid']
  ]){
    calls.length=0;
    api.trackShopLink({href},{shop_id:'AMAZON',source_page:'test'});
    const breakdown=status==='match' && expected==='mybagprojp-22'?['amazon_out_search']:[];
    assert.deepEqual(calls.map(c=>c[1]),['click_affiliate_shop',...breakdown,'amazon_tag_'+status]);
    assert.equal(calls[0][2].amazon_tag_status,status);
    assert.doesNotMatch(JSON.stringify(calls),/private-query|unexpected-value|amazon\.co\.jp/);
  }
  calls.length=0;
  api.trackShopLink({href:'https://www.amazon.co.jp/dp/B0DKMX1NWX?tag='+expected},{shop_id:'AMAZON'});
  assert.equal(calls.filter(c=>c[1]==='amazon_out_product').length,expected==='mybagprojp-22'?1:0);
  assert.equal(calls.filter(c=>c[1]==='click_affiliate_shop').length,1);
  assert.doesNotMatch(JSON.stringify(calls),/B0DKMX1NWX/);
  calls.length=0;
  api.trackShopLink({href:'https://example.org/'},{shop_id:'YAHOO'});
  assert.deepEqual(calls.map(c=>c[1]),['click_affiliate_shop']);
}
console.log('PASS: Amazon link status on four hosts, single shop click, no URL disclosure');
