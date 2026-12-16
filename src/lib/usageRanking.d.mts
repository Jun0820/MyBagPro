import type {PublicSettingProfile} from './contentProfiles';
export function usageRanking(profiles:PublicSettingProfile[],kind:string):{rows:[string,PublicSettingProfile[]][];count:number;total:number};
