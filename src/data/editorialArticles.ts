import type { PublicArticle } from '../lib/articles';
import editorialSource from '../../docs/editorial-articles-2026-12-06.json?raw';

// Shared publication source for the site, sitemap and article metadata.
export const editorialArticles: PublicArticle[] = JSON.parse(editorialSource).articles;

export const articleProducts: Record<string, { brand: string; model: string; spec: string }[]> = {
  'g440-7w-4h-spec-comparison-2026': [
    { brand: 'PING', model: 'G440 MAX 7W', spec: '標準ロフト21度。MAX・7Wの表記を確認。' },
    { brand: 'PING', model: 'G440 HYBRID 4H', spec: '標準ロフト23度。#4・4Hの表記を確認。' },
  ],
};
