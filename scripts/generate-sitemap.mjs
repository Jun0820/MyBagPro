import fs from 'node:fs';
import path from 'node:path';

import { site as siteUrl, profiles, articles, pages, golfPages } from './search-pages.mjs';

const publicDir = path.join(process.cwd(), 'public');
const urls = [
  ...Object.keys(pages),
  ...profiles.map(({profile}) => '/pros/'+profile.slug),
  ...articles.map(article => '/articles/'+article.slug),
].sort();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (pathname) => `  <url>
    <loc>${siteUrl}${pathname}</loc>
  </url>`
  )
  .join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml);
console.log(`Generated sitemap with ${urls.length} URLs.`);

// Golf ID has separate canonical pages; never submit MyBagPro URLs as its sitemap.
const golfIdPaths = Object.keys(golfPages);
const golfIdXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${golfIdPaths.map((pathname) => `  <url><loc>https://golfid.jp${pathname}</loc></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap-golfid.xml'), golfIdXml);
fs.writeFileSync(path.join(publicDir, 'robots-golfid.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://golfid.jp/sitemap.xml\n');
