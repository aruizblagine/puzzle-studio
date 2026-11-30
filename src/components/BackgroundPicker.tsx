import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ImagePlus,
  Pipette,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEFAULT_BACKGROUND,
  GRADIENT_PRESETS,
  SOLID_COLOR_PRESETS,
} from '../data/presets';
import type {
  BackgroundConfig,
  BackgroundMode,
  GradientDirection,
  PatternVariant,
} from '../types/puzzle';
import { getBackgroundLayerStyle, resolveBackground } from '../utils/backgroundStyle';

interface BackgroundPickerProps {
  background?: BackgroundConfig;
  onChange: (next: BackgroundConfig) => void;
}

type BackgroundTab = Exclude<BackgroundMode, 'none'>;

const TABS: { id: BackgroundTab; label: string }[] = [
  { id: 'solid', label: 'Lisos' },
  { id: 'gradient', label: 'Degradados' },
  { id: 'pattern', label: 'Patrones' },
  { id: 'image', label: 'Imagen' },
];

const DIRECTIONS: { id: GradientDirection; label: string; icon: React.ReactNode }[] = [
  { id: 'to-r', label: 'Horizontal', icon: <ArrowRight className="w-3.5 h-3.5" /> },
  { id: 'to-b', label: 'Vertical', icon: <ArrowDown className="w-3.5 h-3.5" /> },
  { id: 'to-br', label: 'Diagonal', icon: <ArrowDownRight className="w-3.5 h-3.5" /> },
  { id: 'to-tr', label: 'Diagonal inversa', icon: <ArrowUpRight className="w-3.5 h-3.5" /> },
];

const PATTERNS: { id: PatternVariant; label: string }[] = [
  { id: 'vertical', label: 'Líneas verticales' },
  { id: 'horizontal', label: 'Líneas horizontales' },
  { id: 'grid', label: 'Cuadrículas' },
];

const PATTERN_SWATCHES = [
  '#FFFFFF',
  '#FAF8F5',
  '#EFF6FF',
  '#ECFDF5',
  '#FFF7ED',
  '#FEFCE8',
  '#FDF2F8',
  '#94A3B8',
  '#334155',
  '#1E3A8A',
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EC4899',
];

interface EyeDropperResult {
  sRGBHex: string;
}

interface EyeDropperCtor {
  new (): {
    open: () => Promise<EyeDropperResult>;
  };
}

function getEyeDropperCtor(): EyeDropperCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { EyeDropper?: EyeDropperCtor };
  return win.EyeDropper ?? null;
}

