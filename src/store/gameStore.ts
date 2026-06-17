import { create } from 'zustand';
import type { GameState, PlacedExhibit, LevelId, ValidationResult, PathPoint, GridCell, FailureDetail, FailedRuleKey } from '@/types';
import { getLevel } from '@/data/levels';
import { validateAllRules, findPath, computeExhibitCoverage } from '@/utils/ruleEngine';

interface GameStore extends GameState {
  initLevel: (levelId: LevelId) => void;
  placeExhibit: (placement: PlacedExhibit) => boolean;
  removeExhibit: (exhibitId: string) => void;
  rotateExhibit: (exhibitId: string) => void;
  clearAll: () => void;
  undo: () => void;
  validate: () => void;
  togglePathPreview: () => void;
  setVisitorProgress: (progress: number) => void;
  selectExhibit: (id: string | null) => void;
  closeSuccessModal: () => void;
  closeFailureModal: () => void;
  clearHighlight: () => void;
  getExhibitEffectiveSize: (exhibitId: string) => { width: number; height: number };
  canPlaceExhibit: (exhibitId: string, gridX: number, gridY: number, rotation: number) => boolean;
}

const initialState: GameState = {
  levelId: null,
  grid: [],
  placedExhibits: [],
  selectedExhibitId: null,
  validationResult: null,
  showingPathPreview: false,
  visitorPath: [],
  visitorProgress: 0,
  history: [],
  showSuccessModal: false,
  showFailureModal: false,
  failureDetails: [],
  highlightRules: [],
};

