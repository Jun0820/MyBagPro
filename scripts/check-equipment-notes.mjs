import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { equipmentNotes } from '../src/lib/equipmentNotes.mjs';
import { reviewArticle,reviewPackage } from '../src/lib/reviewedSettings.mjs';
const read = key => JSON.parse(readFileSync((process.argv[2] || 'public/published-')+key+'-fallback.json'))[key];
const profiles=read('profiles'), articles=read('articles');
for (const [slug,notes] of Object.entries(equipmentNotes)) {
  const entry=profiles.find(x=>x.profile.slug===slug);
  const article=articles.find(x=>x.related_profile_slug===slug && x.body.includes(notes[0][3]));
  assert.ok(article,slug);
  assert.deepEqual(reviewPackage(entry),entry,slug);
  assert.deepEqual(reviewArticle(article),article,slug);
  assert.ok(entry.profile.summary.includes(notes[0][1]),slug);
  for (const [date,text,,url] of notes) {
    assert.ok(url.startsWith('https://') && !url.includes('golfscale.jp'),slug);
    assert.ok(entry.sources.some(s=>s.source_url===url && s.notes===text && s.source_title.startsWith('用具別記録｜'+date)),slug);
    assert.ok(article.body.includes(text) && article.body.includes(url),slug);
  }
  if(slug==='takamitsu-tokimatsu'){
    assert.equal(entry.bagItems.length,0);
    assert.ok(!JSON.stringify(entry.sources).includes('11361'));
    assert.ok(!article.body.includes('GT3'));
  } else assert.ok(entry.bagItems.length>0 && article.body.includes(entry.profile.season_year+'年の記録'),slug);
}
console.log('Verified equipment notes for',Object.keys(equipmentNotes).length,'players');
