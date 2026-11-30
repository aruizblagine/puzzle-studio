export type ActivityType = 'wordsearch' | 'crossword' | 'sudoku' | 'maze';

export type WorkspaceView = 'generator' | 'editor' | 'play' | 'library';

export type PresetThemeId =
  | 'classic'
  | 'cobalt'
  | 'forest'
  | 'terracotta'
  | 'slate'
  | 'indigo'
  | 'teal'
  | 'ruby'
  | 'violet'
  | 'amber'
  | 'ocean'
  | 'plum';

export type PuzzleThemeId = PresetThemeId | 'custom';

export interface CustomPaletteConfig {
  primary: string;
  accent: string;
}

export type FontFamilyId =
  | 'sans'
  | 'serif'
  | 'mono'
  | 'playfair'
  | 'cormorant'
  | 'librebaskerville'
  | 'montserrat'
  | 'poppins'
  | 'lato'
  | 'dancingscript'
  | 'pacifico'
  | 'caveat'
  | 'patrickhand'
  | 'cinzel'
  | 'abrilfatface'
  | 'bebasneue'
  | 'oswald'
  | 'lora'
  | 'merriweather'
  | 'dmserif'
  | 'robotoslab'
  | 'firacode';

export type PageSize = 'a4' | 'letter';

export type PageOrientation = 'portrait' | 'landscape';

export type BorderStyle = 'sharp' | 'rounded';

export type WorksheetBlockId = 'header' | 'puzzle' | 'clues' | 'footer';

export interface ThemePalette {
  id: PuzzleThemeId;
  name: string;
  primary: string;
  accent: string;
  surfaceTint: string;
  border: string;
  solutionFill: string;
  solutionText: string;
}

export interface WordSearchPlacement {
  word: string;
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
  dRow: number;
  dCol: number;
}

export type WordSearchShape = 'square' | 'circle' | 'letter';

export interface WordSearchData {
  type: 'wordsearch';
  size: number;
  shape: WordSearchShape;
  shapeLetter?: string;
  activeMask: boolean[][];
  grid: string[][];
  placements: WordSearchPlacement[];
  unplacedWords: string[];
}

export interface CrosswordClue {
  number: number;
  direction: 'across' | 'down';
  word: string;
  clue: string;
  row: number;
  col: number;
}

export interface CrosswordData {
  type: 'crossword';
  rows: number;
  cols: number;
  grid: (string | null)[][];
  numbers: (number | null)[][];
  clues: CrosswordClue[];
  unplacedWords: string[];
}

export interface SudokuData {
  type: 'sudoku';
  size: 4 | 6 | 9;
  boxRows: number;
  boxCols: number;
  difficulty: 'easy' | 'medium' | 'hard';
  puzzle: (number | null)[][];
  solution: number[][];
}

export interface MazeCell {
  row: number;
  col: number;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
}

export interface MazeData {
  type: 'maze';
  rows: number;
  cols: number;
  cells: MazeCell[][];
  solutionPath: { row: number; col: number }[];
}

export type PuzzleData = WordSearchData | CrosswordData | SudokuData | MazeData;

export interface GeneratorConfig {
  wordSearchWords: string[];
  wordSearchSize: number;
  wordSearchDiagonal: boolean;
  wordSearchReverse: boolean;
  wordSearchShape: WordSearchShape;
  wordSearchShapeLetter: string;
  crosswordEntries: { word: string; clue: string }[];
  sudokuSize: 4 | 6 | 9;
  sudokuDifficulty: 'easy' | 'medium' | 'hard';
  mazeCols: number;
  mazeRows: number;
}

export type BackgroundMode = 'none' | 'solid' | 'gradient' | 'pattern' | 'image';
export type PatternVariant = 'vertical' | 'horizontal' | 'grid';
export type GradientDirection = 'to-r' | 'to-b' | 'to-br' | 'to-tr';
export type ImageFitMode = 'cover' | 'contain';

export interface BackgroundConfig {
  mode: BackgroundMode;
  solidColor: string;
  gradientColors: string[];
  gradientDirection: GradientDirection;
  patternVariant: PatternVariant;
  patternColor: string;
  patternBackgroundColor?: string;
  patternIntensity: number;
  patternLineWidth?: number;
  imageDataUrl: string | null;
  imageFit: ImageFitMode;
  imageOpacity: number;
}

export type HorizontalAlign = 'left' | 'center' | 'right';

export interface ElementPlacement {
  align: HorizontalAlign;
  offsetX: number;
  offsetY: number;
}

export interface ElementPlacementsConfig {
  title: ElementPlacement;
  subtitle: ElementPlacement;
  wordBank: ElementPlacement;
}

export type TextElementId =
  | 'title'
  | 'subtitle'
  | 'instructions'
  | 'wordBankTitle'
  | 'wordBank'
  | 'cluesTitle'
  | 'clues'
  | 'footer';

export interface TextElementStyle {
  font?: FontFamilyId;
  fontSize?: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
}

export type TextStylesConfig = Partial<Record<TextElementId, TextElementStyle>>;

export interface DesignConfig {
  title: string;
  subtitle: string;
  instructions: string;
  showTitle?: boolean;
  showSubtitle?: boolean;
  showInstructions?: boolean;
  showStudentFields: boolean;
  showClues: boolean;
  showWordBankTitle?: boolean;
  showFooter?: boolean;
  showSolution: boolean;
  theme: PuzzleThemeId;
  customPalette?: CustomPaletteConfig;
  font: FontFamilyId;
  gridFont?: 'sans' | 'serif' | 'mono';
  borderStyle: BorderStyle;
  cellScale: number; // 0.85 to 1.2
  pageSize: PageSize;
  orientation: PageOrientation;
  clueColumns: 1 | 2 | 3;
  footerNote: string;
  blockOrder: WorksheetBlockId[];
  background?: BackgroundConfig;
  elementPlacements?: ElementPlacementsConfig;
  textStyles?: TextStylesConfig;
}

export interface SavedActivity {
  id: string;
  name: string;
  type: ActivityType;
  createdAt: string;
  updatedAt: string;
  generatorConfig: GeneratorConfig;
  design: DesignConfig;
  data: PuzzleData;
}
