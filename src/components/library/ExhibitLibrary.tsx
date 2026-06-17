import { useMemo } from 'react';
import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import { analyzeExhibitPlacements } from '@/utils/ruleEngine';
import type { Exhibit, LightRequirement } from '@/types';
import { Package, Lightbulb, Star, MapPin, AlertTriangle } from 'lucide-react';

const LIGHT_INFO: Record<LightRequirement, { label: string; icon: string; color: string }> = {
  bright: { label: '强光', icon: '☀️', color: 'text-yellow-400' },
  medium: { label: '中光', icon: '🌤️', color: 'text-emerald-400' },
  dim: { label: '柔光', icon: '🌙', color: 'text-indigo-400' },
};

const TYPE_INFO: Record<string, { label: string; color: string; bg: string }> = {
  painting: { label: '油画', color: 'text-violet-300', bg: 'bg-violet-500/20 border-violet-500/40' },
  sculpture: { label: '雕塑', color: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-500/40' },
  antique: { label: '古董', color: 'text-emerald-300', bg: 'bg-emerald-500/20 border-emerald-500/40' },
};

export default function ExhibitLibrary() {
  const { levelId, placedExhibits, selectedExhibitId, selectExhibit } = useGameStore();
  const level = levelId ? getLevel(levelId) : null;

  const solvabilityReport = useMemo(() => {
    if (!level) return null;
    return analyzeExhibitPlacements(level, placedExhibits);
  }, [level, placedExhibits]);

  if (!level || !solvabilityReport) return null;

  const placedIds = new Set(placedExhibits.map(p => p.exhibitId));
  const usedCount = placedExhibits.length;
  const totalCount = level.availableExhibits.length;

  const groupedByType = level.availableExhibits.reduce((acc, ex) => {
    if (!acc[ex.type]) acc[ex.type] = [];
    acc[ex.type].push(ex);
    return acc;
  }, {} as Record<string, Exhibit[]>);

  const handleDragStart = (e: React.DragEvent, exhibit: Exhibit) => {
    e.dataTransfer.setData('exhibit', JSON.stringify(exhibit));
    e.dataTransfer.effectAllowed = 'copyMove';
    selectExhibit(exhibit.id);
  };

  return (
    <div className="w-80 shrink-0 flex flex-col h-full bg-gradient-to-b from-[#0D2424]/80 to-[#0A1E1E]/90 backdrop-blur-md border-l border-[#D4A853]/15">
      <div className="p-5 border-b border-[#D4A853]/15">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#D4A853]/15 flex items-center justify-center">
              <Package className="w-5 h-5 text-[#D4A853]" />
            </div>
            <div>
              <h2 className="text-[#F5F1E8] font-bold text-lg leading-tight" style={{ fontFamily: 'Cinzel, serif' }}>
                展品库
              </h2>
              <p className="text-[#F5F1E8]/40 text-xs tracking-wider">拖拽放置到展厅</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-[#D4A853]" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {usedCount}<span className="text-[#F5F1E8]/30 text-base">/{totalCount}</span>
            </div>
            <p className="text-[#F5F1E8]/40 text-[10px] tracking-wider">已使用</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="p-2 rounded-lg bg-[#F5F1E8]/3 border border-[#F5F1E8]/8 text-center">
            <div className="text-xs text-[#F5F1E8]/50 mb-0.5">油画</div>
            <div className="text-sm font-bold text-violet-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(groupedByType.painting?.length ?? 0)}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-[#F5F1E8]/3 border border-[#F5F1E8]/8 text-center">
            <div className="text-xs text-[#F5F1E8]/50 mb-0.5">雕塑</div>
            <div className="text-sm font-bold text-amber-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(groupedByType.sculpture?.length ?? 0)}
            </div>
          </div>
          <div className="p-2 rounded-lg bg-[#F5F1E8]/3 border border-[#F5F1E8]/8 text-center">
            <div className="text-xs text-[#F5F1E8]/50 mb-0.5">古董</div>
            <div className="text-sm font-bold text-emerald-300" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
              {(groupedByType.antique?.length ?? 0)}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
        {Object.entries(groupedByType).map(([type, exhibits]) => {
          const typeInfo = TYPE_INFO[type];
          return (
            <div key={type}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wider border ${typeInfo.bg} ${typeInfo.color}`}>
                  {typeInfo.label}
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-[#F5F1E8]/10 to-transparent" />
              </div>
              <div className="space-y-2.5">
                {exhibits.map(exhibit => {
                  const isPlaced = placedIds.has(exhibit.id);
                  const isSelected = selectedExhibitId === exhibit.id;
                  const lightInfo = LIGHT_INFO[exhibit.lightReq];
                  const exhibitAnalysis = solvabilityReport.exhibits[exhibit.id];
                  const hasNoValidPlacement = !isPlaced && exhibitAnalysis && !exhibitAnalysis.hasValidPlacement;
                  const canDrag = !isPlaced && !hasNoValidPlacement;

                  return (
                    <div
                      key={exhibit.id}
                      draggable={canDrag}
                      onDragStart={e => canDrag && handleDragStart(e, exhibit)}
                      onClick={() => selectExhibit(isSelected ? null : exhibit.id)}
                      className={`
                        relative rounded-xl border p-3 transition-all duration-300
                        ${isPlaced
                          ? 'bg-[#F5F1E8]/3 border-[#D4A853]/30 opacity-60'
                          : hasNoValidPlacement
                          ? 'bg-[#C25B3E]/10 border-[#C25B3E]/40 opacity-70 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#D4A853]/15 border-[#D4A853] shadow-lg shadow-[#D4A853]/15 scale-[1.02] cursor-pointer'
                          : 'bg-[#F5F1E8]/5 border-[#F5F1E8]/10 hover:bg-[#D4A853]/8 hover:border-[#D4A853]/40 hover:-translate-y-0.5 hover:shadow-lg cursor-pointer'
                        }
                      `}
                      title={hasNoValidPlacement ? '当前展厅无满足光线与分区要求的可用位置' : undefined}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`
                            w-14 h-14 shrink-0 rounded-xl flex items-center justify-center text-3xl
                            transition-all duration-300
                            ${isPlaced
                              ? 'bg-[#F5F1E8]/5 grayscale'
                              : 'bg-gradient-to-br from-[#F5F1E8] to-[#E5DDC8] shadow-md'
                            }
                          `}
                          style={{
                            boxShadow: !isPlaced ? 'inset 0 2px 4px rgba(255,255,255,0.6), 0 2px 8px rgba(0,0,0,0.2)' : undefined,
                          }}
                        >
                          {exhibit.emoji}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <h3 className="text-sm font-bold text-[#F5F1E8] truncate leading-tight" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                              {exhibit.name}
                            </h3>
                            <div className="flex items-center gap-1">
                              {hasNoValidPlacement && (
                                <div className="relative group">
                                  <AlertTriangle className="w-4 h-4 text-[#C25B3E] animate-pulse" />
                                  <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block z-50 pointer-events-none">
                                    <div className="bg-[#1A3A3A] border border-[#C25B3E]/40 rounded-lg p-2 text-[10px] text-[#F5F1E8] whitespace-nowrap shadow-xl">
                                      <div className="font-bold text-[#C25B3E] mb-1">⚠ 无法放置</div>
                                      <div className="text-[#F5F1E8]/70">当前展厅无满足光线与分区要求的可用位置
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                              {isPlaced && (
                                <span className="shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-[#8BB8A0]/20 text-[#8BB8A0] border border-[#8BB8A0]/30">
                                  ✓ 已陈列
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 mb-2">
                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${lightInfo.color} bg-black/20`}>
                              <span>{lightInfo.icon}</span>
                              <span>{lightInfo.label}</span>
                            </span>
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium text-[#D4A853] bg-black/20">
                              <Star className="w-2.5 h-2.5 fill-current" />
                              {exhibit.value}
                            </span>
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium text-[#F5F1E8]/60 bg-black/20" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                              {exhibit.width}×{exhibit.height}
                            </span>
                          </div>

                          {exhibit.zoneRequired && (
                            <div className="flex items-center gap-1.5 text-[10px]">
                              <MapPin className="w-3 h-3" style={{
                                color: exhibit.zoneRequired === 'high' ? '#C25B3E' : exhibit.zoneRequired === 'medium' ? '#8BB8A0' : '#90A4AE'
                              }} />
                              <span className="text-[#F5F1E8]/50">需放置于</span>
                              <span className="font-bold" style={{
                                color: exhibit.zoneRequired === 'high' ? '#C25B3E' : exhibit.zoneRequired === 'medium' ? '#8BB8A0' : '#90A4AE'
                              }}>
                                {exhibit.zoneRequired === 'high' ? '高价值区' : exhibit.zoneRequired === 'medium' ? '普通展区' : '亲民区'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {!isPlaced && (
                        <div className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-8 rounded-r-full bg-[#D4A853]/60 opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#D4A853]/15 bg-black/20">
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#D4A853]/5 border border-[#D4A853]/15">
          <Lightbulb className="w-4 h-4 text-[#D4A853] shrink-0 mt-0.5" />
          <div className="text-[11px] text-[#F5F1E8]/60 leading-relaxed space-y-0.5">
            <p><span className="text-[#D4A853] font-bold">拖拽</span> 展品到网格上放置</p>
            <p><span className="text-[#D4A853] font-bold">双击</span> 或按 <span className="font-mono bg-black/30 px-1 rounded">R</span> 旋转展品</p>
            <p><span className="text-[#D4A853] font-bold">Del</span> 移除选中的展品</p>
          </div>
        </div>
      </div>
    </div>
  );
}
