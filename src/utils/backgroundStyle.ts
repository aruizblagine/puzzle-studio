import type React from 'react';
import { DEFAULT_BACKGROUND } from '../data/presets';
import type { BackgroundConfig, GradientDirection } from '../types/puzzle';

export function resolveBackground(bg?: BackgroundConfig): BackgroundConfig {
  return bg
    ? {
        ...DEFAULT_BACKGROUND,
        ...bg,
        patternBackgroundColor: bg.patternBackgroundColor || '#FFFFFF',
        patternLineWidth: bg.patternLineWidth ?? 1.5,
      }
    : { ...DEFAULT_BACKGROUND };
}

export function gradientDirectionToCss(dir: GradientDirection): string {
  switch (dir) {
    case 'to-r':
      return '90deg';
    case 'to-b':
      return '180deg';
    case 'to-br':
      return '135deg';
    case 'to-tr':
      return '45deg';
  }
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(148, 163, 184, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getBackgroundLayerStyle(
  bg: BackgroundConfig,
  patternSpacing = 24
): React.CSSProperties {
  if (bg.mode === 'none') {
    return { backgroundColor: '#FFFFFF' };
  }

  if (bg.mode === 'solid') {
    return { backgroundColor: bg.solidColor || '#FFFFFF' };
  }

  if (bg.mode === 'gradient') {
    const colors = bg.gradientColors.length >= 2 ? bg.gradientColors : ['#EFF6FF', '#DBEAFE'];
    const angle = gradientDirectionToCss(bg.gradientDirection);
    return {
      backgroundImage: `linear-gradient(${angle}, ${colors.join(', ')})`,
    };
  }

  if (bg.mode === 'pattern') {
    const stroke = hexToRgba(bg.patternColor, bg.patternIntensity);
    const baseBg = bg.patternBackgroundColor || '#FFFFFF';
    const rawLw = Math.max(0.5, Math.min(8, bg.patternLineWidth ?? 1.5));
    const lw = patternSpacing < 20 ? Math.max(0.6, Math.min(3.5, rawLw * 0.6)) : rawLw;
    const size = `${patternSpacing}px ${patternSpacing}px`;
    if (bg.patternVariant === 'vertical') {
      return {
        backgroundColor: baseBg,
        backgroundImage: `linear-gradient(to right, ${stroke} ${lw}px, transparent ${lw}px)`,
        backgroundSize: size,
      };
    }
    if (bg.patternVariant === 'horizontal') {
      return {
        backgroundColor: baseBg,
        backgroundImage: `linear-gradient(to bottom, ${stroke} ${lw}px, transparent ${lw}px)`,
        backgroundSize: size,
      };
    }
    return {
      backgroundColor: baseBg,
      backgroundImage: `linear-gradient(to right, ${stroke} ${lw}px, transparent ${lw}px), linear-gradient(to bottom, ${stroke} ${lw}px, transparent ${lw}px)`,
      backgroundSize: size,
    };
  }

  return { backgroundColor: '#FFFFFF' };
}
