import {
  generateCrossword,
  generateMaze,
  generateSudoku,
  generateWordSearch,
} from '../generators/puzzleGenerators';
import type {
  ActivityType,
  BackgroundConfig,
  DesignConfig,
  ElementPlacementsConfig,
  GeneratorConfig,
  GradientDirection,
  PresetThemeId,
  SavedActivity,
  ThemePalette,
} from '../types/puzzle';

export const DEFAULT_ELEMENT_PLACEMENTS: ElementPlacementsConfig = {
  title: { align: 'left', offsetX: 0, offsetY: 0 },
  subtitle: { align: 'left', offsetX: 0, offsetY: 0 },
  wordBank: { align: 'left', offsetX: 0, offsetY: 0 },
};

export const DEFAULT_BACKGROUND: BackgroundConfig = {
  mode: 'none',
  solidColor: '#EFF6FF',
  gradientColors: ['#EFF6FF', '#DBEAFE'],
  gradientDirection: 'to-br',
  patternVariant: 'grid',
  patternColor: '#94A3B8',
  patternBackgroundColor: '#FFFFFF',
  patternIntensity: 0.35,
  patternLineWidth: 1.5,
  imageDataUrl: null,
  imageFit: 'cover',
  imageOpacity: 1,
};

export const SOLID_COLOR_PRESETS: { name: string; color: string }[] = [
  { name: 'Marfil', color: '#FAF8F5' },
  { name: 'Gris Niebla', color: '#F1F5F9' },
  { name: 'Azul Cielo', color: '#EFF6FF' },
  { name: 'Menta Suave', color: '#ECFDF5' },
  { name: 'Durazno', color: '#FFF7ED' },
  { name: 'Ámbar Claro', color: '#FEFCE8' },
  { name: 'Rosa Pastel', color: '#FDF2F8' },
  { name: 'Lavanda', color: '#F5F3FF' },
  { name: 'Cian Agua', color: '#ECFEFF' },
  { name: 'Pizarra', color: '#E2E8F0' },
];

export const GRADIENT_PRESETS: {
  id: string;
  name: string;
  colors: string[];
  direction: GradientDirection;
}[] = [
  { id: 'sky', name: 'Cielo', colors: ['#EFF6FF', '#DBEAFE'], direction: 'to-br' },
  { id: 'meadow', name: 'Pradera', colors: ['#ECFDF5', '#D1FAE5'], direction: 'to-b' },
  { id: 'sunset', name: 'Atardecer', colors: ['#FFF7ED', '#FFEDD5', '#FCE7F3'], direction: 'to-br' },
  { id: 'ocean', name: 'Océano', colors: ['#ECFEFF', '#E0F2FE', '#EFF6FF'], direction: 'to-r' },
  { id: 'lavender', name: 'Lavanda', colors: ['#F5F3FF', '#EDE9FE', '#FCE7F3'], direction: 'to-tr' },
  { id: 'sand', name: 'Arena', colors: ['#FEFCE8', '#FEF3C7'], direction: 'to-b' },
];

export const THEME_PALETTES: Record<PresetThemeId, ThemePalette> = {
  classic: {
    id: 'classic',
    name: 'Tinta Clásica',
    primary: '#0F172A',
    accent: '#334155',
    surfaceTint: '#F8FAFC',
    border: '#CBD5E1',
    solutionFill: '#E2E8F0',
    solutionText: '#0F172A',
  },
  cobalt: {
    id: 'cobalt',
    name: 'Azul Escolar',
    primary: '#1E3A8A',
    accent: '#1D4ED8',
    surfaceTint: '#EFF6FF',
    border: '#BFDBFE',
    solutionFill: '#DBEAFE',
    solutionText: '#1E40AF',
  },
  forest: {
    id: 'forest',
    name: 'Verde Bosque',
    primary: '#14532D',
    accent: '#059669',
    surfaceTint: '#ECFDF5',
    border: '#A7F3D0',
    solutionFill: '#D1FAE5',
    solutionText: '#065F46',
  },
  terracotta: {
    id: 'terracotta',
    name: 'Terracota Editorial',
    primary: '#7C2D12',
    accent: '#C2410C',
    surfaceTint: '#FFF7ED',
    border: '#FED7AA',
    solutionFill: '#FFEDD5',
    solutionText: '#9A3412',
  },
  slate: {
    id: 'slate',
    name: 'Pizarra Suave',
    primary: '#1E293B',
    accent: '#475569',
    surfaceTint: '#F1F5F9',
    border: '#CBD5E1',
    solutionFill: '#E2E8F0',
    solutionText: '#1E293B',
  },
  indigo: {
    id: 'indigo',
    name: 'Índigo Profundo',
    primary: '#312E81',
    accent: '#4F46E5',
    surfaceTint: '#EEF2FF',
    border: '#C7D2FE',
    solutionFill: '#E0E7FF',
    solutionText: '#3730A3',
  },
  teal: {
    id: 'teal',
    name: 'Turquesa Mineral',
    primary: '#134E4A',
    accent: '#0D9488',
    surfaceTint: '#F0FDFA',
    border: '#99F6E4',
    solutionFill: '#CCFBF1',
    solutionText: '#115E59',
  },
  ruby: {
    id: 'ruby',
    name: 'Carmesí Rubí',
    primary: '#881337',
    accent: '#E11D48',
    surfaceTint: '#FFF1F2',
    border: '#FECDD3',
    solutionFill: '#FFE4E6',
    solutionText: '#9F1239',
  },
  violet: {
    id: 'violet',
    name: 'Violeta Real',
    primary: '#4C1D95',
    accent: '#7C3AED',
    surfaceTint: '#F5F3FF',
    border: '#DDD6FE',
    solutionFill: '#EDE9FE',
    solutionText: '#5B21B6',
  },
  amber: {
    id: 'amber',
    name: 'Ámbar Dorado',
    primary: '#78350F',
    accent: '#D97706',
    surfaceTint: '#FFFBEB',
    border: '#FDE68A',
    solutionFill: '#FEF3C7',
    solutionText: '#92400E',
  },
  ocean: {
    id: 'ocean',
    name: 'Cian Oceánico',
    primary: '#164E63',
    accent: '#0891B2',
    surfaceTint: '#ECFEFF',
    border: '#A5F3FC',
    solutionFill: '#CFFAFE',
    solutionText: '#155E75',
  },
  plum: {
    id: 'plum',
    name: 'Ciruela Suave',
    primary: '#581C87',
    accent: '#9333EA',
    surfaceTint: '#FAF5FF',
    border: '#E9D5FF',
    solutionFill: '#F3E8FF',
    solutionText: '#6B21A8',
  },
};

