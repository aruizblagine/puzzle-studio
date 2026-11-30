import React, { useState } from 'react';
import { FileCode, FileJson, ImageDown, Printer, X } from 'lucide-react';
import type { ActivityType, DesignConfig, GeneratorConfig, PuzzleData } from '../types/puzzle';
import { downloadJson, downloadPng, downloadSvg } from '../utils/exportSvg';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  activityType: ActivityType;
  generatorConfig: GeneratorConfig;
  design: DesignConfig;
  data: PuzzleData;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  activityType,
  generatorConfig,
  design,
  data,
}) => {
  const [exportingPng, setExportingPng] = useState(false);
  const [exportingSvg, setExportingSvg] = useState(false);

  if (!isOpen) return null;

  const safeFilename = (design.title || 'actividad-puzzle-studio')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'actividad';

  const handlePng = async () => {
    setExportingPng(true);
    try {
      await downloadPng(data, design, safeFilename);
    } finally {
      setExportingPng(false);
    }
  };

  const handleSvg = async () => {
    setExportingSvg(true);
    try {
      await downloadSvg(data, design, safeFilename);
    } finally {
      setExportingSvg(false);
    }
  };

  const handlePrint = async () => {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness check failure
      }
    }
    onClose();
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleJson = () => {
    downloadJson(
      {
        name: design.title,
        type: activityType,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        generatorConfig,
        design,
        data,
      },
      safeFilename
    );
  };

  const hasIncompleteWordSearch =
    data.type === 'wordsearch' && data.unplacedWords.length > 0;

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between">
          <h2 id="export-modal-title" className="text-lg font-bold text-slate-900">
            Exportar actividad
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {hasIncompleteWordSearch ? (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-900">
            La sopa de letras actual tiene palabras sin ubicar ({data.unplacedWords.join(', ')}). Regenera la actividad o ajusta el tamaño antes de exportar.
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            {design.showSolution
              ? 'La exportación incluirá el solucionario visible.'
              : 'Se exportará la versión limpia para resolver.'}
          </p>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={exportingPng || hasIncompleteWordSearch}
            onClick={handlePng}
            className="w-full flex items-center justify-between p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 disabled:opacity-45 disabled:pointer-events-none transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <ImageDown className="w-5 h-5 text-blue-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {exportingPng ? 'Generando PNG...' : 'Imagen PNG de alta resolución'}
                </p>
                <p className="text-xs text-slate-500">Ideal para presentaciones, aulas virtuales o imprimir</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={exportingSvg || hasIncompleteWordSearch}
            onClick={handleSvg}
            className="w-full flex items-center justify-between p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 disabled:opacity-45 disabled:pointer-events-none transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <FileCode className="w-5 h-5 text-slate-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {exportingSvg ? 'Generando SVG...' : 'Gráfico vectorial SVG'}
                </p>
                <p className="text-xs text-slate-500">Escalable sin pérdida para edición editorial</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={hasIncompleteWordSearch}
            onClick={handlePrint}
            className="w-full flex items-center justify-between p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 disabled:opacity-45 disabled:pointer-events-none transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <Printer className="w-5 h-5 text-slate-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Imprimir o guardar como PDF</p>
                <p className="text-xs text-slate-500">Formato optimizado para hoja A4 o Carta</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleJson}
            className="w-full flex items-center justify-between p-3.5 rounded-lg border border-slate-200 hover:border-blue-600 hover:bg-blue-50/40 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <FileJson className="w-5 h-5 text-slate-700 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Proyecto editable JSON</p>
                <p className="text-xs text-slate-500">Respalda y comparte la configuración completa</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
