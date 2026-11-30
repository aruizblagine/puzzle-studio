import type {
  ActivityType,
  DesignConfig,
  FontFamilyId,
  TextElementId,
  TextElementStyle,
} from '../types/puzzle';

export type FontCategory =
  | 'Básicas'
  | 'Elegantes'
  | 'Modernas'
  | 'Manuscritas'
  | 'Decorativas'
  | 'Clásicas y editoriales';

export interface FontOption {
  id: FontFamilyId;
  label: string;
  cssFamily: string;
  svgFamily: string;
  googleSpec: string;
  category: FontCategory;
}

export const FONT_CATEGORIES: FontCategory[] = [
  'Elegantes',
  'Modernas',
  'Manuscritas',
  'Decorativas',
  'Clásicas y editoriales',
  'Básicas',
];

export const ALL_FONT_OPTIONS: FontOption[] = [
  // Elegantes
  {
    id: 'playfair',
    label: 'Playfair Display',
    cssFamily: "'Playfair Display', Georgia, serif",
    svgFamily: "'Playfair Display', Georgia, serif",
    googleSpec: 'Playfair+Display:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Elegantes',
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond',
    cssFamily: "'Cormorant Garamond', Georgia, serif",
    svgFamily: "'Cormorant Garamond', Georgia, serif",
    googleSpec: 'Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,700',
    category: 'Elegantes',
  },
  {
    id: 'librebaskerville',
    label: 'Libre Baskerville',
    cssFamily: "'Libre Baskerville', Georgia, serif",
    svgFamily: "'Libre Baskerville', Georgia, serif",
    googleSpec: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400',
    category: 'Elegantes',
  },

  // Modernas
  {
    id: 'montserrat',
    label: 'Montserrat',
    cssFamily: "'Montserrat', 'Plus Jakarta Sans', system-ui, sans-serif",
    svgFamily: "'Montserrat', system-ui, sans-serif",
    googleSpec: 'Montserrat:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Modernas',
  },
  {
    id: 'poppins',
    label: 'Poppins',
    cssFamily: "'Poppins', 'Plus Jakarta Sans', system-ui, sans-serif",
    svgFamily: "'Poppins', system-ui, sans-serif",
    googleSpec: 'Poppins:ital,wght@0,400;0,600;0,700;1,400;1,700',
    category: 'Modernas',
  },
  {
    id: 'lato',
    label: 'Lato',
    cssFamily: "'Lato', 'DM Sans', system-ui, sans-serif",
    svgFamily: "'Lato', system-ui, sans-serif",
    googleSpec: 'Lato:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Modernas',
  },

  // Manuscritas
  {
    id: 'dancingscript',
    label: 'Dancing Script',
    cssFamily: "'Dancing Script', Georgia, cursive",
    svgFamily: "'Dancing Script', cursive",
    googleSpec: 'Dancing+Script:wght@400;600;700',
    category: 'Manuscritas',
  },
  {
    id: 'pacifico',
    label: 'Pacifico',
    cssFamily: "'Pacifico', Georgia, cursive",
    svgFamily: "'Pacifico', cursive",
    googleSpec: 'Pacifico',
    category: 'Manuscritas',
  },
  {
    id: 'caveat',
    label: 'Caveat',
    cssFamily: "'Caveat', 'DM Sans', cursive",
    svgFamily: "'Caveat', cursive",
    googleSpec: 'Caveat:wght@400;600;700',
    category: 'Manuscritas',
  },
  {
    id: 'patrickhand',
    label: 'Patrick Hand',
    cssFamily: "'Patrick Hand', 'DM Sans', cursive",
    svgFamily: "'Patrick Hand', cursive",
    googleSpec: 'Patrick+Hand',
    category: 'Manuscritas',
  },

  // Decorativas
  {
    id: 'cinzel',
    label: 'Cinzel',
    cssFamily: "'Cinzel', Georgia, serif",
    svgFamily: "'Cinzel', Georgia, serif",
    googleSpec: 'Cinzel:wght@400;600;700',
    category: 'Decorativas',
  },
  {
    id: 'abrilfatface',
    label: 'Abril Fatface',
    cssFamily: "'Abril Fatface', Georgia, serif",
    svgFamily: "'Abril Fatface', Georgia, serif",
    googleSpec: 'Abril+Fatface',
    category: 'Decorativas',
  },
  {
    id: 'bebasneue',
    label: 'Bebas Neue',
    cssFamily: "'Bebas Neue', system-ui, sans-serif",
    svgFamily: "'Bebas Neue', system-ui, sans-serif",
    googleSpec: 'Bebas+Neue',
    category: 'Decorativas',
  },
  {
    id: 'oswald',
    label: 'Oswald',
    cssFamily: "'Oswald', system-ui, sans-serif",
    svgFamily: "'Oswald', system-ui, sans-serif",
    googleSpec: 'Oswald:wght@400;600;700',
    category: 'Decorativas',
  },

  // Clásicas y editoriales
  {
    id: 'lora',
    label: 'Lora',
    cssFamily: "'Lora', Georgia, serif",
    svgFamily: "'Lora', Georgia, serif",
    googleSpec: 'Lora:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Clásicas y editoriales',
  },
  {
    id: 'merriweather',
    label: 'Merriweather',
    cssFamily: "'Merriweather', Georgia, serif",
    svgFamily: "'Merriweather', Georgia, serif",
    googleSpec: 'Merriweather:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Clásicas y editoriales',
  },
  {
    id: 'dmserif',
    label: 'DM Serif Display',
    cssFamily: "'DM Serif Display', Georgia, serif",
    svgFamily: "'DM Serif Display', Georgia, serif",
    googleSpec: 'DM+Serif+Display:ital@0;1',
    category: 'Clásicas y editoriales',
  },
  {
    id: 'robotoslab',
    label: 'Roboto Slab',
    cssFamily: "'Roboto Slab', Georgia, serif",
    svgFamily: "'Roboto Slab', Georgia, serif",
    googleSpec: 'Roboto+Slab:wght@400;600;700',
    category: 'Clásicas y editoriales',
  },

  // Básicas
  {
    id: 'sans',
    label: 'Sans',
    cssFamily: "'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif",
    svgFamily: "'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif",
    googleSpec: 'Plus+Jakarta+Sans:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Básicas',
  },
  {
    id: 'serif',
    label: 'Serif',
    cssFamily: "'Lora', Georgia, serif",
    svgFamily: 'Lora, Georgia, serif',
    googleSpec: 'Lora:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Básicas',
  },
  {
    id: 'mono',
    label: 'Mono',
    cssFamily: "'JetBrains Mono', ui-monospace, monospace",
    svgFamily: "'JetBrains Mono', monospace",
    googleSpec: 'JetBrains+Mono:ital,wght@0,400;0,700;1,400;1,700',
    category: 'Básicas',
  },
  {
    id: 'firacode',
    label: 'Fira Code',
    cssFamily: "'Fira Code', 'JetBrains Mono', monospace",
    svgFamily: "'Fira Code', monospace",
    googleSpec: 'Fira+Code:wght@400;600;700',
    category: 'Básicas',
  },
];

