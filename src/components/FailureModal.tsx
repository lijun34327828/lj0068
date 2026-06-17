import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import { AlertTriangle, XCircle, ShieldCheck, Users, Gem, Package, X, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FailedRuleKey } from '@/types';

interface RuleDisplayInfo {
  key: FailedRuleKey;
  icon: React.ReactNode;
  title: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

const RULE_DISPLAY_INFO: Record<Exclude<FailedRuleKey, 'exhibitCount'>, Omit<RuleDisplayInfo, 'key'>> = {
  lightAdaptation: {
    icon: <ShieldCheck className="w-5 h-5" />,
    title: '光线适配',
    color: '#D4A853',
    bgColor: 'rgba(212,168,83,0.1)',
    borderColor: 'rgba(212,168,83,0.3)',
  },
  pathWidth: {
    icon: <Users className="w-5 h-5" />,
    title: '通行宽度',
    color: '#8BB8A0',
    bgColor: 'rgba(139,184,160,0.1)',
    borderColor: 'rgba(139,184,160,0.3)',
  },
  valueZoning: {
    icon: <Gem className="w-5 h-5" />,
    title: '价值分区',
    color: '#C25B3E',
    bgColor: 'rgba(194,91,62,0.1)',
    borderColor: 'rgba(194,91,62,0.3)',
  },
};

export default function FailureModal() {
  const {
    levelId,
    validationResult,
    showFailureModal,
    closeFailureModal,
    placedExhibits,
    highlightFailedRules,
    clearHighlightFailedRules,
  } = useGameStore();
  const level = levelId ? getLevel(levelId) : null;
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (showFailureModal) {
      setTimeout(() => setShowContent(true), 150);
    } else {
      setShowContent(false);
    }
  }, [showFailureModal]);

  if (!showFailureModal || !validationResult || !level) return null;

  const failedRulesList: RuleDisplayInfo[] = [];

  if (highlightFailedRules.includes('exhibitCount')) {
    failedRulesList.push({
      key: 'exhibitCount',
      icon: <Package className="w-5 h-5" />,
      title: '展品数量',
      color: '#D4A853',
      bgColor: 'rgba(212,168,83,0.1)',
      borderColor: 'rgba(212,168,83,0.3)',
    });
  }

  (['lightAdaptation', 'pathWidth', 'valueZoning'] as const).forEach(key => {
    if (highlightFailedRules.includes(key)) {
      failedRulesList.push({
        key,
        ...RULE_DISPLAY_INFO[key],
      });
    }
  });

  const getRuleDetails = (key: FailedRuleKey): { message: string; details: string[] } => {
    if (key === 'exhibitCount') {
      return {
        message: `展品数量不足：当前 ${placedExhibits.length}/${level.requiredExhibitCount} 件`,
        details: [`请至少陈列 ${level.requiredExhibitCount} 件展品`],
      };
    }
    return {
      message: validationResult[key].message,
      details: validationResult[key].details.slice(0, 3),
    };
  };

  const handleClose = () => {
    closeFailureModal();
  };

  const handleAdjust = () => {
    closeFailureModal();
    clearHighlightFailedRules();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 animate-[fadeIn_0.3s_ease-out]">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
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
            linear-gradient(145deg, #2A1A1A, #1A0D0D)
          `,
          boxShadow: `
            0 0 0 1px rgba(194,91,62,0.4),
            0 30px 80px rgba(0,0,0,0.6),
            0 0 100px rgba(194,91,62,0.15)
          `,
        }}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C25B3E] via-[#D4A853] to-[#C25B3E]" />

        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-[#F5F1E8]/50 hover:text-[#F5F1E8] transition-all z-20"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4 relative">
              <div className="absolute inset-0 rounded-full bg-[#C25B3E]/20 animate-pulse" />
              <div className="absolute inset-2 rounded-full bg-[#C25B3E]/30" />
              <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#C25B3E] to-[#D46B4E] flex items-center justify-center shadow-lg shadow-[#C25B3E]/40">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
            </div>

            <h2
              className="text-3xl font-bold mb-2 bg-gradient-to-r from-[#C25B3E] via-[#D4A853] to-[#C25B3E] bg-clip-text text-transparent"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              尚未通关
            </h2>
            <p className="text-[#F5F1E8]/60" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '17px' }}>
              {level.name} · 陈列方案需调整
            </p>
          </div>

          <div className="relative mb-6">
            <div
              className="text-center p-4 rounded-2xl border"
              style={{
                background: 'linear-gradient(145deg, rgba(194,91,62,0.1), rgba(212,168,83,0.05))',
                borderColor: 'rgba(194,91,62,0.25)',
              }}
            >
              <div className="text-[10px] text-[#F5F1E8]/40 tracking-widest mb-1">当前得分</div>
              <div
                className="text-4xl font-bold mb-2 text-[#C25B3E]"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
              >
                {validationResult.score}
              </div>
              <div className="text-xs text-[#F5F1E8]/50">
                {failedRulesList.length} 项规则未通过，请检查下方详情
              </div>
            </div>
          </div>

          <div className="space-y-3 mb-6 max-h-80 overflow-y-auto custom-scrollbar pr-1">
            {failedRulesList.map((rule, idx) => {
              const details = getRuleDetails(rule.key);
              return (
                <div
                  key={rule.key}
                  className="p-4 rounded-2xl border animate-[fadeIn_0.3s_ease-out]"
                  style={{
                    background: rule.bgColor,
                    borderColor: rule.borderColor,
                    animationDelay: `${idx * 0.1}s`,
                  }}
                >
                  <div className="flex items-start gap-3 mb-2">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: `${rule.color}20`, color: rule.color }}
                    >
                      {rule.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3
                          className="text-sm font-bold text-[#F5F1E8]"
                          style={{ fontFamily: 'Cinzel, serif' }}
                        >
                          {rule.title}
                        </h3>
                        <XCircle className="w-4 h-4 text-[#C25B3E] shrink-0" />
                      </div>
                      <p className="text-xs text-[#C25B3E]">{details.message}</p>
                    </div>
                  </div>

                  {details.details.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      {details.details.map((detail, dIdx) => (
                        <div
                          key={dIdx}
                          className="flex items-start gap-2 text-[11px] p-2 rounded-lg bg-black/20"
                        >
                          <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" style={{ color: rule.color }} />
                          <span className="leading-relaxed text-[#F5F1E8]/70">{detail}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleClose}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#F5F1E8]/8 hover:bg-[#F5F1E8]/15 text-[#F5F1E8]/80 hover:text-[#F5F1E8] border border-[#F5F1E8]/15 hover:border-[#F5F1E8]/25 transition-all text-sm font-medium group"
            >
              <X className="w-4 h-4" />
              <span>关闭</span>
            </button>
            <button
              onClick={handleAdjust}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-[#C25B3E] to-[#D46B4E] hover:from-[#D46B4E] hover:to-[#E57B5E] text-white font-bold text-sm shadow-lg shadow-[#C25B3E]/25 hover:shadow-[#C25B3E]/40 hover:-translate-y-0.5 transition-all group"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              <RotateCcw className="w-4 h-4 group-hover:rotate-[-180deg] transition-transform duration-500" />
              <span>调整布局</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
