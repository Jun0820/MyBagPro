import assert from 'node:assert/strict';
import {articles} from './search-pages.mjs';
import {indexArticle,searchArticles,nextReads} from '../src/lib/reading.mjs';
const index=articles.map(a=>indexArticle({...a,articleType:a.articleType||a.article_type,publishedAt:a.publishedAt||a.published_at}));
const search=(q,type='all')=>searchArticles(index,q,type);
assert.equal(search('').length,articles.length);
assert.equal(search('Ｇ４４０　７Ｗ')[0].slug,'g440-7w-4h-spec-comparison-2026');
assert.ok(search('中島啓太').some(a=>a.slug==='keita-nakajima-2026-setting-update'));
assert.equal(search('存在しない検索語abcxyz').length,0);
let n=0;
for(const a of articles){
  const next=nextReads(a,articles);
  if(next.length)n++;
  assert.ok(next.length<=3 && next.every(b=>b.slug!==a.slug));
  assert.equal(new Set(next.map(b=>b.slug)).size,next.length);
}
console.log(articles.length,'articles',search('','column').length,'columns',n,'with related links');
for (const [q,slug] of [
  ['プロＶ１ｘ ボール','pro-v1-v1x-2025-ball-comparison'],
  ['Pro V1x 2025','pro-v1-v1x-2025-ball-comparison'],
  ['Ｘフォージド ５２度','x-forged-wedge-52-58-2026'],
  ['X FORGED 58°','x-forged-wedge-52-58-2026'],
]) assert.equal(search(q)[0]?.slug,slug,q);
for(const [from,to] of [
  ['golf-ball-how-to-choose-driver-iron-wedge-2026','pro-v1-v1x-2025-ball-comparison'],
  ['wedge-how-many-amateur-setting-2026','x-forged-wedge-52-58-2026']
]) assert.equal(nextReads(articles.find(a=>a.slug===from),articles)[0]?.slug,to);
for(const [q,slug,source] of [
  ['G440 MAX 4W','g440-max-3w-4w-5w','erina-hara-2026-setting-update'],
  ['ゼットスター XV','srixon-z-star-xv-diamond-2025','kohei-okada-2026-setting-update'],
  ['Z-STAR DIAMOND','srixon-z-star-xv-diamond-2025','kokone-yoshimoto-2026-setting-update']
]){
  assert.equal(search(q)[0]?.slug,slug);
  assert.equal(nextReads(articles.find(a=>a.slug===source),articles)[0]?.slug,slug);
}
