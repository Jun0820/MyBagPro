import type { PublicBagClub } from './contentProfiles';
export function bagComparison(c:PublicBagClub,player?:string):{slug:string;label:string}|undefined;
export function clubSearch(slug:string, club:PublicBagClub, broad?:boolean):{
  term:string;spec:string;params:Record<string,string>;
};
export function driverVariant(club?:PublicBagClub): {brand:string;model:string;term:string}|undefined;
export function equipmentArticle(club:PublicBagClub): 'quantum-max-fast-5w-4u'|'g440-lst-max-5w'|'g440-max-vs-k-driver'|'srixon-zxi-vs-ls-driver-2024'|undefined;
export function featuredComparison(slug:string,season:number|undefined,clubs:PublicBagClub[]):{article:string;label:string}|undefined;
export function miuraFairway(slug:string,club:PublicBagClub):boolean;
export function retailNotice(slug:string,club:PublicBagClub):string|undefined;
