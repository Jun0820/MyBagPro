export const catalogDescription:string;
export const catalogNote:string;
export function driverKind(model:string,spec?:string):string;
export function loftKey(value?:string):string;
export function flexKey(value?:string):string;
export type DriverFilters = Record<'query'|'year'|'kind'|'loft'|'flex',string>;
export function matchesDriver(row:Omit<DriverFilters,'query'> & {model:string;name:string;shaft:string},filters:DriverFilters):boolean;
