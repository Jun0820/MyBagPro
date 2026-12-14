import type records from '../data/g440-2026.json';
export const driverGuides: Array<{
  slug:string; path:string; label:string; model:string; title:string;
  description:string; note:string; rows:typeof records;
}>;
export const method:string;
