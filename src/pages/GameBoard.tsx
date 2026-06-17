import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import { LEVELS } from '@/data/levels';
import GridCanvas from '@/components/grid/GridCanvas';
import ExhibitLibrary from '@/components/library/ExhibitLibrary';
import RuleStatus from '@/components/status/RuleStatus';
import ControlPanel from '@/components/control/ControlPanel';
import StatsPanel from '@/components/stats/StatsPanel';
import SuccessModal from '@/components/SuccessModal';
import FailureModal from '@/components/FailureModal';
import { Info, LayoutGrid, Clock } from 'lucide-react';

export default function GameBoard() {
  const { levelId } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const { initLevel, levelId: currentLevelId } = useGameStore();

  useEffect(() => {
    if (levelId && LEVELS[levelId]) {
      initLevel(levelId as '9828' | '3828');
    } else {
      navigate('/');
    }
  }, [levelId, initLevel, navigate]);

  const level = currentLevelId ? getLevel(currentLevelId) : null;

  if (!level) {
    return (
      <div className="min-h-screen bg-[#0D1F1F] flex items-center justify-center">
        <div className="text-[#F5F1E8]/50 animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A1A1A] via-[#0D1F1F] to-[#081414] text-[#F5F1E8] overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#D4A853] rounded-full opacity-[0.03] blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#8BB8A0] rounded-full opacity-[0.03] blur-3xl" />
      </div>

      <div className="relative z-10 h-screen flex flex-col">
        <header className="px-6 py-4 border-b border-[#D4A853]/10 backdrop-blur-sm bg-black/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D4A853]/15 text-[#D4A853] text-[10px] font-bold tracking-widest border border-[#D4A853]/30">
                    关卡 #{level.id}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <span
                        key={i}
                        className={`text-sm ${i < level.difficulty ? 'text-[#D4A853]' : 'text-[#F5F1E8]/15'}`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                </div>
                <h1 className="text-xl font-bold" style={{ fontFamily: 'Cinzel, serif' }}>
                  {level.name}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
                  <LayoutGrid className="w-4 h-4 text-[#F5F1E8]/50" />
                  <span className="text-[#F5F1E8]/60">规格</span>
                  <span className="text-[#D4A853] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    {level.gridWidth}×{level.gridHeight}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
                  <Clock className="w-4 h-4 text-[#F5F1E8]/50" />
                  <span className="text-[#F5F1E8]/60">最少陈列</span>
                  <span className="text-[#8BB8A0] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                    ≥{level.requiredExhibitCount}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#D4A853]/8 border border-[#D4A853]/20 max-w-md">
                  <Info className="w-4 h-4 text-[#D4A853] shrink-0" />
                  <span className="text-[#F5F1E8]/70 text-xs truncate" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '14px' }}>
                    {level.description}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 flex overflow-hidden">
          <aside className="animate-[slideInLeft_0.5s_ease-out]">
            <ExhibitLibrary />
          </aside>

          <section className="flex-1 flex flex-col overflow-hidden animate-[fadeIn_0.6s_ease-out]">
            <GridCanvas />
          </section>

          <aside className="w-96 shrink-0 overflow-y-auto border-r-0 border-l border-[#D4A853]/10 p-5 space-y-5 custom-scrollbar animate-[slideInRight_0.5s_ease-out]">
            <RuleStatus />
            <StatsPanel />
            <ControlPanel />
          </aside>
        </main>
      </div>

      <SuccessModal />
      <FailureModal />
    </div>
  );
}
