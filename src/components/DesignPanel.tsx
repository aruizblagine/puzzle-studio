import React, { useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  Minus,
  Pipette,
  Plus,
  Redo2,
  RotateCcw,
  Underline,
  Undo2,
} from 'lucide-react';
import {
  DEFAULT_ELEMENT_PLACEMENTS,
  normalizeHexColor,
  PRESET_THEME_IDS,
  resolveThemePalette,
  THEME_PALETTES,
} from '../data/presets';
import type {
  ActivityType,
  DesignConfig,
  ElementPlacementsConfig,
  FontFamilyId,
  HorizontalAlign,
  TextElementId,
  TextElementStyle,
} from '../types/puzzle';
import {
  FONT_SIZE_PRESETS,
  getFontsForActivity,
  getSelectableTextElements,
  resolveFontId,
  resolveGridFontId,
  resolveTextStyle,
  TEXT_ELEMENT_LABELS,
  WORDSEARCH_GRID_FONTS,
} from '../utils/typography';
import { BackgroundPicker } from './BackgroundPicker';
import { FontPicker } from './FontPicker';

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

interface DesignPanelProps {
  activityType: ActivityType;
  design: DesignConfig;
  selectedTextElement: TextElementId | null;
  canUndo: boolean;
  canRedo: boolean;
  canReset: boolean;
  onSelectTextElement: (id: TextElementId | null) => void;
  onUpdateDesign: (patch: Partial<DesignConfig>) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetDesign: () => void;
}