function normalizeHex(raw: string): string | null {
  const cleaned = raw.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const expanded = cleaned
      .split('')
      .map((c) => c + c)
      .join('')
      .toUpperCase();
    return `#${expanded}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return null;
}

async function readImageAsOptimizedDataUrl(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/svg+xml' || file.size < 450_000) {
    return rawUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 900_000) {
        resolve(rawUrl);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export const BackgroundPicker: React.FC<BackgroundPickerProps> = ({
  background,
  onChange,
}) => {
  const bg = resolveBackground(background);
  const [activeTab, setActiveTab] = useState<BackgroundTab>(
    bg.mode !== 'none' ? bg.mode : 'solid'
  );
  const [hexInput, setHexInput] = useState(bg.solidColor);
  const [patternColorTarget, setPatternColorTarget] = useState<'line' | 'bg'>('line');
  const [patternHexInput, setPatternHexInput] = useState(bg.patternColor);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const eyeDropperAvailable = getEyeDropperCtor() !== null;
  const activePatternColor =
    patternColorTarget === 'line'
      ? bg.patternColor
      : bg.patternBackgroundColor || '#FFFFFF';

  useEffect(() => {
    if (bg.mode !== 'none') {
      setActiveTab(bg.mode);
    }
  }, [bg.mode]);

  useEffect(() => {
    setHexInput(bg.solidColor);
  }, [bg.solidColor]);

  useEffect(() => {
    setPatternHexInput(
      patternColorTarget === 'line'
        ? bg.patternColor
        : bg.patternBackgroundColor || '#FFFFFF'
    );
  }, [patternColorTarget, bg.patternColor, bg.patternBackgroundColor]);

  const updateBg = (patch: Partial<BackgroundConfig>) => {
    onChange({ ...bg, ...patch });
  };

  const handleClearBackground = () => {
    onChange({ ...bg, mode: 'none' });
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const valid = normalizeHex(val);
    if (valid) {
      updateBg({ mode: 'solid', solidColor: valid });
    }
  };

  const applyActivePatternColor = (color: string) => {
    if (patternColorTarget === 'line') {
      updateBg({ mode: 'pattern', patternColor: color });
    } else {
      updateBg({ mode: 'pattern', patternBackgroundColor: color });
    }
  };

  const handlePatternHexChange = (val: string) => {
    setPatternHexInput(val);
    const valid = normalizeHex(val);
    if (valid) {
      applyActivePatternColor(valid);
    }
  };

  const handlePickWithEyeDropper = async () => {
    const EyeDropperClass = getEyeDropperCtor();
    if (!EyeDropperClass) return;
    try {
      const dropper = new EyeDropperClass();
      const res = await dropper.open();
      if (res?.sRGBHex) {
        const normalized = normalizeHex(res.sRGBHex) ?? res.sRGBHex.toUpperCase();
        setPatternHexInput(normalized);
        applyActivePatternColor(normalized);
      }
    } catch {
      // User dismissed eyedropper
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Selecciona un archivo de imagen válido.');
      return;
    }
    try {
      const dataUrl = await readImageAsOptimizedDataUrl(file);
      updateBg({ mode: 'image', imageDataUrl: dataUrl });
      setActiveTab('image');
    } catch {
      setUploadError('No se pudo cargar la imagen seleccionada.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGradientStopChange = (index: number, color: string) => {
    const nextColors = [...bg.gradientColors];
    nextColors[index] = color;
    updateBg({ mode: 'gradient', gradientColors: nextColors });
  };

  const handleToggleThirdStop = () => {
    if (bg.gradientColors.length >= 3) {
      updateBg({ mode: 'gradient', gradientColors: bg.gradientColors.slice(0, 2) });
    } else {
      updateBg({
        mode: 'gradient',
        gradientColors: [...bg.gradientColors, '#FCE7F3'],
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900">Fondos</h3>
        {bg.mode !== 'none' && (
          <button
            type="button"
            onClick={handleClearBackground}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Quitar fondo
          </button>
        )}
      </div>

      {/* Live miniature preview of active background */}
      <div className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 bg-slate-50/70">
        <div
          className="relative w-11 h-11 rounded-md border border-slate-300 overflow-hidden shrink-0 bg-white"
          style={getBackgroundLayerStyle(bg, 10)}
        >
          {bg.mode === 'image' && bg.imageDataUrl && (
            <img
              src={bg.imageDataUrl}
              alt="Vista previa del fondo"
              className={`w-full h-full ${
                bg.imageFit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
              style={{ opacity: bg.imageOpacity }}
            />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {bg.mode === 'none' && 'Sin fondo (blanco)'}
            {bg.mode === 'solid' && `Color liso · ${bg.solidColor.toUpperCase()}`}
            {bg.mode === 'gradient' && `Degradado · ${bg.gradientColors.length} colores`}
            {bg.mode === 'pattern' &&
              `Patrón · ${
                PATTERNS.find((p) => p.id === bg.patternVariant)?.label ?? 'Cuadrícula'
              }`}
            {bg.mode === 'image' &&
              (bg.imageDataUrl ? 'Imagen personalizada' : 'Sin imagen cargada')}
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            Detrás de todos los elementos
          </p>
        </div>
      </div>

      {/* Visual library category tabs */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
        {TABS.map((tab) => {
          const isCurrentTab = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-1.5 px-1 text-[11px] font-medium rounded-md transition-colors truncate ${
                isCurrentTab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. Solid Colors */}
      {activeTab === 'solid' && (
        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-2">
            {SOLID_COLOR_PRESETS.map((preset) => {
              const selected =
                bg.mode === 'solid' &&
                bg.solidColor.toUpperCase() === preset.color.toUpperCase();
              return (
                <button
                  key={preset.color}
                  type="button"
                  title={`${preset.name} (${preset.color})`}
                  aria-label={`${preset.name} ${preset.color}`}
                  onClick={() => updateBg({ mode: 'solid', solidColor: preset.color })}
                  className={`h-9 rounded-lg border transition-all ${
                    selected
                      ? 'border-blue-700 ring-2 ring-blue-600/30 scale-[1.03]'
                      : 'border-slate-300 hover:border-slate-400'
                  }`}
                  style={{ backgroundColor: preset.color }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <label className="relative flex items-center justify-center w-9 h-9 rounded-lg border border-slate-300 overflow-hidden cursor-pointer shrink-0">
              <input
                type="color"
                value={normalizeHex(bg.solidColor) ?? '#EFF6FF'}
                onChange={(e) =>
                  updateBg({ mode: 'solid', solidColor: e.target.value.toUpperCase() })
                }
                aria-label="Selector de color liso"
                className="absolute inset-0 w-14 h-14 -m-2 cursor-pointer border-0"
              />
            </label>
            <div className="flex-1">
              <input
                type="text"
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                placeholder="#EFF6FF"
                aria-label="Código HEX del color"
                maxLength={7}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-editorial-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. Gradients */}
      {activeTab === 'gradient' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2">
            {GRADIENT_PRESETS.map((preset) => {
              const previewBg: BackgroundConfig = {
                ...DEFAULT_BACKGROUND,
                mode: 'gradient',
                gradientColors: preset.colors,
                gradientDirection: preset.direction,
              };
              const isSelected =
                bg.mode === 'gradient' &&
                bg.gradientColors.join(',') === preset.colors.join(',') &&
                bg.gradientDirection === preset.direction;

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    updateBg({
                      mode: 'gradient',
                      gradientColors: [...preset.colors],
                      gradientDirection: preset.direction,
                    })
                  }
                  className={`group flex flex-col items-stretch rounded-lg border overflow-hidden transition-all ${
                    isSelected
                      ? 'border-blue-700 ring-2 ring-blue-600/30'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div
                    className="h-10 w-full"
                    style={getBackgroundLayerStyle(previewBg)}
                  />
                  <span className="py-1 px-1.5 text-[11px] font-medium text-slate-700 bg-white truncate">
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Colores del degradado</span>
              <button
                type="button"
                onClick={handleToggleThirdStop}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 hover:text-blue-800"
              >
                {bg.gradientColors.length >= 3 ? (
                  <>
                    <Trash2 className="w-3 h-3" />
                    Usar 2 colores
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    Añadir 3er color
                  </>
                )}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {bg.gradientColors.map((color, idx) => (
                <label
                  key={idx}
                  className="flex items-center gap-1.5 p-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer"
                >
                  <input
                    type="color"
                    value={normalizeHex(color) ?? '#EFF6FF'}
                    onChange={(e) =>
                      handleGradientStopChange(idx, e.target.value.toUpperCase())
                    }
                    aria-label={`Color ${idx + 1} del degradado`}
                    className="w-6 h-6 rounded border-0 cursor-pointer shrink-0 bg-transparent"
                  />
                  <span className="text-[10px] font-editorial-mono text-slate-600 truncate">
                    {color.toUpperCase()}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">Dirección</span>
            <div className="grid grid-cols-4 gap-1.5">
              {DIRECTIONS.map((dir) => {
                const active = bg.mode === 'gradient' && bg.gradientDirection === dir.id;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    title={dir.label}
                    aria-label={dir.label}
                    onClick={() => updateBg({ mode: 'gradient', gradientDirection: dir.id })}
                    className={`flex items-center justify-center py-2 rounded-lg border transition-colors ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {dir.icon}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 3. Patterns */}
      {activeTab === 'pattern' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-3 gap-2">
            {PATTERNS.map((pat) => {
              const previewBg: BackgroundConfig = {
                ...bg,
                mode: 'pattern',
                patternVariant: pat.id,
              };
              const isSelected = bg.mode === 'pattern' && bg.patternVariant === pat.id;

              return (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => updateBg({ mode: 'pattern', patternVariant: pat.id })}
                  className={`flex flex-col items-stretch rounded-lg border overflow-hidden transition-all ${
                    isSelected
                      ? 'border-blue-700 ring-2 ring-blue-600/30'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <div
                    className="h-11 w-full"
                    style={getBackgroundLayerStyle(previewBg, 10)}
                  />
                  <span className="py-1 px-1 text-[10px] font-medium text-slate-700 bg-white truncate">
                    {pat.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setPatternColorTarget('line')}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                  patternColorTarget === 'line'
                    ? 'border-blue-700 bg-blue-50/60 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-4 h-4 rounded border border-black/15 shrink-0"
                  style={{ backgroundColor: bg.patternColor }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold leading-tight">Líneas</span>
                  <span className="block text-[10px] font-editorial-mono text-slate-500 truncate">
                    {bg.patternColor.toUpperCase()}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPatternColorTarget('bg')}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                  patternColorTarget === 'bg'
                    ? 'border-blue-700 bg-blue-50/60 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-4 h-4 rounded border border-black/15 shrink-0"
                  style={{ backgroundColor: bg.patternBackgroundColor || '#FFFFFF' }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-semibold leading-tight">Fondo</span>
                  <span className="block text-[10px] font-editorial-mono text-slate-500 truncate">
                    {(bg.patternBackgroundColor || '#FFFFFF').toUpperCase()}
                  </span>
                </span>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {PATTERN_SWATCHES.map((swatch) => {
                const isSelected = activePatternColor.toUpperCase() === swatch;
                return (
                  <button
                    key={swatch}
                    type="button"
                    title={swatch}
                    aria-label={`Color ${
                      patternColorTarget === 'line' ? 'de líneas' : 'de fondo'
                    } ${swatch}`}
                    onClick={() => applyActivePatternColor(swatch)}
                    className={`h-6 rounded-md border transition-transform ${
                      isSelected
                        ? 'border-blue-700 ring-2 ring-blue-600/30 scale-105'
                        : 'border-slate-300 hover:border-slate-400'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <label
                title="Selector visual de color"
                className="relative flex items-center justify-center w-8 h-8 rounded-lg border border-slate-300 overflow-hidden cursor-pointer shrink-0"
              >
                <input
                  type="color"
                  value={normalizeHex(activePatternColor) ?? '#94A3B8'}
                  onChange={(e) => applyActivePatternColor(e.target.value.toUpperCase())}
                  aria-label={
                    patternColorTarget === 'line'
                      ? 'Selector visual de color de líneas'
                      : 'Selector visual de color de fondo'
                  }
                  className="absolute inset-0 w-12 h-12 -m-2 cursor-pointer border-0"
                />
              </label>

              {eyeDropperAvailable && (
                <button
                  type="button"
                  onClick={handlePickWithEyeDropper}
                  title="Cuentagotas: elegir color de la pantalla"
                  aria-label="Cuentagotas"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 shrink-0 transition-colors"
                >
                  <Pipette className="w-3.5 h-3.5" />
                </button>
              )}

              <input
                type="text"
                value={patternHexInput}
                onChange={(e) => handlePatternHexChange(e.target.value)}
                placeholder="#94A3B8"
                aria-label={
                  patternColorTarget === 'line'
                    ? 'Código HEX de color de líneas'
                    : 'Código HEX de color de fondo'
                }
                maxLength={7}
                className="flex-1 min-w-0 h-8 rounded-lg border border-slate-300 px-2.5 text-xs font-editorial-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pattern-line-width" className="font-medium text-slate-700">
                Grosor de línea
              </label>
              <span className="tabular-nums font-medium text-slate-600">
                {(bg.patternLineWidth ?? 1.5).toFixed(1)} px
              </span>
            </div>
            <input
              id="pattern-line-width"
              type="range"
              min={0.5}
              max={6}
              step={0.5}
              value={bg.patternLineWidth ?? 1.5}
              onChange={(e) =>
                updateBg({ mode: 'pattern', patternLineWidth: Number(e.target.value) })
              }
              className="w-full accent-blue-700"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pattern-intensity" className="font-medium text-slate-700">
                Intensidad
              </label>
              <span className="tabular-nums text-slate-600">
                {Math.round(bg.patternIntensity * 100)}%
              </span>
            </div>
            <input
              id="pattern-intensity"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={bg.patternIntensity}
              onChange={(e) =>
                updateBg({ mode: 'pattern', patternIntensity: Number(e.target.value) })
              }
              className="w-full accent-blue-700"
            />
          </div>
        </div>
      )}

      {/* 4. Custom Image */}
      {activeTab === 'image' && (
        <div className="space-y-3.5">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          {bg.imageDataUrl ? (
            <div className="space-y-2.5">
              <div className="relative h-28 w-full rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
                <img
                  src={bg.imageDataUrl}
                  alt="Fondo personalizado"
                  className={`w-full h-full ${
                    bg.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                  }`}
                  style={{ opacity: bg.imageOpacity }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="py-1.5 px-2.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cambiar imagen
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateBg({
                      mode: bg.mode === 'image' ? 'none' : bg.mode,
                      imageDataUrl: null,
                    })
                  }
                  className="py-1.5 px-2.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-red-600 hover:bg-red-50 transition-colors"
                >
                  Eliminar imagen
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-6 px-4 rounded-lg border border-dashed border-slate-300 hover:border-blue-600 hover:bg-blue-50/30 transition-colors flex flex-col items-center justify-center gap-2 text-center"
            >
              <ImagePlus className="w-5 h-5 text-blue-700" />
              <span className="text-xs font-semibold text-slate-800">
                Subir imagen desde el dispositivo
              </span>
              <span className="text-[11px] text-slate-500">PNG, JPG, WEBP o SVG</span>
            </button>
          )}

          {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}

          {bg.imageDataUrl && (
            <>
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-700">
                  Ajuste en el lienzo
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateBg({ mode: 'image', imageFit: 'cover' })}
                    className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                      bg.imageFit === 'cover'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Cubrir espacio
                  </button>
                  <button
                    type="button"
                    onClick={() => updateBg({ mode: 'image', imageFit: 'contain' })}
                    className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                      bg.imageFit === 'contain'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Imagen completa
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="img-opacity" className="font-medium text-slate-700">
                    Opacidad de la imagen
                  </label>
                  <span className="tabular-nums text-slate-600">
                    {Math.round(bg.imageOpacity * 100)}%
                  </span>
                </div>
                <input
                  id="img-opacity"
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={bg.imageOpacity}
                  onChange={(e) =>
                    updateBg({ mode: 'image', imageOpacity: Number(e.target.value) })
                  }
                  className="w-full accent-blue-700"
                />
              </div>

              {bg.mode !== 'image' && (
                <button
                  type="button"
                  onClick={() => updateBg({ mode: 'image' })}
                  className="w-full py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors"
                >
                  Aplicar imagen como fondo
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
