import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { useGameStore } from '@/store/gameStore';
import { getLevel } from '@/data/levels';
import { getValidPlacementCells } from '@/utils/ruleEngine';
import type { Exhibit, GridCell, LightRequirement } from '@/types';
import PathPreview from '@/components/preview/PathPreview';

const CELL_SIZE = 72;

const LIGHT_COLORS: Record<LightRequirement, { bg: string; glow: string; label: string }> = {
  bright: { bg: 'rgba(212,168,83,0.18)', glow: 'rgba(255,236,179,0.4)', label: '强光' },
  medium: { bg: 'rgba(139,184,160,0.1)', glow: 'rgba(139,184,160,0.2)', label: '中光' },
  dim: { bg: 'rgba(144,144,180,0.12)', glow: 'rgba(180,180,220,0.2)', label: '柔光' },
};

const ZONE_STYLES: Record<string, { border: string; label: string; labelColor: string }> = {
  high: { border: 'rgba(194,91,62,0.45)', label: '高价值区', labelColor: '#C25B3E' },
  medium: { border: 'rgba(139,184,160,0.3)', label: '普通展区', labelColor: '#8BB8A0' },
  low: { border: 'rgba(144,164,174,0.35)', label: '亲民区', labelColor: '#90A4AE' },
  none: { border: 'transparent', label: '', labelColor: 'transparent' },
};

interface DragPreview {
  exhibit: Exhibit;
  mouseX: number;
  mouseY: number;
  gridX: number;
  gridY: number;
  canPlace: boolean;
}

