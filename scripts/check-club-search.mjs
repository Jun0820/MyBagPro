import { strict as assert } from 'node:assert';
import { clubSearch } from '../src/lib/clubSearch.mjs';
import { profiles } from './search-pages.mjs';
const queries = new Set();
for (const {profile,bagItems} of profiles) for (const c of bagItems) {
  const club={category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label};
  const search=clubSearch(profile.slug,club);
  assert.equal(clubSearch(profile.slug,club,true).term,club.model);
  if (!search.spec) {
    assert.equal(search.term,club.model);
    continue;
  }
  assert.ok(search.term.endsWith(' '+club.specLabel.replace('°','')));
  assert.ok(!queries.has(search.term));
  queries.add(search.term);
}
assert.equal(queries.size,11);
console.log('Checked 11 distinct club searches and model fallback');
