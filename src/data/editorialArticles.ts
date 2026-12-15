import type { PublicArticle } from '../lib/articles';
import editorialSource from '../../docs/editorial-articles-2026-12-06.json?raw';

// Shared publication source for the site, sitemap and article metadata.
export const editorialArticles: PublicArticle[] = JSON.parse(editorialSource).articles;

export const articleProducts: Record<string, { brand: string; model: string; spec: string }[]> = {
  'pro-v1-v1x-2025-ball-comparison': [
    {brand:'Titleist', model:'Pro V1 2025 ゴルフボール', spec:'中弾道を試すならこちら。箱の「V1」に x が付かないことを確認。'},
    {brand:'Titleist', model:'Pro V1x 2025 ゴルフボール', spec:'高さを出したいときの候補。通常のV1xとレフトダッシュを区別。'},
  ],
  'x-forged-wedge-52-58-2026': [
    {brand:'Callaway', model:'X FORGED ウェッジ 2026 52°', spec:'標準はSグラインド、バンス10°。46°と58°の中間候補。'},
    {brand:'Callaway', model:'X FORGED ウェッジ 2026 54°', spec:'標準はCグラインド、バンス10°。58°との差は4°。'},
    {brand:'Callaway', model:'X FORGED ウェッジ 2026 58°', spec:'標準はCグラインド、バンス10°。同じロフトの手持ち品と比較。'},
  ],
  'g440-7w-4h-spec-comparison-2026': [
    { brand: 'PING', model: 'G440 MAX 7W', spec: '標準ロフト21度。MAX・7Wの表記を確認。' },
    { brand: 'PING', model: 'G440 HYBRID 4H', spec: '標準ロフト23度。#4・4Hの表記を確認。' },
  ],
};
