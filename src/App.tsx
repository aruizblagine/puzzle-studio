import { useEffect, useRef, useState } from 'react';
import { BookmarkPlus, Eye, EyeOff, Printer } from 'lucide-react';
import { DesignPanel } from './components/DesignPanel';
import { ExportModal } from './components/ExportModal';
import { GeneratorPanel } from './components/GeneratorPanel';
import { InteractivePlayer } from './components/InteractivePlayer';
import { LibraryPanel } from './components/LibraryPanel';
import { WorksheetCanvas } from './components/WorksheetCanvas';
import {
  buildPresetLibrary,
  createDefaultDesign,
  DEFAULT_GENERATOR_CONFIG,
} from './data/presets';
import {
  generateCrossword,
  generateMaze,
  generateSudoku,
  generateWordSearch,
} from './generators/puzzleGenerators';
import type {
  ActivityType,
  DesignConfig,
  GeneratorConfig,
  PuzzleData,
  SavedActivity,
  TextElementId,
  WorkspaceView,
  WorksheetBlockId,
} from './types/puzzle';
import { resolveFontId } from './utils/typography';

const STORAGE_KEY = 'puzzle_studio_library_v1';
const MAX_DESIGN_HISTORY = 60;

interface DesignHistoryState {
  current: DesignConfig;
  past: DesignConfig[];
  future: DesignConfig[];
}

function buildVisualResetDesign(current: DesignConfig, type: ActivityType): DesignConfig {
  const base = createDefaultDesign(type);
  return {
    ...base,
    font: resolveFontId(base.font, type),
    title: current.title,
    subtitle: current.subtitle,
    instructions: current.instructions,
    footerNote: current.footerNote,
  };
}

function getContinuousSignature(
  prev: DesignConfig,
  patch: Partial<DesignConfig>
): string | null {
  const keys = Object.keys(patch).sort();
  if (keys.length === 0) return null;

  if (keys.length === 1) {
    const key = keys[0];
    if (
      key === 'title' ||
      key === 'subtitle' ||
      key === 'instructions' ||
      key === 'footerNote' ||
      key === 'cellScale' ||
      key === 'elementPlacements' ||
      key === 'customPalette'
    ) {
      return key;
    }
    if (key === 'background' && patch.background) {
      const prevBg = prev.background;
      const nextBg = patch.background;
      if (
        prevBg &&
        prevBg.mode === nextBg.mode &&
        prevBg.patternVariant === nextBg.patternVariant &&
        prevBg.gradientDirection === nextBg.gradientDirection &&
        prevBg.imageFit === nextBg.imageFit &&
        prevBg.imageDataUrl === nextBg.imageDataUrl
      ) {
        return `background:${nextBg.mode}`;
      }
      return null;
    }
  }
  return null;
}

function buildPuzzleFromConfig(type: ActivityType, cfg: GeneratorConfig): PuzzleData {
  switch (type) {
    case 'wordsearch':
      return generateWordSearch(
        cfg.wordSearchWords,
        cfg.wordSearchSize,
        cfg.wordSearchDiagonal,
        cfg.wordSearchReverse,
        cfg.wordSearchShape ?? 'square',
        cfg.wordSearchShapeLetter ?? 'A'
      );
    case 'crossword':
      return generateCrossword(cfg.crosswordEntries);
    case 'sudoku':
      return generateSudoku(cfg.sudokuSize, cfg.sudokuDifficulty);
    case 'maze':
      return generateMaze(cfg.mazeCols, cfg.mazeRows);
  }
}

