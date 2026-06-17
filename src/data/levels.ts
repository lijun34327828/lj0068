import type { LevelConfig, GridCell, Exhibit, LightRequirement, ZoneType } from '@/types';

const LIGHT_LEVELS: Record<string, LightRequirement> = {
  B: 'bright',
  M: 'medium',
  D: 'dim',
};

const ZONES: Record<string, ZoneType> = {
  H: 'high',
  N: 'medium',
  L: 'low',
  '-': 'none',
};

function createCells(
  width: number,
  height: number,
  lightMap: string[],
  zoneMap: string[],
  entrance: { x: number; y: number },
  exit: { x: number; y: number },
  walls: Array<{ x: number; y: number }> = []
): GridCell[][] {
  const cells: GridCell[][] = [];
  for (let y = 0; y < height; y++) {
    const row: GridCell[] = [];
    for (let x = 0; x < width; x++) {
      const lightChar = lightMap[y]?.[x] ?? 'M';
      const zoneChar = zoneMap[y]?.[x] ?? '-';
      let type: GridCell['type'] = 'floor';
      if (x === entrance.x && y === entrance.y) type = 'entrance';
      if (x === exit.x && y === exit.y) type = 'exit';
      if (walls.some(w => w.x === x && w.y === y)) type = 'wall';
      row.push({
        x,
        y,
        type,
        zone: ZONES[zoneChar] ?? 'none',
        occupied: false,
        lightLevel: LIGHT_LEVELS[lightChar] ?? 'medium',
      });
    }
    cells.push(row);
  }
  return cells;
}

const exhibits_9828: Exhibit[] = [
  { id: 'p1', type: 'painting', name: '星夜复刻版', width: 2, height: 1, value: 5, lightReq: 'dim', zoneRequired: 'high', emoji: '🖼️' },
  { id: 'p2', type: 'painting', name: '古典肖像画', width: 2, height: 1, value: 4, lightReq: 'dim', zoneRequired: 'high', emoji: '🎨' },
  { id: 'p3', type: 'painting', name: '现代抽象画', width: 2, height: 1, value: 3, lightReq: 'medium', emoji: '🖌️' },
  { id: 'p4', type: 'painting', name: '风景水彩画', width: 1, height: 1, value: 2, lightReq: 'medium', zoneRequired: 'low', emoji: '🏞️' },
  { id: 's1', type: 'sculpture', name: '大卫雕像复制品', width: 2, height: 2, value: 5, lightReq: 'bright', zoneRequired: 'high', emoji: '🗿' },
  { id: 's2', type: 'sculpture', name: '青铜鼎', width: 2, height: 2, value: 4, lightReq: 'bright', zoneRequired: 'high', emoji: '🏺' },
  { id: 's3', type: 'sculpture', name: '维纳斯半身像', width: 1, height: 2, value: 3, lightReq: 'medium', emoji: '👤' },
  { id: 'a1', type: 'antique', name: '青花瓷瓶', width: 1, height: 1, value: 5, lightReq: 'dim', zoneRequired: 'high', emoji: '🏺' },
  { id: 'a2', type: 'antique', name: '玉石雕件', width: 1, height: 1, value: 4, lightReq: 'dim', zoneRequired: 'high', emoji: '💎' },
  { id: 'a3', type: 'antique', name: '古钱币收藏', width: 1, height: 1, value: 3, lightReq: 'medium', emoji: '🪙' },
  { id: 'a4', type: 'antique', name: '古籍善本', width: 1, height: 1, value: 2, lightReq: 'dim', zoneRequired: 'low', emoji: '📜' },
  { id: 'a5', type: 'antique', name: '景泰蓝摆件', width: 1, height: 1, value: 2, lightReq: 'medium', zoneRequired: 'low', emoji: '🫖' },
];

const exhibits_3828: Exhibit[] = [
  { id: 'p1', type: 'painting', name: '睡莲印象', width: 2, height: 1, value: 4, lightReq: 'dim', zoneRequired: 'high', emoji: '🖼️' },
  { id: 'p2', type: 'painting', name: '向日葵', width: 2, height: 1, value: 3, lightReq: 'bright', emoji: '🌻' },
  { id: 'p3', type: 'painting', name: '小品画', width: 1, height: 1, value: 2, lightReq: 'medium', zoneRequired: 'low', emoji: '🎨' },
  { id: 's1', type: 'sculpture', name: '思想者', width: 2, height: 2, value: 5, lightReq: 'bright', zoneRequired: 'high', emoji: '🗿' },
  { id: 's2', type: 'sculpture', name: '小天使石雕', width: 1, height: 1, value: 3, lightReq: 'medium', emoji: '👼' },
  { id: 'a1', type: 'antique', name: '宋代官窑', width: 1, height: 1, value: 5, lightReq: 'dim', zoneRequired: 'high', emoji: '🏺' },
  { id: 'a2', type: 'antique', name: '鎏金佛像', width: 1, height: 1, value: 4, lightReq: 'medium', zoneRequired: 'high', emoji: '🧘' },
  { id: 'a3', type: 'antique', name: '民俗手工艺品', width: 1, height: 1, value: 2, lightReq: 'medium', zoneRequired: 'low', emoji: '🎎' },
];

const lightMap9828 = [
  'BMMMMDMMD',
  'BMMMMDDDD',
  'BBMMMDDDD',
  'BBMMMMDMD',
  'BBBMMMDDD',
  'BBMMMMDMD',
  'BBMMMMDDDD',
  'BBMMMDMDD',
];

const zoneMap9828 = [
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
  'HHHNNNNLL',
];

const lightMap3828 = [
  'BMMDMD',
  'BMMDDD',
  'BBMMDD',
  'BBMMDD',
  'BMMDMD',
  'BMMDDD',
];

const zoneMap3828 = [
  'HHNNLL',
  'HHNNLL',
  'HHNNLL',
  'HHNNLL',
  'HHNNLL',
  'HHNNLL',
];

export const LEVEL_9828: LevelConfig = {
  id: '9828',
  name: '主展厅 · 珍品典藏',
  description: '大型精品展厅，9×8 网格布局，合理规划高价值油画、雕塑与古董的陈列分区',
  difficulty: 3,
  gridWidth: 9,
  gridHeight: 8,
  minPathWidth: 1,
  requiredExhibitCount: 8,
  entrancePos: { x: 0, y: 7 },
  exitPos: { x: 8, y: 0 },
  cells: createCells(9, 8, lightMap9828, zoneMap9828, { x: 0, y: 7 }, { x: 8, y: 0 }),
  availableExhibits: exhibits_9828,
};

export const LEVEL_3828: LevelConfig = {
  id: '3828',
  name: '精品展厅 · 雅致空间',
  description: '中型精致展厅，6×6 网格布局，聚焦光线适配与价值分区的精准摆放',
  difficulty: 2,
  gridWidth: 6,
  gridHeight: 6,
  minPathWidth: 1,
  requiredExhibitCount: 5,
  entrancePos: { x: 0, y: 5 },
  exitPos: { x: 5, y: 0 },
  cells: createCells(6, 6, lightMap3828, zoneMap3828, { x: 0, y: 5 }, { x: 5, y: 0 }),
  availableExhibits: exhibits_3828,
};

export const LEVELS: Record<string, LevelConfig> = {
  '9828': LEVEL_9828,
  '3828': LEVEL_3828,
};

export function getLevel(id: string): LevelConfig {
  const level = LEVELS[id];
  return JSON.parse(JSON.stringify(level));
}
