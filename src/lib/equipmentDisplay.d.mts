import type {PublicBagClub} from './contentProfiles';
export function clubLabel(c:Partial<PublicBagClub>):{brand:string;model:string;variant:string;detail:string;loft:string;full:string};
export function shaftLabel(c:Partial<PublicBagClub>):{model:string;flex:string};
export function guideShaft(s:string):string;
export function ballLabel(s?:string):string;
export function catalogFields(c:Partial<PublicBagClub>):Record<'brand'|'title'|'model'|'loft'|'flex'|'shaft',string>;
export function shaftSummary(c:Partial<PublicBagClub>):{model:string;flex:string;grams:string;incomplete:boolean;text:string};