export function App() {
  const [library, setLibrary] = useState<SavedActivity[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedActivity[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to presets
    }
    return buildPresetLibrary();
  });

  const initialActivity = library[0];

  const [view, setView] = useState<WorkspaceView>('generator');
  const [activeId, setActiveId] = useState<string | null>(initialActivity?.id ?? null);
  const [activityType, setActivityType] = useState<ActivityType>(
    initialActivity?.type ?? 'wordsearch'
  );
  const [generatorConfig, setGeneratorConfig] = useState<GeneratorConfig>(
    initialActivity?.generatorConfig ?? DEFAULT_GENERATOR_CONFIG
  );
  const [designState, setDesignState] = useState<DesignHistoryState>(() => ({
    current: initialActivity?.design ?? createDefaultDesign('wordsearch'),
    past: [],
    future: [],
  }));
  const design = designState.current;
  const [puzzleData, setPuzzleData] = useState<PuzzleData>(
    () =>
      initialActivity?.data ??
      buildPuzzleFromConfig('wordsearch', DEFAULT_GENERATOR_CONFIG)
  );
  const [exportOpen, setExportOpen] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [selectedTextElement, setSelectedTextElement] = useState<TextElementId | null>(null);

  const latestActivityTypeRef = useRef(activityType);
  latestActivityTypeRef.current = activityType;
  const latestConfigRef = useRef(generatorConfig);
  latestConfigRef.current = generatorConfig;
  const lastContinuousRef = useRef<{ sig: string; at: number } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage quota errors
    }
  }, [library]);

  const handleUndoDesign = () => {
    lastContinuousRef.current = null;
    setDesignState((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        current: previous,
        past: prev.past.slice(0, -1),
        future: [prev.current, ...prev.future].slice(0, MAX_DESIGN_HISTORY),
      };
    });
  };

  const handleRedoDesign = () => {
    lastContinuousRef.current = null;
    setDesignState((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        current: next,
        past: [...prev.past, prev.current].slice(-MAX_DESIGN_HISTORY),
        future: prev.future.slice(1),
      };
    });
  };

  const handleResetDesign = () => {
    lastContinuousRef.current = null;
    setSelectedTextElement(null);
    setDesignState((prev) => {
      const reset = buildVisualResetDesign(prev.current, latestActivityTypeRef.current);
      if (JSON.stringify(prev.current) === JSON.stringify(reset)) return prev;
      return {
        current: reset,
        past: [...prev.past, prev.current].slice(-MAX_DESIGN_HISTORY),
        future: [],
      };
    });
  };

  useEffect(() => {
    if (view !== 'editor') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndoDesign();
      } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedoDesign();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [view]);

  const handleSelectType = (nextType: ActivityType) => {
    latestActivityTypeRef.current = nextType;
    setActivityType(nextType);
    setActiveId(null);
    setSelectedTextElement(null);
    lastContinuousRef.current = null;
    const nextDesign = createDefaultDesign(nextType);
    setDesignState({
      current: {
        ...nextDesign,
        font: resolveFontId(nextDesign.font, nextType),
      },
      past: [],
      future: [],
    });
    setPuzzleData(buildPuzzleFromConfig(nextType, latestConfigRef.current));
  };

  const handleUpdateConfig = (patch: Partial<GeneratorConfig>) => {
    const nextConfig = { ...latestConfigRef.current, ...patch };
    latestConfigRef.current = nextConfig;
    setGeneratorConfig(nextConfig);
    setPuzzleData(buildPuzzleFromConfig(latestActivityTypeRef.current, nextConfig));
  };

  const handleRegenerate = () => {
    setPuzzleData(
      buildPuzzleFromConfig(latestActivityTypeRef.current, latestConfigRef.current)
    );
  };

  const handleUpdateDesign = (patch: Partial<DesignConfig>) => {
    const now = Date.now();
    setDesignState((prev) => {
      const next = { ...prev.current, ...patch };
      if (JSON.stringify(prev.current) === JSON.stringify(next)) return prev;

      const sig = getContinuousSignature(prev.current, patch);
      const shouldCoalesce =
        sig !== null &&
        lastContinuousRef.current?.sig === sig &&
        now - lastContinuousRef.current.at < 450 &&
        prev.past.length > 0;

      lastContinuousRef.current = sig ? { sig, at: now } : null;

      return {
        current: next,
        past: shouldCoalesce
          ? prev.past
          : [...prev.past, prev.current].slice(-MAX_DESIGN_HISTORY),
        future: [],
      };
    });
  };

  const handleMoveBlock = (blockId: WorksheetBlockId, direction: -1 | 1) => {
    lastContinuousRef.current = null;
    setDesignState((prev) => {
      const idx = prev.current.blockOrder.indexOf(blockId);
      const target = idx + direction;
      if (idx === -1 || target < 0 || target >= prev.current.blockOrder.length) return prev;
      const copy = [...prev.current.blockOrder];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return {
        current: { ...prev.current, blockOrder: copy },
        past: [...prev.past, prev.current].slice(-MAX_DESIGN_HISTORY),
        future: [],
      };
    });
  };

  const handleSaveCurrent = (customName?: string) => {
    const now = new Date().toISOString();
    const entryName = customName || design.title || 'Actividad sin título';
    const newItem: SavedActivity = {
      id: `act-${Date.now()}`,
      name: entryName,
      type: activityType,
      createdAt: now,
      updatedAt: now,
      generatorConfig,
      design,
      data: puzzleData,
    };
    setLibrary((prev) => [newItem, ...prev]);
    setActiveId(newItem.id);
    setSaveFeedback(`Guardado: ${entryName}`);
    setTimeout(() => setSaveFeedback(null), 2600);
  };

  const handleLoadItem = (item: SavedActivity) => {
    setActiveId(item.id);
    setActivityType(item.type);
    setSelectedTextElement(null);
    lastContinuousRef.current = null;
    setGeneratorConfig({
      ...DEFAULT_GENERATOR_CONFIG,
      ...item.generatorConfig,
    });
    setDesignState({
      current: {
        ...createDefaultDesign(item.type),
        ...item.design,
      },
      past: [],
      future: [],
    });
    setPuzzleData(item.data);
    setView('editor');
  };

  const handleDeleteItem = (id: string) => {
    setLibrary((prev) => prev.filter((item) => item.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleImportJson = (item: SavedActivity) => {
    setLibrary((prev) => [item, ...prev]);
    handleLoadItem(item);
  };

  const canUndoDesign = designState.past.length > 0;
  const canRedoDesign = designState.future.length > 0;
  const canResetDesign =
    JSON.stringify(design) !== JSON.stringify(buildVisualResetDesign(design, activityType));

  const navItems: { id: WorkspaceView; label: string }[] = [
    { id: 'generator', label: 'Generador' },
    { id: 'editor', label: 'Editor Visual' },
    { id: 'play', label: 'Probar' },
    { id: 'library', label: 'Biblioteca' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setView('generator');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Puzzle Studio
        </a>

        <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setView(item.id);
                  if (item.id !== 'editor') setSelectedTextElement(null);
                }}
                className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-blue-700 border-blue-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Exportar
          </button>
        </div>
      </header>

      {(view === 'generator' || view === 'editor') && (
        <div className="no-print border-b border-slate-200 bg-white/70 px-4 sm:px-8 py-2.5">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
              <span className="font-medium text-slate-900 truncate max-w-[260px]">
                {design.title || 'Sin título'}
              </span>
              {saveFeedback && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">{saveFeedback}</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleUpdateDesign({ showSolution: !design.showSolution })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  design.showSolution
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {design.showSolution ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                {design.showSolution ? 'Ocultar respuestas' : 'Ver respuestas'}
              </button>

              <button
                type="button"
                onClick={() => handleSaveCurrent()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Guardar
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="print-main flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
        {view === 'generator' && (
          <div className="print-layout-grid grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="no-print lg:col-span-4 xl:col-span-3">
              <GeneratorPanel
                activityType={activityType}
                config={generatorConfig}
                puzzleData={puzzleData}
                showSolution={design.showSolution}
                onSelectType={handleSelectType}
                onUpdateConfig={handleUpdateConfig}
                onToggleShowSolution={(value) => handleUpdateDesign({ showSolution: value })}
                onRegenerate={handleRegenerate}
              />
            </div>
            <div className="print-canvas-col lg:col-span-8 xl:col-span-9">
              <WorksheetCanvas
                data={puzzleData}
                design={design}
                onRegenerate={handleRegenerate}
              />
            </div>
          </div>
        )}

        {view === 'editor' && (
          <div className="print-layout-grid grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="no-print lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 lg:self-start">
              <DesignPanel
                activityType={activityType}
                design={design}
                selectedTextElement={selectedTextElement}
                canUndo={canUndoDesign}
                canRedo={canRedoDesign}
                canReset={canResetDesign}
                onSelectTextElement={setSelectedTextElement}
                onUpdateDesign={handleUpdateDesign}
                onUndo={handleUndoDesign}
                onRedo={handleRedoDesign}
                onResetDesign={handleResetDesign}
              />
            </div>
            <div className="print-canvas-col lg:col-span-8 xl:col-span-9">
              <WorksheetCanvas
                data={puzzleData}
                design={design}
                interactiveLayout
                selectedTextElement={selectedTextElement}
                onSelectTextElement={setSelectedTextElement}
                onMoveBlock={handleMoveBlock}
                onUpdateDesign={handleUpdateDesign}
                onRegenerate={handleRegenerate}
              />
            </div>
          </div>
        )}

        {view === 'play' && (
          <InteractivePlayer
            data={puzzleData}
            design={design}
            allowDiagonal={generatorConfig.wordSearchDiagonal}
            allowReverse={generatorConfig.wordSearchReverse}
            onRegenerate={handleRegenerate}
          />
        )}

        {view === 'library' && (
          <LibraryPanel
            items={library}
            activeId={activeId}
            onSaveCurrent={handleSaveCurrent}
            onLoadItem={handleLoadItem}
            onDeleteItem={handleDeleteItem}
            onImportJson={handleImportJson}
          />
        )}
      </main>

      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        activityType={activityType}
        generatorConfig={generatorConfig}
        design={design}
        data={puzzleData}
      />
    </div>
  );
}

export default App;
