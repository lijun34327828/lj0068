import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import { BarChart3, Layers, Coins, Eye, TrendingUp, Sparkles } from 'lucide-react';

export default function StatsPanel() {
  const { levelId, placedExhibits, validationResult, visitorPath } = useGameStore();
  const level = levelId ? getLevel(levelId) : null;

  if (!level) return null;

  const totalValue = placedExhibits.reduce((sum, p) => {
    const ex = level.availableExhibits.find(e => e.id === p.exhibitId);
    return sum + (ex?.value ?? 0);
  }, 0);

  const maxPossibleValue = level.availableExhibits.reduce((s, e) => s + e.value, 0);

  const typeCount = placedExhibits.reduce(
    (acc, p) => {
      const ex = level.availableExhibits.find(e => e.id === p.exhibitId);
      if (ex) acc[ex.type] = (acc[ex.type] ?? 0) + 1;
      return acc;
    },
    { painting: 0, sculpture: 0, antique: 0 } as Record<string, number>
  );

  const typeTotal = level.availableExhibits.reduce(
    (acc, e) => {
      acc[e.type] = (acc[e.type] ?? 0) + 1;
      return acc;
    },
    { painting: 0, sculpture: 0, antique: 0 } as Record<string, number>
  );

  const efficiency = validationResult?.pathEfficiency ?? 0;
  const visitedCount = validationResult?.visitedExhibits?.length ?? 0;

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-br from-[#D4A853]/8 to-transparent border border-[#D4A853]/15">
        <h3 className="text-sm font-bold text-[#F5F1E8] mb-3 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
          <BarChart3 className="w-4 h-4 text-[#D4A853]" />
          陈列统计
        </h3>

        <div className="space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#F5F1E8]/60">
                <Layers className="w-3.5 h-3.5" />
                <span>展台使用</span>
              </div>
              <div className="text-xs">
                <span className="text-[#D4A853] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {placedExhibits.length}
                </span>
                <span className="text-[#F5F1E8]/30"> / {level.availableExhibits.length}</span>
              </div>
            </div>
            <div className="h-2 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D4A853] to-[#8BB8A0] transition-all duration-700 ease-out"
                style={{
                  width: `${(placedExhibits.length / level.availableExhibits.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#F5F1E8]/60">
                <Coins className="w-3.5 h-3.5" />
                <span>展品总价值</span>
              </div>
              <div className="text-xs">
                <span className="text-[#C25B3E] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {totalValue}
                </span>
                <span className="text-[#F5F1E8]/30"> / {maxPossibleValue}★</span>
              </div>
            </div>
            <div className="h-2 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#C25B3E] via-[#D4A853] to-[#8BB8A0] transition-all duration-700 ease-out"
                style={{ width: `${maxPossibleValue > 0 ? (totalValue / maxPossibleValue) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-[#F5F1E8]/60">
                <Eye className="w-3.5 h-3.5" />
                <span>动线参观覆盖</span>
              </div>
              <div className="text-xs">
                <span className="text-[#8BB8A0] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {Math.round(efficiency * 100)}
                </span>
                <span className="text-[#F5F1E8]/30">%</span>
              </div>
            </div>
            <div className="h-2 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8BB8A0] to-[#D4A853] transition-all duration-700 ease-out"
                style={{ width: `${efficiency * 100}%` }}
              />
            </div>
            {placedExhibits.length > 0 && (
              <div className="mt-1.5 text-[10px] text-[#F5F1E8]/40 text-right">
                已参观 {visitedCount} / {placedExhibits.length} 件展品
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
        <h3 className="text-sm font-bold text-[#F5F1E8] mb-3 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
          <TrendingUp className="w-4 h-4 text-[#8BB8A0]" />
          展品分类
        </h3>

        <div className="space-y-2.5">
          {[
            { type: 'painting', label: '油画', color: '#A78BFA', emoji: '🖼️' },
            { type: 'sculpture', label: '雕塑', color: '#F59E0B', emoji: '🗿' },
            { type: 'antique', label: '古董', color: '#10B981', emoji: '🏺' },
          ].map(item => {
            const count = typeCount[item.type] ?? 0;
            const total = typeTotal[item.type] ?? 0;
            const percent = total > 0 ? (count / total) * 100 : 0;

            return (
              <div key={item.type}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="text-sm">{item.emoji}</span>
                    <span className="text-[#F5F1E8]/70">{item.label}</span>
                  </div>
                  <span
                    className="text-xs font-bold"
                    style={{ color: item.color, fontFamily: 'JetBrains Mono, monospace' }}
                  >
                    {count}/{total}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-black/30 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${percent}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {validationResult && (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#8BB8A0]/10 to-[#D4A853]/10 border border-[#D4A853]/20">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[#D4A853]" />
            <h3 className="text-sm font-bold text-[#F5F1E8]" style={{ fontFamily: 'Cinzel, serif' }}>
              综合评分
            </h3>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
              <span className="text-xs text-[#F5F1E8]/60">光线适配得分</span>
              <span className="text-sm font-bold text-yellow-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {validationResult.lightAdaptation.passed ? '30' : '0'}/30
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
              <span className="text-xs text-[#F5F1E8]/60">通行宽度得分</span>
              <span className="text-sm font-bold text-emerald-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {validationResult.pathWidth.passed ? '25' : '0'}/25
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
              <span className="text-xs text-[#F5F1E8]/60">价值分区分得</span>
              <span className="text-sm font-bold text-rose-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {validationResult.valueZoning.passed ? '25' : '0'}/25
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
              <span className="text-xs text-[#F5F1E8]/60">陈列数量奖励</span>
              <span className="text-sm font-bold text-[#D4A853]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {placedExhibits.length >= level.requiredExhibitCount ? '10' : '0'}/10
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-black/20">
              <span className="text-xs text-[#F5F1E8]/60">动线效率奖励</span>
              <span className="text-sm font-bold text-cyan-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                {Math.round(efficiency * 10)}/10
              </span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#F5F1E8]/10 flex items-center justify-between">
            <span className="text-sm text-[#F5F1E8]/70">最终得分</span>
            <span
              className="text-3xl font-bold bg-gradient-to-r from-[#D4A853] via-[#E5B862] to-[#8BB8A0] bg-clip-text text-transparent"
              style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
              {validationResult.score}
            </span>
          </div>
        </div>
      )}

      {visitorPath.length > 0 && (
        <div className="p-3 rounded-2xl bg-[#8BB8A0]/10 border border-[#8BB8A0]/20 text-center">
          <div className="text-[10px] text-[#F5F1E8]/50 tracking-widest mb-1">参观路径</div>
          <div className="text-2xl font-bold text-[#8BB8A0]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
            {visitorPath.length}
          </div>
          <div className="text-[10px] text-[#F5F1E8]/40">步 · 从入口到出口</div>
        </div>
      )}
    </div>
  );
}
