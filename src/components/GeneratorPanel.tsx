import React, { useState } from 'react';
import { AlertTriangle, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { ACTIVITY_LABELS } from '../data/presets';
import { ALPHABET_LETTERS } from '../generators/shapeMasks';
import type {
  ActivityType,
  GeneratorConfig,
  PuzzleData,
  WordSearchShape,
} from '../types/puzzle';

interface GeneratorPanelProps {
  activityType: ActivityType;
  config: GeneratorConfig;
  puzzleData: PuzzleData;
  showSolution: boolean;
  onSelectType: (type: ActivityType) => void;
  onUpdateConfig: (patch: Partial<GeneratorConfig>) => void;
  onToggleShowSolution: (value: boolean) => void;
  onRegenerate: () => void;
}

const SHAPE_OPTIONS: { id: WordSearchShape; label: string }[] = [
  { id: 'square', label: 'Cuadrada' },
  { id: 'circle', label: 'Circular' },
  { id: 'letter', label: 'Forma de letra' },
];

function parseWordSearchInput(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);
}

export const GeneratorPanel: React.FC<GeneratorPanelProps> = ({
  activityType,
  config,
  puzzleData,
  showSolution,
  onSelectType,
  onUpdateConfig,
  onToggleShowSolution,
  onRegenerate,
}) => {
  const [wordsText, setWordsText] = useState(() => config.wordSearchWords.join('\n'));
  const [newCrossWord, setNewCrossWord] = useState('');
  const [newCrossClue, setNewCrossClue] = useState('');

  const lastCommittedWordsRef = React.useRef<string>(
    JSON.stringify(config.wordSearchWords)
  );
  const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestWordsTextRef = React.useRef(wordsText);
  latestWordsTextRef.current = wordsText;

  // Sync textarea only when config.wordSearchWords changes externally (e.g. loading a saved project)
  React.useEffect(() => {
    const incomingSerialized = JSON.stringify(config.wordSearchWords);
    if (incomingSerialized !== lastCommittedWordsRef.current) {
      lastCommittedWordsRef.current = incomingSerialized;
      setWordsText(config.wordSearchWords.join('\n'));
    }
  }, [config.wordSearchWords]);

  React.useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const commitWords = React.useCallback(
    (raw: string) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const parsed = parseWordSearchInput(raw);
      const serialized = JSON.stringify(parsed);
      if (serialized !== lastCommittedWordsRef.current) {
        lastCommittedWordsRef.current = serialized;
        onUpdateConfig({ wordSearchWords: parsed });
      }
    },
    [onUpdateConfig]
  );

  const handleWordsChange = (raw: string) => {
    setWordsText(raw);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      commitWords(raw);
    }, 320);
  };

  const handleAddCrosswordEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const word = newCrossWord.trim();
    if (word.length < 2) return;
    const clue = newCrossClue.trim() || `Define: ${word}`;
    onUpdateConfig({
      crosswordEntries: [...config.crosswordEntries, { word, clue }],
    });
    setNewCrossWord('');
    setNewCrossClue('');
  };

  const handleRemoveCrosswordEntry = (idx: number) => {
    onUpdateConfig({
      crosswordEntries: config.crosswordEntries.filter((_, i) => i !== idx),
    });
  };

  const unplaced =
    puzzleData.type === 'wordsearch' || puzzleData.type === 'crossword'
      ? puzzleData.unplacedWords
      : [];

  const currentShape: WordSearchShape = config.wordSearchShape ?? 'square';
  const currentLetter = (config.wordSearchShapeLetter || 'A').toUpperCase();

  return (
    <aside className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Tipo de actividad</h2>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(ACTIVITY_LABELS) as ActivityType[]).map((type) => {
            const active = activityType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onSelectType(type)}
                className={`px-3 py-2.5 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {ACTIVITY_LABELS[type]}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-200" />

      {activityType === 'wordsearch' && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="ws-words"
              className="block text-sm font-medium text-slate-800"
            >
              Lista de palabras (una por línea)
            </label>
            <textarea
              id="ws-words"
              rows={6}
              value={wordsText}
              onChange={(e) => handleWordsChange(e.target.value)}
              onBlur={(e) => commitWords(e.target.value)}
              placeholder="MERCURIO&#10;VENUS&#10;TIERRA"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 font-editorial-mono"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{parseWordSearchInput(wordsText).length} palabra(s) válida(s)</span>
              {wordsText.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setWordsText('');
                    commitWords('');
                  }}
                  className="text-slate-500 hover:text-red-600 transition-colors"
                >
                  Limpiar lista
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="ws-size" className="font-medium text-slate-800">
                Tamaño de cuadrícula
              </label>
              <span className="tabular-nums font-medium text-slate-600">
                {config.wordSearchSize} × {config.wordSearchSize}
              </span>
            </div>
            <input
              id="ws-size"
              type="range"
              min={10}
              max={30}
              value={config.wordSearchSize}
              onChange={(e) =>
                onUpdateConfig({ wordSearchSize: Number(e.target.value) })
              }
              className="w-full accent-blue-700"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>10 × 10</span>
              <span>20 × 20</span>
              <span>30 × 30</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-800">
              Forma de la cuadrícula
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {SHAPE_OPTIONS.map((opt) => {
                const active = currentShape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateConfig({ wordSearchShape: opt.id })}
                    className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors text-center whitespace-nowrap truncate ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {currentShape === 'letter' && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-700">
                  <span className="font-medium">Letra seleccionada</span>
                  <span className="font-bold text-blue-700">{currentLetter}</span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {ALPHABET_LETTERS.map((letter) => {
                    const selected = currentLetter === letter;
                    return (
                      <button
                        key={letter}
                        type="button"
                        onClick={() =>
                          onUpdateConfig({ wordSearchShapeLetter: letter })
                        }
                        className={`h-8 text-xs font-semibold rounded-md border transition-colors ${
                          selected
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {letter}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.wordSearchDiagonal}
                onChange={(e) =>
                  onUpdateConfig({ wordSearchDiagonal: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 accent-blue-700"
              />
              Incluir palabras en diagonal
            </label>
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={config.wordSearchReverse}
                onChange={(e) =>
                  onUpdateConfig({ wordSearchReverse: e.target.checked })
                }
                className="w-4 h-4 rounded border-slate-300 accent-blue-700"
              />
              Permitir palabras invertidas
            </label>

            <div className="pt-2 border-t border-slate-100 space-y-1">
              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSolution}
                  onChange={(e) => onToggleShowSolution(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 accent-blue-700"
                />
                Mostrar soluciones
              </label>
              <p className="text-xs text-slate-500 pl-6">
                Vista de comprobación sobre la cuadrícula; no modifica la actividad.
              </p>
            </div>
          </div>
        </div>
      )}

      {activityType === 'crossword' && (
        <div className="space-y-4">
          <form onSubmit={handleAddCrosswordEntry} className="space-y-2.5">
            <label className="block text-sm font-medium text-slate-800">
              Agregar palabra y pista
            </label>
            <input
              type="text"
              value={newCrossWord}
              onChange={(e) => setNewCrossWord(e.target.value)}
              placeholder="Palabra (ej. CLOROFILA)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
            <input
              type="text"
              value={newCrossClue}
              onChange={(e) => setNewCrossClue(e.target.value)}
              placeholder="Pista o definición"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Añadir entrada
            </button>
          </form>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {config.crosswordEntries.map((entry, idx) => (
              <div
                key={`${entry.word}-${idx}`}
                className="flex items-start justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {entry.word.toUpperCase()}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2">{entry.clue}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveCrosswordEntry(idx)}
                  aria-label={`Eliminar ${entry.word}`}
                  className="p-1 text-slate-400 hover:text-red-600 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activityType === 'sudoku' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-800">
              Dimensión de cuadrícula
            </span>
            <div className="grid grid-cols-3 gap-2">
              {([4, 6, 9] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateConfig({ sudokuSize: sz })}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
                    config.sudokuSize === sz
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sz} × {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-800">
              Nivel de dificultad
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'easy', label: 'Fácil' },
                  { id: 'medium', label: 'Medio' },
                  { id: 'hard', label: 'Difícil' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onUpdateConfig({ sudokuDifficulty: lvl.id })}
                  className={`py-2 text-xs font-medium rounded-lg border transition-colors ${
                    config.sudokuDifficulty === lvl.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {activityType === 'maze' && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="maze-cols" className="font-medium text-slate-800">
                Columnas
              </label>
              <span className="tabular-nums font-medium text-slate-600">
                {config.mazeCols}
              </span>
            </div>
            <input
              id="maze-cols"
              type="range"
              min={8}
              max={22}
              value={config.mazeCols}
              onChange={(e) => onUpdateConfig({ mazeCols: Number(e.target.value) })}
              className="w-full accent-blue-700"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="maze-rows" className="font-medium text-slate-800">
                Filas
              </label>
              <span className="tabular-nums font-medium text-slate-600">
                {config.mazeRows}
              </span>
            </div>
            <input
              id="maze-rows"
              type="range"
              min={8}
              max={22}
              value={config.mazeRows}
              onChange={(e) => onUpdateConfig({ mazeRows: Number(e.target.value) })}
              className="w-full accent-blue-700"
            />
          </div>
        </div>
      )}

      {unplaced.length > 0 && (
        <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                No se pudieron ubicar {unplaced.length} palabra(s):
              </p>
              <p className="leading-relaxed mt-0.5 font-editorial-mono">
                {unplaced.join(', ')}
              </p>
              <p className="mt-1 text-amber-800">
                Prueba regenerar la distribución, aumentar el tamaño de la cuadrícula o ajustar la forma.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRegenerate}
            className="w-full py-1.5 px-3 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-950 font-semibold transition-colors"
          >
            Regenerar actividad
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          commitWords(latestWordsTextRef.current);
          onRegenerate();
        }}
        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
      >
        <RefreshCw className="w-4 h-4" />
        Generar nueva distribución
      </button>
    </aside>
  );
};
