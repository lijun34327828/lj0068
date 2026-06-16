import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import {
  ArrowLeft,
  RotateCcw,
  Trash2,
  Play,
  Eye,
  EyeOff,
  Send,
  Undo2,
  RotateCw,
} from 'lucide-react';

export default function ControlPanel() {
  const navigate = useNavigate();
  const {
    levelId,
    showingPathPreview,
    togglePathPreview,
    visitorProgress,
    setVisitorProgress,
    clearAll,
    undo,
    validate,
    history,
    selectedExhibitId,
    rotateExhibit,
    removeExhibit,
    placedExhibits,
  } = useGameStore();

  const level = levelId ? getLevel(levelId) : null;

  const handlePlayPath = () => {
    if (!showingPathPreview) {
      togglePathPreview();
    }
    setVisitorProgress(0);
    const duration = 4000;
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      setVisitorProgress(progress);
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-[#F5F1E8]/70 hover:text-[#F5F1E8] hover:bg-[#F5F1E8]/8 transition-all group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span className="text-sm font-medium">返回选关</span>
        </button>
        <div className="text-right">
          <div className="text-xs text-[#F5F1E8]/40 tracking-widest">当前关卡</div>
          <div className="text-[#D4A853] font-bold text-sm" style={{ fontFamily: 'Cinzel, serif' }}>
            #{level?.id}
          </div>
        </div>
      </div>

      {selectedExhibitId && (
        <div className="p-4 rounded-2xl bg-[#D4A853]/10 border border-[#D4A853]/30 animate-[fadeIn_0.3s_ease-out]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#D4A853] animate-pulse" />
            <span className="text-sm font-bold text-[#D4A853]">已选中展品</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => rotateExhibit(selectedExhibitId)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D4A853]/20 hover:bg-[#D4A853]/30 text-[#D4A853] border border-[#D4A853]/30 hover:border-[#D4A853]/50 transition-all text-sm font-medium"
            >
              <RotateCw className="w-4 h-4" />
              <span>旋转 (R)</span>
            </button>
            <button
              onClick={() => removeExhibit(selectedExhibitId)}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#C25B3E]/20 hover:bg-[#C25B3E]/30 text-[#C25B3E] border border-[#C25B3E]/30 hover:border-[#C25B3E]/50 transition-all text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              <span>移除</span>
            </button>
          </div>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
        <h3 className="text-sm font-bold text-[#F5F1E8] mb-3 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
          <Play className="w-4 h-4 text-[#8BB8A0]" />
          动线预览
        </h3>

        <div className="space-y-3">
          <div className="flex gap-2">
            <button
              onClick={handlePlayPath}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#8BB8A0]/25 to-[#D4A853]/25 hover:from-[#8BB8A0]/35 hover:to-[#D4A853]/35 text-[#F5F1E8] border border-[#D4A853]/30 hover:border-[#D4A853]/50 transition-all text-sm font-medium"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>播放参观动线</span>
            </button>
            <button
              onClick={togglePathPreview}
              className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-all border ${
                showingPathPreview
                  ? 'bg-[#D4A853]/25 text-[#D4A853] border-[#D4A853]/40'
                  : 'bg-[#F5F1E8]/5 text-[#F5F1E8]/60 border-[#F5F1E8]/15 hover:bg-[#F5F1E8]/10'
              }`}
              title={showingPathPreview ? '隐藏路径' : '显示路径'}
            >
              {showingPathPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          {showingPathPreview && (
            <div className="space-y-1.5 animate-[fadeIn_0.3s_ease-out]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#F5F1E8]/50">参观进度</span>
                <span className="text-[#D4A853] font-bold" style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                  {Math.round(visitorProgress * 100)}%
                </span>
              </div>
              <div className="relative h-1.5 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#8BB8A0] via-[#D4A853] to-[#C25B3E] transition-all duration-75"
                  style={{ width: `${visitorProgress * 100}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={visitorProgress * 100}
                onChange={e => setVisitorProgress(Number(e.target.value) / 100)}
                className="w-full h-1 appearance-none bg-transparent cursor-pointer accent-[#D4A853]"
              />
            </div>
          )}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-[#F5F1E8]/5 border border-[#F5F1E8]/10">
        <h3 className="text-sm font-bold text-[#F5F1E8] mb-3 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
          <RotateCcw className="w-4 h-4 text-[#D4A853]" />
          布局操作
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#F5F1E8]/8 hover:bg-[#F5F1E8]/15 text-[#F5F1E8]/80 hover:text-[#F5F1E8] border border-[#F5F1E8]/15 hover:border-[#F5F1E8]/25 transition-all text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-4 h-4" />
            <span>撤销</span>
          </button>
          <button
            onClick={clearAll}
            disabled={placedExhibits.length === 0}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#C25B3E]/15 hover:bg-[#C25B3E]/25 text-[#C25B3E] border border-[#C25B3E]/25 hover:border-[#C25B3E]/40 transition-all text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" />
            <span>清空全部</span>
          </button>
        </div>
      </div>

      <button
        onClick={validate}
        disabled={placedExhibits.length === 0}
        className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#D4A853] via-[#E5B862] to-[#D4A853] hover:from-[#E5B862] hover:via-[#F0C872] hover:to-[#E5B862] text-[#1A3A3A] font-bold text-base shadow-lg shadow-[#D4A853]/25 hover:shadow-[#D4A853]/40 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2.5 group"
        style={{ fontFamily: 'Cinzel, serif' }}
      >
        <Send className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
        <span>提交判定 · 挑战通关</span>
      </button>
    </div>
  );
}
