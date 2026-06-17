import type { GridCell, PlacedExhibit, LevelConfig, ValidationResult, RuleResult, PathPoint, LightRequirement, Exhibit } from '@/types';

const LIGHT_COMPATIBILITY: Record<LightRequirement, LightRequirement[]> = {
  bright: ['bright'],
  medium: ['bright', 'medium'],
  dim: ['bright', 'medium', 'dim'],
};

function getExhibitSize(level: LevelConfig, exhibitId: string, rotation: number) {
  const exhibit = level.availableExhibits.find(e => e.id === exhibitId);
  if (!exhibit) return { width: 0, height: 0, exhibit };
  const swapped = rotation === 90 || rotation === 270;
  return {
    width: swapped ? exhibit.height : exhibit.width,
    height: swapped ? exhibit.width : exhibit.height,
    exhibit,
  };
}

function getExhibitCoveredCells(
  level: LevelConfig,
  placement: PlacedExhibit
): Array<{ x: number; y: number; cell: GridCell }> {
  const { width, height } = getExhibitSize(level, placement.exhibitId, placement.rotation);
  const covered: Array<{ x: number; y: number; cell: GridCell }> = [];
  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      const cx = placement.gridX + dx;
      const cy = placement.gridY + dy;
      const cell = level.cells[cy]?.[cx];
      if (cell) {
        covered.push({ x: cx, y: cy, cell });
      }
    }
  }
  return covered;
}

function checkLightAdaptation(
  _grid: GridCell[][],
  placedExhibits: PlacedExhibit[],
  level: LevelConfig
): RuleResult {
  const details: string[] = [];

  if (placedExhibits.length === 0) {
    return {
      passed: false,
      message: '尚未放置任何展品',
      details: ['请从展品库拖拽至少一件展品到展厅'],
    };
  }

  for (const placement of placedExhibits) {
    const { exhibit } = getExhibitSize(level, placement.exhibitId, placement.rotation);
    if (!exhibit) continue;

    const coveredCells = getExhibitCoveredCells(level, placement);
    const compatibleLevels = LIGHT_COMPATIBILITY[exhibit.lightReq];

    for (const { x, y, cell } of coveredCells) {
      if (!compatibleLevels.includes(cell.lightLevel)) {
        const lightNames: Record<LightRequirement, string> = {
          bright: '强光',
          medium: '中等光线',
          dim: '柔光',
        };
        details.push(
          `${exhibit.name} @ (${x},${y}) 需要${lightNames[exhibit.lightReq]}，实际为${lightNames[cell.lightLevel]}`
        );
      }
    }
  }

  const passed = details.length === 0;
  return {
    passed,
    message: passed ? '光线适配：全部通过 ✓' : `光线适配：${details.length} 处不匹配`,
    details,
  };
}

export function findPath(
  grid: GridCell[][],
  start: PathPoint,
  end: PathPoint,
  _placedExhibits: PlacedExhibit[],
  _level: LevelConfig
): PathPoint[] {
  const height = grid.length;
  const width = grid[0]?.length ?? 0;

  const isWalkable = (x: number, y: number) => {
    const cell = grid[y]?.[x];
    if (!cell) return false;
    if (cell.type === 'wall') return false;
    if (cell.occupied) return false;
    return true;
  };

  if (!isWalkable(start.x, start.y) || !isWalkable(end.x, end.y)) {
    const altCheck = (x: number, y: number) => {
      const cell = grid[y]?.[x];
      if (!cell) return false;
      if (cell.type === 'wall') return false;
      if (cell.occupied && cell.type !== 'entrance' && cell.type !== 'exit') return false;
      return true;
    };
    if (!altCheck(start.x, start.y) || !altCheck(end.x, end.y)) {
      return [];
    }
  }

  const directions = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
  ];

  const queue: PathPoint[] = [start];
  const visited = new Set<string>();
  const parent = new Map<string, PathPoint | null>();
  visited.add(`${start.x},${start.y}`);
  parent.set(`${start.x},${start.y}`, null);

  let found = false;

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (current.x === end.x && current.y === end.y) {
      found = true;
      break;
    }

    for (const { dx, dy } of directions) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      const key = `${nx},${ny}`;

      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (visited.has(key)) continue;

      const cell = grid[ny]?.[nx];
      if (!cell) continue;
      if (cell.type === 'wall') continue;
      if (cell.occupied && cell.type !== 'exit' && cell.type !== 'entrance') continue;

      visited.add(key);
      parent.set(key, current);
      queue.push({ x: nx, y: ny });
    }
  }

  if (!found) return [];

  const path: PathPoint[] = [];
  let current: PathPoint | null = end;
  while (current) {
    path.unshift(current);
    current = parent.get(`${current.x},${current.y}`) ?? null;
  }

  return path;
}