function cloneGrid(grid: GridCell[][]): GridCell[][] {
  return grid.map(row => row.map(cell => ({ ...cell })));
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  initLevel: (levelId: LevelId) => {
    const level = getLevel(levelId);
    set({
      levelId,
      grid: level.cells,
      placedExhibits: [],
      selectedExhibitId: null,
      validationResult: null,
      showingPathPreview: false,
      visitorPath: [],
      visitorProgress: 0,
      history: [],
      showSuccessModal: false,
      showFailureModal: false,
      failureDetails: [],
      highlightRules: [],
    });
  },

  getExhibitEffectiveSize: (exhibitId: string) => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    const exhibit = level?.availableExhibits.find(e => e.id === exhibitId);
    const placement = state.placedExhibits.find(p => p.exhibitId === exhibitId);
    if (!exhibit) return { width: 0, height: 0 };
    const rotation = placement?.rotation ?? 0;
    const swapped = rotation === 90 || rotation === 270;
    return {
      width: swapped ? exhibit.height : exhibit.width,
      height: swapped ? exhibit.width : exhibit.height,
    };
  },

  canPlaceExhibit: (exhibitId: string, gridX: number, gridY: number, rotation: number) => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return false;
    const exhibit = level.availableExhibits.find(e => e.id === exhibitId);
    if (!exhibit) return false;

    const swapped = rotation === 90 || rotation === 270;
    const effW = swapped ? exhibit.height : exhibit.width;
    const effH = swapped ? exhibit.width : exhibit.height;

    if (gridX < 0 || gridY < 0 || gridX + effW > level.gridWidth || gridY + effH > level.gridHeight) {
      return false;
    }

    for (let dy = 0; dy < effH; dy++) {
      for (let dx = 0; dx < effW; dx++) {
        const cell = state.grid[gridY + dy]?.[gridX + dx];
        if (!cell) return false;
        if (cell.type === 'wall' || cell.type === 'entrance' || cell.type === 'exit') return false;
        if (cell.occupied && cell.occupiedBy !== exhibitId) return false;
      }
    }
    return true;
  },

  placeExhibit: (placement: PlacedExhibit) => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return false;

    const exhibit = level.availableExhibits.find(e => e.id === placement.exhibitId);
    if (!exhibit) return false;

    const existingIndex = state.placedExhibits.findIndex(p => p.exhibitId === placement.exhibitId);

    const newGrid = cloneGrid(state.grid);

    if (existingIndex >= 0) {
      const oldPlacement = state.placedExhibits[existingIndex];
      const oldSwapped = oldPlacement.rotation === 90 || oldPlacement.rotation === 270;
      const oldW = oldSwapped ? exhibit.height : exhibit.width;
      const oldH = oldSwapped ? exhibit.width : exhibit.height;
      for (let dy = 0; dy < oldH; dy++) {
        for (let dx = 0; dx < oldW; dx++) {
          const cx = oldPlacement.gridX + dx;
          const cy = oldPlacement.gridY + dy;
          if (newGrid[cy]?.[cx]) {
            newGrid[cy][cx].occupied = false;
            newGrid[cy][cx].occupiedBy = undefined;
          }
        }
      }
    }

    const swapped = placement.rotation === 90 || placement.rotation === 270;
    const effW = swapped ? exhibit.height : exhibit.width;
    const effH = swapped ? exhibit.width : exhibit.height;

    for (let dy = 0; dy < effH; dy++) {
      for (let dx = 0; dx < effW; dx++) {
        const cx = placement.gridX + dx;
        const cy = placement.gridY + dy;
        const cell = newGrid[cy]?.[cx];
        if (!cell || cell.type === 'wall' || cell.type === 'entrance' || cell.type === 'exit') {
          return false;
        }
        if (cell.occupied && cell.occupiedBy !== placement.exhibitId) {
          return false;
        }
      }
    }

    for (let dy = 0; dy < effH; dy++) {
      for (let dx = 0; dx < effW; dx++) {
        const cx = placement.gridX + dx;
        const cy = placement.gridY + dy;
        newGrid[cy][cx].occupied = true;
        newGrid[cy][cx].occupiedBy = placement.exhibitId;
      }
    }

    const newPlaced = [...state.placedExhibits];
    if (existingIndex >= 0) {
      newPlaced[existingIndex] = placement;
    } else {
      newPlaced.push(placement);
    }

    const validationResult = validateAllRules(newGrid, newPlaced, level);
    let visitorPath: PathPoint[] = state.visitorPath;
    if (validationResult.pathWidth.passed) {
      visitorPath = findPath(newGrid, level.entrancePos, level.exitPos, newPlaced, level);
    }

    set({
      grid: newGrid,
      placedExhibits: newPlaced,
      history: [...state.history, state.placedExhibits],
      validationResult,
      visitorPath,
      visitorProgress: 0,
      showSuccessModal: false,
      showFailureModal: false,
      highlightRules: [],
    });
    return true;
  },

  removeExhibit: (exhibitId: string) => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return;

    const placement = state.placedExhibits.find(p => p.exhibitId === exhibitId);
    if (!placement) return;

    const exhibit = level.availableExhibits.find(e => e.id === exhibitId);
    if (!exhibit) return;

    const newGrid = cloneGrid(state.grid);
    const swapped = placement.rotation === 90 || placement.rotation === 270;
    const effW = swapped ? exhibit.height : exhibit.width;
    const effH = swapped ? exhibit.width : exhibit.height;

    for (let dy = 0; dy < effH; dy++) {
      for (let dx = 0; dx < effW; dx++) {
        const cx = placement.gridX + dx;
        const cy = placement.gridY + dy;
        if (newGrid[cy]?.[cx]) {
          newGrid[cy][cx].occupied = false;
          newGrid[cy][cx].occupiedBy = undefined;
        }
      }
    }

    const newPlaced = state.placedExhibits.filter(p => p.exhibitId !== exhibitId);
    const validationResult = validateAllRules(newGrid, newPlaced, level);
    let visitorPath: PathPoint[] = [];
    if (validationResult.pathWidth.passed) {
      visitorPath = findPath(newGrid, level.entrancePos, level.exitPos, newPlaced, level);
    }

    set({
      grid: newGrid,
      placedExhibits: newPlaced,
      history: [...state.history, state.placedExhibits],
      selectedExhibitId: state.selectedExhibitId === exhibitId ? null : state.selectedExhibitId,
      validationResult,
      visitorPath,
      visitorProgress: 0,
    });
  },

  rotateExhibit: (exhibitId: string) => {
    const state = get();
    const placement = state.placedExhibits.find(p => p.exhibitId === exhibitId);
    if (!placement) return;

    const rotations = [0, 90, 180, 270] as const;
    const currentIdx = rotations.indexOf(placement.rotation);
    const nextRotation = rotations[(currentIdx + 1) % 4];

    const canPlace = get().canPlaceExhibit(exhibitId, placement.gridX, placement.gridY, nextRotation);
    if (canPlace) {
      get().placeExhibit({ ...placement, rotation: nextRotation });
    }
  },

  clearAll: () => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return;

    const newGrid = cloneGrid(state.grid);
    for (let y = 0; y < level.gridHeight; y++) {
      for (let x = 0; x < level.gridWidth; x++) {
        newGrid[y][x].occupied = false;
        newGrid[y][x].occupiedBy = undefined;
      }
    }

    set({
      grid: newGrid,
      placedExhibits: [],
      history: [...state.history, state.placedExhibits],
      selectedExhibitId: null,
      validationResult: null,
      showingPathPreview: false,
      visitorPath: [],
      visitorProgress: 0,
      showSuccessModal: false,
    });
  },

  undo: () => {
    const state = get();
    if (state.history.length === 0) return;

    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return;

    const prevPlaced = state.history[state.history.length - 1];
    const newGrid = cloneGrid(getLevel(state.levelId!).cells);

    for (const placement of prevPlaced) {
      const exhibit = level.availableExhibits.find(e => e.id === placement.exhibitId);
      if (!exhibit) continue;
      const swapped = placement.rotation === 90 || placement.rotation === 270;
      const effW = swapped ? exhibit.height : exhibit.width;
      const effH = swapped ? exhibit.width : exhibit.height;
      for (let dy = 0; dy < effH; dy++) {
        for (let dx = 0; dx < effW; dx++) {
          const cx = placement.gridX + dx;
          const cy = placement.gridY + dy;
          if (newGrid[cy]?.[cx]) {
            newGrid[cy][cx].occupied = true;
            newGrid[cy][cx].occupiedBy = placement.exhibitId;
          }
        }
      }
    }

    const validationResult = validateAllRules(newGrid, prevPlaced, level);
    let visitorPath: PathPoint[] = [];
    if (validationResult.pathWidth.passed) {
      visitorPath = findPath(newGrid, level.entrancePos, level.exitPos, prevPlaced, level);
    }

    set({
      grid: newGrid,
      placedExhibits: prevPlaced,
      history: state.history.slice(0, -1),
      validationResult,
      visitorPath,
      visitorProgress: 0,
    });
  },

  validate: () => {
    const state = get();
    const level = state.levelId ? getLevel(state.levelId) : null;
    if (!level) return;

    const result = validateAllRules(state.grid, state.placedExhibits, level);
    const exhibitCountOk = state.placedExhibits.length >= level.requiredExhibitCount;
    const overallPassed = result.overallPassed && exhibitCountOk;

    const failureDetails: FailureDetail[] = [];
    const highlightRules: FailedRuleKey[] = [];

    if (!exhibitCountOk) {
      failureDetails.push({
        key: 'exhibitCount',
        title: '展品数量',
        message: `当前陈列 ${state.placedExhibits.length}/${level.requiredExhibitCount} 件展品`,
        details: [`还需至少 ${level.requiredExhibitCount - state.placedExhibits.length} 件展品才能达到陈列数量要求`],
      });
      highlightRules.push('exhibitCount');
    }

    if (!result.lightAdaptation.passed) {
      failureDetails.push({
        key: 'lightAdaptation',
        title: '光线适配',
        message: result.lightAdaptation.message,
        details: result.lightAdaptation.details,
      });
      highlightRules.push('lightAdaptation');
    }

    if (!result.pathWidth.passed) {
      failureDetails.push({
        key: 'pathWidth',
        title: '通行宽度',
        message: result.pathWidth.message,
        details: result.pathWidth.details,
      });
      highlightRules.push('pathWidth');
    }

    if (!result.valueZoning.passed) {
      failureDetails.push({
        key: 'valueZoning',
        title: '价值分区',
        message: result.valueZoning.message,
        details: result.valueZoning.details,
      });
      highlightRules.push('valueZoning');
    }

    set({
      validationResult: result,
      showSuccessModal: overallPassed,
      showFailureModal: !overallPassed,
      failureDetails,
      highlightRules,
    });
  },

  togglePathPreview: () => {
    const state = get();
    const shouldShow = !state.showingPathPreview;
    if (shouldShow && state.visitorPath.length === 0) {
      const level = state.levelId ? getLevel(state.levelId) : null;
      if (level) {
        const path = findPath(state.grid, level.entrancePos, level.exitPos, state.placedExhibits, level);
        set({ visitorPath: path, visitorProgress: 0 });
      }
    }
    set({ showingPathPreview: shouldShow, visitorProgress: 0 });
  },

  setVisitorProgress: (progress: number) => {
    set({ visitorProgress: Math.max(0, Math.min(1, progress)) });
  },

  selectExhibit: (id: string | null) => {
    set({ selectedExhibitId: id });
  },

  closeSuccessModal: () => {
    set({ showSuccessModal: false });
  },

  closeFailureModal: () => {
    set({ showFailureModal: false });
  },

  clearHighlight: () => {
    set({ highlightRules: [] });
  },
}));
