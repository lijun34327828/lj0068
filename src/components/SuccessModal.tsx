import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { getLevel, LEVELS } from '@/data/levels';
import { Trophy, Star, RotateCcw, ChevronRight, Sparkles, Home } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SuccessModal() {
  const navigate = useNavigate();
  const { levelId, validationResult, showSuccessModal, closeSuccessModal, initLevel } = useGameStore();
  const level = levelId ? getLevel(levelId) : null;
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (showSuccessModal) {
      setTimeout(() => setShowContent(true), 150);
    } else {
      setShowContent(false);
    }
  }, [showSuccessModal]);

  if (!showSuccessModal || !validationResult || !level) return null;

  const levelIds = Object.keys(LEVELS);
  const currentIdx = levelIds.indexOf(level.id);
  const nextLevelId = currentIdx < levelIds.length - 1 ? levelIds[currentIdx + 1] : null;

  const handleReplay = () => {
    closeSuccessModal();
    initLevel(level.id);
  };

  const handleNextLevel = () => {
    closeSuccessModal();
    if (nextLevelId) {
      navigate(`/game/${nextLevelId}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-[fadeIn_0.3s_ease-out]">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={closeSuccessModal}
      />

      <div
        className={`
          relative w-full max-w-md rounded-3xl overflow-hidden transition-all duration-500
          ${showContent ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-8'}
        `}
        style={{
          background: `
            radial-gradient(ellipse at 50% 0%, rgba(212,168,83,0.3), transparent 60%),
            linear-gradient(145deg, #1A3A3A, #0D2424)
          `,
          boxShadow: `
            0 0 0 1px rgba(212,168,83,0.4),
            0 30px 80px rgba(0,0,0,0.6),
            0 0 100px rgba(212,168,83,0.15)
          `,
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C25B3E] via-[#D4A853] to-[#8BB8A0]" />

        <div className="p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 relative">
              <div className="absolute inset-0 rounded-full bg-[#D4A853]/20 animate-ping" />
              <div className="absolute inset-2 rounded-full bg-[#D4A853]/30" />
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#D4A853] to-[#E5B862] flex items-center justify-center shadow-lg shadow-[#D4A853]/40">
                <Trophy className="w-8 h-8 text-[#1A3A3A]" />
              </div>
              <Sparkles
                className="absolute -top-1 -right-1 w-6 h-6 text-[#D4A853]"
                style={{ animation: 'spin 4s linear infinite' }}
              />
            </div>

            <h2
              className="text-3xl font-bold mb-2 bg-gradient-to-r from-[#D4A853] via-[#F0D090] to-[#E5B862] bg-clip-text text-transparent"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              通关成功!
            </h2>
            <p className="text-[#F5F1E8]/60" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '17px' }}>
              {level.name} · 完美陈列方案
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 mb-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="relative transition-all duration-700"
                style={{
                  animationDelay: `${0.3 + i * 0.15}s`,
                  transform: i < validationResult.stars ? 'scale(1)' : 'scale(0.9)',
                }}
              >
                {i < validationResult.stars && (
                  <div className="absolute inset-0 animate-ping opacity-40">
                    <Star className="w-12 h-12 text-[#D4A853] fill-current" />
                  </div>
                )}
                <Star
                  className={`w-12 h-12 transition-all duration-700 ${
                    i < validationResult.stars
                      ? 'text-[#D4A853] fill-current drop-shadow-[0_0_16px_rgba(212,168,83,0.8)]'
                      : 'text-[#F5F1E8]/10'
                  }`}
                  style={{
                    animation:
                      i < validationResult.stars
                        ? `bounceIn 0.6s ease-out ${0.3 + i * 0.15}s both`
                        : undefined,
                  }}
                />
              </div>
            ))}
          </div>

          <div className="relative mb-6">
            <div
              className="text-center p-5 rounded-2xl border"
              style={{
                background: 'linear-gradient(145deg, rgba(212,168,83,0.1), rgba(139,184,160,0.05))',
                borderColor: 'rgba(212,168,83,0.25)',
              }}
            >
              <div className="text-[10px] text-[#F5F1E8]/40 tracking-widest mb-1">最终得分</div>
              <div
                className="text-5xl font-bold mb-2 bg-gradient-to-r from-[#D4A853] via-[#F0D090] to-[#8BB8A0] bg-clip-text text-transparent"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {validationResult.score}
              </div>
              <div className="text-xs text-[#F5F1E8]/50">
                {validationResult.score >= 90
                  ? '策展大师级别！无可挑剔的陈列方案'
                  : validationResult.score >= 75
                  ? '优秀的策展水平，布局非常合理'
                  : '顺利通关，继续优化可获得更高评价'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            <div className="p-3 rounded-xl bg-black/25 text-center">
              <div className={`text-lg font-bold mb-0.5 ${validationResult.lightAdaptation.passed ? 'text-[#D4A853]' : 'text-[#C25B3E]'}`}>
                {validationResult.lightAdaptation.passed ? '✓' : '✗'}
              </div>
              <div className="text-[10px] text-[#F5F1E8]/50">光线适配</div>
            </div>
            <div className="p-3 rounded-xl bg-black/25 text-center">
              <div className={`text-lg font-bold mb-0.5 ${validationResult.pathWidth.passed ? 'text-[#8BB8A0]' : 'text-[#C25B3E]'}`}>
                {validationResult.pathWidth.passed ? '✓' : '✗'}
              </div>
              <div className="text-[10px] text-[#F5F1E8]/50">通行宽度</div>
            </div>
            <div className="p-3 rounded-xl bg-black/25 text-center">
              <div className={`text-lg font-bold mb-0.5 ${validationResult.valueZoning.passed ? 'text-[#C25B3E]' : 'text-[#C25B3E]'}`}>
                {validationResult.valueZoning.passed ? '✓' : '✗'}
              </div>
              <div className="text-[10px] text-[#F5F1E8]/50">价值分区</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleReplay}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#F5F1E8]/8 hover:bg-[#F5F1E8]/15 text-[#F5F1E8]/80 hover:text-[#F5F1E8] border border-[#F5F1E8]/15 hover:border-[#F5F1E8]/25 transition-all text-sm font-medium group"
            >
              <RotateCcw className="w-4 h-4 group-hover:rotate-[-180deg] transition-transform duration-500" />
              <span>重新挑战</span>
            </button>
            {nextLevelId ? (
              <button
                onClick={handleNextLevel}
                className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#D4A853] to-[#E5B862] hover:from-[#E5B862] hover:to-[#F0C872] text-[#1A3A3A] font-bold text-sm shadow-lg shadow-[#D4A853]/25 hover:shadow-[#D4A853]/40 hover:-translate-y-0.5 transition-all group"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <span>下一关</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ) : (
              <button
                onClick={() => navigate('/')}
                className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#8BB8A0] to-[#A5C8B0] text-[#1A3A3A] font-bold text-sm shadow-lg hover:-translate-y-0.5 transition-all group"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <Home className="w-4 h-4" />
                <span>返回首页</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
