// Keep the displayed source text intact. Only normalize the retail query.
const special = /\bproto(?:type)?\b|プロトタイプ|試作|支給品|非売品|未確認|未公表|不明|非公開|要確認/i;
const unavailable = '市販品の型名や仕様を特定できないため、販売店リンクを表示していません。';
export function ballSearch(raw) {
  const name=raw.normalize('NFKC').trim();
  if(special.test(name) || /^(?:TaylorMade Ball|[-ー―—]+|未掲載)?$/i.test(name)) return {note:unavailable};
  const model=name.replace(/\(20\d{2}年\d{1,2}月[^)]*\)/g,'')
    .replace(/PRO\(プロ\)|プロ(?=\s*V1)/gi,'Pro ').replace(/TOUR\(ツアー\)/gi,'TOUR ')
    .replace(/\(クロムツアー\)/g,' ').replace(/ゴルフボール|ボール|\bBall\b/gi,' ')
    .replace(/[<〈(]?(20\d\d)(?:年モデル|年)?[>〉)]?/g,' $1 ').replace(/\s+/g,' ').trim();
  const brand=[[/^Pro\s*V1/i,'Titleist'],[/^TP5/i,'TaylorMade'],[/^TOUR\s*B\s*X/i,'Bridgestone'],
    [/^(?:CHROME TOUR|クロー?ム(?:ツアー|ソフト))/i,'Callaway'],[/^Z-STAR/i,'Srixon']]
    .find(([pattern])=>pattern.test(model))?.[1] || '';
  if(!model) return {note:unavailable};
  return {term:[brand,model,'ゴルフボール'].filter(Boolean).join(' '),option:'1ダース',
    note:(/\b20\d\d\b/.test(model)?'年式と型名の末尾':'年式は未指定です。世代と型名の末尾')+'、色、個数、新品かロストボールかを確認してください。'};
}

export function wedgeSearch({brand,model,specLabel,loft}) {
  const name=(model||'').normalize('NFKC').trim();
  if(!name || special.test(name) || /wedge\s*works|ウェッジワークス|^Vokey Works|^Wedge$|^ウェッジ$|^AVODA (?:GOLF|WEDGES)|Tour Rack|^[-ー―—]+$/i.test(name)) return {note:unavailable};
  if(/\bIrons?\b|アイアン|^ZXi7$/i.test(name) || /^(PW|UW)$/i.test(specLabel||'') && !/wedge|ウェッジ/i.test(name))
    return {note:'セットの一部の可能性があります。単品販売の有無とセットに含まれる番手を確認してください。'};
  const label=(specLabel||'').normalize('NFKC').trim();
  const text=(loft||'').normalize('NFKC').trim();
  const marked=label.match(/^(\d{2}(?:\.\d)?)\s*[°度]$/)?.[1];
  const listed=text.match(/^(\d{2}(?:\.\d)?)\s*(?:°|度|degrees?)(?:[A-Z]|\s*\/\s*バウンス\d+[°度])?$/i)?.[1]
    || text.match(/^(\d{2})\.\d{2}[A-Z]$/i)?.[1];
  const value=listed||marked;
  const stamped=name.match(/\s(\d{2})-\d{2}$/)?.[1];
  const ambiguous=(text&&!listed)||(listed&&marked&&listed!==marked)||(stamped&&value&&stamped!==value);
  const option=!ambiguous && Number(value)>=40 && Number(value)<=68 && !stamped ? value+'°' : '';
  const normalized=name.replace(/\(\d+、\d+\)/g,'').replace(/\bWedge\b|ウェッジ/gi,' ').replace(/\s+/g,' ').trim();
  const inferred=[[/^(OPUS|JAWS)\b/i,'Callaway'],[/^(RTZ|RTX)\b/i,'Cleveland'],
    [/^T22\b/i,'Mizuno'],[/^(BRM2|BITING SPIN)\b/i,'Bridgestone'],[/^(VOKEY|ボーケイ)/i,'Titleist']]
    .find(([pattern])=>pattern.test(normalized))?.[1];
  if(inferred && brand && inferred.toLowerCase()!==brand.toLowerCase()) return {note:unavailable};
  const maker=brand ? (normalized.toLowerCase().startsWith(brand.toLowerCase())?'':brand) : inferred;
  return {term:[maker,normalized,'ウェッジ'].filter(Boolean).join(' '),option,
    note:(ambiguous?'調整値や表記の違いがあるため、ロフトで絞っていません。':!option&&!stamped?'ロフトは未指定です。':'')+
      '刻印ロフト、バウンス、ソール形状、左右、シャフトを確認してください。'};
}
