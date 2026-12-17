import { clubLabel, guideShaft } from '../src/lib/equipmentDisplay.mjs';
import buy from '../src/data/qi4d-buy.json' with {type:'json'};
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {site,golf,pages,golfPages,profiles,articles} from './search-pages.mjs';
import {esc,articleBody} from './search-content.mjs';

const read = file => fs.readFileSync('dist/'+file,'utf8');
const index = read('mybagpro-pros.html');
const news = read('mybagpro-articles.html');
const drivers = read('mybagpro-drivers.html');
const catalog = JSON.parse(read('driver-records.json'));
assert.ok(drivers.includes('href="/driver-records.json"'));
assert.equal(catalog.length,(drivers.match(/年）<\/a>/g)||[]).length);
for (const row of catalog) {
  assert.deepEqual(Object.keys(row).sort(),['brand','flex','kind','loft','model','name','shaft','slug','title','year']);
  assert.ok(drivers.includes('/pros/'+row.slug+'"') && drivers.includes(esc(row.model)));
}
for (const [base, paths, file] of [[site,pages,'sitemap.xml'],[golf,golfPages,'sitemap-golfid.xml']]) {
  const urls = [...read(file).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.equal(urls.length,new Set(urls).size);
  assert.equal(urls.length,Object.keys(paths).length+(base===site?profiles.length+articles.length:0));
  for (const url of urls) {
    assert.equal(new URL(url).origin,base);
    const path = new URL(url).pathname;
    const html = read(paths[path] ? paths[path]+'.html' : path.slice(1)+'/index.html');
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
    assert.equal(html.match(/<h1>/g)?.length,1,url);
    assert.match(html,/<main data-snapshot>/);
    assert.match(html,/<a href=/);
    assert.doesNotMatch(html,/content="noindex|\[(?:IMAGE |CALLOUT |DIAGRAM\])|href="javascript:/i,url);
    if (base===golf) assert.doesNotMatch(html,/href="(?:https:\/\/golfid.jp)?\/(?:u\/|@)/);
    for (const [,payload] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const data = JSON.parse(payload);
      if (data['@type']==='Article'||data['@type']==='ProfilePage') assert.equal(data.url,url);
    }
  }
  console.log(base,urls.length,'valid sitemap pages');
}
for (const {profile:p,bagItems} of profiles) {
  assert.ok(index.includes('href="'+site+'/pros/'+p.slug+'"'));
  const html = read('pros/'+p.slug+'/index.html');
  assert.equal((html.match(/<th scope="row">/g)||[]).length,bagItems.length,p.slug);
  assert.ok(html.includes(esc(p.summary)),p.slug);
  for (const c of bagItems) assert.ok(html.includes(esc(clubLabel(c).full)),p.slug);
}
for (const a of articles) {
  if (/^\|.+\r?\n\|\s*:?-{3,}/m.test(a.body)) {
    const html=read('articles/'+a.slug+'/index.html');
    assert.match(html,/<table><thead><tr><th scope="col">/);
    assert.match(html,/<tbody><tr><td>/);
    assert.doesNotMatch(html,/<p>\|\s*:?-{3,}/);
  }
  assert.ok(news.includes('href="'+site+'/articles/'+a.slug+'"'));
  assert.match(read('articles/'+a.slug+'/index.html'),/<article>.+<\/article>/);
}
const buying = read(pages[buy.path]+'.html');
assert.ok(drivers.includes(buy.path) && buying.includes(site+buy.path));
for (const example of buy.examples) assert.ok(buying.includes(example.shaft) && buying.includes(example.spec));
assert.match(drivers,/href="\/pros\//);
assert.doesNotMatch(drivers,/収益化|Commerce Layer/);
assert.doesNotMatch(articleBody({body:'<script>alert(1)</script>\n[a](javascript:alert)'}),/<script>|href="javascript:/);

// Fail closed if a build silently reuses the old, unreviewed fallback files.
const miura = read('pros/momoka-miura/index.html');
assert.match(miura,/3lJ7DenZIMM/);
assert.doesNotMatch(miura,/2019年ダイキンオーキッドレディス時点/);
assert.doesNotMatch(read('pros/takamitsu-tokimatsu/index.html'),/11361|GT3/);

import { driverGuides, driverSeries, loftLabel, tournament, filterDaikin, shaftGuides } from '../src/lib/driverGuides.mjs';
const cohort = driverGuides[0].rows;
assert.equal(new Set(cohort.map(r=>r.slug)).size,12);
assert.deepEqual([9,10.5,7.5].map(v=>cohort.filter(r=>r.loft===v).length),[7,4,1]);
assert.deepEqual(driverGuides.map(g=>g.rows.length),[12,5,3,4,6,3,3,11,4,7,14,10,8,4]);
for (const group of driverSeries) {
  const children = driverGuides.filter(g=>g.family===group.family && g.model);
  assert.equal(new Set(group.rows.map(r=>r.slug)).size,group.rows.length);
  assert.deepEqual(children.flatMap(g=>g.rows),group.rows);
}
for (const guide of driverGuides) {
  const html = read(pages[guide.path]+'.html');
  assert.ok(drivers.includes('href="'+guide.path+'"'));
  assert.ok(html.includes(guide.title));
  assert.equal(html.match(/<th scope="row">/g).length,guide.rows.length);
  for (const r of guide.rows) {
    assert.ok(html.includes(esc(loftLabel(r))) && html.includes(esc(guideShaft(r.shaft))));
    if (r.rawModel && guide!==tournament && !shaftGuides.includes(guide)) {
      const normalized = r.rawModel.replace(/ Driver$|ドライバー$/,'').replace(/Triple Diamond|◆◆◆[(]トリプルダイヤモンド[)]/,'◆◆◆').replace('◆◆◆MAX','◆◆◆ MAX').trim();
      assert.equal(normalized,r.model);
    }
    const p = profiles.find(x=>x.profile.slug===r.slug);
    assert.equal(p.profile.season_year,2026);
    assert.ok(p.bagItems.some(c=>c.category==='Driver' && (r.rawModel ? c.model_name===r.rawModel : c.model_name.replace(/ Driver$/,'')===r.model) && parseFloat(c.loft_label)===r.loft),r.slug);
    assert.ok(p.sources.some(s=>s.source_url===r.url) && r.url.startsWith('https://'));
    assert.ok(html.includes('href="'+esc(r.url)+'"') && html.includes('href="/pros/'+r.slug+'"'));
    if (guide.model || guide===tournament || shaftGuides.includes(guide)) assert.ok(read('pros/'+r.slug+'/index.html').includes('href="'+guide.path+'"'));
  }
}

assert.equal(new Set(tournament.rows.map(r=>r.slug)).size,14);
assert.deepEqual(['9°','9°+','10.5°',''].map(l=>['R','S','X',''].map(f=>filterDaikin(l,f).length)),
  [[1,7,0,8],[0,2,0,2],[1,2,1,4],[2,11,1,14]]);
assert.deepEqual(tournament.rows.filter(r=>r.weight!=='50g台').map(r=>r.weight).sort(),['53g','55g']);
for (const r of tournament.rows) {
  const p=profiles.find(x=>x.profile.slug===r.slug);
  const c=p.bagItems.find(c=>c.category==='Driver' && c.model_name===r.rawModel);
  assert.deepEqual([c.loft_label,c.shaft_weight,c.shaft_flex],[r.loftText,r.weight,r.flex],r.slug);
  assert.match(r.url,/^https:\/\/news\.golfdigest\.co\.jp\/players\/setting\/\d+\/2026\/1\/$/);
}
assert.equal(new Set(shaftGuides.flatMap(g=>g.rows.map(r=>r.slug))).size,22);
assert.deepEqual(shaftGuides.map(g=>['40g台','50g台','60g台','70g台'].map(b=>g.rows.filter(r=>r.band===b).length)),[[0,4,5,1],[1,7,0,0],[1,1,1,1]]);
for(const g of shaftGuides) for(const row of g.rows){
  assert.ok(row.shaftName.includes(g.label) && row.source==='GDO');
  const club=profiles.find(p=>p.profile.slug===row.slug).bagItems.find(c=>c.category==='Driver' && c.model_name===(row.rawModel || row.model+' Driver'));
  assert.equal(club.shaft_flex,row.flex,row.slug);
}

// The article shortcut must work even before the client app loads.
for(const [slug,model,rows] of [
  ['kokone-yoshimoto','ゼクシオ14',13],['karen-fujita','G440 LST',11],
  ['katsumasa-miyamoto','200CB＋',10],['riki-kawamoto','ミニドライバー',14]
]){
  const report=read('articles/'+slug+'-2026-setting-update/index.html');
  const detail=read('pros/'+slug+'/index.html');
  assert.ok(report.includes('href="'+site+'/pros/'+slug+'#clubs"'),slug);
  assert.ok(detail.includes('id="clubs"'),slug);
  assert.ok(detail.match(/<title>(.*?)<\/title>/)?.[1].includes(model),slug);
  assert.equal((detail.match(/<th scope="row">/g)||[]).length,rows);
}
