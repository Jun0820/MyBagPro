import type { DiagnosisAnswers } from '../pages/ball-diagnosis/BallDiagnosisApp';

const BALL_IMAGE = '/articles/golf-balls-club-pexels-6572967.jpg';

export interface GolfBall {
  id: string;
  name: string;
  brand: string;
  type: string;
  img: string; // URL for the image
  desc: string;
  profiles: {
    targetSpeed: string[]; // e.g., ['44-47', '48-49', 'over50']
    targetScore: string[];
    targetConcern: string[]; // focus areas
    targetTrajectory: string[]; // compatible ball flights
  };
  radar: {
    distance: number; // 1-5 scale
    spin: number;
    feel: number;
  };
}

// 2026 Latest Golf Balls Database
export const BALL_DATABASE: GolfBall[] = [
  {
    id: 'prov1x-2025',
    name: 'Pro V1x',
    brand: 'Titleist',
    type: 'スピン系・高弾道',
    img: BALL_IMAGE,
    desc: '最新のデュアルコア技術により、ドライバーでの圧倒的な低スピンとアイアンでの高弾道・高スピンを両立させたフラッグシップモデル。',
    profiles: {
      targetSpeed: ['44-47', '48-49', 'over50'],
      targetScore: ['under80', '80s', '90s'],
      targetConcern: ['distance', 'spin'],
      targetTrajectory: ['draw', 'straight'],
    },
    radar: { distance: 5, spin: 5, feel: 4 },
  },
  {
    id: 'prov1-2025',
    name: 'Pro V1',
    brand: 'Titleist',
    type: 'スピン系・中弾道',
    img: BALL_IMAGE,
    desc: 'すべてのゴルファーに推奨される完成度。Xと比べて中弾道で、より柔らかい打感と優れたショートゲームコントロールを提供。',
    profiles: {
      targetSpeed: ['40-43', '44-47', '48-49'],
      targetScore: ['under80', '80s', '90s', 'over100'],
      targetConcern: ['feel', 'spin', 'stability'],
      targetTrajectory: ['fade', 'straight', 'slice'],
    },
    radar: { distance: 4.5, spin: 5, feel: 5 },
  },
  {
    id: 'tp5-2026',
    name: 'TP5',
    brand: 'TaylorMade',
    type: '5ピース・スピン系',
    img: BALL_IMAGE,
    desc: '独自の5層構造がもたらすグリーン周りでの最強のスピン量。アプローチをとにかく食いつかせたいプレーヤー向け。',
    profiles: {
      targetSpeed: ['40-43', '44-47'],
      targetScore: ['under80', '80s', '90s'],
      targetConcern: ['spin', 'feel'],
      targetTrajectory: ['draw', 'fade', 'straight'],
    },
    radar: { distance: 4, spin: 5, feel: 5 },
  },
  {
    id: 'tp5x-2026',
    name: 'TP5x',
    brand: 'TaylorMade',
    type: '5ピース・ディスタンス',
    img: BALL_IMAGE,
    desc: 'ツアーレベルのボールの中でトップクラスの初速。風に負けない強弾道で、5層フェースが飛距離を限界まで引き上げる。',
    profiles: {
      targetSpeed: ['44-47', '48-49', 'over50'],
      targetScore: ['under80', '80s', '90s'],
      targetConcern: ['distance', 'stability'],
      targetTrajectory: ['draw', 'straight', 'slice'],
    },
    radar: { distance: 5, spin: 4, feel: 3.5 },
  },
  {
    id: 'chrome-tour-2026',
    name: 'Chrome Tour',
    brand: 'Callaway',
    type: 'スピン系・ディスタンス',
    img: BALL_IMAGE,
    desc: '2026年モデルのCallawayツアーボール。飛距離、弾道の安定性、ショートゲームスピンのバランスを重視した主力モデル。',
    profiles: {
      targetSpeed: ['44-47', '48-49'],
      targetScore: ['under80', '80s'],
      targetConcern: ['distance', 'spin', 'stability'],
      targetTrajectory: ['draw', 'fade', 'straight'],
    },
    radar: { distance: 4.8, spin: 4.8, feel: 4.5 },
  },
  {
    id: 'chrome-tour-td-2026',
    name: 'Chrome Tour Triple Diamond',
    brand: 'Callaway',
    type: '低スピン・強弾道',
    img: BALL_IMAGE,
    desc: '2026年に発表された低スピン寄りのツアーボール。速いスイングで吹け上がりを抑え、前に強い弾道を作りたいプレーヤー向け。',
    profiles: {
      targetSpeed: ['48-49', 'over50'],
      targetScore: ['under80', '80s'],
      targetConcern: ['distance', 'stability'],
      targetTrajectory: ['straight', 'hook'],
    },
    radar: { distance: 5, spin: 4, feel: 3.5 },
  },
  {
    id: 'zstar-diamond-2025',
    name: 'Z-STAR ◆ (Diamond)',
    brand: 'Srixon',
    type: 'スピン系・アイアン強化',
    img: BALL_IMAGE,
    desc: 'アイアンでの強烈なスピンと飛距離性能を兼ね備えたモダンプロファイル。ハードヒッターがピンをデッドに狙うためのボール。',
    profiles: {
      targetSpeed: ['48-49', 'over50'],
      targetScore: ['under80', '80s'],
      targetConcern: ['spin', 'distance'],
      targetTrajectory: ['fade', 'straight', 'hook'],
    },
    radar: { distance: 4.5, spin: 5, feel: 4 },
  },
  {
    id: 'avx-2026',
    name: 'AVX',
    brand: 'Titleist',
    type: '低弾道・低スピン',
    img: BALL_IMAGE,
    desc: '極めて柔らかい打感と、吹け上がりを抑えた低弾道が特徴。スライスやフックの曲がり幅を抑えたいプレーヤーの救世主。',
    profiles: {
      targetSpeed: ['under40', '40-43', '44-47'],
      targetScore: ['90s', 'over100'],
      targetConcern: ['stability', 'feel'],
      targetTrajectory: ['slice', 'hook'],
    },
    radar: { distance: 4.5, spin: 3, feel: 5 },
  },
  {
    id: 'tour-response-2026',
    name: 'Tour Response',
    brand: 'TaylorMade',
    type: 'ウレタン系・バランス重視',
    img: BALL_IMAGE,
    desc: 'ツアー系ボールの性能に近づけつつ、価格とやさしさのバランスを取りたい人向け。ソフトな打感で幅広く使いやすいモデル。',
    profiles: {
      targetSpeed: ['40-43', '44-47'],
      targetScore: ['80s', '90s', 'over100'],
      targetConcern: ['feel', 'spin', 'stability'],
      targetTrajectory: ['straight', 'slice'],
    },
    radar: { distance: 4, spin: 4, feel: 4.5 },
  },
  {
    id: 'speedsoft-2026',
    name: 'SpeedSoft',
    brand: 'TaylorMade',
    type: 'ソフト系・やさしい飛距離',
    img: BALL_IMAGE,
    desc: 'TaylorMadeの現行ソフト系ディスタンスボール。低めのヘッドスピードでもつぶしやすく、楽に飛距離を出したい人向け。',
    profiles: {
      targetSpeed: ['under40', '40-43'],
      targetScore: ['90s', 'over100'],
      targetConcern: ['distance', 'feel'],
      targetTrajectory: ['slice', 'straight'],
    },
    radar: { distance: 4, spin: 2.5, feel: 5 },
  },
  {
    id: 'tour-b-xs-2026',
    name: 'TOUR B XS',
    brand: 'Bridgestone',
    type: 'スピン系・ソフトフィーリング',
    img: BALL_IMAGE,
    desc: '2026年TOUR Bシリーズのスピン重視モデル。アプローチの止まり方と柔らかい打感を重視したいゴルファー向け。',
    profiles: {
      targetSpeed: ['40-43', '44-47', '48-49'],
      targetScore: ['under80', '80s', '90s'],
      targetConcern: ['spin', 'feel'],
      targetTrajectory: ['draw', 'fade', 'straight'],
    },
    radar: { distance: 4.5, spin: 5, feel: 5 },
  },
  {
    id: 'tour-b-x-2026',
    name: 'TOUR B X',
    brand: 'Bridgestone',
    type: 'ディスタンス系・ツアー',
    img: BALL_IMAGE,
    desc: '2026年TOUR Bシリーズの飛距離重視モデル。ドライバー初速とツアーレベルのグリーン周り性能を両立したい人向け。',
    profiles: {
      targetSpeed: ['44-47', '48-49', 'over50'],
      targetScore: ['under80', '80s', '90s'],
      targetConcern: ['distance', 'stability'],
      targetTrajectory: ['straight', 'draw'],
    },
    radar: { distance: 5, spin: 4.5, feel: 4 },
  },
  {
    id: 'e12-straight-2026',
    name: 'e12 Straight',
    brand: 'Bridgestone',
    type: '直進性・曲がり軽減',
    img: BALL_IMAGE,
    desc: 'Bridgestoneの現行e12シリーズ。フックやスライスを減らしながら前に進む弾道を求める人向け。',
    profiles: {
      targetSpeed: ['under40', '40-43', '44-47'],
      targetScore: ['90s', 'over100'],
      targetConcern: ['stability', 'distance'],
      targetTrajectory: ['slice', 'hook'],
    },
    radar: { distance: 4.3, spin: 2.5, feel: 4 },
  }
];


