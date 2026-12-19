import { clubLabel, shaftLabel, ballLabel } from '../lib/equipmentDisplay.mjs';
import type { PublicBagClub, PublicSettingProfile } from './contentProfiles';
import { normalizeSearchText, playerTermVariants } from './searchNormalizer';

const fields = (...values: Parameters<typeof normalizeSearchText>[0][]) =>
  values.map(normalizeSearchText).filter(Boolean);

function clubFields(c: PublicBagClub) {
  const label=clubLabel(c);
  return fields(label.full,label.model,label.brand,shaftLabel(c).model,shaftLabel(c).flex,c.category, c.brand, c.model, c.specLabel, c.loft,
    ...c.model.normalize('NFKC').split(/[^a-zA-Z0-9]+/).filter(word => word.length === 1),
    c.shaftBrand, c.shaftModel, c.shaftWeight, c.shaftFlex,
    [c.brand,c.model].join(' '), [c.shaftBrand,c.shaftModel].join(' '));
}

export function indexPlayer(setting: PublicSettingProfile) {
  const names = fields(setting.name, setting.kanaName, setting.slug);
  const facts = [...names,...fields(setting.categoryLabel, setting.seasonYear, setting.headSpeed)];
  const clubs = setting.clubs.map(clubFields);
  const ball = setting.ball && !/^[-ー—未]/.test(setting.ball)
    ? fields('Ball',ballLabel(setting.ball), setting.ball, setting.ball.replace(/[（(].*?[）)]/g,'')) : [];
  return {setting,names,facts,clubs,ball};
}

const kinds = new Set(['driver','minidriver','fairwaywood','utility','iron','wedge','putter','ball']);
function kindOf(c: PublicBagClub) {
  if (c.category === 'Hybrid') return 'utility';
  if (c.category === 'Driver' && /mini|ミニ/i.test(c.model + ' ' + c.specLabel)) return 'minidriver';
  return normalizeSearchText(c.category);
}

function includesTerm(values: string[], variants: string[]) {
  if (kinds.has(variants[0])) return false;
  return variants.some(key => values.some(value =>
    (/^[a-z]$|^bs$|^14$/.test(key)) ? value === key : value.includes(key)));
}

export function findPlayer(index: ReturnType<typeof indexPlayer>, query: string) {
  const {names, facts, clubs, ball, setting} = index;
  const full = normalizeSearchText(query);
  if (!full) return {rank: 0};
  if (!kinds.has(playerTermVariants(full)[0]) && names.some(name => name.includes(full))) return {rank: names.includes(full) ? 0 : 1};
  const phrase=query.normalize('NFKC').replace(/(?:project|プロジェクト)\s*x/gi,'projectx');
  const rating=phrase.match(/projectx\s+([4-8]\.[05])(?:\s|$)/i)?.[1];
  const terms = phrase.replace(/pro\s+v1(x?)/gi,'prov1$1').trim().split(/\s+/).filter(normalizeSearchText).map(playerTermVariants);
  const equipment = terms.filter(t => !includesTerm(facts,t));
  if (!equipment.length) return {rank: 2};
  const matches = (values: string[], kind: string) =>
    equipment.every(t => kinds.has(t[0]) ? t[0] === kind : includesTerm(values,t));
  const position = clubs.findIndex((values,i) => {
    const c=setting.clubs[i];
    if(rating && shaftLabel(c).flex!==rating && !c.shaftModel?.split(/\s+/).includes(rating))return false;
    return matches(values,kindOf(c));
  });
  if (position >= 0) return {rank: 3, match: setting.clubs[position]};
  if (ball.length && matches(ball,'ball')) return {rank: 3, ballMatch: true};
  return null;
}
