## 1. 架构设计
本系统为纯前端单页应用，采用 React 组件化架构，通过状态管理统一维护网格状态、展品状态、判定结果。

```mermaid
graph TD
    A["React 应用入口 App.tsx"] --> B["路由层 React Router"]
    B --> C["关卡选择页 LevelSelect"]
    B --> D["游戏主界面 GameBoard"]
    D --> E["展厅网格组件 GridCanvas"]
    D --> F["展品库面板 ExhibitLibrary"]
    D --> G["规则判定状态 RuleStatus"]
    D --> H["动线预览层 PathPreview"]
    D --> I["控制面板 ControlPanel"]
    D --> J["统计面板 StatsPanel"]
    E --> K["网格状态 Hook useGridState"]
    F --> L["展品数据 Hook useExhibits"]
    J --> M["判定引擎 useRuleEngine"]
    H --> N["路径算法 usePathfinding"]
    M --> K
    M --> L
    N --> K
```

## 2. 技术说明
- 前端框架：React 18 + TypeScript
- 构建工具：Vite 5
- 样式方案：TailwindCSS 3 + CSS Modules（组件级样式隔离）
- 拖拽实现：原生 HTML5 Drag and Drop API + 自定义拖拽状态管理
- 状态管理：React Hooks (useReducer + Context) 替代复杂库，保持轻量
- 路径算法：BFS 广度优先搜索实现访客动线寻路
- 动画：CSS Keyframes + requestAnimationFrame（动线粒子动画）
- 后端：无，纯前端实现，关卡配置内置为 JSON 数据

## 3. 路由定义
| 路由 | 页面组件 | 功能用途 |
|------|----------|----------|
| / | LevelSelect | 关卡选择首页，展示 9828 和 3828 关卡 |
| /game/:levelId | GameBoard | 游戏主界面，根据 levelId 加载对应网格规格 |

## 4. 核心类型定义
```typescript
// 展品类型
type ExhibitType = 'painting' | 'sculpture' | 'antique';
type LightRequirement = 'bright' | 'medium' | 'dim';

interface Exhibit {
  id: string;
  type: ExhibitType;
  name: string;
  width: number;  // 占用网格宽度
  height: number; // 占用网格高度
  value: number;  // 价值等级 1-5
  lightReq: LightRequirement;
  zoneRequired?: 'high' | 'medium' | 'low'; // 价值分区要求
  emoji: string;  // 展示图标
}

// 网格单元
type CellType = 'floor' | 'wall' | 'entrance' | 'exit' | 'light_bright' | 'light_medium' | 'light_dim';
type ZoneType = 'high' | 'medium' | 'low' | 'none';

interface GridCell {
  x: number;
  y: number;
  type: CellType;
  zone: ZoneType;
  occupied: boolean;
  occupiedBy?: string; // exhibit id
  lightLevel: LightRequirement;
}

// 关卡配置
interface LevelConfig {
  id: '9828' | '3828';
  name: string;
  gridWidth: number;
  gridHeight: number;
  cells: GridCell[][];
  availableExhibits: Exhibit[];
  minPathWidth: number;      // 最小通行宽度（格数）
  requiredExhibitCount: number;
}

// 判定结果
interface RuleResult {
  passed: boolean;
  message: string;
  details: string[];
}

interface ValidationResult {
  lightAdaptation: RuleResult;
  pathWidth: RuleResult;
  valueZoning: RuleResult;
  overallPassed: boolean;
  score: number;
  stars: 1 | 2 | 3;
}

// 放置状态
interface PlacedExhibit {
  exhibitId: string;
  gridX: number;
  gridY: number;
  rotation: 0 | 90 | 180 | 270;
}
```

## 5. 判定引擎逻辑
### 5.1 光线适配规则
- 遍历所有已放置展品，检查其覆盖的每个网格单元的 lightLevel
- 展品的 lightReq 需与所在网格的 lightLevel 匹配（bright 可兼容 medium，medium 可兼容 dim，严格模式需完全一致）
- 统计不匹配数量，输出具体展品名称和位置

### 5.2 通行宽度规则
- 从入口出发 BFS 寻路到出口，路径每一步所在列/行需保持至少 minPathWidth 连续空格
- 检测所有主通道位置是否被展品阻塞
- 无有效路径则判定失败

### 5.3 价值分区规则
- 检查 value >= 4 的展品是否放置在 zone = 'high' 区域
- 检查 value <= 2 的展品是否放置在 zone = 'low' 区域
- zoneRequired 字段强制要求时需严格匹配

## 6. 动线预览算法
- 入口为起点，出口为终点，采用 BFS 计算最短路径
- 路径经过展品相邻格（上下左右）时，将该展品加入"已参观展品"列表
- 动线效率 = 已参观展品数 / 总放置展品数
- 使用 requestAnimationFrame 驱动粒子沿路径坐标线性插值移动

## 7. 状态管理
```typescript
// 全局游戏状态
interface GameState {
  levelId: '9828' | '3828';
  grid: GridCell[][];
  placedExhibits: PlacedExhibit[];
  selectedExhibitId: string | null;
  draggingExhibit: { exhibit: Exhibit; offsetX: number; offsetY: number } | null;
  validationResult: ValidationResult | null;
  showingPathPreview: boolean;
  visitorPosition: { x: number; y: number } | null;
}

// Actions
type GameAction =
  | { type: 'PLACE_EXHIBIT'; payload: PlacedExhibit }
  | { type: 'REMOVE_EXHIBIT'; payload: { exhibitId: string } }
  | { type: 'ROTATE_EXHIBIT'; payload: { exhibitId: string } }
  | { type: 'CLEAR_ALL' }
  | { type: 'VALIDATE' }
  | { type: 'TOGGLE_PATH_PREVIEW' }
  | { type: 'UPDATE_VISITOR_POSITION'; payload: { x: number; y: number } }
  | { type: 'SET_DRAGGING'; payload: GameState['draggingExhibit'] };
```
