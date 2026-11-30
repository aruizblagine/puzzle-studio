import React from 'react';
import {
  AlertTriangle,
  AlignCenter,
  ArrowDown,
  ArrowUp,
  Move,
  RefreshCw,
} from 'lucide-react';
import { DEFAULT_ELEMENT_PLACEMENTS, THEME_PALETTES } from '../data/presets';
import type {
  DesignConfig,
  ElementPlacementsConfig,
  PuzzleData,
  WordSearchPlacement,
  WorksheetBlockId,
} from '../types/puzzle';
import { getBackgroundLayerStyle, resolveBackground } from '../utils/backgroundStyle';

interface WorksheetCanvasProps {
  data: PuzzleData;
  design: DesignConfig;
  interactiveLayout?: boolean;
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
  onMoveBlock,
  onUpdateDesign,
  onRegenerate,
}) => {
  const palette = THEME_PALETTES[design.theme];

  const fontClass =
    design.font === 'serif'
      ? 'font-editorial-serif'
      : design.font === 'mono'
        ? 'font-editorial-mono'
        : 'font-editorial-sans';

  const isPortrait = design.orientation === 'portrait';
  const sheetWidthClass = isPortrait ? 'max-w-[780px]' : 'max-w-[1040px]';
  const radiusClass = design.borderStyle === 'rounded' ? 'rounded-lg' : 'rounded-none';

  const hasIncompleteWordSearch =
    data.type === 'wordsearch' && data.unplacedWords.length > 0;

  const showTitle = design.showTitle ?? true;
  const showSubtitle = design.showSubtitle ?? true;
  const showInstructions = design.showInstructions ?? true;
  const showWordBankTitle = design.showWordBankTitle ?? true;
  const showFooter = design.showFooter ?? true;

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
    const hasInstructions = showInstructions && Boolean(design.instructions.trim());

    if (!hasTitle && !hasSubtitle && !design.showStudentFields && !hasInstructions) {
      return null;
    }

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
                {interactiveLayout && onUpdateDesign && (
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
                    type="text"
                    value={design.title}
                    onChange={(e) => onUpdateDesign({ title: e.target.value })}
                    aria-label="Título de la actividad"
                    className="w-full bg-transparent text-2xl sm:text-3xl font-bold tracking-tight focus:outline-none focus:ring-2 focus:ring-blue-500/30 rounded px-1 -mx-1"
                    style={{
                      color: palette.primary,
                      textAlign: placements.title.align,
                    }}
                  />
                ) : (
                  <h2
                    className="w-full text-2xl sm:text-3xl font-bold tracking-tight"
                    style={{
                      color: palette.primary,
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
                {interactiveLayout && onUpdateDesign && (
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
                    type="text"
                    value={design.subtitle}
                    onChange={(e) => onUpdateDesign({ subtitle: e.target.value })}
                    placeholder="Subtítulo opcional..."
                    aria-label="Subtítulo de la actividad"
                    className="w-full bg-transparent text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 rounded px-1 -mx-1"
                    style={{
                      color: palette.accent,
                      textAlign: placements.subtitle.align,
                    }}
                  />
                ) : (
                  <p
                    className="w-full text-sm font-medium"
                    style={{
                      color: palette.accent,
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
            className={`px-4 py-3 text-xs sm:text-sm leading-relaxed border ${radiusClass}`}
            style={{
              backgroundColor: palette.surfaceTint,
              borderColor: palette.border,
              color: '#334155',
            }}
          >
            {design.instructions}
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

      return (
        <div className="flex justify-center py-2 overflow-x-auto">
          <div
            className={
              shape === 'square'
                ? `inline-block p-1.5 bg-white border-2 ${radiusClass}`
                : 'inline-block p-1.5 bg-transparent'
            }
            style={shape === 'square' ? { borderColor: palette.primary } : undefined}
          >
            <div
              className="relative"
              style={{
                width: `${gridPx}px`,
                height: `${gridPx}px`,
              }}
            >
              <div
                className="grid"
                style={{
                  gridTemplateColumns: `repeat(${data.size}, ${baseCell}px)`,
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
                            width: `${baseCell}px`,
                            height: `${baseCell}px`,
                          }}
                        />
                      );
                    }
                    return (
                      <div
                        key={`${r}-${c}`}
                        className="flex items-center justify-center border font-semibold select-none tabular-nums bg-white"
                        style={{
                          width: `${baseCell}px`,
                          height: `${baseCell}px`,
                          fontSize: `${Math.max(10, Math.round(baseCell * 0.48))}px`,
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
                  className="absolute inset-0 z-10 pointer-events-none"
                  width={gridPx}
                  height={gridPx}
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
      return (
        <div className="flex justify-center py-2 overflow-x-auto">
          <div
            className="grid gap-0"
            style={{
              gridTemplateColumns: `repeat(${data.cols}, ${cell}px)`,
            }}
          >
            {data.grid.map((row, r) =>
              row.map((letter, c) => {
                if (letter === null) {
                  return (
                    <div
                      key={`${r}-${c}`}
                      style={{ width: `${cell}px`, height: `${cell}px` }}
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
                      width: `${cell}px`,
                      height: `${cell}px`,
                      borderColor: palette.primary,
                    }}
                  >
                    {num !== null && (
                      <span
                        className="absolute top-0.5 left-1 text-[9px] font-bold leading-none tabular-nums"
                        style={{ color: palette.accent }}
                      >
                        {num}
                      </span>
                    )}
                    {design.showSolution && (
                      <span
                        className="font-bold uppercase"
                        style={{
                          fontSize: `${Math.round(cell * 0.48)}px`,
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
      return (
        <div className="flex justify-center py-2">
          <div
            className="grid bg-white border-2"
            style={{
              gridTemplateColumns: `repeat(${data.size}, ${cell}px)`,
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
                      width: `${cell}px`,
                      height: `${cell}px`,
                      fontSize: `${Math.round(cell * 0.46)}px`,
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
    const pts = data.solutionPath
      .map((p) => `${p.col * cell + cell / 2},${p.row * cell + cell / 2}`)
      .join(' ');

    return (
      <div className="flex justify-center py-2">
        <svg
          width={w + 4}
          height={h + 4}
          viewBox={`-2 -2 ${w + 4} ${h + 4}`}
          className="overflow-visible"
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

      return (
        <div className={`w-full flex flex-col ${wrapperAlignClass} pt-2`}>
          <div
            className={`group/wb relative w-fit max-w-full flex flex-col ${wrapperAlignClass} gap-2.5`}
            style={{
              transform: `translate(${placements.wordBank.offsetX}px, ${placements.wordBank.offsetY}px)`,
            }}
          >
            {interactiveLayout && onUpdateDesign && (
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
                className="text-sm font-bold"
                style={{
                  color: palette.primary,
                  textAlign: wbAlign,
                }}
              >
                Banco de palabras ({data.placements.length})
              </h3>
            )}
            <div className={`grid ${gridColsClass} gap-x-8 gap-y-1.5 text-xs sm:text-sm text-slate-800 w-fit`}>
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
                  <span className="font-medium tracking-wide">{p.word}</span>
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
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h3 className="text-sm font-bold" style={{ color: palette.primary }}>
              Horizontales
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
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
            <h3 className="text-sm font-bold" style={{ color: palette.primary }}>
              Verticales
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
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
    const hasFooterText = showFooter && Boolean(design.footerNote.trim());
    if (!hasFooterText && !design.showSolution) return null;
    return (
      <div className="pt-4 mt-4 border-t border-slate-200 flex items-center justify-between gap-4 text-xs text-slate-500">
        <span>{hasFooterText ? design.footerNote : ''}</span>
        {design.showSolution && (
          <span className="font-semibold shrink-0" style={{ color: palette.accent }}>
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

  return (
    <div className="print-sheet-wrapper w-full flex justify-center py-2 sm:py-4">
      <div
        className={`print-sheet relative overflow-hidden w-full ${sheetWidthClass} bg-white border border-slate-200 shadow-sm p-8 sm:p-12 flex flex-col justify-between gap-6 ${fontClass} ${radiusClass}`}
        style={{
          minHeight: isPortrait ? '960px' : '680px',
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none"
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

        <div className="relative z-10 space-y-6">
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
                      onClick={() => onMoveBlock(blockId, -1)}
                      aria-label={`Subir ${BLOCK_LABELS[blockId]}`}
                      className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === design.blockOrder.length - 1}
                      onClick={() => onMoveBlock(blockId, 1)}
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
