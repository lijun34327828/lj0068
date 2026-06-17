export type ExhibitType = 'painting' | 'sculpture' | 'antique';
export type LightRequirement = 'bright' | 'medium' | 'dim';
export type ZoneType = 'high' | 'medium' | 'low' | 'none';
export type CellType = 'floor' | 'wall' | 'entrance' | 'exit';
export type LevelId = '9828' | '3828';

export interface Exhibit {
  id: string;
  type: ExhibitType;
  name: string;
  width: number;
  height: number;
  value: number;
  lightReq: LightRequirement;
  zoneRequired?: Exclude<ZoneType, 'none'>;
  emoji: string;
}

export interface GridCell {
  x: number;
  y: number;
  type: CellType;
  zone: ZoneType;
  occupied: boolean;
  occupiedBy?: string;
  lightLevel: LightRequirement;
}

export interface LevelConfig {
  id: LevelId;
  name: string;
  description: string;
  difficulty: number;
  gridWidth: number;
  gridHeight: number;
  cells: GridCell[][];
  availableExhibits: Exhibit[];
  minPathWidth: number;
  requiredExhibitCount: number;
  entrancePos: { x: number; y: number };
  exitPos: { x: number; y: number };
}

export interface RuleResult {
  passed: boolean;
  message: string;
  details: string[];
}

export interface ValidationResult {
  lightAdaptation: RuleResult;
  pathWidth: RuleResult;
  valueZoning: RuleResult;
  overallPassed: boolean;
  score: number;
  stars: 1 | 2 | 3;
  pathEfficiency: number;
  visitedExhibits: string[];
}

export interface PlacedExhibit {
  exhibitId: string;
  gridX: number;
  gridY: number;
  rotation: 0 | 90 | 180 | 270;
}

export interface PathPoint {
  x: number;
  y: number;
}

export type FailedRuleKey = 'lightAdaptation' | 'pathWidth' | 'valueZoning' | 'exhibitCount';

export interface FailureDetail {
  key: FailedRuleKey;
  title: string;
  message: string;
  details: string[];
}

export interface GameState {
  levelId: LevelId | null;
  grid: GridCell[][];
  placedExhibits: PlacedExhibit[];
  selectedExhibitId: string | null;
  validationResult: ValidationResult | null;
  showingPathPreview: boolean;
  visitorPath: PathPoint[];
  visitorProgress: number;
  history: PlacedExhibit[][];
  showSuccessModal: boolean;
  showFailureModal: boolean;
  failureDetails: FailureDetail[];
  highlightRules: FailedRuleKey[];
}
