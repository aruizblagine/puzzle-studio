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
  const [design, setDesign] = useState<DesignConfig>(
    initialActivity?.design ?? createDefaultDesign('wordsearch')
  );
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
    } catch {
      // Ignore storage quota errors
    }
  }, [library]);

  useEffect(() => {
    const styleId = 'puzzle-studio-print-page';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    const pageSizeToken = design.pageSize === 'letter' ? 'letter' : 'A4';
    const orientationToken =
      design.orientation === 'landscape' ? 'landscape' : 'portrait';
    styleEl.textContent = `@media print { @page { size: ${pageSizeToken} ${orientationToken}; margin: 10mm; } }`;
  }, [design.pageSize, design.orientation]);

  const handleSelectType = (nextType: ActivityType) => {
    latestActivityTypeRef.current = nextType;
    setActivityType(nextType);
    setActiveId(null);
    setSelectedTextElement(null);
    const nextDesign = createDefaultDesign(nextType);
    setDesign({
      ...nextDesign,
      font: resolveFontId(nextDesign.font, nextType),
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
    setDesign((prev) => ({ ...prev, ...patch }));
  };

  const handleMoveBlock = (blockId: WorksheetBlockId, direction: -1 | 1) => {
    setDesign((prev) => {
      const idx = prev.blockOrder.indexOf(blockId);
      const target = idx + direction;
      if (idx === -1 || target < 0 || target >= prev.blockOrder.length) return prev;
      const copy = [...prev.blockOrder];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return { ...prev, blockOrder: copy };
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
    setGeneratorConfig({
      ...DEFAULT_GENERATOR_CONFIG,
      ...item.generatorConfig,
    });
    setDesign({
      ...createDefaultDesign(item.type),
      ...item.design,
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
            <div className="no-print lg:col-span-4 xl:col-span-3">
              <DesignPanel
                activityType={activityType}
                design={design}
                selectedTextElement={selectedTextElement}
                onSelectTextElement={setSelectedTextElement}
                onUpdateDesign={handleUpdateDesign}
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
