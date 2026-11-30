import React, { useRef } from 'react';
import { FolderOpen, Plus, Trash2, Upload } from 'lucide-react';
import { ACTIVITY_LABELS } from '../data/presets';
import type { SavedActivity } from '../types/puzzle';

interface LibraryPanelProps {
  items: SavedActivity[];
  activeId: string | null;
  onSaveCurrent: (customName?: string) => void;
  onLoadItem: (item: SavedActivity) => void;
  onDeleteItem: (id: string) => void;
  onImportJson: (item: SavedActivity) => void;
}

export const LibraryPanel: React.FC<LibraryPanelProps> = ({
  items,
  activeId,
  onSaveCurrent,
  onLoadItem,
  onDeleteItem,
  onImportJson,
}) => {
  const [saveName, setSaveName] = React.useState('');
  const [importError, setImportError] = React.useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveCurrent(saveName.trim() || undefined);
    setSaveName('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SavedActivity;
      if (!parsed.data || !parsed.design || !parsed.type) {
        setImportError('El archivo JSON no corresponde a una actividad válida.');
        return;
      }
      onImportJson({
        ...parsed,
        id: `imported-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      setImportError('No se pudo leer el archivo JSON.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <form onSubmit={handleSave} className="flex-1 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="save-name" className="block text-sm font-semibold text-slate-900">
              Guardar actividad actual en tu biblioteca
            </label>
            <input
              id="save-name"
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Ej. Vocabulario de Ciencias · 4º Grado"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Guardar copia
          </button>
        </form>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Importar JSON
          </button>
        </div>
      </div>

      {importError && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {importError}
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-600">
          No hay actividades guardadas todavía. Guarda tu proyecto actual para reutilizarlo más adelante.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <div
                key={item.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isActive ? 'border-blue-600 ring-1 ring-blue-600/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{ACTIVITY_LABELS[item.type]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {new Date(item.updatedAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 pt-1">
                    {item.design.instructions}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onLoadItem(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-md transition-colors whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    Abrir en estudio
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Eliminar ${item.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
