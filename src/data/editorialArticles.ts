import type { PublicArticle } from '../lib/articles';
import editorialSource from '../../docs/editorial-articles-2026-12-06.json?raw';

// Shared publication source for the site, sitemap and article metadata.
export const editorialArticles: PublicArticle[] = JSON.parse(editorialSource).articles;

export const articleProducts: Record<string, { brand: string; model: string; spec: string; driver?: {model:string;loft:string} }[]> = {
  'i240-single-iron-pros': [
    {brand:'PING',model:'i240 アイアン 5番 単品',spec:'市販標準は25度。長い番手を1本補う場合の候補。'},
    {brand:'PING',model:'i240 アイアン セット',spec:'開始番手とライ角のカラーコードを確認。'},
    {brand:'PING',model:'i240 アイアン 4番 単品',spec:'市販標準は22度。佐久間朱莉の調整後とは異なります。'},
  ],
  'g430-hybrid-26-pros': [
    {brand:'PING',model:'G430 ハイブリッド 5U 26度',spec:'2人に共通の5番。リシャフト歴と長さを確認。'},
    {brand:'PING',model:'G430 ハイブリッド 6U 30度',spec:'金田久美子が7番アイアンの代わりに使った番手。'},
  ],
  'stealth-rescue-5u-6u-pros': [
    {brand:'テーラーメイド',model:'ステルス レスキュー 6U 28度',spec:'原江里菜の記録にある番手。初代の6番と現在の長さを確認。'},
    {brand:'テーラーメイド',model:'ステルス レスキュー 5U 25度',spec:'2人に共通の5番。ステルス2との取り違えに注意。'},
  ],
  'zxi-3w-5w-or-3h': [
    {brand:'スリクソン',model:'ZXi フェアウェイウッド 5W 18度',spec:'2024年発売の5番。中古ではクラブ長の測り方も確認。'},
    {brand:'スリクソン',model:'ZXi ハイブリッド 3番 19度',spec:'2024年発売の3番UT。比較表の長さはカーボン仕様。'},
  ],
  'qi4d-7w-9w-pros': [
    {brand:'テーラーメイド',model:'Qi4D フェアウェイウッド 7W 21度',spec:'シェフラーと金子駆大に共通する番手。標準モデルを確認。'},
    {brand:'テーラーメイド',model:'Qi4D フェアウェイウッド 9W 24度',spec:'国内カタログではカスタムのみ。納期とクラブ長を確認。'},
  ],
  'g440-k-9-loft-adjustment': [
    {brand:'PING',model:'G440 K ドライバー 9度',spec:'7.5度までロフトを減らしたい場合。通常モデルの刻印を確認。',driver:{model:'G440 K',loft:'9°'}},
    {brand:'PING',model:'G440 K ドライバー 10.5度',spec:'9度から12度まで試したい場合。HLとの違いに注意。',driver:{model:'G440 K',loft:'10.5°'}},
  ],
  'rtz-wedge-loft-gaps': [
    {brand:'クリーブランド',model:'RTZ ウェッジ 52度',spec:'入谷響の組み合わせ。48度から4度差。'},
    {brand:'クリーブランド',model:'RTZ ウェッジ 54度',spec:'菅楓華の組み合わせ。58度まで4度差。'},
    {brand:'クリーブランド',model:'RTZ ウェッジ 56度',spec:'岡田晃平の組み合わせ。50度と60度の間に。'},
  ],
  'zxi7-zxi5-combo-irons': [
    {brand:'スリクソン',model:'ZXi7 アイアン セット',spec:'5番〜PWでそろえる場合は、5番を含む6本か確認。'},
    {brand:'スリクソン',model:'ZXi5 アイアン 6番 単品',spec:'山下美夢有の組み合わせ。7番からはZXi7。'},
    {brand:'スリクソン',model:'ZXi5 アイアン 7番 単品',spec:'入谷響の組み合わせ。試打用の表記や長さも確認。'},
  ],
  'g440-max-105-shaft-length': [
    {brand:'PING',model:'G440 MAX ドライバー 10.5度',spec:'市販のALTA J CB BLUEは標準46インチ。選手の装着シャフトと異なります。',driver:{model:'G440 MAX',loft:'10.5°'}},
  ],
  'qi4d-core-weight-settings': [
    {brand:'TaylorMade',model:'Qi4D ドライバー 9度',spec:'マキロイの調整前のヘッド表記。LS・MAXを除き、4個のウエイトを確認。',driver:{model:'Qi4D',loft:'9°'}},
    {brand:'TaylorMade',model:'Qi4D ドライバー 10.5度',spec:'コルダのヘッド表記。市販のウエイトやシャフトは選手仕様と異なります。',driver:{model:'Qi4D',loft:'10.5°'}},
  ],
  'xxio-14-5w-7w-or-hybrid': [
    {brand:'ダンロップ',model:'ゼクシオ 14 フェアウェイウッド 5W',spec:'5番の単品。14＋やレディスと区別し、長さの測定方法も確認。'},
    {brand:'ダンロップ',model:'ゼクシオ 14 フェアウェイウッド 7W',spec:'7番の単品。60度法で42.5インチが目安。シャフト交換歴を確認。'},
  ],
  'quantum-max-fast-5u-pros': [
    {brand:'キャロウェイ',model:'QUANTUM MAX FAST ユーティリティ 5H メンズ',spec:'国内メンズの5Hは25°。MAX FASTの表記を確認。'},
    {brand:'キャロウェイ',model:'QUANTUM MAX FAST ユーティリティ 4H メンズ',spec:'国内メンズの4Hは22°。7Wとのキャリー差を確認して選びましょう。'},
  ],
  'zxi-ls-9-vs-10-5-pros': [
    {brand:'スリクソン',model:'ZXi LS ドライバー 9度',spec:'ヘッド表記9°。10.5°の調整品と区別し、ウエイトの位置も確認。'},
    {brand:'スリクソン',model:'ZXi LS ドライバー 10.5度',spec:'ヘッド表記10.5°。シャフト付きか、ヘッド単体かを確認。'},
  ],
  'g440-max-5w-pro-shafts': [
    {brand:'PING',model:'G440 MAX フェアウェイウッド 5W',spec:'MAXの5番は19°。国内標準長は42.5インチ。シャフトとフレックスを選択してから価格を比較。'},
  ],
  'g440-max-vs-k-driver': [
    {brand:'PING',model:'G440 MAX ドライバー',spec:'MAXの1W。フェアウェイウッドと区別し、長さとロフトを確認。'},
    {brand:'PING',model:'G440 K ドライバー',spec:'通常のKが対象。軽量のK HLとヘッド単体を除いて比較。'},
  ],
  'srixon-zxi-vs-ls-driver-2024': [
    {brand:'スリクソン',model:'ZXi ドライバー 2024',spec:'LS・TR・MAX・RKTの付かないモデル。左右のウエイトを確認。'},
    {brand:'スリクソン',model:'ZXi LS ドライバー 2024',spec:'RKT LSとは別モデル。前後のウエイトとシャフトの長さを確認。'},
  ],
  'quantum-max-fast-5w-4u': [
    {brand:'Callaway',model:'QUANTUM MAX FAST フェアウェイウッド 5W メンズ',spec:'国内メンズ標準は19°、43インチ。W#5の表示を確認。'},
    {brand:'Callaway',model:'QUANTUM MAX FAST ユーティリティ 4H メンズ',spec:'国内メンズ標準は22°、39.875インチ。4Uと4Hはここでは同じ番手。'},
  ],
  'g440-lst-max-5w': [
    {brand:'PING',model:'G440 LST フェアウェイウッド 5W',spec:'19°・標準42.5インチ。LSTの5番を確認。'},
    {brand:'PING',model:'G440 MAX フェアウェイウッド 5W',spec:'19°・標準42.5インチ。MAXとSFTの違いに注意。'},
  ],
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
