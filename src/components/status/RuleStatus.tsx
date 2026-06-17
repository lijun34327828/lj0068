import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import type { RuleResult, FailedRuleKey } from '@/types';
import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Users, Gem, Trophy } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface RuleCardProps {
  id?: string;
  icon: React.ReactNode;
  title: string;
  result: RuleResult | null;
  accentColor: string;
  highlight?: boolean;
  children?: React.ReactNode;
}

function RuleCard({ id, icon, title, result, accentColor, highlight, children }: RuleCardProps) {
  const passed = result?.passed ?? null;
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlight && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlight]);

  return (
    <div
      ref={cardRef}
      id={id}
      className={`
        relative rounded-2xl p-4 border transition-all duration-500 overflow-hidden
        ${passed === null
          ? 'bg-[#F5F1E8]/3 border-[#F5F1E8]/10'
          : passed
          ? 'bg-gradient-to-br from-[#8BB8A0]/10 to-transparent border-[#8BB8A0]/40'
          : highlight
          ? 'bg-gradient-to-br from-[#C25B3E]/20 to-transparent border-[#C25B3E]/60 animate-[highlightPulse_1s_ease-in-out_infinite]'
          : 'bg-gradient-to-br from-[#C25B3E]/10 to-transparent border-[#C25B3E]/40 animate-[shake_0.4s_ease-in-out]'
        }
      `}
    >
      {passed === true && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 40px ${accentColor}20`,
          }}
        />
      )}

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors duration-300 ${
                passed === true
                  ? 'bg-[#8BB8A0]/25 text-[#8BB8A0]'
                  : passed === false
                  ? 'bg-[#C25B3E]/25 text-[#C25B3E]'
                  : 'bg-[#F5F1E8]/8 text-[#F5F1E8]/50'
              }`}
            >
              {icon}
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F5F1E8]" style={{ fontFamily: 'Cinzel, serif' }}>
                {title}
              </h3>
              {result && (
                <p
                  className={`text-[11px] mt-0.5 ${
                    passed ? 'text-[#8BB8A0]' : 'text-[#C25B3E]'
                  }`}
                >
                  {result.message}
                </p>
              )}
            </div>
          </div>
          {passed !== null && (
            <div className={`shrink-0 ${passed ? 'text-[#8BB8A0]' : 'text-[#C25B3E]'}`}>
              {passed ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <XCircle className="w-6 h-6" />
              )}
            </div>
          )}
        </div>

        {children}

        {result && result.details.length > 0 && (
          <div className="mt-3 space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar pr-1">
            {result.details.slice(0, 5).map((detail, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2 text-[11px] p-2 rounded-lg ${
                  passed
                    ? 'bg-[#8BB8A0]/10 text-[#8BB8A0]/80'
                    : detail.includes('建议') || detail.includes('不宜')
                    ? 'bg-[#D4A853]/10 text-[#D4A853]/80'
                    : 'bg-[#C25B3E]/10 text-[#C25B3E]/80'
                }`}
              >
                <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{detail}</span>
              </div>
            ))}
            {result.details.length > 5 && (
              <div className="text-[10px] text-[#F5F1E8]/40 text-center pt-1">
                ...还有 {result.details.length - 5} 条提示
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function RuleStatus() {
  const { validationResult, levelId, placedExhibits, highlightFailedRules } = useGameStore();
  const level = levelId ? getLevel(levelId) : null;
  const exhibitCountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (highlightFailedRules.includes('exhibitCount') && exhibitCountRef.current) {
      exhibitCountRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightFailedRules]);

  if (!level) return null;

  const exhibitCountOk = placedExhibits.length >= level.requiredExhibitCount;
  const highlightExhibitCount = highlightFailedRules.includes('exhibitCount');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-[#D4A853]/10 via-[#D4A853]/5 to-transparent border border-[#D4A853]/20">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#D4A853]/15 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-[#D4A853]" />
          </div>
          <div>
            <h2 className="text-[#F5F1E8] font-bold text-base" style={{ fontFamily: 'Cinzel, serif' }}>
              通关判定
            </h2>
            <p className="text-[#F5F1E8]/40 text-xs">实时检测三大陈列规则</p>
          </div>
        </div>
        <div className="text-right">
          <div
            className={`text-3xl font-bold ${
              validationResult?.overallPassed ? 'text-[#8BB8A0]' : 'text-[#D4A853]'
            }`}
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {validationResult?.score ?? 0}
          </div>
          <div className="text-[#F5F1E8]/40 text-[10px] tracking-wider">总分</div>
        </div>
      </div>

      <div
        ref={exhibitCountRef}
        id="rule-exhibitCount"
        className={`
          p-3 rounded-xl border text-center transition-all duration-300
          ${exhibitCountOk
            ? 'bg-[#8BB8A0]/10 border-[#8BB8A0]/30'
            : highlightExhibitCount
            ? 'bg-[#C25B3E]/20 border-[#C25B3E]/60 animate-[highlightPulse_1s_ease-in-out_infinite]'
            : 'bg-[#F5F1E8]/3 border-[#F5F1E8]/10'
          }
        `}
      >
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <span className="text-sm text-[#F5F1E8]/70">展品陈列进度</span>
          {exhibitCountOk ? (
            <CheckCircle2 className="w-4 h-4 text-[#8BB8A0]" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#D4A853]" />
          )}
        </div>
        <div className="flex items-center justify-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-black/30 overflow-hidden max-w-[160px]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                exhibitCountOk ? 'bg-gradient-to-r from-[#8BB8A0] to-[#D4A853]' : 'bg-gradient-to-r from-[#D4A853] to-[#C25B3E]'
              }`}
              style={{
                width: `${Math.min(100, (placedExhibits.length / level.requiredExhibitCount) * 100)}%`,
              }}
            />
          </div>
          <span
            className={`font-bold text-sm ${exhibitCountOk ? 'text-[#8BB8A0]' : 'text-[#F5F1E8]'}`}
            style={{ fontFamily: 'JetBrains Mono, monospace' }}
          >
            {placedExhibits.length}/{level.requiredExhibitCount}
          </span>
        </div>
      </div>

      <RuleCard
        id="rule-lightAdaptation"
        icon={<ShieldCheck className="w-5 h-5" />}
        title="光线适配"
        result={validationResult?.lightAdaptation ?? null}
        accentColor="#D4A853"
        highlight={highlightFailedRules.includes('lightAdaptation')}
      >
        <div className="grid grid-cols-3 gap-1.5 text-[10px]">
          <div className="p-1.5 rounded-lg bg-yellow-500/10 text-center border border-yellow-500/20">
            <div className="text-base mb-0.5">☀️</div>
            <div className="text-yellow-300/80">强光区</div>
          </div>
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-center border border-emerald-500/20">
            <div className="text-base mb-0.5">🌤️</div>
            <div className="text-emerald-300/80">中光区</div>
          </div>
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-center border border-indigo-500/20">
            <div className="text-base mb-0.5">🌙</div>
            <div className="text-indigo-300/80">柔光区</div>
          </div>
        </div>
      </RuleCard>

      <RuleCard
        id="rule-pathWidth"
        icon={<Users className="w-5 h-5" />}
        title="通行宽度"
        result={validationResult?.pathWidth ?? null}
        accentColor="#8BB8A0"
        highlight={highlightFailedRules.includes('pathWidth')}
      >
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-black/20">
          <div className="flex items-center gap-2">
            <span className="text-lg">🚪</span>
            <span className="text-[11px] text-[#F5F1E8]/60">入口 → 出口</span>
            <span className="text-lg">🏛️</span>
          </div>
          <span
            className={`text-xs font-bold ${
              validationResult?.pathWidth.passed ? 'text-[#8BB8A0]' : 'text-[#C25B3E]'
            }`}
          >
            {validationResult?.pathWidth.passed
              ? `路径畅通 (${validationResult.pathWidth.message.match(/\d+/)?.[0] ?? 0}步)`
              : '无有效路径'}
          </span>
        </div>
      </RuleCard>

      <RuleCard
        id="rule-valueZoning"
        icon={<Gem className="w-5 h-5" />}
        title="价值分区"
        result={validationResult?.valueZoning ?? null}
        accentColor="#C25B3E"
        highlight={highlightFailedRules.includes('valueZoning')}
      >
        <div className="grid grid-cols-3 gap-1.5 text-[10px]">
          <div className="p-1.5 rounded-lg bg-[#C25B3E]/10 text-center border border-[#C25B3E]/25">
            <div className="text-[#C25B3E] font-bold text-xs mb-0.5">★4-5</div>
            <div className="text-[#F5F1E8]/60">高价值区</div>
          </div>
          <div className="p-1.5 rounded-lg bg-[#8BB8A0]/10 text-center border border-[#8BB8A0]/25">
            <div className="text-[#8BB8A0] font-bold text-xs mb-0.5">★3</div>
            <div className="text-[#F5F1E8]/60">普通展区</div>
          </div>
          <div className="p-1.5 rounded-lg bg-slate-500/10 text-center border border-slate-500/25">
            <div className="text-slate-300 font-bold text-xs mb-0.5">★1-2</div>
            <div className="text-[#F5F1E8]/60">亲民区</div>
          </div>
        </div>
      </RuleCard>

      {validationResult && (
        <div className="flex items-center justify-center gap-1 py-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`text-3xl transition-all duration-700 ${
                i < (validationResult.stars ?? 0)
                  ? 'text-[#D4A853] scale-100 drop-shadow-[0_0_12px_rgba(212,168,83,0.6)]'
                  : 'text-[#F5F1E8]/15 scale-90'
              }`}
              style={{
                animationDelay: `${i * 0.2}s`,
              }}
            >
              ★
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
