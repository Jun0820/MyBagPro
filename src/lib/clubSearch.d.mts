import type { PublicBagClub } from './contentProfiles';
export function clubSearch(slug:string, club:PublicBagClub, broad?:boolean):{
  term:string;spec:string;params:Record<string,string>;
};
