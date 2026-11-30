import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RefreshCw, RotateCcw } from 'lucide-react';
import { THEME_PALETTES } from '../data/presets';
import type { DesignConfig, PuzzleData } from '../types/puzzle';

interface InteractivePlayerProps {
  data: PuzzleData;
  design: DesignConfig;
  onRegenerate?: () => void;
}

export const InteractivePlayer: React.FC<InteractivePlayerProps> = ({
  data,
  design,
  onRegenerate,
}) => {
  const palette = THEME_PALETTES[design.theme];

  // Word Search state
  const [wsStart, setWsStart] = useState<{ r: number; c: number } | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  // Crossword state
  const [cwValues, setCwValues] = useState<Record<string, string>>({});
  const [cwChecked, setCwChecked] = useState(false);

  // Sudoku state
  const [sudokuValues, setSudokuValues] = useState<Record<string, string>>({});
  const [sudokuChecked, setSudokuChecked] = useState(false);

  // Maze state
  const [mazePos, setMazePos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [mazeTrail, setMazeTrail] = useState<{ r: number; c: number }[]>([{ r: 0, c: 0 }]);

  useEffect(() => {
    setWsStart(null);
    setFoundWords([]);
    setCwValues({});
    setCwChecked(false);
    setSudokuValues({});
    setSudokuChecked(false);
    setMazePos({ r: 0, c: 0 });
    setMazeTrail([{ r: 0, c: 0 }]);
  }, [data]);

  const handleReset = () => {
    setWsStart(null);
    setFoundWords([]);
    setCwValues({});
    setCwChecked(false);
    setSudokuValues({});
    setSudokuChecked(false);
    setMazePos({ r: 0, c: 0 });
    setMazeTrail([{ r: 0, c: 0 }]);
  };

  // Maze keyboard navigation
  useEffect(() => {
    if (data.type !== 'maze') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const cell = data.cells[mazePos.r][mazePos.c];
      let nextR = mazePos.r;
      let nextC = mazePos.c;

      if (e.key === 'ArrowUp' && !cell.walls.top) nextR--;
      else if (e.key === 'ArrowRight' && !cell.walls.right && mazePos.c < data.cols - 1) nextC++;
      else if (e.key === 'ArrowDown' && !cell.walls.bottom) nextR++;
      else if (e.key === 'ArrowLeft' && !cell.walls.left && mazePos.c > 0) nextC--;
      else return;

      e.preventDefault();
      if (nextR !== mazePos.r || nextC !== mazePos.c) {
        setMazePos({ r: nextR, c: nextC });
        setMazeTrail((prev) => [...prev, { r: nextR, c: nextC }]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [data, mazePos]);

  const handleWsCellClick = (r: number, c: number) => {
    if (data.type !== 'wordsearch') return;
    if (!wsStart) {
      setWsStart({ r, c });
      return;
    }

    const match = data.placements.find(
      (p) =>
        (p.startRow === wsStart.r &&
          p.startCol === wsStart.c &&
          p.endRow === r &&
          p.endCol === c) ||
        (p.endRow === wsStart.r &&
          p.endCol === wsStart.c &&
          p.startRow === r &&
          p.startCol === c)
    );

    if (match && !foundWords.includes(match.word)) {
      setFoundWords((prev) => [...prev, match.word]);
    }
    setWsStart(null);
  };

  const isWsFoundCell = (r: number, c: number): boolean => {
    if (data.type !== 'wordsearch') return false;
    return data.placements.some((p) => {
      if (!foundWords.includes(p.word)) return false;
      for (let i = 0; i < p.word.length; i++) {
        if (p.startRow + p.dRow * i === r && p.startCol + p.dCol * i === c) return true;
      }
      return false;
    });
  };

  const mazeSolved =
    data.type === 'maze' && mazePos.r === data.rows - 1 && mazePos.c === data.cols - 1;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{design.title}</h2>
          <p className="text-sm text-slate-600">
            {data.type === 'wordsearch' &&
              'Haz clic en la primera letra y luego en la última letra de cada palabra.'}
            {data.type === 'crossword' &&
              'Escribe tus respuestas directamente en las casillas del crucigrama.'}
            {data.type === 'sudoku' &&
              `Introduce números del 1 al ${data.size} y pulsa Verificar cuando termines.`}
            {data.type === 'maze' &&
              'Usa las flechas del teclado o los botones direccionales para llegar a la salida.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(data.type === 'crossword' || data.type === 'sudoku') && (
            <button
              type="button"
              onClick={() =>
                data.type === 'crossword' ? setCwChecked(true) : setSudokuChecked(true)
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verificar
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reiniciar
          </button>
        </div>
      </div>

      {data.type === 'wordsearch' && data.unplacedWords.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-6 text-center space-y-3">
          <div className="flex justify-center">
            <AlertTriangle className="w-7 h-7 text-amber-700" />
          </div>
          <h3 className="text-base font-semibold text-amber-950">
            Actividad incompleta: no todas las palabras caben en la forma actual
          </h3>
          <p className="text-sm text-amber-900">
            Palabras sin ubicar:{' '}
            <span className="font-semibold font-editorial-mono">
              {data.unplacedWords.join(', ')}
            </span>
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
      )}

      {data.type === 'wordsearch' && data.unplacedWords.length === 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 flex justify-center overflow-x-auto">
            <div
              className={
                (data.shape ?? 'square') === 'square'
                  ? 'grid border-2 p-1 rounded-lg bg-white'
                  : 'grid p-1 bg-transparent'
              }
              style={{
                gridTemplateColumns: `repeat(${data.size}, ${
                  data.size > 22 ? '20px' : data.size > 16 ? '26px' : '34px'
                })`,
                borderColor:
                  (data.shape ?? 'square') === 'square' ? palette.primary : 'transparent',
              }}
            >
              {data.grid.map((row, r) =>
                row.map((letter, c) => {
                  const isActive = data.activeMask?.[r]?.[c] ?? true;
                  if (!isActive) {
                    return <div key={`${r}-${c}`} aria-hidden="true" className="aspect-square" />;
                  }
                  const isStart = wsStart?.r === r && wsStart?.c === c;
                  const found = isWsFoundCell(r, c);
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleWsCellClick(r, c)}
                      className={`aspect-square flex items-center justify-center font-bold border transition-colors tabular-nums ${
                        data.size > 22 ? 'text-[10px]' : data.size > 16 ? 'text-xs' : 'text-sm'
                      }`}
                      style={{
                        borderColor:
                          (data.shape ?? 'square') === 'square'
                            ? '#E2E8F0'
                            : palette.border,
                        backgroundColor: isStart
                          ? palette.primary
                          : found
                            ? palette.solutionFill
                            : '#FFFFFF',
                        color: isStart
                          ? '#FFFFFF'
                          : found
                            ? palette.solutionText
                            : '#0F172A',
                      }}
                    >
                      {letter}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <p className="text-sm font-semibold text-slate-900 tabular-nums">
              Encontradas: {foundWords.length} / {data.placements.length}
            </p>
            <ul className="space-y-1.5 text-sm">
              {data.placements.map((p) => {
                const isFound = foundWords.includes(p.word);
                return (
                  <li
                    key={p.word}
                    className={`flex items-center gap-2 ${
                      isFound ? 'line-through text-emerald-700 font-semibold' : 'text-slate-700'
                    }`}
                  >
                    <span>{isFound ? '✓' : '○'}</span>
                    <span>{p.word}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {data.type === 'crossword' && (
        <div className="space-y-6">
          <div className="flex justify-center overflow-x-auto">
            <div
              className="grid gap-0"
              style={{
                gridTemplateColumns: `repeat(${data.cols}, 38px)`,
              }}
            >
              {data.grid.map((row, r) =>
                row.map((letter, c) => {
                  if (letter === null) {
                    return <div key={`${r}-${c}`} className="w-[38px] h-[38px]" />;
                  }
                  const key = `${r},${c}`;
                  const val = cwValues[key] || '';
                  const num = data.numbers[r][c];
                  const isCorrect = cwChecked && val.toUpperCase() === letter;
                  const isWrong = cwChecked && val !== '' && val.toUpperCase() !== letter;
                  return (
                    <div
                      key={key}
                      className="relative w-[38px] h-[38px] border"
                      style={{
                        borderColor: palette.primary,
                        backgroundColor: isCorrect
                          ? '#ECFDF5'
                          : isWrong
                            ? '#FEF2F2'
                            : '#FFFFFF',
                      }}
                    >
                      {num !== null && (
                        <span className="absolute top-0.5 left-1 text-[9px] font-bold text-slate-500 pointer-events-none">
                          {num}
                        </span>
                      )}
                      <input
                        type="text"
                        maxLength={1}
                        value={val}
                        onChange={(e) => {
                          setCwChecked(false);
                          setCwValues((prev) => ({
                            ...prev,
                            [key]: e.target.value.toUpperCase().replace(/[^A-ZÑ]/g, ''),
                          }));
                        }}
                        aria-label={`Fila ${r + 1} columna ${c + 1}`}
                        className="w-full h-full bg-transparent text-center font-bold uppercase text-sm text-slate-900 focus:outline-none focus:bg-blue-50/60"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Horizontales</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {data.clues
                  .filter((c) => c.direction === 'across')
                  .map((c) => (
                    <li key={`p-a-${c.number}`}>
                      <strong className="tabular-nums mr-1.5">{c.number}.</strong>
                      {c.clue}
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Verticales</h3>
              <ul className="space-y-1.5 text-sm text-slate-700">
                {data.clues
                  .filter((c) => c.direction === 'down')
                  .map((c) => (
                    <li key={`p-d-${c.number}`}>
                      <strong className="tabular-nums mr-1.5">{c.number}.</strong>
                      {c.clue}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {data.type === 'sudoku' && (
        <div className="flex flex-col items-center gap-4">
          <div
            className="grid border-2 bg-white"
            style={{
              gridTemplateColumns: `repeat(${data.size}, ${data.size === 9 ? 44 : 52}px)`,
              borderColor: palette.primary,
            }}
          >
            {data.puzzle.map((row, r) =>
              row.map((given, c) => {
                const key = `${r},${c}`;
                const userVal = sudokuValues[key] || '';
                const numVal = userVal ? Number(userVal) : null;
                const isGiven = given !== null;
                const isCorrect =
                  sudokuChecked && !isGiven && numVal === data.solution[r][c];
                const isWrong =
                  sudokuChecked && !isGiven && numVal !== null && numVal !== data.solution[r][c];

                const thickRight = (c + 1) % data.boxCols === 0 && c + 1 < data.size;
                const thickBottom = (r + 1) % data.boxRows === 0 && r + 1 < data.size;
                const cellPx = data.size === 9 ? 44 : 52;

                return (
                  <div
                    key={key}
                    className="flex items-center justify-center tabular-nums"
                    style={{
                      width: `${cellPx}px`,
                      height: `${cellPx}px`,
                      backgroundColor: isGiven
                        ? palette.surfaceTint
                        : isCorrect
                          ? '#ECFDF5'
                          : isWrong
                            ? '#FEF2F2'
                            : '#FFFFFF',
                      borderRight: thickRight
                        ? `2px solid ${palette.primary}`
                        : '1px solid #CBD5E1',
                      borderBottom: thickBottom
                        ? `2px solid ${palette.primary}`
                        : '1px solid #CBD5E1',
                    }}
                  >
                    {isGiven ? (
                      <span className="font-bold text-lg" style={{ color: palette.primary }}>
                        {given}
                      </span>
                    ) : (
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={userVal}
                        onChange={(e) => {
                          setSudokuChecked(false);
                          const digit = e.target.value.replace(/[^1-9]/g, '');
                          if (digit && Number(digit) > data.size) return;
                          setSudokuValues((prev) => ({ ...prev, [key]: digit }));
                        }}
                        aria-label={`Sudoku fila ${r + 1} columna ${c + 1}`}
                        className="w-full h-full bg-transparent text-center font-semibold text-lg text-blue-700 focus:outline-none focus:bg-blue-50/70"
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {data.type === 'maze' && (
        <div className="flex flex-col items-center gap-5">
          {mazeSolved && (
            <div className="px-4 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-semibold text-emerald-800">
              Laberinto completado en {mazeTrail.length} pasos.
            </div>
          )}

          {(() => {
            const cell = Math.max(18, Math.min(32, Math.floor(420 / Math.max(data.rows, data.cols))));
            const w = data.cols * cell;
            const h = data.rows * cell;
            const trailPts = mazeTrail
              .map((p) => `${p.c * cell + cell / 2},${p.r * cell + cell / 2}`)
              .join(' ');
            return (
              <svg width={w + 4} height={h + 4} viewBox={`-2 -2 ${w + 4} ${h + 4}`}>
                {mazeTrail.length > 1 && (
                  <polyline
                    points={trailPts}
                    fill="none"
                    stroke={palette.accent}
                    strokeWidth={Math.max(3, cell * 0.25)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={0.5}
                  />
                )}
                {data.cells.map((row, r) =>
                  row.map((mCell, c) => {
                    const x = c * cell;
                    const y = r * cell;
                    return (
                      <g key={`${r}-${c}`}>
                        {mCell.walls.top && (
                          <line x1={x} y1={y} x2={x + cell} y2={y} stroke={palette.primary} strokeWidth={2} />
                        )}
                        {mCell.walls.right && (
                          <line x1={x + cell} y1={y} x2={x + cell} y2={y + cell} stroke={palette.primary} strokeWidth={2} />
                        )}
                        {mCell.walls.bottom && (
                          <line x1={x} y1={y + cell} x2={x + cell} y2={y + cell} stroke={palette.primary} strokeWidth={2} />
                        )}
                        {mCell.walls.left && (
                          <line x1={x} y1={y} x2={x} y2={y + cell} stroke={palette.primary} strokeWidth={2} />
                        )}
                      </g>
                    );
                  })
                )}
                <circle
                  cx={mazePos.c * cell + cell / 2}
                  cy={mazePos.r * cell + cell / 2}
                  r={Math.max(4, cell * 0.3)}
                  fill={palette.accent}
                />
              </svg>
            );
          })()}

          <div className="grid grid-cols-3 gap-2 w-40">
            <div />
            <button
              type="button"
              onClick={() => {
                if (!data.cells[mazePos.r][mazePos.c].walls.top) {
                  const next = { r: mazePos.r - 1, c: mazePos.c };
                  setMazePos(next);
                  setMazeTrail((p) => [...p, next]);
                }
              }}
              className="py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold"
            >
              ↑
            </button>
            <div />
            <button
              type="button"
              onClick={() => {
                if (!data.cells[mazePos.r][mazePos.c].walls.left && mazePos.c > 0) {
                  const next = { r: mazePos.r, c: mazePos.c - 1 };
                  setMazePos(next);
                  setMazeTrail((p) => [...p, next]);
                }
              }}
              className="py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => {
                if (!data.cells[mazePos.r][mazePos.c].walls.bottom) {
                  const next = { r: mazePos.r + 1, c: mazePos.c };
                  setMazePos(next);
                  setMazeTrail((p) => [...p, next]);
                }
              }}
              className="py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => {
                if (!data.cells[mazePos.r][mazePos.c].walls.right && mazePos.c < data.cols - 1) {
                  const next = { r: mazePos.r, c: mazePos.c + 1 };
                  setMazePos(next);
                  setMazeTrail((p) => [...p, next]);
                }
              }}
              className="py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-semibold"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
