export const catalogDescription = 'プロの使用ドライバーを選手名、モデル、ロフト、シャフトの硬さ、対象年で検索。ミニドライバーを分けて、各選手の番手表と出典を確認できます。';
export const catalogNote = 'ミニはモデル名か番手にMini・ミニの表記がある記録です。ロフトは調整表記を区別し、硬さは資料の記号で表示します。';
export const driverKind = (model,spec) => /mini|ミニ/i.test([model,spec].join(' ').normalize('NFKC')) ? 'ミニ' : 'ミニ表記なし';
export const loftKey = value => value?.normalize('NFKC').replace(/\s*degrees?\b|度/gi,'°').trim() || '記載なし';
export const flexKey = value => value?.normalize('NFKC').replace(/^硬さ/,'').trim() || '記載なし';
const normalize = text => text.normalize('NFKC').toLowerCase()
  .replace(/トリプルダイヤ(?:モンド)?|triple[\s-]*diamond|◆◆◆/g,'◆◆◆')
  .replace(/ドライバー/g,'driver').replace(/度/g,'°').replace(/[\s‐‑–−-]/g,'');
export function matchesDriver(row, filters) {
  if (['year','kind','loft','flex'].some(k=>filters[k] && filters[k]!==row[k])) return false;
  const fields = [row.model,row.name,row.shaft,row.loft,row.kind==='ミニ'?'mini ミニ':''].map(normalize);
  return filters.query.normalize('NFKC').replace(/triple[\s-]+diamond/gi,'◆◆◆').trim().split(/\s+/).every(term=>fields.some(field=>field.includes(normalize(term))));
}