/**
 * 簡易的なマッチングアルゴリズム
 * 各質問の回答とボールのプロファイルを照らし合わせ、スコアを算出する。
 */
// Rank catalog entries by matching conditions. The points are only for sorting.
export function calculateDiagnosis(answers: DiagnosisAnswers) {
  const hs = answers.headSpeed;
  const range = hs < 40 ? 'under40' : hs < 44 ? '40-43' : hs < 48 ? '44-47' : hs < 50 ? '48-49' : 'over50';
  const goals:Record<string,string> = {distance:'飛距離',spin:'スピン',stability:'直進性'};
  const priorities = [...new Set(answers.priority || [])].filter(key=>goals[key]);
  const candidates = BALL_DATABASE.map(ball=>{
    let score = 0;
    const reasons:string[] = [];
    if(hs>0 && ball.profiles.targetSpeed.includes(range)){
      score+=30;
      reasons.push('設定したヘッドスピードが対象範囲内');
    }
    const matches = priorities.filter(key=>ball.profiles.targetConcern.includes(key));
    if(matches.length){
      score+=25*matches.length/priorities.length;
      reasons.push(matches.map(key=>goals[key]).join('・')+'を重視');
    }
    if(answers.approachStyle==='spin' && ball.radar.spin>=4.5){
      score+=10; reasons.push('アプローチのスピンを重視');
    }
    if(answers.approachStyle==='running' && ball.radar.feel>=4){
      score+=10; reasons.push('転がすアプローチで柔らかめの打感を比較');
    }
    if(answers.mode==='pro') {
      const diff=Math.abs(ball.radar.feel-(5-(answers.ballHardness-50)/12.5));
      score+=Math.max(0,10-diff*5);
      if(diff<=0.5) reasons.push('希望する打感に近い');
      if(answers.missTendencies?.some(m=>m==='slice'||m==='hook') && ball.profiles.targetConcern.includes('stability')){
        score+=10; reasons.push('左右のミスに対して直進性を比較');
      }
      if(answers.missTendencies?.includes('distance_loss') && ball.profiles.targetConcern.includes('distance')){
        score+=10; reasons.push('飛距離不足に対して飛びを比較');
      }
      if(answers.favoriteBrands?.some(id=>id.toLowerCase()===ball.brand.toLowerCase())){
        score+=20; reasons.push('希望メーカーに一致');
      }
    }
    return {ball,score,reasons};
  }).sort((a,b)=>b.score-a.score);
  const {ball,reasons}=candidates[0];
  return {ball,reasons,
    softAlternative:candidates.find(c=>c.ball.radar.feel>ball.radar.feel)?.ball,
    hardAlternative:candidates.find(c=>c.ball.radar.feel<ball.radar.feel)?.ball,
  };
}
