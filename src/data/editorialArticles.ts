import type { PublicArticle } from '../lib/articles';
import editorialSource from '../../docs/editorial-articles-2026-12-06.json?raw';

// Shared publication source for the site, sitemap and article metadata.
export const editorialArticles: PublicArticle[] = JSON.parse(editorialSource).articles;

export const articleProducts: Record<string, { brand: string; model: string; spec: string }[]> = {
  'g440-max-3w-4w-5w': [
    {brand:'PING', model:'G440 MAX フェアウェイウッド 3W', spec:'15°・標準43インチ。ティーからの使い勝手も確認。'},
    {brand:'PING', model:'G440 MAX フェアウェイウッド 4W', spec:'17°・標準43インチ。3Wと同じ長さ。'},
    {brand:'PING', model:'G440 MAX フェアウェイウッド 5W', spec:'19°・標準42.5インチ。芝からの打点を比較。'},
    {brand:'PING', model:'G440 MAX フェアウェイウッド 7W', spec:'21°・標準42インチ。下のUTとの距離差も確認。'},
  ],
  'srixon-z-star-xv-diamond-2025': [
    {brand:'スリクソン',model:'Z-STAR 2025 ゴルフボール',spec:'XVやダイヤモンドの表記がない標準モデル。'},
    {brand:'スリクソン',model:'Z-STAR XV 2025 ゴルフボール',spec:'箱のXV表記を確認。色と球数も比較。'},
    {brand:'スリクソン',model:'Z-STAR ダイヤモンド 2025 ゴルフボール',spec:'ダイヤモンドの表記と年式を確認。'},
  ],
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