export default function GridCanvas() {
  const {
    levelId,
    grid,
    placedExhibits,
    selectedExhibitId,
    selectExhibit,
    placeExhibit,
    removeExhibit,
    rotateExhibit,
    canPlaceExhibit,
    showingPathPreview,
    visitorProgress,
    visitorPath,
    validationResult,
  } = useGameStore();

  const level = levelId ? getLevel(levelId) : null;
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragPreview, setDragPreview] = useState<DragPreview | null>(null);

  const selectedExhibit = useMemo(() => {
    if (!level || !selectedExhibitId) return null;
    return level.availableExhibits.find(e => e.id === selectedExhibitId) || null;
  }, [level, selectedExhibitId]);

  const validPlacementCells = useMemo(() => {
    if (!level) return new Set<string>();
    
    const activeExhibit = dragPreview?.exhibit || selectedExhibit;
    if (!activeExhibit) return new Set<string>();

    const rotation = dragPreview ? 0 : (placedExhibits.find(p => p.exhibitId === activeExhibit.id)?.rotation ?? 0);
    const validCells = getValidPlacementCells(level, activeExhibit, placedExhibits, rotation);
    
    return new Set(validCells.map(c => `${c.x},${c.y}`));
  }, [level, dragPreview, selectedExhibit, placedExhibits]);

  const showValidPlacements = validPlacementCells.size > 0;

  const getGridFromMouse = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current || !level) return { gridX: -1, gridY: -1 };
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      return {
        gridX: Math.floor(x / CELL_SIZE),
        gridY: Math.floor(y / CELL_SIZE),
      };
    },
    [level]
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const exhibitData = e.dataTransfer.getData('exhibit');
      if (!exhibitData || !level) return;

      const exhibit = JSON.parse(exhibitData) as Exhibit;
      const { gridX, gridY } = getGridFromMouse(e.clientX, e.clientY);
      const canPlace = canPlaceExhibit(exhibit.id, gridX, gridY, 0);

      setDragPreview({
        exhibit,
        mouseX: e.clientX,
        mouseY: e.clientY,
        gridX,
        gridY,
        canPlace,
      });
    },
    [level, getGridFromMouse, canPlaceExhibit]
  );

  const handleDragLeave = useCallback(() => {
    setDragPreview(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const exhibitData = e.dataTransfer.getData('exhibit');
      if (!exhibitData || !level) {
        setDragPreview(null);
        return;
      }

      const exhibit = JSON.parse(exhibitData) as Exhibit;
      const { gridX, gridY } = getGridFromMouse(e.clientX, e.clientY);

      if (canPlaceExhibit(exhibit.id, gridX, gridY, 0)) {
        const existing = placedExhibits.find(p => p.exhibitId === exhibit.id);
        if (existing) {
          placeExhibit({ ...existing, gridX, gridY });
        } else {
          placeExhibit({ exhibitId: exhibit.id, gridX, gridY, rotation: 0 });
        }
      }
      setDragPreview(null);
    },
    [level, getGridFromMouse, canPlaceExhibit, placedExhibits, placeExhibit]
  );

  const handleCellClick = useCallback(
    (cell: GridCell) => {
      if (cell.occupied && cell.occupiedBy) {
        selectExhibit(cell.occupiedBy === selectedExhibitId ? null : cell.occupiedBy);
      } else {
        selectExhibit(null);
      }
    },
    [selectedExhibitId, selectExhibit]
  );

  const handlePlacedDragStart = useCallback(
    (e: React.DragEvent, exhibit: Exhibit) => {
      e.dataTransfer.setData('exhibit', JSON.stringify(exhibit));
      e.dataTransfer.effectAllowed = 'move';
    },
    []
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedExhibitId) return;
      if (e.key === 'r' || e.key === 'R') {
        rotateExhibit(selectedExhibitId);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        removeExhibit(selectedExhibitId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedExhibitId, rotateExhibit, removeExhibit]);

  if (!level) return null;

  const renderGrid = () => {
    const cells: JSX.Element[] = [];
    for (let y = 0; y < level.gridHeight; y++) {
      for (let x = 0; x < level.gridWidth; x++) {
        const cell = grid[y]?.[x] ?? level.cells[y][x];
        const lightCfg = LIGHT_COLORS[cell.lightLevel];
        const zoneCfg = ZONE_STYLES[cell.zone];
        const isChecker = (x + y) % 2 === 0;
        const isSelected = cell.occupied && cell.occupiedBy === selectedExhibitId;
        const isValidPlacement = showValidPlacements && validPlacementCells.has(`${x},${y}`) && !cell.occupied;

        let bgBase = isChecker ? 'rgba(26,58,58,0.6)' : 'rgba(20,48,48,0.6)';
        if (isValidPlacement) {
          bgBase = 'rgba(139,184,160,0.25)';
        }

        cells.push(
          <div
            key={`${x}-${y}`}
            onClick={() => handleCellClick(cell)}
            className={`absolute border transition-all duration-200 group ${
              isValidPlacement ? 'border-[#8BB8A0]/60' : 'border-[#F5F1E8]/5'
            }`}
            style={{
              left: x * CELL_SIZE,
              top: y * CELL_SIZE,
              width: CELL_SIZE,
              height: CELL_SIZE,
              background: `${bgBase}`,
              boxShadow: cell.type !== 'wall' 
                ? isValidPlacement
                  ? `inset 0 0 30px rgba(139,184,160,0.3), 0 0 15px rgba(139,184,160,0.2)`
                  : `inset 0 0 30px ${lightCfg.bg}`
                : 'none',
            }}
          >
            {cell.zone !== 'none' && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  boxShadow: `inset 0 0 0 1.5px ${zoneCfg.border}`,
                }}
              />
            )}

            {isSelected && (
              <div className="absolute inset-0 pointer-events-none border-2 border-[#D4A853] animate-[pulse_1.5s_infinite] rounded-sm" />
            )}

            {isValidPlacement && (
              <div className="absolute inset-1 pointer-events-none rounded-lg border-2 border-dashed border-[#8BB8A0]/50 animate-[pulse_2s_ease-in-out_infinite]">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[#8BB8A0] text-xs font-bold opacity-60">✓</span>
                </div>
              </div>
            )}

            {cell.type === 'entrance' && (
              <div className="absolute inset-1 rounded-lg bg-gradient-to-br from-[#8BB8A0]/30 to-[#8BB8A0]/10 border border-[#8BB8A0]/50 flex flex-col items-center justify-center backdrop-blur-sm">
                <span className="text-2xl">🚪</span>
                <span className="text-[10px] text-[#8BB8A0] font-bold tracking-widest mt-1">入口</span>
              </div>
            )}
            {cell.type === 'exit' && (
              <div className="absolute inset-1 rounded-lg bg-gradient-to-br from-[#C25B3E]/30 to-[#C25B3E]/10 border border-[#C25B3E]/50 flex flex-col items-center justify-center backdrop-blur-sm">
                <span className="text-2xl">🏛️</span>
                <span className="text-[10px] text-[#C25B3E] font-bold tracking-widest mt-1">出口</span>
              </div>
            )}
            {cell.type === 'wall' && (
              <div className="absolute inset-1 rounded bg-[#2a1810] border-2 border-[#5a3a20] flex items-center justify-center">
                <span className="text-2xl opacity-50">🧱</span>
              </div>
            )}

            <div
              className="absolute top-1 left-1 text-[9px] opacity-0 group-hover:opacity-100 transition-opacity font-mono px-1.5 py-0.5 rounded bg-black/40 text-white/80 backdrop-blur-sm pointer-events-none"
            >
              {x},{y}
            </div>

            {!cell.occupied && cell.type === 'floor' && (
              <div
                className="absolute bottom-1 right-1 text-[9px] opacity-0 group-hover:opacity-70 transition-opacity px-1.5 py-0.5 rounded backdrop-blur-sm pointer-events-none"
                style={{ background: lightCfg.bg, color: 'rgba(245,241,232,0.7)' }}
              >
                {lightCfg.label}
              </div>
            )}
          </div>
        );
      }
    }
    return cells;
  };

  const renderPlacedExhibits = () => {
    return placedExhibits.map(placement => {
      const exhibit = level.availableExhibits.find(e => e.id === placement.exhibitId);
      if (!exhibit) return null;

      const swapped = placement.rotation === 90 || placement.rotation === 270;
      const w = swapped ? exhibit.height : exhibit.width;
      const h = swapped ? exhibit.width : exhibit.height;

      const isSelected = selectedExhibitId === placement.exhibitId;
      const hasLightIssue = validationResult?.lightAdaptation.details.some(d =>
        d.includes(exhibit.name)
      );
      const hasZoneIssue = validationResult?.valueZoning.details.some(d =>
        d.includes(exhibit.name) && !d.includes('建议') && !d.includes('不宜')
      );

      return (
        <div
          key={placement.exhibitId}
          draggable
          onDragStart={e => handlePlacedDragStart(e, exhibit)}
          onClick={e => {
            e.stopPropagation();
            selectExhibit(isSelected ? null : placement.exhibitId);
          }}
          onDoubleClick={e => {
            e.stopPropagation();
            rotateExhibit(placement.exhibitId);
          }}
          className={`absolute cursor-grab active:cursor-grabbing rounded-xl transition-all duration-300 ${
            isSelected ? 'z-30 scale-[1.02]' : 'z-10 hover:z-20 hover:scale-[1.01]'
          }`}
          style={{
            left: placement.gridX * CELL_SIZE + 3,
            top: placement.gridY * CELL_SIZE + 3,
            width: w * CELL_SIZE - 6,
            height: h * CELL_SIZE - 6,
            background: `linear-gradient(145deg, rgba(245,241,232,0.95), rgba(230,224,210,0.95))`,
            boxShadow: isSelected
              ? `0 8px 40px rgba(212,168,83,0.5), 0 0 0 3px #D4A853, inset 0 2px 4px rgba(255,255,255,0.5)`
              : hasLightIssue || hasZoneIssue
              ? `0 6px 24px rgba(194,91,62,0.35), 0 0 0 2px rgba(194,91,62,0.6), inset 0 2px 4px rgba(255,255,255,0.5)`
              : `0 6px 24px rgba(0,0,0,0.3), 0 0 0 1px rgba(212,168,83,0.3), inset 0 2px 4px rgba(255,255,255,0.5)`,
            animation: 'bounceIn 0.4s ease-out',
          }}
        >
          <div className="absolute inset-0 rounded-xl overflow-hidden">
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: `
                  linear-gradient(135deg, transparent 25%, rgba(212,168,83,0.08) 25%, rgba(212,168,83,0.08) 50%, transparent 50%, transparent 75%, rgba(212,168,83,0.08) 75%)
                `,
                backgroundSize: '8px 8px',
              }}
            />
          </div>

          <div className="relative h-full w-full flex flex-col items-center justify-center p-2">
            <div
              className="transition-transform duration-300 flex flex-col items-center justify-center"
              style={{ transform: `rotate(${placement.rotation}deg)` }}
            >
              <div className={`mb-1 ${w >= 2 ? 'text-4xl' : 'text-3xl'} drop-shadow-md`}>
                {exhibit.emoji}
              </div>
              {(w >= 2 || h >= 2) && (
                <div
                  className="text-[11px] font-bold text-[#1A3A3A] text-center leading-tight px-1"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {exhibit.name}
                </div>
              )}
            </div>

            <div className="absolute top-1 left-1 flex gap-1">
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-md font-bold shadow-sm"
                style={{
                  background:
                    exhibit.type === 'painting'
                      ? 'rgba(139,92,246,0.9)'
                      : exhibit.type === 'sculpture'
                      ? 'rgba(180,83,9,0.9)'
                      : 'rgba(22,101,52,0.9)',
                  color: 'white',
                }}
              >
                {exhibit.type === 'painting' ? '油画' : exhibit.type === 'sculpture' ? '雕塑' : '古董'}
              </span>
            </div>

            <div className="absolute top-1 right-1 flex items-center gap-0.5">
              {Array.from({ length: exhibit.value }).map((_, i) => (
                <span key={i} className="text-[10px]" style={{ color: '#D4A853' }}>
                  ★
                </span>
              ))}
            </div>

            {isSelected && (
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    rotateExhibit(placement.exhibitId);
                  }}
                  className="w-7 h-7 rounded-full bg-[#D4A853] text-[#1A3A3A] flex items-center justify-center text-xs font-bold shadow-lg hover:scale-110 transition-transform"
                  title="旋转 (R)"
                >
                  ↻
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    removeExhibit(placement.exhibitId);
                  }}
                  className="w-7 h-7 rounded-full bg-[#C25B3E] text-white flex items-center justify-center text-xs font-bold shadow-lg hover:scale-110 transition-transform"
                  title="移除 (Del)"
                >
                  ✕
                </button>
              </div>
            )}

            {(hasLightIssue || hasZoneIssue) && (
              <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#C25B3E] text-white flex items-center justify-center text-xs font-bold shadow-lg animate-pulse">
                !
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  const renderDragPreview = () => {
    if (!dragPreview || !containerRef.current || !level) return null;
    const rect = containerRef.current.getBoundingClientRect();
    const { gridX, gridY, exhibit, canPlace } = dragPreview;
    const valid =
      gridX >= 0 &&
      gridY >= 0 &&
      gridX + exhibit.width <= level.gridWidth &&
      gridY + exhibit.height <= level.gridHeight;

    if (!valid) return null;

    return (
      <>
        <div
          className="absolute pointer-events-none rounded-lg transition-colors duration-150 z-40"
          style={{
            left: gridX * CELL_SIZE,
            top: gridY * CELL_SIZE,
            width: exhibit.width * CELL_SIZE,
            height: exhibit.height * CELL_SIZE,
            background: canPlace ? 'rgba(212,168,83,0.25)' : 'rgba(194,91,62,0.25)',
            boxShadow: canPlace
              ? 'inset 0 0 0 2px rgba(212,168,83,0.8), 0 0 30px rgba(212,168,83,0.3)'
              : 'inset 0 0 0 2px rgba(194,91,62,0.8), 0 0 30px rgba(194,91,62,0.3)',
          }}
        />
        <div
          className="pointer-events-none fixed z-50 opacity-80 rounded-xl shadow-2xl p-3"
          style={{
            left: dragPreview.mouseX + 16,
            top: dragPreview.mouseY + 16,
            background: 'linear-gradient(145deg, rgba(245,241,232,0.98), rgba(230,224,210,0.98))',
            transform: 'scale(0.85)',
          }}
        >
          <div className="text-5xl text-center mb-1">{exhibit.emoji}</div>
          <div className="text-sm font-bold text-[#1A3A3A] text-center" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            {exhibit.name}
          </div>
        </div>
      </>
    );
  };

  const renderZoneLabels = () => {
    const zones = new Set<string>();
    for (let y = 0; y < level.gridHeight; y++) {
      for (let x = 0; x < level.gridWidth; x++) {
        const cell = level.cells[y][x];
        if (cell.zone !== 'none') zones.add(cell.zone);
      }
    }

    return Array.from(zones).map(zone => {
      const cfg = ZONE_STYLES[zone];
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (let y = 0; y < level.gridHeight; y++) {
        for (let x = 0; x < level.gridWidth; x++) {
          if (level.cells[y][x].zone === zone) {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      return (
        <div
          key={`zone-label-${zone}`}
          className="absolute pointer-events-none z-0"
          style={{
            left: minX * CELL_SIZE + 8,
            top: minY * CELL_SIZE + 4,
          }}
        >
          <span
            className="text-[10px] tracking-widest font-bold opacity-60 px-2 py-0.5 rounded-sm backdrop-blur-sm"
            style={{ color: cfg.labelColor, background: 'rgba(0,0,0,0.2)' }}
          >
            {cfg.label}
          </span>
        </div>
      );
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 relative">
      <div
        ref={containerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => selectExhibit(null)}
        className="relative rounded-3xl overflow-hidden"
        style={{
          width: level.gridWidth * CELL_SIZE,
          height: level.gridHeight * CELL_SIZE,
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(212,168,83,0.08), transparent 60%),
            radial-gradient(ellipse at 70% 80%, rgba(139,184,160,0.06), transparent 60%),
            linear-gradient(135deg, #122828, #1A3A3A)
          `,
          boxShadow: `
            0 0 0 1px rgba(212,168,83,0.15),
            0 0 80px rgba(0,0,0,0.6),
            inset 0 0 100px rgba(0,0,0,0.3)
          `,
        }}
      >
        <div
          className="absolute -top-3 -left-3 w-10 h-10 rounded-tl-2xl pointer-events-none z-40"
          style={{
            borderTop: '4px solid rgba(212,168,83,0.6)',
            borderLeft: '4px solid rgba(212,168,83,0.6)',
          }}
        />
        <div
          className="absolute -top-3 -right-3 w-10 h-10 rounded-tr-2xl pointer-events-none z-40"
          style={{
            borderTop: '4px solid rgba(212,168,83,0.6)',
            borderRight: '4px solid rgba(212,168,83,0.6)',
          }}
        />
        <div
          className="absolute -bottom-3 -left-3 w-10 h-10 rounded-bl-2xl pointer-events-none z-40"
          style={{
            borderBottom: '4px solid rgba(212,168,83,0.6)',
            borderLeft: '4px solid rgba(212,168,83,0.6)',
          }}
        />
        <div
          className="absolute -bottom-3 -right-3 w-10 h-10 rounded-br-2xl pointer-events-none z-40"
          style={{
            borderBottom: '4px solid rgba(212,168,83,0.6)',
            borderRight: '4px solid rgba(212,168,83,0.6)',
          }}
        />

        {renderZoneLabels()}
        {renderGrid()}
        {showingPathPreview && (
          <PathPreview
            path={visitorPath}
            progress={visitorProgress}
            cellSize={CELL_SIZE}
          />
        )}
        {renderPlacedExhibits()}
        {renderDragPreview()}
      </div>
    </div>
  );
}
