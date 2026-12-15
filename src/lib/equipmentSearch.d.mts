import type {PublicBagClub} from './contentProfiles';
export type EquipmentSearch={term?:string;option?:string;note:string};
export function ballSearch(raw:string):EquipmentSearch;
export function wedgeSearch(club:PublicBagClub):EquipmentSearch;
