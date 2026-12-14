// Preserve long vowels and distinguish names even when a common surname matches.
const normalize = text => text.normalize('NFKC').toLowerCase()
  .replace(/[\s・.\-]+/g,'')
  .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));

export function nameLookup(entries) {
  const players = entries.map(([slug,name,kana])=>({
    slug,name,kana,keys:[name,kana,slug].map(normalize).filter(Boolean)
  }));
  return query=>{
    const q=normalize(query);
    const exact=[], prefix=[], partial=[];
    if (q) for (const player of players) {
      if (player.keys.includes(q)) exact.push(player);
      else if (player.keys.some(key=>key.startsWith(q))) prefix.push(player);
      else if (player.keys.some(key=>key.includes(q))) partial.push(player);
    }
    return {direct:exact.length===1?exact[0]:undefined, matches:[...exact,...prefix,...partial]};
  };
}
