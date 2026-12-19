import { featuredComparison } from '../src/lib/clubSearch.mjs';
import {profileHighlight,bagLink} from '../src/lib/profileHighlights.mjs';
import { clubLabel, shaftLabel, ballLabel } from '../src/lib/equipmentDisplay.mjs';
import covers from '../src/data/articleCovers.json' with {type:'json'};
import { site, golf, profiles, articles } from './search-pages.mjs';

export const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

const routes = new Map([
  ...profiles.map(({profile:p})=>['/pros/'+p.slug,p.display_name+'のプロフィール・使用クラブ']),
  ...articles.map(a=>['/articles/'+a.slug,a.title]),
  ['/pros','選手一覧'],['/rankings','プロの使用ギアランキング'],['/articles','記事一覧'],['/clubs/drivers','人気ドライバー一覧'],['/sitemap','サイトマップ'],
]);
const link = (url, label) => {
  const href = routes.has(url) ? site+url : url;
  try {
    const parsed = new URL(href);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password)
      return `<a href="${esc(parsed.href)}">${esc(label)}</a>`;
  } catch { /* Keep unrecognised references as plain text. */ }
  return esc(label);
};
const list = items => '<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
export const proList = list(profiles.map(({profile:p,bagItems}) =>
  link('/pros/'+p.slug,p.display_name+(bagItems.length && p.season_year ? '｜'+p.season_year+'年' : ''))));
export const articleList = list(articles.map(a=>link('/articles/'+a.slug,a.title)));
export const navigation = list([...routes].filter(([path])=>!path.slice(1).includes('/')).map(([path,name])=>link(path,name)));
export const golfLinks = list([link(golf+'/create','Golf IDを作る'),link(golf+'/explore','みんなのGolf IDを見る')]);

// React replaces this visible, read-only content when the interactive app mounts.
export function snapshot(shell, title, body, brand=site, schema) {
  const json = schema ? '<script type="application/ld+json">'+
    JSON.stringify({'@context':'https://schema.org', ...schema}).replaceAll('<','\\u003c')+'</script>' : '';
  const css = `[data-snapshot]{max-width:52rem;margin:auto;padding:1.4rem;color:#162f39;line-height:1.85;overflow-wrap:anywhere}
[data-snapshot] h1{font-size:1.6rem;line-height:1.45;margin:1rem 0;font-weight:800}
[data-snapshot] h2,[data-snapshot] h3,[data-snapshot] caption{margin:1.3rem 0 .5rem;font-weight:bold;text-align:left;font-size:1.15rem}
[data-snapshot] a{color:#076749;text-decoration:underline;text-underline-offset:3px}
[data-snapshot] p,[data-snapshot] li{margin:.65rem 0}
[data-snapshot] table{width:100%;font-size:.9rem}
[data-snapshot] th,[data-snapshot] td{text-align:left;padding:.45rem;border-bottom:1px solid #ccdcd5;vertical-align:top}`;
  const content = `<main data-snapshot><style>${css}</style>${link(brand+'/',brand===site?'MyBagPro':'Golf ID')}<h1>${esc(title)}</h1>${body}${json}</main>`;
  return shell.replace('<div id="root"></div>',()=>'<div id="root">'+content+'</div>');
}

