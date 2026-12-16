export type PartnerOffer={shop:string;label:string;title:string;offer:string;href:string;pixel:string};
export function partnerOffers(host:string):Record<'TaylorMade'|'Victoria',PartnerOffer>|null;
export function officialProduct(host:string,kind:string,name:string,spec?:string):Omit<PartnerOffer,'offer'>|null;
export function driverProduct(host:string,brand:string,model:string,loft:string): (Omit<PartnerOffer,'offer'> & {text:string;note:string})|null;
export function comparisonItem(host:string,term:string):{url:string;kind:string;spec:string;note:string;label:string}|null;