export const WORDSEARCH_GRID_FONTS: FontOption[] = ALL_FONT_OPTIONS.filter((f) =>
  f.id === 'sans' || f.id === 'serif' || f.id === 'mono'
);

export function resolveGridFontId(font?: FontFamilyId): 'sans' | 'serif' | 'mono' {
  if (font === 'serif' || font === 'mono' || font === 'sans') return font;
  return 'sans';
}

export function getFontsForActivity(_activityType: ActivityType): FontOption[] {
  return ALL_FONT_OPTIONS;
}

export function resolveFontId(
  font: FontFamilyId | undefined,
  _activityType?: ActivityType
): FontFamilyId {
  const candidate = font ?? 'sans';
  return ALL_FONT_OPTIONS.some((f) => f.id === candidate) ? candidate : 'sans';
}

export function getFontOption(font: FontFamilyId): FontOption {
  return (
    ALL_FONT_OPTIONS.find((f) => f.id === font) ??
    ALL_FONT_OPTIONS.find((f) => f.id === 'sans') ??
    ALL_FONT_OPTIONS[0]
  );
}

export function getCssFontFamily(font: FontFamilyId): string {
  return getFontOption(font).cssFamily;
}

export function getSvgFontFamily(font: FontFamilyId): string {
  return getFontOption(font).svgFamily;
}