function checkPathWidth(
  grid: GridCell[][],
  _placedExhibits: PlacedExhibit[],
  level: LevelConfig
): RuleResult {
  const details: string[] = [];
  const path = findPath(grid, level.entrancePos, level.exitPos, _placedExhibits, level);

  if (path.length === 0) {
    return {
      passed: false,
      message: '通行宽度：无有效参观路径',
      details: ['请确保从入口到出口有可通行的连续通道，展品不要完全阻断通路'],
    };
  }

  return {
    passed: true,
    message: `通行宽度：路径畅通（共 ${path.length} 步）`,
    details,
  };
}

export function computeExhibitCoverage(
  path: PathPoint[],
  placedExhibits: PlacedExhibit[],
  level: LevelConfig
): { visited: string[]; efficiency: number } {
  const visitedSet = new Set<string>();
  const pathSet = new Set(path.map(p => `${p.x},${p.y}`));

  for (const placement of placedExhibits) {
    const { width, height } = getExhibitSize(level, placement.exhibitId, placement.rotation);
    let isAdjacent = false;

    for (let dy = -1; dy <= height; dy++) {
      for (let dx = -1; dx <= width; dx++) {
        if (dy >= 0 && dy < height && dx >= 0 && dx < width) continue;
        const nx = placement.gridX + dx;
        const ny = placement.gridY + dy;
        if (pathSet.has(`${nx},${ny}`)) {
          isAdjacent = true;
          break;
        }
      }
      if (isAdjacent) break;
    }

    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const cx = placement.gridX + dx;
        const cy = placement.gridY + dy;
        if (pathSet.has(`${cx},${cy}`)) {
          isAdjacent = true;
          break;
        }
      }
      if (isAdjacent) break;
    }

    if (isAdjacent) {
      visitedSet.add(placement.exhibitId);
    }
  }

  const visited = Array.from(visitedSet);
  const efficiency = placedExhibits.length > 0 ? visited.length / placedExhibits.length : 0;

  return { visited, efficiency };
}

function checkValueZoning(
  _grid: GridCell[][],
  placedExhibits: PlacedExhibit[],
  level: LevelConfig
): RuleResult {
  const details: string[] = [];

  if (placedExhibits.length === 0) {
    return {
      passed: false,
      message: '价值分区：尚未放置展品',
      details: ['请先放置展品再进行判定'],
    };
  }

  for (const placement of placedExhibits) {
    const { exhibit } = getExhibitSize(level, placement.exhibitId, placement.rotation);
    if (!exhibit) continue;

    const coveredCells = getExhibitCoveredCells(level, placement);
    if (coveredCells.length === 0) continue;

    const zones = new Set(coveredCells.map(c => c.cell.zone));
    const primaryZone = Array.from(zones)[0];

    if (exhibit.zoneRequired) {
      if (!zones.has(exhibit.zoneRequired)) {
        const zoneNames: Record<string, string> = {
          high: '高价值区',
          medium: '普通展区',
          low: '亲民展示区',
        };
        details.push(
          `${exhibit.name} (价值${exhibit.value}★) 应放在${zoneNames[exhibit.zoneRequired]}，当前区域不符合`
        );
        continue;
      }
    }

    if (exhibit.value >= 4 && !zones.has('high') && primaryZone !== 'none') {
      details.push(`${exhibit.name} (价值${exhibit.value}★) 建议放置在高价值区`);
    }
    if (exhibit.value <= 2 && zones.has('high')) {
      details.push(`${exhibit.name} (价值${exhibit.value}★) 不宜放置在高价值区，可移至亲民展示区`);
    }
  }

  const criticalIssues = details.filter(d => !d.includes('建议') && !d.includes('不宜'));
  const warningsOnly = criticalIssues.length === 0 && details.length > 0;
  const passed = criticalIssues.length === 0;

  return {
    passed,
    message: passed
      ? warningsOnly
        ? `价值分区：基本通过（${details.length} 条优化建议）`
        : '价值分区：全部通过 ✓'
      : `价值分区：${criticalIssues.length} 处不符合要求`,
    details,
  };
}

