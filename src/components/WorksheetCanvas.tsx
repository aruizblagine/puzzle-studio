import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  AlignCenter,
  ArrowDown,
  ArrowUp,
  Move,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_ELEMENT_PLACEMENTS, resolveThemePalette } from '../data/presets';
import type {
  DesignConfig,
  ElementPlacementsConfig,
  PuzzleData,
  TextElementId,
  TextElementStyle,
  WordSearchPlacement,
  WorksheetBlockId,
} from '../types/puzzle';
import { getBackgroundLayerStyle, resolveBackground } from '../utils/backgroundStyle';
import {
  getCssFontFamily,
  resolveFontId,
  resolveGridFontId,
  resolveTextStyle,
} from '../utils/typography';
import { FloatingTextToolbar } from './FloatingTextToolbar';

interface WorksheetCanvasProps {
  data: PuzzleData;
  design: DesignConfig;
  interactiveLayout?: boolean;
  selectedTextElement?: TextElementId | null;
  onSelectTextElement?: (id: TextElementId | null) => void;
  onMoveBlock?: (blockId: WorksheetBlockId, direction: -1 | 1) => void;
  onUpdateDesign?: (patch: Partial<DesignConfig>) => void;
  onRegenerate?: () => void;
}

const BLOCK_LABELS: Record<WorksheetBlockId, string> = {
  header: 'Encabezado e instrucciones',
  puzzle: 'Tablero principal',
  clues: 'Banco de palabras / Pistas',
  footer: 'Pie de página',
};

const SOLUTION_COLORS = [
  { fill: 'rgba(37, 99, 235, 0.22)', stroke: 'rgba(29, 78, 216, 0.78)' },
  { fill: 'rgba(5, 150, 105, 0.22)', stroke: 'rgba(4, 120, 87, 0.78)' },
  { fill: 'rgba(217, 119, 6, 0.24)', stroke: 'rgba(180, 83, 9, 0.78)' },
  { fill: 'rgba(225, 29, 72, 0.20)', stroke: 'rgba(190, 18, 60, 0.78)' },
  { fill: 'rgba(124, 58, 237, 0.20)', stroke: 'rgba(109, 40, 217, 0.78)' },
  { fill: 'rgba(8, 145, 178, 0.22)', stroke: 'rgba(14, 116, 144, 0.78)' },
  { fill: 'rgba(234, 88, 12, 0.22)', stroke: 'rgba(194, 65, 12, 0.78)' },
  { fill: 'rgba(13, 148, 136, 0.22)', stroke: 'rgba(15, 118, 110, 0.78)' },
];

