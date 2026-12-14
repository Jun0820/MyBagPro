import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { decemberReports } from '../src/lib/decemberReports.mjs';
import { reviewPackage, reviewArticle } from '../src/lib/reviewedSettings.mjs';
const read = name => JSON.parse(readFileSync((process.argv[2] || 'public/published-') + name + '-fallback.json'))[name];
const profiles = read('profiles'), articles = read('articles');
let rows = 0;
for (const [slug, r] of Object.entries(decemberReports)) {
  const entry = profiles.find(x=>x.profile.slug === slug);
  const article = articles.find(x=>x.related_profile_slug === slug && x.title===r.title);
  assert.ok(article,slug);
  assert.equal(article.season_year,r.year,slug);
  assert.equal(entry.profile.season_year,r.year,slug);
  assert.equal(entry.profile.summary,r.summary,slug);
  assert.equal(entry.profile.ball_name,r.ball,slug);
  assert.equal(entry.bagItems.length,r.clubs.length,slug);
  assert.equal(new Set(r.clubs.map(c=>c[0])).size,r.clubs.length,slug);
  assert.deepEqual(reviewPackage(entry),entry,slug);
  assert.deepEqual(reviewArticle(article),article,slug);
  for (const [index, row] of entry.bagItems.entries()) {
    assert.equal(row.slot_order,index+1);
    const [spec,brand,model,loft=null,shaft=null,flex=null,weight=null]=r.clubs[index];
    assert.deepEqual([row.spec_label,row.brand,row.model_name,row.loft_label,row.shaft_model,row.shaft_flex,row.shaft_weight],[spec,brand,model,loft,shaft,flex,weight],slug);
    assert.equal(row.carry_distance,null);
    assert.equal(row.total_distance,null);
    rows++;
  }
  for (const [,label,url] of r.sources) {
    assert.ok(article.body.includes(url) && entry.sources.some(x=>x.source_url===url),slug);
    assert.ok(url.startsWith('https://') && !url.includes('golfscale.jp'),label);
  }
}
console.log(Object.keys(decemberReports).length, 'reports and articles verified;', rows, 'club records');
