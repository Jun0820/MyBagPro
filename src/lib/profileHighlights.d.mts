export function profileHighlight(slug:string,year:number|null|undefined,summary:string):{suffix:string;text:string}|undefined;
export function bagLink(article:string,slug:string):boolean;
export function playerSeo(profile: Pick<import('./contentProfiles').PublicSettingProfile,'slug'|'name'|'seasonYear'|'summary'|'clubs'>):{title:string;description:string};
