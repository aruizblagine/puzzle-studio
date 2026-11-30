import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import type { FontFamilyId } from '../types/puzzle';
import {
  ALL_FONT_OPTIONS,
  ensureFontLoaded,
  FONT_CATEGORIES,
  FontCategory,
  FontOption,
  getFontOption,
} from '../utils/typography';

interface FontPickerProps {
  value: FontFamilyId;
  onChange: (font: FontFamilyId) => void;
  fonts?: FontOption[];
  compact?: boolean;
  ariaLabel?: string;
}

export const FontPicker: React.FC<FontPickerProps> = ({
  value,
  onChange,
  fonts = ALL_FONT_OPTIONS,
  compact = false,
  ariaLabel = 'Tipografía',
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FontCategory | 'all'>('all');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const currentOption = getFontOption(value);

  useEffect(() => {
    ensureFontLoaded(value);
  }, [value]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    const focusTimer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 10);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const categoriesPresent = useMemo(
    () => FONT_CATEGORIES.filter((cat) => fonts.some((f) => f.category === cat)),
    [fonts]
  );

  const groupedFonts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categoriesPresent
      .filter((cat) => selectedCategory === 'all' || selectedCategory === cat)
      .map((cat) => ({
        category: cat,
        items: fonts.filter(
          (f) =>
            f.category === cat &&
            (q === '' ||
              f.label.toLowerCase().includes(q) ||
              f.category.toLowerCase().includes(q))
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [categoriesPresent, fonts, query, selectedCategory]);

  const handleSelect = (fontId: FontFamilyId) => {
    ensureFontLoaded(fontId);
    onChange(fontId);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        onMouseDown={(e) => {
          if (compact) e.preventDefault();
        }}
        onClick={() => {
          setOpen((prev) => {
            if (!prev) {
              setQuery('');
            }
            return !prev;
          });
        }}
        className={`flex items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 transition-colors ${
          compact ? 'h-7 px-2 min-w-[140px] max-w-[175px]' : 'w-full px-2.5 py-1.5'
        }`}
      >
        <span
          className="truncate text-left text-xs sm:text-[13px] leading-tight"
          style={{ fontFamily: currentOption.cssFamily }}
        >
          {currentOption.label}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          data-font-picker-popover="true"
          className={`absolute z-50 mt-1.5 rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/15 overflow-hidden ${
            compact ? 'left-0 w-[290px]' : 'left-0 right-0 min-w-[260px]'
          }`}
        >
          <div className="p-2 border-b border-slate-100 space-y-2 bg-slate-50/70">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar tipografía..."
                aria-label="Buscar tipografía"
                className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
            </div>

            {categoriesPresent.length > 1 && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Todas
                </button>
                {categoriesPresent.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium whitespace-nowrap transition-colors ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div
            role="listbox"
            aria-label="Lista de tipografías"
            className="max-h-72 overflow-y-auto p-1.5 space-y-2"
          >
            {groupedFonts.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500">
                No se encontraron fuentes
              </p>
            ) : (
              groupedFonts.map((group) => (
                <div key={group.category} className="space-y-0.5">
                  <div className="px-2 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {group.category}
                  </div>
                  {group.items.map((font) => {
                    const selected = font.id === value;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => ensureFontLoaded(font.id)}
                        onClick={() => handleSelect(font.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                          selected
                            ? 'bg-blue-50 text-blue-800'
                            : 'text-slate-800 hover:bg-slate-100/80'
                        }`}
                      >
                        <span
                          className="text-sm leading-snug truncate"
                          style={{ fontFamily: font.cssFamily }}
                        >
                          {font.label}
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 text-blue-700 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