export function validateAllRules(
  grid: GridCell[][],
  placedExhibits: PlacedExhibit[],
  level: LevelConfig
): ValidationResult {
  const lightResult = checkLightAdaptation(grid, placedExhibits, level);
  const pathResult = checkPathWidth(grid, placedExhibits, level);
  const zoningResult = checkValueZoning(grid, placedExhibits, level);

  const path = findPath(grid, level.entrancePos, level.exitPos, placedExhibits, level);
  const { visited, efficiency } = computeExhibitCoverage(path, placedExhibits, level);

  const exhibitCountOk = placedExhibits.length >= level.requiredExhibitCount;

  const overallPassed =
    lightResult.passed && pathResult.passed && zoningResult.passed && exhibitCountOk;

  let score = 0;
  let stars: 1 | 2 | 3 = 1;

  if (overallPassed) {
    const lightScore = lightResult.passed ? 30 : 0;
    const pathScore = pathResult.passed ? 25 : 0;
    const zoningScore = zoningResult.passed ? 25 : 0;
    const countScore = exhibitCountOk ? 10 : 0;
    const efficiencyScore = Math.round(efficiency * 10);

    score = lightScore + pathScore + zoningScore + countScore + efficiencyScore;

    if (score >= 90) stars = 3;
    else if (score >= 75) stars = 2;
    else stars = 1;
  } else {
    const warnings =
      lightResult.details.length + pathResult.details.length + zoningResult.details.length;
    score = Math.max(0, 50 - warnings * 5);
    stars = 1;
  }

  return {
    lightAdaptation: lightResult,
    pathWidth: pathResult,
    valueZoning: zoningResult,
    overallPassed,
    score,
    stars,
    pathEfficiency: efficiency,
    visitedExhibits: visited,
  };
}

export interface ExhibitPlacementAnalysis {
  exhibitId: string;
  exhibitName: string;
  totalValidPlacements: number;
  hasValidPlacement: boolean;
  placementsByRotation: Array<{
    rotation: number;
    validPositions: Array<{ x: number; y: number }>;
    count: number;
  }>;
  issues: string[];
}

export interface LevelSolvabilityReport {
  levelId: string;
  levelName: string;
  exhibits: Record<string, ExhibitPlacementAnalysis>;
  exhibitsWithNoPlacement: string[];
  totalExhibits: number;
  solvableExhibits: number;
  isFullySolvable: boolean;
}

export function checkExhibitLightAndZone(
  exhibit: Exhibit,
  cells: GridCell[][],
  gridX: number,
  gridY: number,
  width: number,
  height: number
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const compatibleLevels = LIGHT_COMPATIBILITY[exhibit.lightReq];

  for (let dy = 0; dy < height; dy++) {
    for (let dx = 0; dx < width; dx++) {
      const cell = cells[gridY + dy]?.[gridX + dx];
      if (!cell) {
        issues.push(`位置 (${gridX + dx},${gridY + dy}) 越界`);
        continue;
      }
      if (cell.type === 'wall' || cell.type === 'entrance' || cell.type === 'exit') {
        issues.push(`位置 (${gridX + dx},${gridY + dy}) 是 ${cell.type}`);
      }
      if (!compatibleLevels.includes(cell.lightLevel)) {
        issues.push(`位置 (${gridX + dx},${gridY + dy}) 光线 ${cell.lightLevel} 不满足 ${exhibit.lightReq}`);
      }
      if (exhibit.zoneRequired && cell.zone !== exhibit.zoneRequired) {
        issues.push(`位置 (${gridX + dx},${gridY + dy}) 分区 ${cell.zone} 不满足 ${exhibit.zoneRequired}`);
      }
    }
  }

  return { valid: issues.length === 0, issues };
}

