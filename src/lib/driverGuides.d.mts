import type records from '../data/g440-2026.json';
type RecordRow = typeof records[number] & {adjusted?: number};
export const driverGuides: Array<{
  slug:string; path:string; label:string; model:string; title:string;
  description:string; note:string; family:string; method:string; rows:RecordRow[];
}>;
export const driverSeries: typeof driverGuides;
export function loftLabel(row:RecordRow):string;
