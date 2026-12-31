import buy from '../src/data/qi4d-buy.json' with {type:'json'};
import { driverGuides } from '../src/lib/driverGuides.mjs';
import fs from 'node:fs';
import {reviewPackage,reviewArticle} from '../src/lib/reviewedSettings.mjs';

import {december18} from '../src/lib/december18.mjs';
const datedPlayers=['scottie-scheffler','katsumasa-miyamoto',...Object.keys(december18),'max-homa','aoki-serena','hideki-matsuyama'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
export const profiles = read('public/published-profiles-fallback.json').profiles
  .map(entry=>[...datedPlayers,'nelly-korda','nozomi-uetake','karen-fujita','riki-kawamoto'].includes(entry.profile.slug)?reviewPackage(entry):entry)
  .filter(({profile:p}) => p.is_published !== false && p.display_name && p.slug);
const editorial = read('docs/editorial-articles-2026-12-06.json').articles;
export const articles = [...editorial, ...read('public/published-articles-fallback.json').articles
  .filter(a => !editorial.some(e => e.slug === a.slug))]
  .map(a=>['iron-set-from-6-or-7-iron-amateur-2026',...datedPlayers.map(slug=>slug+'-2026-setting-update'),'nelly-korda-2026-setting-update','nozomi-uetake-2026-setting-update','ai-suzuki-2026-setting-update','karen-fujita-2026-setting-update','riki-kawamoto-2026-setting-update'].includes(a.slug)?reviewArticle(a):a)
  .filter(a => a.published !== false && a.slug && a.title);
for (const slug of [...profiles.map(p=>p.profile.slug), ...articles.map(a=>a.slug)]) {
  if (!/^[a-zA-Z0-9_-]+$/.test(slug)) throw Error('Invalid published slug: '+slug);
}
export const site = 'https://www.mybagpro.jp';
export const golf = 'https://golfid.jp';
export const pages = {
  [buy.path]:buy.path.slice(1)+'/index',
  ...Object.fromEntries(driverGuides.map(g=>[g.path,g.path.slice(1)+'/index'])),
  '/': 'mybagpro-home', '/pros': 'mybagpro-pros', '/rankings':'mybagpro-rankings', '/articles': 'mybagpro-articles',
  '/clubs/drivers': 'mybagpro-drivers', '/sitemap': 'mybagpro-sitemap',
};
export const golfPages = {'/':'golfid-home', '/create':'golfid-create', '/explore':'golfid-explore'};
