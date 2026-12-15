import React, { useEffect, useState, useRef } from 'react';
import type { DiagnosisAnswers } from './BallDiagnosisApp';
import { Share2, ArrowRight, RotateCcw, Crosshair, Wind, Flag, Layers } from 'lucide-react';
import { useDiagnosis } from '../../context/DiagnosisContext';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { calculateDiagnosis } from '../../data/golfBalls';
import { TrialShops } from '../../components/TrialShops';

interface ResultScreenProps {
  answers: DiagnosisAnswers;
  onRestart: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ answers, onRestart }) => {
  const navigate = useNavigate();
  const { profile } = useDiagnosis();
  const [showCard, setShowCard] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fallbackDiagnosis = calculateDiagnosis(answers);

  // Consider Pro Mode / MyBag context
  const isProMode = answers.useMyBag && profile.myBag && profile.myBag.clubs.length > 0;
  
  const recommendedBall = fallbackDiagnosis.ball;

  const getDistanceLabel = (value: number) => {
    if (value >= 4.8) return '飛距離をしっかり伸ばしやすい';
    if (value >= 4.2) return '飛距離と安定感のバランスが良い';
    return '無理なく距離を出しやすい';
  };

  const getSpinLabel = (value: number) => {
    if (value >= 4.8) return 'グリーン周りで止めやすい';
    if (value >= 4.0) return 'スピン量をコントロールしやすい';
    return 'スピンを抑えて前に進めやすい';
  };

  const getFeelLabel = (value: number) => {
    if (value >= 4.8) return 'かなりソフトな打感';
    if (value >= 4.0) return 'やわらかめで扱いやすい打感';
    if (value >= 3.2) return 'しっかり感のある打感';
    return '硬めで弾き感のある打感';
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowCard(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const profileLabel = recommendedBall.brand;
  const summaryPoints = [
    getDistanceLabel(recommendedBall.radar.distance),
    getSpinLabel(recommendedBall.radar.spin),
    getFeelLabel(recommendedBall.radar.feel),
  ];

  const fitSummary = fallbackDiagnosis.reasons.length ? '選定の手がかり　'+fallbackDiagnosis.reasons.join('・') : '入力条件に明確な一致がないため、試打の比較用として表示しています。';
  const displayedAlternatives = [
        fallbackDiagnosis.softAlternative ? {
          type: '柔らかめ',
          name: fallbackDiagnosis.softAlternative.brand+" "+fallbackDiagnosis.softAlternative.name,
          reason: 'よりソフトな打感を優先したい場合の候補です。'
        } : null,
        fallbackDiagnosis.hardAlternative ? {
          type: '硬め',
          name: fallbackDiagnosis.hardAlternative.brand+" "+fallbackDiagnosis.hardAlternative.name,
          reason: 'もう少ししっかりした打感を求める場合の候補です。'
        } : null,
      ].filter(Boolean);

  const handleShare = async () => {
    if (!cardRef.current || isSharing) return;
    setIsSharing(true);

    try {
      // 1. Generate Image from DOM
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, // High resolution
        backgroundColor: '#0f172a', // slate-900 baseline
        logging: false,
        useCORS: true, 
      });

      // 2. Convert Canvas to Blob
      canvas.toBlob(async (blob) => {
        if (!blob) throw new Error('Failed to generate image');

        const file = new File([blob], 'mybagpro-diagnosis.png', { type: 'image/png' });

        // 3. Check for Web Share API support with files
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Golf ID 診断結果',
            text: `試打してみたいボールは【${recommendedBall.name}】でした！ #GolfID #ゴルフボール診断 #ゴルフギア`,
            files: [file],
          });
        } else {
          // Fallback: Download the image for unsupported browsers (e.g. PC/old devices)
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'mybagpro-diagnosis.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          alert('結果画像をダウンロードしました。SNSに添付してシェアしてください！');
        }
      }, 'image/png');

    } catch (error) {
      console.error('Sharing failed:', error);
      alert('画像の生成に失敗しました。時間をおいて再試行してください。');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center px-1 py-4 md:px-6 overflow-y-auto pb-24 animate-fadeIn">
      <div className="w-full max-w-5xl flex flex-col">
      {/* Result Header */}
      <div className="text-center mb-4 animate-fadeIn">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-400 ring-1 ring-emerald-500/30">
          <Flag className="w-3.5 h-3.5" />
          診断完了
        </div>
      </div>

      {/* Trading Card Container (Target for html2canvas) */}
      <div 
        ref={cardRef}
        className={`mt-4 transform transition-all duration-700 relative w-full max-w-2xl mx-auto ${showCard ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'}`}
      >
        
        {/* Glow effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 via-emerald-500 to-cyan-500 rounded-3xl blur-md opacity-30 animate-pulse-slow"></div>
        
        <div className="relative overflow-hidden rounded-3xl bg-slate-900/80 shadow-2xl ring-1 ring-slate-700/50 backdrop-blur-xl">
          <div className="relative z-20 p-4 md:p-6">
            <div className="mb-4 text-center">
              <div className="mb-2 text-sm font-bold text-emerald-300">試打候補</div>
              <p className="text-cyan-400 font-bold text-xs md:text-sm mb-2 tracking-widest uppercase">{profileLabel}</p>
              <h2 className="text-2xl md:text-4xl font-black font-eng tracking-tight text-white mb-2 leading-tight">{recommendedBall.name}</h2>
              <div className="inline-block bg-slate-800 px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-400">
                {recommendedBall.type}
              </div>
            </div>

            <div className="mb-4 md:px-8">
              <p className="text-base text-slate-300 leading-relaxed text-center mb-4">
                {fitSummary}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {summaryPoints.map((point) => (
                  <span
                    key={point}
                    className="rounded-full bg-slate-800/70 px-3 py-1 text-xs font-semibold text-slate-200 ring-1 ring-white/10"
                  >
                    {point}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 text-white gap-2 py-4 border-t border-b border-slate-700/50 mb-6">
              <div className="text-center">
                <Wind className="w-5 h-5 mx-auto text-emerald-400 mb-1" />
                <div className="text-[10px] text-slate-400">飛距離</div>
                <div className="font-bold text-sm">LV.{recommendedBall.radar.distance}</div>
              </div>
              <div className="text-center border-l border-r border-slate-700/50">
                <RotateCcw className="w-5 h-5 mx-auto text-cyan-400 mb-1" />
                <div className="text-[10px] text-slate-400">スピン</div>
                <div className="font-bold text-sm">LV.{recommendedBall.radar.spin}</div>
              </div>
              <div className="text-center">
                <Crosshair className="w-5 h-5 mx-auto text-blue-400 mb-1" />
                <div className="text-[10px] text-slate-400">打感</div>
                <div className="font-bold text-sm">LV.{recommendedBall.radar.feel}</div>
              </div>
            </div>

            <p className="text-sm leading-6 text-slate-300">
              上の数値はサイト内の5段階評価です。実測値ではありません。
              {answers.priority?.includes('high') && '高さは評価対象外です。試打で弾道を比べてください。'}
              {isProMode && '登録クラブは'+profile.myBag.clubs.length+'本です。本数やメーカーとの相性は判定していません。'}
            </p>
          </div>
        </div>
      </div>
      <section className="mx-auto mt-4 w-full max-w-2xl rounded-2xl bg-white p-4 text-left text-slate-900">
        <h3 className="font-bold">いつものボールと比べる</h3>
        <p className="mt-2 text-sm leading-6">同じクラブで交互に打ち、ドライバーの着地点とウェッジで着地後に転がる距離を比べましょう。違いが小さければ、買い替えを急ぐ必要はありません。</p>
        <TrialShops brand={recommendedBall.brand} model={recommendedBall.name} ball/>
      </section>

      {/* Alternatives Section */}
      {displayedAlternatives.length > 0 && (
        <div className="mt-8 mb-4 animate-fadeIn" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center gap-2 mb-4 px-1">
            <Layers className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white tracking-wider">打感の違いを比べる</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {displayedAlternatives.map((alt: any, idx: number) => (
              <div key={idx} className="group flex flex-col items-center rounded-2xl bg-slate-800/40 p-4 text-center ring-1 ring-white/5 transition-all hover:-translate-y-1 hover:bg-slate-800/60">
                <div className="text-[10px] font-black text-cyan-400 mb-2 tracking-widest uppercase">{alt.type}</div>
                <div className="text-base font-bold text-white mb-1">{alt.name}</div>
                <div className="text-sm text-slate-200 leading-relaxed">{alt.reason}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 space-y-4">
        {/* Next Step CTA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
            onClick={() => navigate('/mypage')}
            className="relative group overflow-hidden bg-gradient-to-br from-slate-100 to-slate-300 text-slate-900 font-bold py-6 px-8 rounded-2xl shadow-xl hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all active:scale-95 flex items-center justify-between"
            >
            <div className="absolute inset-0 bg-white/40 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-out z-0"></div>
            <div className="text-left relative z-10">
                <div className="text-[10px] text-slate-600 font-black tracking-wider uppercase mb-1">Next Step</div>
                <div className="text-xl tracking-tight">マイページを開く</div>
            </div>
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-white relative z-10 shadow-lg group-hover:scale-110 transition-transform">
                <ArrowRight className="w-6 h-6" />
            </div>
            </button>

            {/* Native Web Share Button (Generates Image & Shares) */}
            <button 
            onClick={handleShare}
            disabled={isSharing}
            className={`flex items-center justify-center gap-3 py-6 rounded-2xl font-black text-lg transition-all text-white
                ${isSharing 
                ? 'bg-slate-700 cursor-not-allowed opacity-80' 
                : 'bg-[#1DA1F2] hover:bg-[#1a8cd8] active:scale-95 shadow-xl shadow-[#1DA1F2]/30'} `}
            >
            {isSharing ? (
                <span className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 画像を生成中...
                </span>
            ) : (
                <>
                <Share2 className="w-6 h-6" />
                結果をSNSにシェア
                </>
            )}
            </button>
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-3 text-sm text-slate-500 font-medium hover:text-slate-300 transition-colors mt-2"
        >
          診断をやり直す
        </button>
      </div>
      </div>
    </div>
  );
};

export default ResultScreen;