export function ensureFontLoaded(font: FontFamilyId): void {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  const opt = getFontOption(font);
  const primaryName = opt.cssFamily.split(',')[0]?.trim();
  if (!primaryName) return;
  try {
    void document.fonts.load(`400 16px ${primaryName}`);
    void document.fonts.load(`700 16px ${primaryName}`);
  } catch {
    // Ignore browser font API errors
  }
}

export const TEXT_ELEMENT_LABELS: Record<TextElementId, string> = {
  title: 'Título',
  subtitle: 'Subtítulo',
  instructions: 'Instrucciones',
  wordBankTitle: 'Título del banco',
  wordBank: 'Banco de palabras',
  cluesTitle: 'Título de pistas',
  clues: 'Pistas',
  footer: 'Notas al pie',
};

export function getSelectableTextElements(activityType: ActivityType): TextElementId[] {
  const base: TextElementId[] = ['title', 'subtitle', 'instructions'];
  if (activityType === 'wordsearch') {
    base.push('wordBankTitle', 'wordBank');
  } else if (activityType === 'crossword') {
    base.push('cluesTitle', 'clues');
  }
  base.push('footer');
  return base;
}

export const FONT_SIZE_PRESETS = [10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36, 42];

export interface ResolvedTextStyle {
  font: FontFamilyId;
  fontSize: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  color?: string;
}

export function getDefaultTextStyle(
  elementId: TextElementId,
  baseFont: FontFamilyId,
  activityType: ActivityType
): ResolvedTextStyle {
  const safeBase = resolveFontId(baseFont, activityType);
  switch (elementId) {
    case 'title':
      return { font: safeBase, fontSize: 28, bold: true, italic: false, underline: false };
    case 'subtitle':
      return { font: safeBase, fontSize: 14, bold: false, italic: false, underline: false };
    case 'instructions':
      return { font: safeBase, fontSize: 14, bold: false, italic: false, underline: false };
    case 'wordBankTitle':
      return { font: safeBase, fontSize: 14, bold: true, italic: false, underline: false };
    case 'wordBank':
      return { font: safeBase, fontSize: 14, bold: false, italic: false, underline: false };
    case 'cluesTitle':
      return { font: safeBase, fontSize: 14, bold: true, italic: false, underline: false };
    case 'clues':
      return { font: safeBase, fontSize: 14, bold: false, italic: false, underline: false };
    case 'footer':
      return { font: safeBase, fontSize: 12, bold: false, italic: false, underline: false };
  }
}

export function resolveTextStyle(
  design: DesignConfig,
  elementId: TextElementId,
  activityType: ActivityType
): ResolvedTextStyle {
  const defaults = getDefaultTextStyle(elementId, design.font, activityType);
  const override: TextElementStyle | undefined = design.textStyles?.[elementId];
  return {
    font: resolveFontId(override?.font ?? defaults.font, activityType),
    fontSize: override?.fontSize ?? defaults.fontSize,
    bold: override?.bold ?? defaults.bold,
    italic: override?.italic ?? defaults.italic,
    underline: override?.underline ?? defaults.underline,
    color: override?.color,
  };
}
