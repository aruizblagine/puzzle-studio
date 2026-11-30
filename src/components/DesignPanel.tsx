import React from 'react';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { DEFAULT_ELEMENT_PLACEMENTS, THEME_PALETTES } from '../data/presets';
import type {
  ActivityType,
  DesignConfig,
  ElementPlacementsConfig,
  FontFamilyId,
  HorizontalAlign,
  PuzzleThemeId,
} from '../types/puzzle';
import { BackgroundPicker } from './BackgroundPicker';

interface DesignPanelProps {
  activityType: ActivityType;
  design: DesignConfig;
  onUpdateDesign: (patch: Partial<DesignConfig>) => void;
}

export const DesignPanel: React.FC<DesignPanelProps> = ({
  activityType,
  design,
  onUpdateDesign,
}) => {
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
    <aside className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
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
        <div className="grid grid-cols-1 gap-2">
          {(Object.keys(THEME_PALETTES) as PuzzleThemeId[]).map((themeId) => {
            const palette = THEME_PALETTES[themeId];
            const active = design.theme === themeId;
            return (
              <button
                key={themeId}
                type="button"
                onClick={() => onUpdateDesign({ theme: themeId })}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                  active
                    ? 'border-blue-700 bg-blue-50/60 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{palette.name}</span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/10"
                    style={{ backgroundColor: palette.primary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-sm border border-black/10"
                    style={{ backgroundColor: palette.accent }}
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-200" />

      <BackgroundPicker
        background={design.background}
        onChange={(nextBg) => onUpdateDesign({ background: nextBg })}
      />

      <hr className="border-slate-200" />

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Tipografía y página</h3>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'sans', label: 'Sans' },
              { id: 'serif', label: 'Serif' },
              { id: 'mono', label: 'Mono' },
            ] as { id: FontFamilyId; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onUpdateDesign({ font: f.id })}
              className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                design.font === f.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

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

      <hr className="border-slate-200" />

      <div className="space-y-2.5">
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={design.showStudentFields}
            onChange={(e) => onUpdateDesign({ showStudentFields: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 accent-blue-700"
          />
          Campos de Nombre y Fecha
        </label>

        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-900 cursor-pointer">
          <input
            type="checkbox"
            checked={design.showSolution}
            onChange={(e) => onUpdateDesign({ showSolution: e.target.checked })}
            className="w-4 h-4 rounded border-slate-300 accent-blue-700"
          />
          Mostrar solucionario
        </label>
      </div>
    </aside>
  );
};