function renderPlacementOverlay(p: WordSearchPlacement, idx: number) {
  const color = SOLUTION_COLORS[idx % SOLUTION_COLORS.length];
  const x1 = p.startCol + 0.5;
  const y1 = p.startRow + 0.5;
  const x2 = p.endCol + 0.5;
  const y2 = p.endRow + 0.5;

  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowLen = 0.22;
  const ax1 = x2 - arrowLen * Math.cos(angle - Math.PI / 6);
  const ay1 = y2 - arrowLen * Math.sin(angle - Math.PI / 6);
  const ax2 = x2 - arrowLen * Math.cos(angle + Math.PI / 6);
  const ay2 = y2 - arrowLen * Math.sin(angle + Math.PI / 6);

  return (
    <g key={`${p.word}-${idx}`}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color.fill}
        strokeWidth={0.72}
        strokeLinecap="round"
      />
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color.stroke}
        strokeWidth={0.075}
        strokeLinecap="round"
        strokeDasharray="0.14 0.12"
      />
      <circle cx={x1} cy={y1} r={0.14} fill={color.stroke} />
      <polyline
        points={`${ax1},${ay1} ${x2},${y2} ${ax2},${ay2}`}
        fill="none"
        stroke={color.stroke}
        strokeWidth={0.085}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export const WorksheetCanvas: React.FC<WorksheetCanvasProps> = ({
  data,
  design,
  interactiveLayout = false,
  selectedTextElement = null,
  onSelectTextElement,
  onMoveBlock,
  onUpdateDesign,
  onRegenerate,
}) => {
  const palette = resolveThemePalette(design);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const elementRefs = useRef<Partial<Record<TextElementId, HTMLElement | null>>>({});
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [inlineEditing, setInlineEditing] = useState<'instructions' | 'footer' | null>(null);

  const baseFontFamily = getCssFontFamily(resolveFontId(design.font, data.type));
  const isPortrait = design.orientation === 'portrait';
  const sheetWidthClass = isPortrait ? 'max-w-[780px]' : 'max-w-[1040px]';
  const radiusClass = design.borderStyle === 'rounded' ? 'rounded-lg' : 'rounded-none';

  const showTitle = design.showTitle ?? true;
  const showSubtitle = design.showSubtitle ?? true;
  const showInstructions = design.showInstructions ?? true;
  const showWordBankTitle = design.showWordBankTitle ?? true;
  const showFooter = design.showFooter ?? true;

  const estimatedPrintHeaderH =
    (showTitle ? 40 : 0) +
    (showSubtitle && design.subtitle.trim() ? 22 : 0) +
    (design.showStudentFields ? 32 : 0) +
    (showInstructions && design.instructions.trim() ? 58 : 0);

  const estimatedPrintCluesH = !design.showClues
    ? 0
    : data.type === 'wordsearch'
      ? (showWordBankTitle ? 28 : 8) +
        Math.ceil(data.placements.length / Math.max(1, design.clueColumns)) * 22 +
        14
      : data.type === 'crossword'
        ? 30 +
          Math.max(
            data.clues.filter((c) => c.direction === 'across').length,
            data.clues.filter((c) => c.direction === 'down').length
          ) *
            22
        : 0;

  const estimatedPrintFooterH =
    (showFooter && Boolean(design.footerNote.trim())) || design.showSolution ? 46 : 0;

  const estimatedNonBoardPrintH =
    estimatedPrintHeaderH + estimatedPrintCluesH + estimatedPrintFooterH + 92;

  const safePagePrintH = isPortrait ? 920 : 660;
  const safePagePrintW = isPortrait ? 620 : 880;

  useLayoutEffect(() => {
    if (!interactiveLayout || !selectedTextElement) {
      setAnchorEl(null);
      return;
    }
    setAnchorEl(elementRefs.current[selectedTextElement] ?? null);
  }, [
    interactiveLayout,
    selectedTextElement,
    design.showTitle,
    design.showSubtitle,
    design.showInstructions,
    design.showClues,
    design.showWordBankTitle,
    design.showFooter,
    design.blockOrder,
    data.type,
  ]);

  const registerElementRef =
    (id: TextElementId) => (el: HTMLElement | null) => {
      elementRefs.current[id] = el;
    };

  const handleSelectText = (
    id: TextElementId,
    e: React.MouseEvent<HTMLElement>,
    enableInline?: 'instructions' | 'footer'
  ) => {
    if (!interactiveLayout) return;
    e.stopPropagation();
    elementRefs.current[id] = e.currentTarget;
    setAnchorEl(e.currentTarget);
    onSelectTextElement?.(id);
    if (enableInline) {
      setInlineEditing(enableInline);
    }
  };

  const getDefaultElementColor = (id: TextElementId): string => {
    switch (id) {
      case 'title':
      case 'wordBankTitle':
      case 'cluesTitle':
        return palette.primary;
      case 'subtitle':
        return palette.accent;
      case 'footer':
        return '#64748B';
      case 'wordBank':
        return '#1E293B';
      case 'instructions':
      case 'clues':
        return '#334155';
    }
  };

  const getTextCssStyle = (id: TextElementId, defaultColor?: string): React.CSSProperties => {
    const resolved = resolveTextStyle(design, id, data.type);
    const effectiveColor = resolved.color || defaultColor;
    return {
      fontFamily: getCssFontFamily(resolved.font),
      fontSize: `${resolved.fontSize}px`,
      fontWeight: resolved.bold ? 700 : 400,
      fontStyle: resolved.italic ? 'italic' : 'normal',
      textDecoration: resolved.underline ? 'underline' : 'none',
      ...(effectiveColor ? { color: effectiveColor } : {}),
    };
  };

  const handleUpdateTextStyle = (id: TextElementId, patch: TextElementStyle) => {
    if (!onUpdateDesign) return;
    onUpdateDesign({
      textStyles: {
        ...design.textStyles,
        [id]: {
          ...design.textStyles?.[id],
          ...patch,
        },
      },
    });
  };

  const hasIncompleteWordSearch =
    data.type === 'wordsearch' && data.unplacedWords.length > 0;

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

  const handleCenterElement = (key: keyof ElementPlacementsConfig) => {
    if (!onUpdateDesign) return;
    onUpdateDesign({
      elementPlacements: {
        ...placements,
        [key]: {
          ...placements[key],
          align: 'center',
          offsetX: 0,
        },
      },
    });
  };

  const handleStartDrag = (
    key: keyof ElementPlacementsConfig,
    e: React.PointerEvent
  ) => {
    if (!interactiveLayout || !onUpdateDesign) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const base = placements[key];
    const origX = base.offsetX;
    const origY = base.offsetY;

    const onMove = (moveEvt: PointerEvent) => {
      const dx = Math.round(moveEvt.clientX - startX);
      const dy = Math.round(moveEvt.clientY - startY);
      onUpdateDesign({
        elementPlacements: {
          ...placements,
          [key]: {
            ...base,
            offsetX: origX + dx,
            offsetY: origY + dy,
          },
        },
      });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const renderHeaderBlock = () => {
    const hasTitle = showTitle;
    const hasSubtitle = showSubtitle && (design.subtitle.trim() || interactiveLayout);
    const hasInstructions =
      showInstructions && (Boolean(design.instructions.trim()) || interactiveLayout);

    if (!hasTitle && !hasSubtitle && !design.showStudentFields && !hasInstructions) {
      return null;
    }

    const titleCss = getTextCssStyle('title', palette.primary);
    const subtitleCss = getTextCssStyle('subtitle', palette.accent);
    const instructionsCss = getTextCssStyle('instructions', '#334155');

    return (
      <div className="space-y-4">
        {(hasTitle || hasSubtitle) && (
          <div className="space-y-1">
            {hasTitle && (
              <div
                className="group/item relative"
                style={{
                  transform: `translate(${placements.title.offsetX}px, ${placements.title.offsetY}px)`,
                }}
              >
                {interactiveLayout &&
                  onUpdateDesign &&
                  selectedTextElement !== 'title' && (
                    <div
                      className={`no-print opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 transition-opacity absolute -top-7 z-20 flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-sm ${
                        placements.title.align === 'center'
                          ? 'left-1/2 -translate-x-1/2'
                          : placements.title.align === 'right'
                            ? 'right-0'
                            : 'left-0'
                      }`}
                    >
                      <button
                        type="button"
                        onPointerDown={(e) => handleStartDrag('title', e)}
                        title="Arrastrar título libremente"
                        aria-label="Mover título"
                        className="inline-flex items-center gap-1 px-1 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-grab active:cursor-grabbing"
                      >
                        <Move className="w-3 h-3" />
                        Mover
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCenterElement('title')}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded"
                      >
                        <AlignCenter className="w-3 h-3" />
                        Centrar
                      </button>
                    </div>
                  )}

                {interactiveLayout && onUpdateDesign ? (
                  <input
                    ref={registerElementRef('title')}
                    type="text"
                    value={design.title}
                    onChange={(e) => onUpdateDesign({ title: e.target.value })}
                    onClick={(e) => handleSelectText('title', e)}
                    onDoubleClick={(e) => handleSelectText('title', e)}
                    aria-label="Título de la actividad"
                    className={`w-full bg-transparent tracking-tight focus:outline-none rounded px-1 -mx-1 leading-tight ${
                      selectedTextElement === 'title'
                        ? 'ring-2 ring-blue-500/45'
                        : 'focus:ring-2 focus:ring-blue-500/30'
                    }`}
                    style={{
                      ...titleCss,
                      textAlign: placements.title.align,
                    }}
                  />
                ) : (
                  <h2
                    className="w-full tracking-tight leading-tight"
                    style={{
                      ...titleCss,
                      textAlign: placements.title.align,
                    }}
                  >
                    {design.title || 'Actividad Educativa'}
                  </h2>
                )}
              </div>
            )}

            {hasSubtitle && (
              <div
                className="group/item relative"
                style={{
                  transform: `translate(${placements.subtitle.offsetX}px, ${placements.subtitle.offsetY}px)`,
                }}
              >
                {interactiveLayout &&
                  onUpdateDesign &&
                  selectedTextElement !== 'subtitle' && (
                    <div
                      className={`no-print opacity-0 group-hover/item:opacity-100 focus-within:opacity-100 transition-opacity absolute -top-7 z-20 flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-sm ${
                        placements.subtitle.align === 'center'
                          ? 'left-1/2 -translate-x-1/2'
                          : placements.subtitle.align === 'right'
                            ? 'right-0'
                            : 'left-0'
                      }`}
                    >
                      <button
                        type="button"
                        onPointerDown={(e) => handleStartDrag('subtitle', e)}
                        title="Arrastrar subtítulo libremente"
                        aria-label="Mover subtítulo"
                        className="inline-flex items-center gap-1 px-1 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-grab active:cursor-grabbing"
                      >
                        <Move className="w-3 h-3" />
                        Mover
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCenterElement('subtitle')}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded"
                      >
                        <AlignCenter className="w-3 h-3" />
                        Centrar
                      </button>
                    </div>
                  )}

                {interactiveLayout && onUpdateDesign ? (
                  <input
                    ref={registerElementRef('subtitle')}
                    type="text"
                    value={design.subtitle}
                    onChange={(e) => onUpdateDesign({ subtitle: e.target.value })}
                    onClick={(e) => handleSelectText('subtitle', e)}
                    onDoubleClick={(e) => handleSelectText('subtitle', e)}
                    placeholder="Subtítulo opcional..."
                    aria-label="Subtítulo de la actividad"
                    className={`w-full bg-transparent focus:outline-none rounded px-1 -mx-1 leading-snug ${
                      selectedTextElement === 'subtitle'
                        ? 'ring-2 ring-blue-500/45'
                        : 'focus:ring-2 focus:ring-blue-500/30'
                    }`}
                    style={{
                      ...subtitleCss,
                      textAlign: placements.subtitle.align,
                    }}
                  />
                ) : (
                  <p
                    className="w-full leading-snug"
                    style={{
                      ...subtitleCss,
                      textAlign: placements.subtitle.align,
                    }}
                  >
                    {design.subtitle}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {design.showStudentFields && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1 text-xs sm:text-sm text-slate-600">
            <div className="sm:col-span-8 flex items-end gap-2">
              <span className="shrink-0 font-medium">Nombre:</span>
              <div className="flex-1 border-b border-slate-400 h-5" />
            </div>
            <div className="sm:col-span-4 flex items-end gap-2">
              <span className="shrink-0 font-medium">Fecha:</span>
              <div className="flex-1 border-b border-slate-400 h-5" />
            </div>
          </div>
        )}

        {hasInstructions && (
          <div
            ref={registerElementRef('instructions')}
            onClick={(e) => handleSelectText('instructions', e)}
            onDoubleClick={(e) => handleSelectText('instructions', e, 'instructions')}
            className={`px-4 py-3 leading-relaxed border transition-shadow ${radiusClass} ${
              interactiveLayout ? 'cursor-text' : ''
            } ${
              interactiveLayout && selectedTextElement === 'instructions'
                ? 'ring-2 ring-blue-500/45'
                : ''
            }`}
            style={{
              backgroundColor: palette.surfaceTint,
              borderColor: palette.border,
              ...instructionsCss,
            }}
          >
            {interactiveLayout && inlineEditing === 'instructions' && onUpdateDesign ? (
              <textarea
                autoFocus
                rows={2}
                value={design.instructions}
                onChange={(e) => onUpdateDesign({ instructions: e.target.value })}
                onBlur={() => setInlineEditing(null)}
                onClick={(e) => e.stopPropagation()}
                aria-label="Instrucciones de la actividad"
                className="w-full bg-transparent resize-none focus:outline-none leading-relaxed"
                style={instructionsCss}
              />
            ) : (
              design.instructions || (
                <span className="opacity-50">Haz doble clic para escribir instrucciones...</span>
              )
            )}
          </div>
        )}
      </div>
    );
  };

  const renderPuzzleBlock = () => {
    if (data.type === 'wordsearch') {
      if (hasIncompleteWordSearch) {
        return (
          <div className="py-6">
            <div className="max-w-lg mx-auto rounded-xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
              <div className="flex justify-center">
                <AlertTriangle className="w-7 h-7 text-amber-700" />
              </div>
              <h3 className="text-base font-semibold text-amber-950">
                No se pudieron colocar todas las palabras en esta forma
              </h3>
              <p className="text-sm text-amber-900">
                Palabras pendientes:{' '}
                <span className="font-semibold font-editorial-mono">
                  {data.unplacedWords.join(', ')}
                </span>
              </p>
              <p className="text-xs text-amber-800">
                Para evitar mostrar una actividad incompleta, regenera la distribución o aumenta el tamaño de la cuadrícula.
              </p>
              {onRegenerate && (
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerar actividad
                </button>
              )}
            </div>
          </div>
        );
      }

      const shape = data.shape ?? 'square';
      const baseCell = Math.max(
        15,
        Math.min(40, Math.floor((580 / data.size) * design.cellScale))
      );
      const gridPx = baseCell * data.size;
      const letterFontPx = Math.max(10, Math.round(baseCell * 0.48));

      const availableBoardH = Math.max(260, safePagePrintH - estimatedNonBoardPrintH - 32);
      const maxPrintBoard = Math.min(safePagePrintW - 24, availableBoardH);
      const printCell = Math.min(
        baseCell,
        Math.max(12, Math.floor(maxPrintBoard / data.size))
      );
      const printGridPx = printCell * data.size;
      const printFontPx = Math.max(8, Math.round(printCell * 0.48));

      const wsBoardVars = {
        '--board-cell': `${baseCell}px`,
        '--board-font': `${letterFontPx}px`,
        '--board-width': `${gridPx}px`,
        '--board-height': `${gridPx}px`,
        '--print-board-cell': `${printCell}px`,
        '--print-board-font': `${printFontPx}px`,
        '--print-board-width': `${printGridPx}px`,
        '--print-board-height': `${printGridPx}px`,
      } as React.CSSProperties;

      return (
        <div className="print-scroll-reset flex justify-center py-2 overflow-x-auto">
          <div
            className={
              shape === 'square'
                ? `inline-block p-1.5 bg-white border-2 ${radiusClass}`
                : 'inline-block p-1.5 bg-transparent'
            }
            style={shape === 'square' ? { borderColor: palette.primary } : undefined}
          >
            <div
              className="print-board-grid relative"
              style={{
                ...wsBoardVars,
                width: 'var(--board-width)',
                height: 'var(--board-height)',
              }}
            >
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${data.size}, var(--board-cell))`,
                  fontFamily: getCssFontFamily(
                    design.gridFont ?? resolveGridFontId(design.font)
                  ),
                }}
              >
                {data.grid.map((row, r) =>
                  row.map((letter, c) => {
                    const isActive = data.activeMask?.[r]?.[c] ?? true;
                    if (!isActive) {
                      return (
                        <div
                          key={`${r}-${c}`}
                          aria-hidden="true"
                          style={{
                            width: 'var(--board-cell)',
                            height: 'var(--board-cell)',
                          }}
                        />
                      );
                    }
                    return (
                      <div
                        key={`${r}-${c}`}
                        className="flex items-center justify-center border font-semibold select-none tabular-nums bg-white"
                        style={{
                          width: 'var(--board-cell)',
                          height: 'var(--board-cell)',
                          fontSize: 'var(--board-font)',
                          borderColor:
                            shape === 'square' ? '#E2E8F0' : palette.border,
                          color: '#0F172A',
                        }}
                      >
                        <span className="relative z-20">{letter}</span>
                      </div>
                    );
                  })
                )}
              </div>

              {design.showSolution && data.placements.length > 0 && (
                <svg
                  className="absolute inset-0 w-full h-full z-10 pointer-events-none"
                  viewBox={`0 0 ${data.size} ${data.size}`}
                >
                  {data.placements.map((p, idx) => renderPlacementOverlay(p, idx))}
                </svg>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (data.type === 'crossword') {
      const maxDim = Math.max(data.rows, data.cols, 1);
      const cell = Math.max(
        24,
        Math.min(40, Math.floor((480 / maxDim) * design.cellScale))
      );
      const maxPrintW = safePagePrintW - 24;
      const maxPrintH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
      const printCell = Math.min(
        cell,
        Math.max(
          14,
          Math.floor(
            Math.min(
              maxPrintW / Math.max(data.cols, 1),
              maxPrintH / Math.max(data.rows, 1)
            )
          )
        )
      );
      const cwBoardVars = {
        '--board-cell': `${cell}px`,
        '--board-font': `${Math.round(cell * 0.48)}px`,
        '--board-num-font': '9px',
        '--print-board-cell': `${printCell}px`,
        '--print-board-font': `${Math.max(9, Math.round(printCell * 0.48))}px`,
        '--print-board-num-font': `${Math.max(7, Math.round(printCell * 0.24))}px`,
      } as React.CSSProperties;

      return (
        <div className="print-scroll-reset flex justify-center py-2 overflow-x-auto">
          <div
            className="print-board-grid grid gap-0"
            style={{
              ...cwBoardVars,
              gridTemplateColumns: `repeat(${data.cols}, var(--board-cell))`,
            }}
          >
            {data.grid.map((row, r) =>
              row.map((letter, c) => {
                if (letter === null) {
                  return (
                    <div
                      key={`${r}-${c}`}
                      style={{
                        width: 'var(--board-cell)',
                        height: 'var(--board-cell)',
                      }}
                    />
                  );
                }
                const num = data.numbers[r][c];
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`relative flex items-center justify-center bg-white border ${
                      design.borderStyle === 'rounded' ? 'rounded-[3px]' : ''
                    }`}
                    style={{
                      width: 'var(--board-cell)',
                      height: 'var(--board-cell)',
                      borderColor: palette.primary,
                    }}
                  >
                    {num !== null && (
                      <span
                        className="absolute top-0.5 left-1 font-bold leading-none tabular-nums"
                        style={{
                          color: palette.accent,
                          fontSize: 'var(--board-num-font)',
                        }}
                      >
                        {num}
                      </span>
                    )}
                    {design.showSolution && (
                      <span
                        className="font-bold uppercase"
                        style={{
                          fontSize: 'var(--board-font)',
                          color: palette.primary,
                        }}
                      >
                        {letter}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      );
    }

    if (data.type === 'sudoku') {
      const cell = Math.max(
        32,
        Math.min(54, Math.floor((420 / data.size) * design.cellScale))
      );
      const availableBoardH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
      const maxPrintBoard = Math.min(safePagePrintW - 24, availableBoardH);
      const printCell = Math.min(
        cell,
        Math.max(20, Math.floor(maxPrintBoard / data.size))
      );
      const sudokuVars = {
        '--board-cell': `${cell}px`,
        '--board-font': `${Math.round(cell * 0.46)}px`,
        '--print-board-cell': `${printCell}px`,
        '--print-board-font': `${Math.max(10, Math.round(printCell * 0.46))}px`,
      } as React.CSSProperties;

      return (
        <div className="print-scroll-reset flex justify-center py-2">
          <div
            className="print-board-grid grid bg-white border-2"
            style={{
              ...sudokuVars,
              gridTemplateColumns: `repeat(${data.size}, var(--board-cell))`,
              borderColor: palette.primary,
            }}
          >
            {data.puzzle.map((row, r) =>
              row.map((given, c) => {
                const sol = data.solution[r][c];
                const val = given !== null ? given : design.showSolution ? sol : null;
                const isGiven = given !== null;
                const thickRight = (c + 1) % data.boxCols === 0 && c + 1 < data.size;
                const thickBottom = (r + 1) % data.boxRows === 0 && r + 1 < data.size;

                return (
                  <div
                    key={`${r}-${c}`}
                    className="flex items-center justify-center tabular-nums"
                    style={{
                      width: 'var(--board-cell)',
                      height: 'var(--board-cell)',
                      fontSize: 'var(--board-font)',
                      fontWeight: isGiven ? 700 : 500,
                      backgroundColor: isGiven ? palette.surfaceTint : '#FFFFFF',
                      color: isGiven ? palette.primary : palette.accent,
                      borderRight: thickRight
                        ? `2px solid ${palette.primary}`
                        : '1px solid #CBD5E1',
                      borderBottom: thickBottom
                        ? `2px solid ${palette.primary}`
                        : '1px solid #CBD5E1',
                    }}
                  >
                    {val ?? ''}
                  </div>
                );
              })
            )}
          </div>
        </div>
      );
    }

    // Maze
    const maxDim = Math.max(data.rows, data.cols);
    const cell = Math.max(16, Math.min(34, Math.floor((460 / maxDim) * design.cellScale)));
    const w = data.cols * cell;
    const h = data.rows * cell;
    const maxPrintW = safePagePrintW - 24;
    const maxPrintH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
    const printCell = Math.min(
      cell,
      Math.max(12, Math.floor(Math.min(maxPrintW / data.cols, maxPrintH / data.rows)))
    );
    const printW = data.cols * printCell;
    const printH = data.rows * printCell;
    const pts = data.solutionPath
      .map((p) => `${p.col * cell + cell / 2},${p.row * cell + cell / 2}`)
      .join(' ');

    return (
      <div className="print-scroll-reset flex justify-center py-2">
        <svg
          viewBox={`-2 -2 ${w + 4} ${h + 4}`}
          className="print-board-grid overflow-visible"
          style={
            {
              '--board-width': `${w + 4}px`,
              '--board-height': `${h + 4}px`,
              '--print-board-width': `${printW + 4}px`,
              '--print-board-height': `${printH + 4}px`,
              width: 'var(--board-width)',
              height: 'var(--board-height)',
            } as React.CSSProperties
          }
        >
          {design.showSolution && data.solutionPath.length > 1 && (
            <polyline
              points={pts}
              fill="none"
              stroke={palette.accent}
              strokeWidth={Math.max(3, cell * 0.24)}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.65}
            />
          )}
          {data.cells.map((row, r) =>
            row.map((cCell, c) => {
              const x = c * cell;
              const y = r * cell;
              return (
                <g key={`${r}-${c}`}>
                  {cCell.walls.top && (
                    <line
                      x1={x}
                      y1={y}
                      x2={x + cell}
                      y2={y}
                      stroke={palette.primary}
                      strokeWidth={2}
                      strokeLinecap="square"
                    />
                  )}
                  {cCell.walls.right && (
                    <line
                      x1={x + cell}
                      y1={y}
                      x2={x + cell}
                      y2={y + cell}
                      stroke={palette.primary}
                      strokeWidth={2}
                      strokeLinecap="square"
                    />
                  )}
                  {cCell.walls.bottom && (
                    <line
                      x1={x}
                      y1={y + cell}
                      x2={x + cell}
                      y2={y + cell}
                      stroke={palette.primary}
                      strokeWidth={2}
                      strokeLinecap="square"
                    />
                  )}
                  {cCell.walls.left && (
                    <line
                      x1={x}
                      y1={y}
                      x2={x}
                      y2={y + cell}
                      stroke={palette.primary}
                      strokeWidth={2}
                      strokeLinecap="square"
                    />
                  )}
                </g>
              );
            })
          )}
        </svg>
      </div>
    );
  };

  const renderCluesBlock = () => {
    if (!design.showClues || hasIncompleteWordSearch) return null;

    if (data.type === 'wordsearch') {
      const gridColsClass =
        design.clueColumns === 1
          ? 'grid-cols-1'
          : design.clueColumns === 3
            ? 'grid-cols-2 sm:grid-cols-3'
            : 'grid-cols-2';
      const wbAlign = placements.wordBank.align;
      const wrapperAlignClass =
        wbAlign === 'center'
          ? 'items-center'
          : wbAlign === 'right'
            ? 'items-end'
            : 'items-start';

      const wbTitleCss = getTextCssStyle('wordBankTitle', palette.primary);
      const wbCss = getTextCssStyle('wordBank', '#1E293B');

      return (
        <div className={`w-full flex flex-col ${wrapperAlignClass} pt-2`}>
          <div
            className={`group/wb relative w-fit max-w-full flex flex-col ${wrapperAlignClass} gap-2.5`}
            style={{
              transform: `translate(${placements.wordBank.offsetX}px, ${placements.wordBank.offsetY}px)`,
            }}
          >
            {interactiveLayout &&
              onUpdateDesign &&
              selectedTextElement !== 'wordBank' &&
              selectedTextElement !== 'wordBankTitle' && (
                <div className="no-print opacity-0 group-hover/wb:opacity-100 focus-within:opacity-100 transition-opacity absolute -top-7 left-0 z-20 flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-sm">
                  <button
                    type="button"
                    onPointerDown={(e) => handleStartDrag('wordBank', e)}
                    title="Arrastrar banco de palabras libremente"
                    aria-label="Mover banco de palabras"
                    className="inline-flex items-center gap-1 px-1 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-grab active:cursor-grabbing"
                  >
                    <Move className="w-3 h-3" />
                    Mover
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCenterElement('wordBank')}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-50 rounded"
                  >
                    <AlignCenter className="w-3 h-3" />
                    Centrar
                  </button>
                </div>
              )}

            {showWordBankTitle && (
              <h3
                ref={registerElementRef('wordBankTitle')}
                onClick={(e) => handleSelectText('wordBankTitle', e)}
                onDoubleClick={(e) => handleSelectText('wordBankTitle', e)}
                className={`rounded px-1 -mx-1 ${
                  interactiveLayout ? 'cursor-pointer' : ''
                } ${
                  interactiveLayout && selectedTextElement === 'wordBankTitle'
                    ? 'ring-2 ring-blue-500/45'
                    : ''
                }`}
                style={{
                  ...wbTitleCss,
                  textAlign: wbAlign,
                }}
              >
                Banco de palabras ({data.placements.length})
              </h3>
            )}
            <div
              ref={registerElementRef('wordBank')}
              onClick={(e) => handleSelectText('wordBank', e)}
              onDoubleClick={(e) => handleSelectText('wordBank', e)}
              className={`grid ${gridColsClass} gap-x-8 gap-y-1.5 w-fit rounded px-1 -mx-1 ${
                interactiveLayout ? 'cursor-pointer' : ''
              } ${
                interactiveLayout && selectedTextElement === 'wordBank'
                  ? 'ring-2 ring-blue-500/45'
                  : ''
              }`}
              style={wbCss}
            >
              {data.placements.map((p, idx) => (
                <div key={p.word} className="flex items-center gap-2">
                  <span
                    className="inline-block w-3 h-3 border rounded-[2px] shrink-0"
                    style={
                      design.showSolution
                        ? {
                            backgroundColor:
                              SOLUTION_COLORS[idx % SOLUTION_COLORS.length].fill,
                            borderColor:
                              SOLUTION_COLORS[idx % SOLUTION_COLORS.length].stroke,
                          }
                        : { borderColor: palette.border }
                    }
                  />
                  <span className="tracking-wide">{p.word}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (data.type === 'crossword') {
      const across = data.clues.filter((c) => c.direction === 'across');
      const down = data.clues.filter((c) => c.direction === 'down');
      const cluesTitleCss = getTextCssStyle('cluesTitle', palette.primary);
      const cluesCss = getTextCssStyle('clues', '#334155');

      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h3
              ref={registerElementRef('cluesTitle')}
              onClick={(e) => handleSelectText('cluesTitle', e)}
              onDoubleClick={(e) => handleSelectText('cluesTitle', e)}
              className={`rounded px-1 -mx-1 ${
                interactiveLayout ? 'cursor-pointer' : ''
              } ${
                interactiveLayout && selectedTextElement === 'cluesTitle'
                  ? 'ring-2 ring-blue-500/45'
                  : ''
              }`}
              style={cluesTitleCss}
            >
              Horizontales
            </h3>
            <ul
              ref={registerElementRef('clues')}
              onClick={(e) => handleSelectText('clues', e)}
              onDoubleClick={(e) => handleSelectText('clues', e)}
              className={`space-y-1.5 rounded px-1 -mx-1 ${
                interactiveLayout ? 'cursor-pointer' : ''
              } ${
                interactiveLayout && selectedTextElement === 'clues'
                  ? 'ring-2 ring-blue-500/45'
                  : ''
              }`}
              style={cluesCss}
            >
              {across.map((c) => (
                <li key={`across-${c.number}`} className="leading-snug">
                  <span className="font-bold tabular-nums mr-1.5" style={{ color: palette.accent }}>
                    {c.number}.
                  </span>
                  {c.clue}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3
              onClick={(e) => handleSelectText('cluesTitle', e)}
              onDoubleClick={(e) => handleSelectText('cluesTitle', e)}
              className={`rounded px-1 -mx-1 ${
                interactiveLayout ? 'cursor-pointer' : ''
              } ${
                interactiveLayout && selectedTextElement === 'cluesTitle'
                  ? 'ring-2 ring-blue-500/45'
                  : ''
              }`}
              style={cluesTitleCss}
            >
              Verticales
            </h3>
            <ul
              onClick={(e) => handleSelectText('clues', e)}
              onDoubleClick={(e) => handleSelectText('clues', e)}
              className={`space-y-1.5 rounded px-1 -mx-1 ${
                interactiveLayout ? 'cursor-pointer' : ''
              } ${
                interactiveLayout && selectedTextElement === 'clues'
                  ? 'ring-2 ring-blue-500/45'
                  : ''
              }`}
              style={cluesCss}
            >
              {down.map((c) => (
                <li key={`down-${c.number}`} className="leading-snug">
                  <span className="font-bold tabular-nums mr-1.5" style={{ color: palette.accent }}>
                    {c.number}.
                  </span>
                  {c.clue}
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    return null;
  };

  const renderFooterBlock = () => {
    const hasFooterText =
      showFooter && (Boolean(design.footerNote.trim()) || interactiveLayout);
    if (!hasFooterText && !design.showSolution) return null;
    const footerCss = getTextCssStyle('footer', '#64748B');

    return (
      <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between gap-4">
        {hasFooterText ? (
          <div
            ref={registerElementRef('footer')}
            onClick={(e) => handleSelectText('footer', e)}
            onDoubleClick={(e) => handleSelectText('footer', e, 'footer')}
            className={`flex-1 min-w-0 rounded px-1 -mx-1 ${
              interactiveLayout ? 'cursor-text' : ''
            } ${
              interactiveLayout && selectedTextElement === 'footer'
                ? 'ring-2 ring-blue-500/45'
                : ''
            }`}
            style={footerCss}
          >
            {interactiveLayout && inlineEditing === 'footer' && onUpdateDesign ? (
              <input
                autoFocus
                type="text"
                value={design.footerNote}
                onChange={(e) => onUpdateDesign({ footerNote: e.target.value })}
                onBlur={() => setInlineEditing(null)}
                onClick={(e) => e.stopPropagation()}
                aria-label="Nota al pie"
                className="w-full bg-transparent focus:outline-none"
                style={footerCss}
              />
            ) : (
              design.footerNote || (
                <span className="opacity-50">Haz doble clic para escribir nota al pie...</span>
              )
            )}
          </div>
        ) : (
          <span />
        )}
        {design.showSolution && (
          <span className="text-xs font-semibold shrink-0" style={{ color: palette.accent }}>
            Solucionario
          </span>
        )}
      </div>
    );
  };

  const renderBlockContent = (block: WorksheetBlockId) => {
    switch (block) {
      case 'header':
        return renderHeaderBlock();
      case 'puzzle':
        return renderPuzzleBlock();
      case 'clues':
        return renderCluesBlock();
      case 'footer':
        return renderFooterBlock();
    }
  };

  const resolvedBg = resolveBackground(design.background);

  const estimatedPrintBoardH = (() => {
    if (data.type === 'wordsearch') {
      const baseCell = Math.max(
        15,
        Math.min(40, Math.floor((580 / data.size) * design.cellScale))
      );
      const availH = Math.max(260, safePagePrintH - estimatedNonBoardPrintH - 32);
      const maxBoard = Math.min(safePagePrintW - 24, availH);
      const printCell = Math.min(baseCell, Math.max(12, Math.floor(maxBoard / data.size)));
      return printCell * data.size + 32;
    }
    if (data.type === 'crossword') {
      const maxDim = Math.max(data.rows, data.cols, 1);
      const cell = Math.max(24, Math.min(40, Math.floor((480 / maxDim) * design.cellScale)));
      const maxW = safePagePrintW - 24;
      const maxH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
      const printCell = Math.min(
        cell,
        Math.max(
          14,
          Math.floor(Math.min(maxW / Math.max(data.cols, 1), maxH / Math.max(data.rows, 1)))
        )
      );
      return printCell * data.rows + 20;
    }
    if (data.type === 'sudoku') {
      const cell = Math.max(32, Math.min(54, Math.floor((420 / data.size) * design.cellScale)));
      const availH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
      const maxBoard = Math.min(safePagePrintW - 24, availH);
      const printCell = Math.min(cell, Math.max(20, Math.floor(maxBoard / data.size)));
      return printCell * data.size + 24;
    }
    const maxDim = Math.max(data.rows, data.cols);
    const cell = Math.max(16, Math.min(34, Math.floor((460 / maxDim) * design.cellScale)));
    const maxW = safePagePrintW - 24;
    const maxH = Math.max(240, safePagePrintH - estimatedNonBoardPrintH - 24);
    const printCell = Math.min(
      cell,
      Math.max(12, Math.floor(Math.min(maxW / data.cols, maxH / data.rows)))
    );
    return printCell * data.rows + 24;
  })();

  const estimatedTotalPrintH = estimatedNonBoardPrintH + estimatedPrintBoardH;
  const printSheetZoom =
    estimatedTotalPrintH > safePagePrintH
      ? Math.max(0.55, Math.round((safePagePrintH / estimatedTotalPrintH) * 1000) / 1000)
      : 1;

  return (
    <div
      ref={wrapperRef}
      className="print-sheet-wrapper relative w-full flex justify-center py-2 sm:py-4"
    >
      {interactiveLayout && selectedTextElement && onUpdateDesign && anchorEl && (
        <FloatingTextToolbar
          activityType={data.type}
          elementId={selectedTextElement}
          style={resolveTextStyle(design, selectedTextElement, data.type)}
          defaultColor={getDefaultElementColor(selectedTextElement)}
          anchorEl={anchorEl}
          wrapperEl={wrapperRef.current}
          onChangeStyle={(patch) => handleUpdateTextStyle(selectedTextElement, patch)}
          onClose={() => {
            setInlineEditing(null);
            onSelectTextElement?.(null);
          }}
        />
      )}

      <div
        onClick={() => {
          if (interactiveLayout) {
            setInlineEditing(null);
            onSelectTextElement?.(null);
          }
        }}
        className={`print-sheet relative overflow-hidden w-full ${sheetWidthClass} bg-white border border-slate-200 shadow-sm p-8 sm:p-12 flex flex-col justify-between gap-6 ${radiusClass}`}
        style={
          {
            minHeight: isPortrait ? '960px' : '680px',
            fontFamily: baseFontFamily,
            '--print-sheet-zoom': printSheetZoom,
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
          style={getBackgroundLayerStyle(resolvedBg, 28)}
        >
          {resolvedBg.mode === 'image' && resolvedBg.imageDataUrl && (
            <img
              src={resolvedBg.imageDataUrl}
              alt=""
              className={`w-full h-full ${
                resolvedBg.imageFit === 'contain' ? 'object-contain' : 'object-cover'
              }`}
              style={{ opacity: resolvedBg.imageOpacity }}
            />
          )}
        </div>

        <div className="print-content-stack relative z-10 space-y-6">
          {design.blockOrder.map((blockId, idx) => {
            const content = renderBlockContent(blockId);
            if (!content && !interactiveLayout) return null;

            return (
              <div
                key={blockId}
                className={
                  interactiveLayout
                    ? 'group relative rounded-md transition-colors hover:bg-slate-50/70 p-2 -m-2'
                    : ''
                }
              >
                {interactiveLayout && onMoveBlock && (
                  <div className="no-print opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity absolute right-2 top-2 z-10 flex items-center gap-1 bg-white border border-slate-200 rounded-md px-1.5 py-0.5 shadow-sm">
                    <span className="text-[11px] font-medium text-slate-500 px-1">
                      {BLOCK_LABELS[blockId]}
                    </span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveBlock(blockId, -1);
                      }}
                      aria-label={`Subir ${BLOCK_LABELS[blockId]}`}
                      className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === design.blockOrder.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMoveBlock(blockId, 1);
                      }}
                      aria-label={`Bajar ${BLOCK_LABELS[blockId]}`}
                      className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