export const PRESET_THEME_IDS: PresetThemeId[] = [
  'classic',
  'cobalt',
  'indigo',
  'ocean',
  'teal',
  'forest',
  'amber',
  'terracotta',
  'ruby',
  'violet',
  'plum',
  'slate',
];

function parseHexRgb(hex: string): [number, number, number] | null {
  const cleaned = hex.trim().replace(/^#/, '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixWithWhite(hex: string, whiteRatio: number): string {
  const rgb = parseHexRgb(hex);
  if (!rgb) return '#EFF6FF';
  const [r, g, b] = rgb.map((ch) =>
    Math.round(ch + (255 - ch) * Math.max(0, Math.min(1, whiteRatio)))
  );
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function normalizeHexColor(raw: string, fallback: string): string {
  const rgb = parseHexRgb(raw);
  if (!rgb) return fallback;
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

export function resolveThemePalette(
  design: Pick<DesignConfig, 'theme' | 'customPalette'>
): ThemePalette {
  if (design.theme === 'custom') {
    const primary = normalizeHexColor(
      design.customPalette?.primary ?? '#1E3A8A',
      '#1E3A8A'
    );
    const accent = normalizeHexColor(
      design.customPalette?.accent ?? '#3B82F6',
      '#3B82F6'
    );
    return {
      id: 'custom',
      name: 'Personalizada',
      primary,
      accent,
      surfaceTint: mixWithWhite(accent, 0.91),
      border: mixWithWhite(accent, 0.68),
      solutionFill: mixWithWhite(accent, 0.83),
      solutionText: primary,
    };
  }
  return THEME_PALETTES[design.theme] ?? THEME_PALETTES.cobalt;
}

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  wordsearch: 'Sopa de Letras',
  crossword: 'Crucigrama',
  sudoku: 'Sudoku',
  maze: 'Laberinto',
};

export const DEFAULT_GENERATOR_CONFIG: GeneratorConfig = {
  wordSearchWords: [
    'MERCURIO',
    'VENUS',
    'TIERRA',
    'MARTE',
    'JUPITER',
    'SATURNO',
    'URANO',
    'NEPTUNO',
    'ORBITA',
    'ESTRELLA',
  ],
  wordSearchSize: 12,
  wordSearchDiagonal: true,
  wordSearchReverse: false,
  wordSearchShape: 'square',
  wordSearchShapeLetter: 'A',
  crosswordEntries: [
    { word: 'FOTOSINTESIS', clue: 'Proceso por el cual las plantas producen alimento con luz solar' },
    { word: 'CLOROFILA', clue: 'Pigmento verde presente en las hojas de las plantas' },
    { word: 'OXIGENO', clue: 'Gas liberado al aire durante la fotosíntesis' },
    { word: 'RAIZ', clue: 'Parte subterránea que absorbe agua y minerales' },
    { word: 'TALLO', clue: 'Estructura que sostiene la planta y transporta savia' },
    { word: 'SOL', clue: 'Fuente principal de energía luminosa para la vida vegetal' },
    { word: 'AGUA', clue: 'Líquido esencial absorbido del suelo' },
  ],
  sudokuSize: 6,
  sudokuDifficulty: 'medium',
  mazeCols: 14,
  mazeRows: 14,
};

export function createDefaultDesign(type: ActivityType): DesignConfig {
  const titles: Record<ActivityType, string> = {
    wordsearch: 'El Sistema Solar',
    crossword: 'Biología Vegetal',
    sudoku: 'Desafío de Lógica Numérica',
    maze: 'Ruta de Exploración',
  };

  const subtitles: Record<ActivityType, string> = {
    wordsearch: 'Actividad de vocabulario científico',
    crossword: 'Repaso de conceptos clave',
    sudoku: 'Razonamiento deductivo en cuadrícula',
    maze: 'Atención visual y resolución de problemas',
  };

  const instructions: Record<ActivityType, string> = {
    wordsearch: 'Encuentra todas las palabras escondidas en la cuadrícula en sentido horizontal, vertical o diagonal.',
    crossword: 'Completa la cuadrícula usando las pistas horizontales y verticales numeradas.',
    sudoku: 'Completa las casillas vacías sin repetir números en cada fila, columna o región marcada.',
    maze: 'Traza un camino continuo desde la entrada izquierda hasta la salida derecha sin cruzar muros.',
  };

  return {
    title: titles[type],
    subtitle: subtitles[type],
    instructions: instructions[type],
    showTitle: true,
    showSubtitle: true,
    showInstructions: true,
    showStudentFields: true,
    showClues: true,
    showWordBankTitle: true,
    showFooter: true,
    showSolution: false,
    theme: 'cobalt',
    font: 'sans',
    borderStyle: 'rounded',
    cellScale: 1,
    pageSize: 'a4',
    orientation: 'portrait',
    clueColumns: 2,
    footerNote: 'Material educativo creado en Puzzle Studio',
    blockOrder: ['header', 'puzzle', 'clues', 'footer'],
    background: { ...DEFAULT_BACKGROUND },
    elementPlacements: {
      title: { ...DEFAULT_ELEMENT_PLACEMENTS.title },
      subtitle: { ...DEFAULT_ELEMENT_PLACEMENTS.subtitle },
      wordBank: { ...DEFAULT_ELEMENT_PLACEMENTS.wordBank },
    },
  };
}

export function buildPresetLibrary(): SavedActivity[] {
  const now = new Date().toISOString();

  const solarConfig: GeneratorConfig = {
    ...DEFAULT_GENERATOR_CONFIG,
  };
  const solarDesign = createDefaultDesign('wordsearch');
  const solarData = generateWordSearch(
    solarConfig.wordSearchWords,
    solarConfig.wordSearchSize,
    solarConfig.wordSearchDiagonal,
    solarConfig.wordSearchReverse,
    solarConfig.wordSearchShape,
    solarConfig.wordSearchShapeLetter
  );

  const bioConfig: GeneratorConfig = {
    ...DEFAULT_GENERATOR_CONFIG,
  };
  const bioDesign: DesignConfig = {
    ...createDefaultDesign('crossword'),
    theme: 'forest',
  };
  const bioData = generateCrossword(bioConfig.crosswordEntries);

  const sudokuConfig: GeneratorConfig = {
    ...DEFAULT_GENERATOR_CONFIG,
    sudokuSize: 6,
    sudokuDifficulty: 'easy',
  };
  const sudokuDesign: DesignConfig = {
    ...createDefaultDesign('sudoku'),
    theme: 'classic',
    showClues: false,
  };
  const sudokuData = generateSudoku(6, 'easy');

  const mazeConfig: GeneratorConfig = {
    ...DEFAULT_GENERATOR_CONFIG,
    mazeCols: 12,
    mazeRows: 12,
  };
  const mazeDesign: DesignConfig = {
    ...createDefaultDesign('maze'),
    theme: 'terracotta',
    showClues: false,
  };
  const mazeData = generateMaze(12, 12);

  return [
    {
      id: 'preset-solar',
      name: 'Sistema Solar · Sopa de Letras',
      type: 'wordsearch',
      createdAt: now,
      updatedAt: now,
      generatorConfig: solarConfig,
      design: solarDesign,
      data: solarData,
    },
    {
      id: 'preset-bio',
      name: 'Biología Vegetal · Crucigrama',
      type: 'crossword',
      createdAt: now,
      updatedAt: now,
      generatorConfig: bioConfig,
      design: bioDesign,
      data: bioData,
    },
    {
      id: 'preset-sudoku',
      name: 'Lógica 6×6 · Sudoku Inicial',
      type: 'sudoku',
      createdAt: now,
      updatedAt: now,
      generatorConfig: sudokuConfig,
      design: sudokuDesign,
      data: sudokuData,
    },
    {
      id: 'preset-maze',
      name: 'Laberinto 12×12 · Exploración',
      type: 'maze',
      createdAt: now,
      updatedAt: now,
      generatorConfig: mazeConfig,
      design: mazeDesign,
      data: mazeData,
    },
  ];
}
