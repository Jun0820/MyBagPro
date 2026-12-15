import { strict as assert } from 'node:assert';
import { clubSearch } from '../src/lib/clubSearch.mjs';
import { profiles } from './search-pages.mjs';
const seven = new Set();
const queries = new Set();
for (const {profile,bagItems} of profiles) for (const c of bagItems) {
  const club={brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label};
  const search=clubSearch(profile.slug,club);
  assert.equal(clubSearch(profile.slug,club,true).term,club.model);
  if (!search.spec) {
    assert.equal(search.term,club.model);
    continue;
  }
  assert.ok(search.term.endsWith(' '+club.specLabel.replace('°','')));
  if (search.params.search_trial==='g440_7w_20261215') {
    assert.equal(search.term,'G440 MAX フェアウェイウッド 7W');
    assert.equal(club.category,'Fairway Wood');
    seven.add(profile.slug);
    continue;
  }
  assert.ok(!queries.has(search.term));
  queries.add(search.term);
}
assert.equal(queries.size,11);
assert.equal(seven.size,5);
console.log('G440 MAX 7W searches:',seven.size);
console.log('Checked 11 distinct club searches and model fallback');
