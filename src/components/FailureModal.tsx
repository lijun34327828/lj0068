import { useGameStore } from '@/store/gameStore';
import { AlertTriangle, XCircle, ShieldCheck, Users, Gem, Package, ArrowRight, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FailedRuleKey } from '@/types';

const ruleIconMap: Record<FailedRuleKey, React.ReactNode> = {
  lightAdaptation: <ShieldCheck className="w-5 h-5" />,
  pathWidth: <Users className="w-5 h-5" />,
  valueZoning: <Gem className="w-5 h-5" />,
  exhibitCount: <Package className="w-5 h-5" />,
};

const ruleAccentMap: Record<FailedRuleKey, string> = {
  lightAdaptation: '#D4A853',
  pathWidth: '#8BB8A0',
  valueZoning: '#C25B3E',
  exhibitCount: '#9B8AF0',
};

export default function FailureModal() {
  const { showFailureModal, failureDetails, closeFailureModal, clearHighlight, validationResult } = useGameStore();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (showFailureModal) {
      setTimeout(() => setShowContent(true), 150);
    } else {
      setShowContent(false);
    }
  }, [showFailureModal]);

  const handleClose = () => {
    closeFailureModal();
    clearHighlight();
  };

  const handleScrollToRule = (key: FailedRuleKey) => {
    closeFailureModal();
    setTimeout(() => {
      const el = document.getElementById(`rule-card-${key}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  if (!showFailureModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-[fadeIn_0.3s_ease-out]">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={handleClose}
      />

      <div
        className={`
          relative w-full max-w-lg rounded-3xl overflow-hidden transition-all duration-500
          ${showContent ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-90 translate-y-8'}
        `}
        style={{
          background: `
            radial-gradient(ellipse at 50% 0%, rgba(194,91,62,0.25), transparent 60%),
            linear-gradient(145deg, #1A3030, #0D2020)
          `,
          boxShadow: `
            0 0 0 1px rgba(194,91,62,0.4),
            0 30px 80px rgba(0,0,0,0.6),
            0 0 100px rgba(194,91,62,0.1)
          `,
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C25B3E] via-[#D4A853] to-[#C25B3E]" />

        <div className="p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 relative">
              <div className="absolute inset-0 rounded-full bg-[#C25B3E]/15 animate-ping" />
              <div className="absolute inset-2 rounded-full bg-[#C25B3E]/25" />
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#C25B3E] to-[#E07850] flex items-center justify-center shadow-lg shadow-[#C25B3E]/40">
                <AlertTriangle className="w-8 h-8 text-[#FAE8D8]" />
              </div>
            </div>

            <h2
              className="text-3xl font-bold mb-2 bg-gradient-to-r from-[#C25B3E] via-[#E07850] to-[#C25B3E] bg-clip-text text-transparent"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              陈列未达标
            </h2>
            <p className="text-[#F5F1E8]/60" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '17px' }}>
              共 {failureDetails.length} 项规则需要修正
            </p>
          </div>

          {validationResult && (
            <div className="flex items-center justify-center gap-4 mb-6 pb-6 border-b border-[#F5F1E8]/8">
              <div className="text-center">
                <div
                  className="text-4xl font-bold text-[#D4A853]"
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                >
                  {validationResult.score}
                </div>
                <div className="text-[10px] text-[#F5F1E8]/40 tracking-widest">当前得分</div>
              </div>
              <div className="w-px h-10 bg-[#F5F1E8]/10" />
              <div className="flex items-center gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <span
                    key={i}
                    className={`text-2xl transition-all duration-700 ${
                      i < (validationResult.stars ?? 0)
                        ? 'text-[#D4A853] scale-100'
                        : 'text-[#F5F1E8]/15 scale-90'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3 max-h-[320px] overflow-y-auto custom-scrollbar pr-1 mb-6">
            {failureDetails.map((item, idx) => (
              <div
                key={item.key}
                className={`
                  relative rounded-2xl border overflow-hidden cursor-pointer group
                  transition-all duration-300 hover:scale-[1.01]
                  bg-gradient-to-br from-[#C25B3E]/10 to-transparent
                  border-[#C25B3E]/30 hover:border-[#C25B3E]/60
                `}
                onClick={() => handleScrollToRule(item.key)}
                style={{ animationDelay: `${0.1 + idx * 0.1}s` }}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-10 h-10 rounded-xl shrink-0 flex items-center justify-center"
                      style={{
                        background: `${ruleAccentMap[item.key]}25`,
                        color: ruleAccentMap[item.key],
                      }}
                    >
                      {ruleIconMap[item.key]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-bold text-[#F5F1E8] text-sm" style={{ fontFamily: 'Cinzel, serif' }}>
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <XCircle className="w-4 h-4 text-[#C25B3E]" />
                          <span className="text-[11px] text-[#C25B3E] font-medium">未通过</span>
                        </div>
                      </div>
                      <p className="text-xs text-[#F5F1E8]/50 mb-2">{item.message}</p>

                      {item.details.length > 0 && (
                        <div className="space-y-1">
                          {item.details.slice(0, 3).map((detail, dIdx) => (
                            <div
                              key={dIdx}
                              className="flex items-start gap-1.5 text-[11px] text-[#FFB099] bg-[#C25B3E]/10 rounded-lg px-2.5 py-1.5"
                            >
                              <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5 text-[#C25B3E]" />
                              <span className="leading-snug">{detail}</span>
                            </div>
                          ))}
                          {item.details.length > 3 && (
                            <div className="text-[10px] text-[#F5F1E8]/35 pl-4">
                              ...还有 {item.details.length - 3} 条提示，点击查看详情
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity pt-1">
                      <ArrowRight className="w-4 h-4 text-[#C25B3E]" />
                    </div>
                  </div>
                </div>

                <div
                  className="absolute left-0 top-0 bottom-0 w-1"
                  style={{ backgroundColor: ruleAccentMap[item.key] }}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleClose}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#F5F1E8]/8 hover:bg-[#F5F1E8]/15 text-[#F5F1E8]/80 hover:text-[#F5F1E8] border border-[#F5F1E8]/15 hover:border-[#F5F1E8]/25 transition-all text-sm font-medium group"
            >
              <RotateCcw className="w-4 h-4 group-hover:rotate-[-180deg] transition-transform duration-500" />
              <span>继续调整</span>
            </button>
            <button
              onClick={handleClose}
              className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#C25B3E] to-[#E07850] hover:from-[#E07850] hover:to-[#F09870] text-[#FAE8D8] font-bold text-sm shadow-lg shadow-[#C25B3E]/25 hover:shadow-[#C25B3E]/40 hover:-translate-y-0.5 transition-all group"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              <span>我知道了</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
