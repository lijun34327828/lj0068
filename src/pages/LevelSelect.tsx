import { useNavigate } from 'react-router-dom';
import { LEVELS } from '@/data/levels';
import type { LevelId } from '@/types';
import { Sparkles, Layers, Target, ChevronRight } from 'lucide-react';

const ruleItems = [
  { icon: '☀️', text: '光线适配：展品需放置在符合光线要求的区域' },
  { icon: '🚶', text: '通行宽度：入口到出口保持连续可通行通道' },
  { icon: '💎', text: '价值分区：高价值展品放置在对应价值区域' },
];

export default function LevelSelect() {
  const navigate = useNavigate();
  const levels = Object.values(LEVELS);

  const handleSelect = (levelId: LevelId) => {
    navigate(`/game/${levelId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F2323] via-[#1A3A3A] to-[#0D1F1F] text-[#F5F1E8] overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#D4A853] rounded-full opacity-5 blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#C25B3E] rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-8 py-12 max-w-6xl">
        <header className="text-center mb-16 animate-[fadeInDown_0.8s_ease-out]">
          <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#D4A853]/10 border border-[#D4A853]/30 mb-6">
            <Sparkles className="w-4 h-4 text-[#D4A853]" />
            <span className="text-[#D4A853] text-sm tracking-widest font-medium">博物馆策展模拟器</span>
          </div>
          <h1 className="text-5xl font-bold mb-4 tracking-wide" style={{ fontFamily: 'Cinzel, serif' }}>
            <span className="text-[#D4A853]">展</span>品<span className="text-[#D4A853]">陈</span>列<span className="text-[#D4A853]">大</span>师
          </h1>
          <p className="text-[#F5F1E8]/60 text-lg max-w-2xl mx-auto leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            在网格化展厅中规划油画、雕塑、古董的陈列位置，
            满足光线、动线与价值分区三大规则，打造完美博物馆体验
          </p>
        </header>

        <section className="mb-14 animate-[fadeIn_1s_ease-out_0.3s_both]">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3" style={{ fontFamily: 'Cinzel, serif' }}>
            <Target className="w-6 h-6 text-[#D4A853]" />
            通关规则
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ruleItems.map((rule, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#F5F1E8]/5 backdrop-blur border border-[#F5F1E8]/10 hover:border-[#D4A853]/40 transition-all duration-500 hover:bg-[#D4A853]/5 hover:-translate-y-1"
                style={{ animation: `fadeInUp 0.6s ease-out ${0.4 + idx * 0.1}s both` }}
              >
                <div className="text-4xl mb-4">{rule.icon}</div>
                <p className="text-[#F5F1E8]/80 leading-relaxed" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '18px' }}>
                  {rule.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="animate-[fadeIn_1s_ease-out_0.6s_both]">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3" style={{ fontFamily: 'Cinzel, serif' }}>
            <Layers className="w-6 h-6 text-[#D4A853]" />
            选择关卡
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {levels.map((level, idx) => (
              <div
                key={level.id}
                onClick={() => handleSelect(level.id)}
                className="group cursor-pointer rounded-3xl overflow-hidden bg-gradient-to-br from-[#F5F1E8]/8 to-[#F5F1E8]/3 backdrop-blur border border-[#F5F1E8]/10 hover:border-[#D4A853]/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#D4A853]/10"
                style={{ animation: `fadeInUp 0.7s ease-out ${0.7 + idx * 0.15}s both` }}
              >
                <div className="p-8">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="px-3 py-1 rounded-full bg-[#D4A853]/20 text-[#D4A853] text-xs font-bold tracking-wider border border-[#D4A853]/30">
                          关卡 {level.id}
                        </span>
                        <div className="flex gap-1">
                          {Array.from({ length: 3 }).map((_, i) => (
                            <span
                              key={i}
                              className={`text-lg ${i < level.difficulty ? 'text-[#D4A853]' : 'text-[#F5F1E8]/20'}`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Cinzel, serif' }}>
                        {level.name}
                      </h3>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-[#D4A853]/10 flex items-center justify-center group-hover:bg-[#D4A853] group-hover:text-[#1A3A3A] transition-all duration-500">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>

                  <p className="text-[#F5F1E8]/60 mb-6 leading-relaxed min-h-[60px]" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '17px' }}>
                    {level.description}
                  </p>

                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-3 rounded-xl bg-[#1A3A3A]/50">
                      <div className="text-2xl font-bold text-[#D4A853] mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {level.gridWidth}×{level.gridHeight}
                      </div>
                      <div className="text-xs text-[#F5F1E8]/50 tracking-wide">网格规格</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-[#1A3A3A]/50">
                      <div className="text-2xl font-bold text-[#C25B3E] mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {level.availableExhibits.length}
                      </div>
                      <div className="text-xs text-[#F5F1E8]/50 tracking-wide">可用展品</div>
                    </div>
                    <div className="text-center p-3 rounded-xl bg-[#1A3A3A]/50">
                      <div className="text-2xl font-bold text-[#8BB8A0] mb-1" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        ≥{level.requiredExhibitCount}
                      </div>
                      <div className="text-xs text-[#F5F1E8]/50 tracking-wide">最少陈列</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {level.availableExhibits.slice(0, 6).map(ex => (
                      <span
                        key={ex.id}
                        className="px-3 py-1.5 rounded-lg bg-[#F5F1E8]/5 border border-[#F5F1E8]/10 text-sm flex items-center gap-1.5"
                      >
                        <span>{ex.emoji}</span>
                        <span className="text-[#F5F1E8]/70">{ex.name}</span>
                      </span>
                    ))}
                    {level.availableExhibits.length > 6 && (
                      <span className="px-3 py-1.5 rounded-lg bg-[#D4A853]/10 text-[#D4A853] text-sm border border-[#D4A853]/20">
                        +{level.availableExhibits.length - 6} 件展品
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-1.5 bg-gradient-to-r from-transparent via-[#D4A853]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-20 text-center text-[#F5F1E8]/30 text-sm" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
          拖拽展品 · 规划动线 · 创造完美陈列
        </footer>
      </div>
    </div>
  );
}
