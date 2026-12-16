export type PartnerOffer={shop:string;label:string;title:string;offer:string;href:string;pixel:string};
export function partnerOffers(host:string):Record<'TaylorMade'|'Victoria',PartnerOffer>|null;