export function playerBody({profile:p,bagItems, sources=[]}) {
  const period = p.season_year ? p.season_year+'年の' : '';
  const refs = sources.filter(s=>s.source_url);
  const observations = refs.filter(s=>s.source_title?.startsWith('用具別記録｜') && s.notes);
  const source = s=>link(s.source_url,s.source_title || s.source_url);
  let html = '<p>'+esc(p.summary)+'</p>';
  const highlight=profileHighlight(p.slug,p.season_year,p.summary);
  if(highlight)html+='<p>'+esc(highlight.text)+'</p>';
  if (observations.length) html += '<h2>用具別の記録</h2>'+list(observations.map(s=>source(s)+'<br>'+esc(s.notes)));
  if (bagItems.length) {
    const rows = [...bagItems].sort((a,b)=>a.slot_order-b.slot_order).map(c=>{
      const display=clubLabel(c),spec=shaftLabel(c);
      const name = [display.full,display.loft].filter(Boolean).join(' ');
      const shaft = [spec.model,spec.flex].filter(Boolean).join(' ／ ');
      return `<tr><th scope="row">${esc(c.spec_label || c.category)}</th><td>${esc(name)}</td><td>${esc(shaft || '—')}</td></tr>`;
    });
    html += `<table id="clubs"><caption>${esc(period)}クラブセッティング</caption><thead><tr><th>番手</th><th>モデル・ロフト</th><th>シャフトモデル ／ フレックス</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
    if (p.ball_name) html += '<p>'+esc(period+'ボール　'+ballLabel(p.ball_name))+'</p>';
  }
  const guide=featuredComparison(p.slug,p.season_year,bagItems.map(c=>({
    brand:c.brand,category:c.category,model:c.model_name,specLabel:c.spec_label,loft:c.loft_label
  })));
  if(guide)html+='<p>'+link('/articles/'+guide.article,guide.label)+'</p>';
  const other = refs.filter(s=>!observations.includes(s));
  if (other.length) html += '<h2>出典</h2>'+list(other.map(source));
  const related = articles.filter(a=>a.related_profile_slug===p.slug);
  if (related.length) html += '<h2>関連記事</h2>'+list(related.map(a=>link('/articles/'+a.slug,a.title)));
  return html+link('/pros','選手一覧へ');
}

function inline(line) {
  if (routes.has(line)) return link(line,routes.get(line));
  let out = '', start = 0;
  for (const match of line.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s)]+|\/[^\s)]+)\)/g)) {
    out += esc(line.slice(start,match.index))+link(match[2],match[1]);
    start = match.index+match[0].length;
  }
  return out+esc(line.slice(start));
}

export function articleBody(a) {
  const date = a.published_at || a.publishedAt;
  const published = date && Number.isFinite(Date.parse(date)) ?
    '<p>公開日　'+new Date(date).toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo'})+'</p>' : '';
  const lines = a.body.split(/\r?\n/).map(line=>line.trim());
  const cells = line=>line.replace(/^\||\|$/g,'').split('|').map(cell=>inline(cell.trim()));
  let through=-1;
  const paragraphs = lines.map((line,i)=>{
    if (i<=through) return '';
    if (line.startsWith('|') && /^\|?\s*:?-{3,}/.test(lines[i+1] || '')) {
      const headers=cells(line);
      through=i+1;
      let rows='';
      while(lines[through+1]?.startsWith('|')) {
        const row=cells(lines[++through]);
        rows+='<tr>'+headers.map((_,j)=>'<td>'+(row[j] || '')+'</td>').join('')+'</tr>';
      }
      return '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table>';
    }
    if (!line || /^\[(IMAGE |\/?DIAGRAM\]|\/CALLOUT\])/.test(line)) return '';
    const header = line.match(/^\[CALLOUT title="([^"]+)"\]$/);
    if (header) return '<h3>'+esc(header[1])+'</h3>';
    const heading = line.match(/^(#+)\s+(.+)/);
    const tag = heading ? (heading[1].length>2?'h3':'h2') : 'p';
    return '<'+tag+'>'+inline(heading?.[2] || line)+'</'+tag+'>';
  });
  const path = '/pros/'+a.related_profile_slug;
  const related = routes.has(path) && !a.body.includes(path) ? '<p>'+link(path,routes.get(path))+'</p>' : '';
  const cover=covers[a.slug];
  const photo=cover ? '<figure><img width="1200" height="748" style="max-width:100%;height:auto" src="'+esc(cover.url)+'" alt="'+esc(cover.alt)+'"><figcaption>'+esc(cover.caption)+' '+esc(cover.credit)+'</figcaption></figure>' : '';
  const jump=bagLink(a.slug,a.related_profile_slug)?'<p>'+link(site+path+'#clubs',a.related_profile_name+'の番手表を見る')+'</p>':'';
  return published+'<article>'+photo+jump+paragraphs.join('')+'</article>'+related+link('/articles','記事一覧へ');
}
