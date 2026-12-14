import type records from '../data/g440-2026.json';
type RecordRow = typeof records[number] & {adjusted?: number; loftText?:string; band?:string; shaftName?:string; weight?:string; flex?:string};
export const driverGuides: Array<{
  slug:string; path:string; label:string; model:string; title:string;
  description:string; note:string; family:string; method:string; rows:RecordRow[];
}>;
export const driverSeries: typeof driverGuides;
export function loftLabel(row:RecordRow):string;
export const tournament: typeof driverGuides[number];
export function filterDaikin(loft?:string, flex?:string):RecordRow[];
export const shaftGuides: typeof driverGuides;
