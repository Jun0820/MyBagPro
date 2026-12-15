import type { PublicArticle } from './articles';
export function indexArticle(a:PublicArticle):{a:PublicArticle;title:string;content:string};
export function searchArticles(index:ReturnType<typeof indexArticle>[],query:string,category:string):PublicArticle[];
export function nextReads(a:PublicArticle,articles:PublicArticle[]):PublicArticle[];
