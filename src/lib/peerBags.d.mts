import type {PublicBagClub} from './contentProfiles';
type Bag={slug:string;name:string;year?:number|null;sourced:boolean;pro:boolean;clubs:PublicBagClub[]};
export function peerBags(current:Bag,players:Bag[]):{slug:string;name:string;year:number;model:string;spec:string;loft?:string}[];
