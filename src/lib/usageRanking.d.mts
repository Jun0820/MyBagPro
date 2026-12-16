import type {PublicSettingProfile} from './contentProfiles';
export function usageRanking(profiles:PublicSettingProfile[],kind:string):{rows:[string,PublicSettingProfile[]][];count:number;total:number};
export function rankingSearch(kind:string,name:string,players:PublicSettingProfile[]):{term:string;options:string[];note:string}|undefined;
