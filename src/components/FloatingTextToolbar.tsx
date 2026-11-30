import React, { useLayoutEffect, useRef, useState } from 'react';
import { Bold, Italic, Minus, Plus, Underline, X } from 'lucide-react';
import type { ActivityType, TextElementId, TextElementStyle } from '../types/puzzle';
import {
  FONT_SIZE_PRESETS,
  getFontsForActivity,
  ResolvedTextStyle,
  TEXT_ELEMENT_LABELS,
} from '../utils/typography';
import { FontPicker } from './FontPicker';

interface FloatingTextToolbarProps {
  activityType: ActivityType;
  elementId: TextElementId;
  style: ResolvedTextStyle;
  defaultColor: string;
  anchorEl: HTMLElement | null;
  wrapperEl: HTMLElement | null;
  onChangeStyle: (patch: TextElementStyle) => void;
  onClose: () => void;
}

export const FloatingTextToolbar: React.FC<FloatingTextToolbarProps> = ({
  activityType,
  elementId,
  style,
  defaultColor,
  anchorEl,
  wrapperEl,
  onChangeStyle,
  onClose,
}) => {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; visible: boolean }>({
    top: 0,
    left: 0,
    visible: false,
  });

  const fonts = getFontsForActivity(activityType);
  const sizeOptions = Array.from(new Set([...FONT_SIZE_PRESETS, style.fontSize])).sort(
    (a, b) => a - b
  );
  const effectiveColor = style.color || defaultColor;

  useLayoutEffect(() => {
    const updatePosition = () => {
      if (!anchorEl || !wrapperEl || !toolbarRef.current) return;
      const anchorRect = anchorEl.getBoundingClientRect();
      const wrapperRect = wrapperEl.getBoundingClientRect();
      const tbRect = toolbarRef.current.getBoundingClientRect();

      const tbWidth = tbRect.width || 420;
      const tbHeight = tbRect.height || 44;
      const gap = 10;

      const spaceAboveViewport = anchorRect.top - 72;
      const placeBelow = spaceAboveViewport < tbHeight + gap;

      const top = placeBelow
        ? anchorRect.bottom - wrapperRect.top + gap
        : anchorRect.top - wrapperRect.top - tbHeight - gap;

      const rawLeft = anchorRect.left - wrapperRect.left;
      const maxLeft = Math.max(8, wrapperRect.width - tbWidth - 8);
      const left = Math.max(8, Math.min(rawLeft, maxLeft));

      setPos({ top, left, visible: true });
    };

    updatePosition();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updatePosition())
        : null;
    if (anchorEl) ro?.observe(anchorEl);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [anchorEl, wrapperEl, elementId, style.font, style.fontSize, style.bold, style.italic]);

  const handleStepSize = (delta: number) => {
    const next = Math.max(10, Math.min(48, style.fontSize + delta));
    onChangeStyle({ fontSize: next });
  };

  return (
    <div
      ref={toolbarRef}
      data-floating-toolbar="true"
      role="toolbar"
      aria-label={`Formato de ${TEXT_ELEMENT_LABELS[elementId]}`}
      style={{
        top: `${pos.top}px`,
        left: `${pos.left}px`,
        opacity: pos.visible ? 1 : 0,
      }}
      onPointerDown={(e) => e.stopPropagation()}
      className="no-print absolute z-40 flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white/95 backdrop-blur-sm px-2.5 py-1.5 shadow-xl shadow-slate-900/10 transition-opacity"
    >
      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md whitespace-nowrap">
        {TEXT_ELEMENT_LABELS[elementId]}
      </span>

      <div className="h-4 w-px bg-slate-200" />

      <FontPicker
        compact
        value={style.font}
        fonts={fonts}
        ariaLabel="Tipografía"
        onChange={(nextFont) => onChangeStyle({ font: nextFont })}
      />

      <div className="flex items-center rounded-md border border-slate-200 bg-white">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleStepSize(-1)}
          title="Reducir tamaño"
          aria-label="Reducir tamaño"
          className="h-7 px-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-l-md"
        >
          <Minus className="w-3 h-3" />
        </button>
        <select
          aria-label="Tamaño de fuente"
          value={style.fontSize}
          onChange={(e) => onChangeStyle({ fontSize: Number(e.target.value) })}
          className="h-7 bg-transparent px-1 text-xs font-semibold tabular-nums text-slate-800 focus:outline-none"
        >
          {sizeOptions.map((sz) => (
            <option key={sz} value={sz}>
              {sz}
            </option>
          ))}
        </select>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => handleStepSize(1)}
          title="Aumentar tamaño"
          aria-label="Aumentar tamaño"
          className="h-7 px-1.5 text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-r-md"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>

      <label
        title="Color del texto"
        className="relative h-7 w-7 rounded-md border border-slate-200 overflow-hidden cursor-pointer shrink-0"
      >
        <input
          type="color"
          value={effectiveColor}
          onChange={(e) => onChangeStyle({ color: e.target.value.toUpperCase() })}
          aria-label="Color del texto"
          className="absolute inset-0 w-10 h-10 -m-1.5 cursor-pointer border-0"
        />
      </label>

      <div className="h-4 w-px bg-slate-200" />

      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-pressed={style.bold}
          title="Negrita"
          aria-label="Negrita"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChangeStyle({ bold: !style.bold })}
          className={`h-7 w-7 inline-flex items-center justify-center rounded-md border text-xs transition-colors ${
            style.bold
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-transparent hover:bg-slate-100'
          }`}
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          aria-pressed={style.italic}
          title="Cursiva"
          aria-label="Cursiva"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChangeStyle({ italic: !style.italic })}
          className={`h-7 w-7 inline-flex items-center justify-center rounded-md border text-xs transition-colors ${
            style.italic
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-transparent hover:bg-slate-100'
          }`}
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          aria-pressed={style.underline}
          title="Subrayado"
          aria-label="Subrayado"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChangeStyle({ underline: !style.underline })}
          className={`h-7 w-7 inline-flex items-center justify-center rounded-md border text-xs transition-colors ${
            style.underline
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-transparent hover:bg-slate-100'
          }`}
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
      </div>

      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClose}
        title="Cerrar barra de formato"
        aria-label="Cerrar barra de formato"
        className="ml-0.5 h-7 w-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