export const DesignPanel: React.FC<DesignPanelProps> = ({
  activityType,
  design,
  selectedTextElement,
  canUndo,
  canRedo,
  canReset,
  onSelectTextElement,
  onUpdateDesign,
  onUndo,
  onRedo,
  onResetDesign,
}) => {
  const activePalette = resolveThemePalette(design);
  const customPrimary = normalizeHexColor(
    design.customPalette?.primary ?? activePalette.primary,
    '#1E3A8A'
  );
  const customAccent = normalizeHexColor(
    design.customPalette?.accent ?? activePalette.accent,
    '#3B82F6'
  );
  const [primaryHexInput, setPrimaryHexInput] = useState(customPrimary);
  const [accentHexInput, setAccentHexInput] = useState(customAccent);
  const eyeDropperAvailable = getEyeDropperCtor() !== null;

  useEffect(() => {
    setPrimaryHexInput(customPrimary);
  }, [customPrimary]);

  useEffect(() => {
    setAccentHexInput(customAccent);
  }, [customAccent]);

  const handleSelectCustomTheme = () => {
    onUpdateDesign({
      theme: 'custom',
      customPalette: design.customPalette ?? {
        primary: activePalette.primary,
        accent: activePalette.accent,
      },
    });
  };

  const handleUpdateCustomColor = (field: 'primary' | 'accent', hex: string) => {
    onUpdateDesign({
      ...(design.theme !== 'custom' ? { theme: 'custom' as const } : {}),
      customPalette: {
        primary: field === 'primary' ? hex : customPrimary,
        accent: field === 'accent' ? hex : customAccent,
      },
    });
  };

  const handlePickCustomEyeDropper = async (field: 'primary' | 'accent') => {
    const Ctor = getEyeDropperCtor();
    if (!Ctor) return;
    try {
      const result = await new Ctor().open();
      const hex = normalizeHexColor(
        result.sRGBHex,
        field === 'primary' ? customPrimary : customAccent
      );
      handleUpdateCustomColor(field, hex);
    } catch {
      // Cancelled by user
    }
  };
  const placements: ElementPlacementsConfig = {
    title: {
      ...DEFAULT_ELEMENT_PLACEMENTS.title,
      ...design.elementPlacements?.title,
    },
    subtitle: {
      ...DEFAULT_ELEMENT_PLACEMENTS.subtitle,
      ...design.elementPlacements?.subtitle,
    },
    wordBank: {
      ...DEFAULT_ELEMENT_PLACEMENTS.wordBank,
      ...design.elementPlacements?.wordBank,
    },
  };

  const handleSetAlign = (
    key: keyof ElementPlacementsConfig,
    align: HorizontalAlign
  ) => {
    onUpdateDesign({
      elementPlacements: {
        ...placements,
        [key]: {
          ...placements[key],
          align,
          offsetX: 0,
        },
      },
    });
  };

  const handleResetPosition = (key: keyof ElementPlacementsConfig) => {
    onUpdateDesign({
      elementPlacements: {
        ...placements,
        [key]: {
          ...placements[key],
          offsetX: 0,
          offsetY: 0,
        },
      },
    });
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl flex flex-col lg:max-h-[calc(100vh-6rem)] overflow-hidden">
      <div className="shrink-0 border-b border-slate-200 bg-slate-50/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Deshacer último cambio (Ctrl+Z)"
            aria-label="Deshacer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Deshacer</span>
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Rehacer cambio (Ctrl+Y)"
            aria-label="Rehacer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
          >
            <Redo2 className="w-3.5 h-3.5" />
            <span>Rehacer</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onResetDesign}
          disabled={!canReset}
          title="Restablecer configuración visual inicial sin perder el contenido"
          aria-label="Restablecer diseño"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-[11px] font-medium text-slate-700 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50/50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-6">
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Contenido de la lámina</h2>

        <div className="space-y-1.5">
          <label htmlFor="design-title" className="block text-xs font-medium text-slate-700">
            Título principal
          </label>
          <input
            id="design-title"
            type="text"
            value={design.title}
            onChange={(e) => onUpdateDesign({ title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="design-subtitle" className="block text-xs font-medium text-slate-700">
            Subtítulo
          </label>
          <input
            id="design-subtitle"
            type="text"
            value={design.subtitle}
            onChange={(e) => onUpdateDesign({ subtitle: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="design-inst" className="block text-xs font-medium text-slate-700">
            Instrucciones
          </label>
          <textarea
            id="design-inst"
            rows={3}
            value={design.instructions}
            onChange={(e) => onUpdateDesign({ instructions: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="design-footer" className="block text-xs font-medium text-slate-700">
            Nota al pie
          </label>
          <input
            id="design-footer"
            type="text"
            value={design.footerNote}
            onChange={(e) => onUpdateDesign({ footerNote: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>
      </div>

      <hr className="border-slate-200" />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Paleta cromática</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {PRESET_THEME_IDS.map((themeId) => {
            const palette = THEME_PALETTES[themeId];
            const active = design.theme === themeId;
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => onUpdateDesign({ theme: themeId })}
                title={palette.name}
                className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-lg border text-[11px] font-medium transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-50/70 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate text-left">{palette.name}</span>
                <span className="flex items-center gap-1 shrink-0">
                  <span
                    className="w-3 h-3 rounded-sm border border-black/10"
                    style={{ backgroundColor: palette.primary }}
                  />
                  <span
                    className="w-3 h-3 rounded-sm border border-black/10"
                    style={{ backgroundColor: palette.accent }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleSelectCustomTheme}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
            design.theme === 'custom'
              ? 'border-blue-700 bg-blue-50/70 text-slate-900'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>Personalizada</span>
          <span className="flex items-center gap-1.5">
            <span
              className="w-3.5 h-3.5 rounded-sm border border-black/10"
              style={{ backgroundColor: customPrimary }}
            />
            <span
              className="w-3.5 h-3.5 rounded-sm border border-black/10"
              style={{ backgroundColor: customAccent }}
            />
          </span>
        </button>

        {design.theme === 'custom' && (
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
            {(
              [
                {
                  field: 'primary' as const,
                  label: 'Tono principal',
                  colorValue: customPrimary,
                  hexValue: primaryHexInput,
                  setHexValue: setPrimaryHexInput,
                },
                {
                  field: 'accent' as const,
                  label: 'Tono secundario',
                  colorValue: customAccent,
                  hexValue: accentHexInput,
                  setHexValue: setAccentHexInput,
                },
              ] as const
            ).map((item) => (
              <div key={item.field} className="space-y-1">
                <label className="block text-[11px] font-medium text-slate-700">
                  {item.label}
                </label>
                <div className="flex items-center gap-1.5">
                  <label
                    title={`Seleccionar ${item.label.toLowerCase()}`}
                    className="relative flex items-center justify-center w-8 h-8 rounded-lg border border-slate-300 overflow-hidden cursor-pointer shrink-0 bg-white"
                  >
                    <input
                      type="color"
                      value={item.colorValue}
                      onChange={(e) => {
                        const next = e.target.value.toUpperCase();
                        item.setHexValue(next);
                        handleUpdateCustomColor(item.field, next);
                      }}
                      aria-label={item.label}
                      className="absolute inset-0 w-11 h-11 -m-1.5 cursor-pointer border-0"
                    />
                  </label>
                  <input
                    type="text"
                    value={item.hexValue}
                    maxLength={7}
                    onChange={(e) => {
                      const val = e.target.value;
                      item.setHexValue(val);
                      const cleaned = val.trim().replace(/^#/, '');
                      if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(cleaned)) {
                        handleUpdateCustomColor(
                          item.field,
                          normalizeHexColor(val, item.colorValue)
                        );
                      }
                    }}
                    placeholder="#1E3A8A"
                    aria-label={`Código HEX de ${item.label.toLowerCase()}`}
                    className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                  />
                  {eyeDropperAvailable && (
                    <button
                      type="button"
                      onClick={() => handlePickCustomEyeDropper(item.field)}
                      title="Elegir color de la pantalla"
                      aria-label={`Cuentagotas para ${item.label.toLowerCase()}`}
                      className="p-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
                    >
                      <Pipette className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <hr className="border-slate-200" />

      <BackgroundPicker
        background={design.background}
        onChange={(nextBg) => onUpdateDesign({ background: nextBg })}
      />

      <hr className="border-slate-200" />

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Tipografía y página</h3>

        {(() => {
          const availableFonts = getFontsForActivity(activityType);
          const selectableElements = getSelectableTextElements(activityType);
          const activeElement =
            selectedTextElement && selectableElements.includes(selectedTextElement)
              ? selectedTextElement
              : null;
          const activeStyle = activeElement
            ? resolveTextStyle(design, activeElement, activityType)
            : null;
          const currentFont = activeStyle
            ? activeStyle.font
            : resolveFontId(design.font, activityType);
          const hasElementOverride =
            activeElement !== null &&
            Boolean(design.textStyles?.[activeElement]) &&
            Object.keys(design.textStyles?.[activeElement] ?? {}).length > 0;

          const updateActiveTextStyle = (patch: TextElementStyle) => {
            if (!activeElement) return;
            onUpdateDesign({
              textStyles: {
                ...design.textStyles,
                [activeElement]: {
                  ...design.textStyles?.[activeElement],
                  ...patch,
                },
              },
            });
          };

          const resetActiveTextStyle = () => {
            if (!activeElement || !design.textStyles) return;
            const nextStyles = { ...design.textStyles };
            delete nextStyles[activeElement];
            onUpdateDesign({ textStyles: nextStyles });
          };

          const sizeOptions = activeStyle
            ? Array.from(new Set([...FONT_SIZE_PRESETS, activeStyle.fontSize])).sort(
                (a, b) => a - b
              )
            : FONT_SIZE_PRESETS;

          return (
            <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="typography-target"
                    className="text-xs font-medium text-slate-700"
                  >
                    Aplicar formato a
                  </label>
                  {hasElementOverride && (
                    <button
                      type="button"
                      onClick={resetActiveTextStyle}
                      className="text-[11px] font-medium text-blue-700 hover:text-blue-800"
                    >
                      Restablecer
                    </button>
                  )}
                </div>
                <select
                  id="typography-target"
                  value={activeElement ?? ''}
                  onChange={(e) =>
                    onSelectTextElement(
                      e.target.value ? (e.target.value as TextElementId) : null
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
                >
                  <option value="">Todo el documento (fuente base)</option>
                  {selectableElements.map((elId) => (
                    <option key={elId} value={elId}>
                      {TEXT_ELEMENT_LABELS[elId]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-700">
                  {activeElement ? 'Tipografía del elemento' : 'Tipografía general de textos'}
                </label>
                <FontPicker
                  value={currentFont}
                  fonts={availableFonts}
                  ariaLabel="Tipografía"
                  onChange={(nextFont: FontFamilyId) => {
                    if (activeElement) {
                      updateActiveTextStyle({ font: nextFont });
                    } else {
                      onUpdateDesign({ font: nextFont });
                    }
                  }}
                />
              </div>

              {activeStyle && activeElement ? (
                <div className="space-y-2 pt-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-700">
                      Tamaño y color
                    </span>
                    <div className="flex items-center gap-1.5">
                      <label
                        title="Color del texto"
                        className="relative flex items-center justify-center w-7 h-7 rounded-lg border border-slate-300 overflow-hidden cursor-pointer shrink-0"
                      >
                        <input
                          type="color"
                          value={
                            activeStyle.color ||
                            (activeElement === 'title' ||
                            activeElement === 'wordBankTitle' ||
                            activeElement === 'cluesTitle'
                              ? activePalette.primary
                              : activeElement === 'subtitle'
                                ? activePalette.accent
                                : activeElement === 'footer'
                                  ? '#64748B'
                                  : '#334155')
                          }
                          onChange={(e) =>
                            updateActiveTextStyle({ color: e.target.value.toUpperCase() })
                          }
                          aria-label="Color del texto"
                          className="absolute inset-0 w-10 h-10 -m-1.5 cursor-pointer border-0"
                        />
                      </label>
                      <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveTextStyle({
                              fontSize: Math.max(10, activeStyle.fontSize - 1),
                            })
                          }
                          title="Reducir tamaño"
                          aria-label="Reducir tamaño"
                          className="px-2 py-1 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-l-lg"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <select
                          aria-label="Tamaño de fuente"
                          value={activeStyle.fontSize}
                          onChange={(e) =>
                            updateActiveTextStyle({ fontSize: Number(e.target.value) })
                          }
                          className="bg-transparent px-1.5 py-1 text-xs font-semibold tabular-nums text-slate-900 focus:outline-none"
                        >
                          {sizeOptions.map((sz) => (
                            <option key={sz} value={sz}>
                              {sz} px
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveTextStyle({
                              fontSize: Math.min(48, activeStyle.fontSize + 1),
                            })
                          }
                          title="Aumentar tamaño"
                          aria-label="Aumentar tamaño"
                          className="px-2 py-1 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-r-lg"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      aria-pressed={activeStyle.bold}
                      onClick={() =>
                        updateActiveTextStyle({ bold: !activeStyle.bold })
                      }
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeStyle.bold
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Bold className="w-3.5 h-3.5" />
                      Negrita
                    </button>
                    <button
                      type="button"
                      aria-pressed={activeStyle.italic}
                      onClick={() =>
                        updateActiveTextStyle({ italic: !activeStyle.italic })
                      }
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeStyle.italic
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Italic className="w-3.5 h-3.5" />
                      Cursiva
                    </button>
                    <button
                      type="button"
                      aria-pressed={activeStyle.underline}
                      onClick={() =>
                        updateActiveTextStyle({ underline: !activeStyle.underline })
                      }
                      className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeStyle.underline
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Underline className="w-3.5 h-3.5" />
                      Subr.
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-slate-500 leading-snug">
                  Haz clic o doble clic sobre cualquier texto del lienzo (o elígelo arriba) para editar su fuente, tamaño, color y estilo.
                </p>
              )}

              {activityType === 'wordsearch' && (
                <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                  <span className="block text-xs font-medium text-slate-700">
                    Cuadrícula de la sopa de letras
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {WORDSEARCH_GRID_FONTS.map((gf) => {
                      const activeGridFont =
                        design.gridFont ?? resolveGridFontId(design.font);
                      const isActive = activeGridFont === gf.id;
                      return (
                        <button
                          key={gf.id}
                          type="button"
                          onClick={() =>
                            onUpdateDesign({
                              gridFont: gf.id as 'sans' | 'serif' | 'mono',
                            })
                          }
                          style={{ fontFamily: gf.cssFamily }}
                          className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                            isActive
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          {gf.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUpdateDesign({ orientation: 'portrait' })}
            className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
              design.orientation === 'portrait'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Vertical
          </button>
          <button
            type="button"
            onClick={() => onUpdateDesign({ orientation: 'landscape' })}
            className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
              design.orientation === 'landscape'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Horizontal
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUpdateDesign({ borderStyle: 'rounded' })}
            className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
              design.borderStyle === 'rounded'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Borde suave
          </button>
          <button
            type="button"
            onClick={() => onUpdateDesign({ borderStyle: 'sharp' })}
            className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
              design.borderStyle === 'sharp'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Borde recto
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="cell-scale" className="font-medium text-slate-700">
              Escala del tablero
            </label>
            <span className="tabular-nums text-slate-600">
              {Math.round(design.cellScale * 100)}%
            </span>
          </div>
          <input
            id="cell-scale"
            type="range"
            min={0.8}
            max={1.2}
            step={0.05}
            value={design.cellScale}
            onChange={(e) => onUpdateDesign({ cellScale: Number(e.target.value) })}
            className="w-full accent-blue-700"
          />
        </div>

        {activityType === 'wordsearch' && (
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Columnas del banco de palabras
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((cols) => (
                <button
                  key={cols}
                  type="button"
                  onClick={() => onUpdateDesign({ clueColumns: cols })}
                  className={`py-1.5 text-xs font-medium rounded-lg border tabular-nums transition-colors ${
                    design.clueColumns === cols
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cols} col.
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <hr className="border-slate-200" />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Elementos visibles</h3>

        <div className="space-y-2.5">
          {[
            {
              key: 'showTitle',
              label: 'Título',
              checked: design.showTitle ?? true,
              onChange: (v: boolean) => onUpdateDesign({ showTitle: v }),
            },
            {
              key: 'showSubtitle',
              label: 'Subtítulo',
              checked: design.showSubtitle ?? true,
              onChange: (v: boolean) => onUpdateDesign({ showSubtitle: v }),
            },
            {
              key: 'showInstructions',
              label: 'Instrucciones',
              checked: design.showInstructions ?? true,
              onChange: (v: boolean) => onUpdateDesign({ showInstructions: v }),
            },
            {
              key: 'showClues',
              label: activityType === 'crossword' ? 'Pistas' : 'Banco de palabras',
              checked: design.showClues,
              onChange: (v: boolean) => onUpdateDesign({ showClues: v }),
            },
            {
              key: 'showWordBankTitle',
              label: 'Subtítulo del banco de palabras',
              checked: design.showWordBankTitle ?? true,
              onChange: (v: boolean) => onUpdateDesign({ showWordBankTitle: v }),
            },
            {
              key: 'showFooter',
              label: 'Notas al pie',
              checked: design.showFooter ?? true,
              onChange: (v: boolean) => onUpdateDesign({ showFooter: v }),
            },
            {
              key: 'showStudentFields',
              label: 'Campos de nombre y fecha',
              checked: design.showStudentFields,
              onChange: (v: boolean) => onUpdateDesign({ showStudentFields: v }),
            },
            {
              key: 'showSolution',
              label: 'Mostrar solucionario',
              checked: design.showSolution,
              onChange: (v: boolean) => onUpdateDesign({ showSolution: v }),
            },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-700 leading-snug">{item.label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={item.checked}
                aria-label={item.label}
                onClick={() => item.onChange(!item.checked)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                  item.checked ? 'bg-blue-700' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                    item.checked ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-slate-200" />

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Alineación y centrado</h3>
        <div className="space-y-3">
          {(
            [
              { key: 'title', label: 'Título' },
              { key: 'subtitle', label: 'Subtítulo' },
              ...(activityType === 'wordsearch'
                ? [{ key: 'wordBank', label: 'Banco de palabras' }]
                : []),
            ] as { key: keyof ElementPlacementsConfig; label: string }[]
          ).map((item) => {
            const p = placements[item.key];
            const isCenteredExact = p.align === 'center' && p.offsetX === 0;
            const isLeftExact = p.align === 'left' && p.offsetX === 0;
            const isRightExact = p.align === 'right' && p.offsetX === 0;
            const hasOffset = p.offsetX !== 0 || p.offsetY !== 0;

            return (
              <div key={item.key} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700">{item.label}</span>
                  {hasOffset && (
                    <button
                      type="button"
                      onClick={() => handleResetPosition(item.key)}
                      className="text-[11px] font-medium text-blue-700 hover:text-blue-800"
                    >
                      Restablecer posición
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    title="Alinear a la izquierda"
                    aria-label={`Alinear ${item.label} a la izquierda`}
                    onClick={() => handleSetAlign(item.key, 'left')}
                    className={`flex items-center justify-center py-1.5 rounded-lg border transition-colors ${
                      isLeftExact
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSetAlign(item.key, 'center')}
                    className={`col-span-2 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      isCenteredExact
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <AlignCenter className="w-3.5 h-3.5 shrink-0" />
                    Centrar
                  </button>

                  <button
                    type="button"
                    title="Alinear a la derecha"
                    aria-label={`Alinear ${item.label} a la derecha`}
                    onClick={() => handleSetAlign(item.key, 'right')}
                    className={`flex items-center justify-center py-1.5 rounded-lg border transition-colors ${
                      isRightExact
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </aside>
  );
};