export function analyzeExhibitPlacements(
  level: LevelConfig,
  placedExhibits: PlacedExhibit[] = []
): LevelSolvabilityReport {
  const occupiedCells = new Set<string>();
  for (const placement of placedExhibits) {
    const { width, height } = getExhibitSize(level, placement.exhibitId, placement.rotation);
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        occupiedCells.add(`${placement.gridX + dx},${placement.gridY + dy}`);
      }
    }
  }

  const exhibits: Record<string, ExhibitPlacementAnalysis> = {};
  const exhibitsWithNoPlacement: string[] = [];

  for (const exhibit of level.availableExhibits) {
    const rotations = [0, 90, 180, 270] as const;
    const placementsByRotation: ExhibitPlacementAnalysis['placementsByRotation'] = [];
    let totalValidPlacements = 0;
    const allIssues: string[] = [];

    for (const rotation of rotations) {
      const swapped = rotation === 90 || rotation === 270;
      const width = swapped ? exhibit.height : exhibit.width;
      const height = swapped ? exhibit.width : exhibit.height;

      const validPositions: Array<{ x: number; y: number }> = [];

      for (let y = 0; y <= level.gridHeight - height; y++) {
        for (let x = 0; x <= level.gridWidth - width; x++) {
          let overlaps = false;
          for (let dy = 0; dy < height; dy++) {
            for (let dx = 0; dx < width; dx++) {
              if (occupiedCells.has(`${x + dx},${y + dy}`)) {
                overlaps = true;
                break;
              }
            }
            if (overlaps) break;
          }
          if (overlaps) continue;

          const { valid, issues } = checkExhibitLightAndZone(
            exhibit,
            level.cells,
            x,
            y,
            width,
            height
          );

          if (valid) {
            validPositions.push({ x, y });
          } else if (validPositions.length === 0 && allIssues.length < 5) {
            allIssues.push(...issues.slice(0, 2));
          }
        }
      }

      placementsByRotation.push({
        rotation,
        validPositions,
        count: validPositions.length,
      });
      totalValidPlacements += validPositions.length;
    }

    const hasValidPlacement = totalValidPlacements > 0;
    if (!hasValidPlacement) {
      exhibitsWithNoPlacement.push(exhibit.id);
    }

    exhibits[exhibit.id] = {
      exhibitId: exhibit.id,
      exhibitName: exhibit.name,
      totalValidPlacements,
      hasValidPlacement,
      placementsByRotation,
      issues: allIssues.slice(0, 5),
    };
  }

  const totalExhibits = level.availableExhibits.length;
  const solvableExhibits = totalExhibits - exhibitsWithNoPlacement.length;

  return {
    levelId: level.id,
    levelName: level.name,
    exhibits,
    exhibitsWithNoPlacement,
    totalExhibits,
    solvableExhibits,
    isFullySolvable: exhibitsWithNoPlacement.length === 0,
  };
}

export function getValidPlacementCells(
  level: LevelConfig,
  exhibit: Exhibit,
  placedExhibits: PlacedExhibit[],
  rotation: number = 0
): Array<{ x: number; y: number }> {
  const occupiedCells = new Set<string>();
  for (const placement of placedExhibits) {
    if (placement.exhibitId === exhibit.id) continue;
    const { width, height } = getExhibitSize(level, placement.exhibitId, placement.rotation);
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        occupiedCells.add(`${placement.gridX + dx},${placement.gridY + dy}`);
      }
    }
  }

  const swapped = rotation === 90 || rotation === 270;
  const width = swapped ? exhibit.height : exhibit.width;
  const height = swapped ? exhibit.width : exhibit.height;

  const validPositions: Array<{ x: number; y: number }> = [];

  for (let y = 0; y <= level.gridHeight - height; y++) {
    for (let x = 0; x <= level.gridWidth - width; x++) {
      let overlaps = false;
      for (let dy = 0; dy < height; dy++) {
        for (let dx = 0; dx < width; dx++) {
          if (occupiedCells.has(`${x + dx},${y + dy}`)) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) break;
      }
      if (overlaps) continue;

      const { valid } = checkExhibitLightAndZone(exhibit, level.cells, x, y, width, height);
      if (valid) {
        validPositions.push({ x, y });
      }
    }
  }

  return validPositions;
}
