import { DEFAULT_ELEMENT_PLACEMENTS, THEME_PALETTES } from '../data/presets';
import type { DesignConfig, ElementPlacementsConfig, PuzzleData } from '../types/puzzle';
import { resolveBackground } from './backgroundStyle';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getFontStack(font: DesignConfig['font']): string {
  if (font === 'serif') return 'Lora, Georgia, serif';
  if (font === 'mono') return "'JetBrains Mono', monospace";
  return "'Plus Jakarta Sans', 'DM Sans', system-ui, sans-serif";
}

const SVG_SOLUTION_COLORS = [
  { fill: 'rgba(37, 99, 235, 0.22)', stroke: 'rgba(29, 78, 216, 0.78)' },
  { fill: 'rgba(5, 150, 105, 0.22)', stroke: 'rgba(4, 120, 87, 0.78)' },
  { fill: 'rgba(217, 119, 6, 0.24)', stroke: 'rgba(180, 83, 9, 0.78)' },
  { fill: 'rgba(225, 29, 72, 0.20)', stroke: 'rgba(190, 18, 60, 0.78)' },
  { fill: 'rgba(124, 58, 237, 0.20)', stroke: 'rgba(109, 40, 217, 0.78)' },
  { fill: 'rgba(8, 145, 178, 0.22)', stroke: 'rgba(14, 116, 144, 0.78)' },
  { fill: 'rgba(234, 88, 12, 0.22)', stroke: 'rgba(194, 65, 12, 0.78)' },
  { fill: 'rgba(13, 148, 136, 0.22)', stroke: 'rgba(15, 118, 110, 0.78)' },
];

export function buildWorksheetSvg(data: PuzzleData, design: DesignConfig): string {
  const palette = THEME_PALETTES[design.theme];
  const fontStack = getFontStack(design.font);

  const isPortrait = design.orientation === 'portrait';
  const width = isPortrait ? 794 : 1123;
  const height = isPortrait ? 1123 : 794;
  const margin = 48;
  const contentWidth = width - margin * 2;
  const radius = design.borderStyle === 'rounded' ? 8 : 0;

  const elements: string[] = [];
  let cursorY = margin;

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

  for (const block of design.blockOrder) {
    if (block === 'header') {
      if (showTitle) {
        const tp = placements.title;
        const tx =
          (tp.align === 'center'
            ? margin + contentWidth / 2
            : tp.align === 'right'
              ? margin + contentWidth
              : margin) + tp.offsetX;
        const tAnchor =
          tp.align === 'center' ? 'middle' : tp.align === 'right' ? 'end' : 'start';
        elements.push(
          `<text x="${tx}" y="${cursorY + 28 + tp.offsetY}" text-anchor="${tAnchor}" font-family="${fontStack}" font-size="26" font-weight="700" fill="${palette.primary}">${escapeXml(design.title || 'Actividad Educativa')}</text>`
        );
        cursorY += 36;
      }

      if (showSubtitle && design.subtitle.trim()) {
        const sp = placements.subtitle;
        const sx =
          (sp.align === 'center'
            ? margin + contentWidth / 2
            : sp.align === 'right'
              ? margin + contentWidth
              : margin) + sp.offsetX;
        const sAnchor =
          sp.align === 'center' ? 'middle' : sp.align === 'right' ? 'end' : 'start';
        elements.push(
          `<text x="${sx}" y="${cursorY + 14 + sp.offsetY}" text-anchor="${sAnchor}" font-family="${fontStack}" font-size="13" font-weight="500" fill="${palette.accent}">${escapeXml(design.subtitle)}</text>`
        );
        cursorY += 22;
      }

      if (design.showStudentFields) {
        cursorY += 10;
        elements.push(
          `<text x="${margin}" y="${cursorY + 14}" font-family="${fontStack}" font-size="12" fill="#475569">Nombre:</text>` +
            `<line x1="${margin + 56}" y1="${cursorY + 16}" x2="${margin + contentWidth * 0.62}" y2="${cursorY + 16}" stroke="#94A3B8" stroke-width="1" />` +
            `<text x="${margin + contentWidth * 0.66}" y="${cursorY + 14}" font-family="${fontStack}" font-size="12" fill="#475569">Fecha:</text>` +
            `<line x1="${margin + contentWidth * 0.66 + 44}" y1="${cursorY + 16}" x2="${margin + contentWidth}" y2="${cursorY + 16}" stroke="#94A3B8" stroke-width="1" />`
        );
        cursorY += 28;
      }

      if (showInstructions && design.instructions.trim()) {
        cursorY += 6;
        elements.push(
          `<rect x="${margin}" y="${cursorY}" width="${contentWidth}" height="40" rx="${radius}" fill="${palette.surfaceTint}" stroke="${palette.border}" stroke-width="1" />` +
            `<text x="${margin + 14}" y="${cursorY + 24}" font-family="${fontStack}" font-size="11.5" fill="#334155">${escapeXml(design.instructions.slice(0, 115))}</text>`
        );
        cursorY += 54;
      } else if (showTitle || (showSubtitle && design.subtitle.trim()) || design.showStudentFields) {
        cursorY += 14;
      }
    }

    if (block === 'puzzle') {
      const availH = isPortrait ? 500 : 390;
      const availW = contentWidth;

      if (data.type === 'wordsearch') {
        const shape = data.shape ?? 'square';
        const cell = Math.max(
          14,
          Math.min(
            Math.floor((Math.min(availW, availH) / data.size) * design.cellScale),
            42
          )
        );
        const gridW = cell * data.size;
        const startX = margin + (contentWidth - gridW) / 2;

        if (shape === 'square') {
          elements.push(
            `<rect x="${startX - 4}" y="${cursorY - 4}" width="${gridW + 8}" height="${gridW + 8}" rx="${radius}" fill="#FFFFFF" stroke="${palette.primary}" stroke-width="1.5" />`
          );
        }

        for (let r = 0; r < data.size; r++) {
          for (let c = 0; c < data.size; c++) {
            const isActive = data.activeMask?.[r]?.[c] ?? true;
            if (!isActive) continue;
            const x = startX + c * cell;
            const y = cursorY + r * cell;
            elements.push(
              `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="#FFFFFF" stroke="${shape === 'square' ? '#E2E8F0' : palette.border}" stroke-width="0.75" />`
            );
          }
        }

        if (design.showSolution) {
          data.placements.forEach((p, idx) => {
            const color = SVG_SOLUTION_COLORS[idx % SVG_SOLUTION_COLORS.length];
            const x1 = startX + (p.startCol + 0.5) * cell;
            const y1 = cursorY + (p.startRow + 0.5) * cell;
            const x2 = startX + (p.endCol + 0.5) * cell;
            const y2 = cursorY + (p.endRow + 0.5) * cell;
            const angle = Math.atan2(y2 - y1, x2 - x1);
            const arrowLen = cell * 0.22;
            const ax1 = x2 - arrowLen * Math.cos(angle - Math.PI / 6);
            const ay1 = y2 - arrowLen * Math.sin(angle - Math.PI / 6);
            const ax2 = x2 - arrowLen * Math.cos(angle + Math.PI / 6);
            const ay2 = y2 - arrowLen * Math.sin(angle + Math.PI / 6);

            elements.push(
              `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color.fill}" stroke-width="${cell * 0.72}" stroke-linecap="round" />` +
                `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color.stroke}" stroke-width="${Math.max(1, cell * 0.075)}" stroke-linecap="round" stroke-dasharray="${cell * 0.14} ${cell * 0.12}" />` +
                `<circle cx="${x1}" cy="${y1}" r="${Math.max(2, cell * 0.14)}" fill="${color.stroke}" />` +
                `<polyline points="${ax1},${ay1} ${x2},${y2} ${ax2},${ay2}" fill="none" stroke="${color.stroke}" stroke-width="${Math.max(1, cell * 0.085)}" stroke-linecap="round" stroke-linejoin="round" />`
            );
          });
        }

        for (let r = 0; r < data.size; r++) {
          for (let c = 0; c < data.size; c++) {
            const isActive = data.activeMask?.[r]?.[c] ?? true;
            if (!isActive) continue;
            const x = startX + c * cell;
            const y = cursorY + r * cell;
            const fontSize = Math.max(9, Math.round(cell * 0.46));
            elements.push(
              `<text x="${x + cell / 2}" y="${y + cell / 2 + fontSize * 0.34}" text-anchor="middle" font-family="${fontStack}" font-size="${fontSize}" font-weight="600" fill="#0F172A">${escapeXml(data.grid[r][c])}</text>`
            );
          }
        }
        cursorY += gridW + 24;
      } else if (data.type === 'crossword') {
        const maxDim = Math.max(data.rows, data.cols);
        const cell = Math.min(
          Math.floor((Math.min(availW, availH) / maxDim) * design.cellScale),
          40
        );
        const gridW = cell * data.cols;
        const gridH = cell * data.rows;
        const startX = margin + (contentWidth - gridW) / 2;

        for (let r = 0; r < data.rows; r++) {
          for (let c = 0; c < data.cols; c++) {
            const letter = data.grid[r][c];
            if (letter === null) continue;
            const x = startX + c * cell;
            const y = cursorY + r * cell;
            const num = data.numbers[r][c];
            elements.push(
              `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="${Math.min(radius, 3)}" fill="#FFFFFF" stroke="${palette.primary}" stroke-width="1.25" />`
            );
            if (num !== null) {
              elements.push(
                `<text x="${x + 3}" y="${y + 10}" font-family="${fontStack}" font-size="8.5" font-weight="700" fill="${palette.accent}">${num}</text>`
              );
            }
            if (design.showSolution) {
              elements.push(
                `<text x="${x + cell / 2}" y="${y + cell / 2 + 5}" text-anchor="middle" font-family="${fontStack}" font-size="${Math.round(cell * 0.48)}" font-weight="700" fill="${palette.primary}">${escapeXml(letter)}</text>`
              );
            }
          }
        }
        cursorY += gridH + 24;
      } else if (data.type === 'sudoku') {
        const cell = Math.min(
          Math.floor((Math.min(availW, availH) / data.size) * design.cellScale),
          54
        );
        const gridW = cell * data.size;
        const startX = margin + (contentWidth - gridW) / 2;

        for (let r = 0; r < data.size; r++) {
          for (let c = 0; c < data.size; c++) {
            const x = startX + c * cell;
            const y = cursorY + r * cell;
            const given = data.puzzle[r][c];
            const sol = data.solution[r][c];
            const val = given !== null ? given : design.showSolution ? sol : null;
            const isGiven = given !== null;

            elements.push(
              `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${isGiven ? palette.surfaceTint : '#FFFFFF'}" stroke="#CBD5E1" stroke-width="0.9" />`
            );
            if (val !== null) {
              elements.push(
                `<text x="${x + cell / 2}" y="${y + cell / 2 + 6}" text-anchor="middle" font-family="${fontStack}" font-size="${Math.round(cell * 0.45)}" font-weight="${isGiven ? '700' : '500'}" fill="${isGiven ? palette.primary : palette.accent}">${val}</text>`
              );
            }
          }
        }

        // Subgrid thick borders
        for (let r = 0; r <= data.size; r += data.boxRows) {
          const y = cursorY + r * cell;
          elements.push(
            `<line x1="${startX}" y1="${y}" x2="${startX + gridW}" y2="${y}" stroke="${palette.primary}" stroke-width="2" />`
          );
        }
        for (let c = 0; c <= data.size; c += data.boxCols) {
          const x = startX + c * cell;
          elements.push(
            `<line x1="${x}" y1="${cursorY}" x2="${x}" y2="${cursorY + gridW}" stroke="${palette.primary}" stroke-width="2" />`
          );
        }

        cursorY += gridW + 24;
      } else if (data.type === 'maze') {
        const maxDim = Math.max(data.rows, data.cols);
        const cell = Math.min(
          Math.floor((Math.min(availW, availH) / maxDim) * design.cellScale),
          34
        );
        const gridW = cell * data.cols;
        const gridH = cell * data.rows;
        const startX = margin + (contentWidth - gridW) / 2;

        if (design.showSolution && data.solutionPath.length > 1) {
          const pts = data.solutionPath
            .map((p) => `${startX + p.col * cell + cell / 2},${cursorY + p.row * cell + cell / 2}`)
            .join(' ');
          elements.push(
            `<polyline points="${pts}" fill="none" stroke="${palette.accent}" stroke-width="${Math.max(3, cell * 0.24)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.65" />`
          );
        }

        for (let r = 0; r < data.rows; r++) {
          for (let c = 0; c < data.cols; c++) {
            const x = startX + c * cell;
            const y = cursorY + r * cell;
            const w = data.cells[r][c].walls;
            if (w.top) {
              elements.push(`<line x1="${x}" y1="${y}" x2="${x + cell}" y2="${y}" stroke="${palette.primary}" stroke-width="2" stroke-linecap="square" />`);
            }
            if (w.right) {
              elements.push(`<line x1="${x + cell}" y1="${y}" x2="${x + cell}" y2="${y + cell}" stroke="${palette.primary}" stroke-width="2" stroke-linecap="square" />`);
            }
            if (w.bottom) {
              elements.push(`<line x1="${x}" y1="${y + cell}" x2="${x + cell}" y2="${y + cell}" stroke="${palette.primary}" stroke-width="2" stroke-linecap="square" />`);
            }
            if (w.left) {
              elements.push(`<line x1="${x}" y1="${y}" x2="${x}" y2="${y + cell}" stroke="${palette.primary}" stroke-width="2" stroke-linecap="square" />`);
            }
          }
        }

        cursorY += gridH + 24;
      }
    }

    if (block === 'clues' && design.showClues) {
      if (data.type === 'wordsearch') {
        const wbP = placements.wordBank;
        const cols = design.clueColumns;
        const maxChars = data.placements.reduce(
          (max, p) => Math.max(max, p.word.length),
          6
        );
        const itemColW = Math.min(
          Math.floor(contentWidth / cols),
          Math.max(120, maxChars * 8 + 32)
        );
        const actualCols = Math.min(cols, Math.max(1, data.placements.length));
        const blockW = Math.min(contentWidth, itemColW * actualCols);
        const baseBlockX =
          wbP.align === 'center'
            ? margin + (contentWidth - blockW) / 2
            : wbP.align === 'right'
              ? margin + contentWidth - blockW
              : margin;
        const blockX = baseBlockX + wbP.offsetX;
        let wbY = cursorY + wbP.offsetY;

        if (showWordBankTitle) {
          const titleX =
            wbP.align === 'center'
              ? blockX + blockW / 2
              : wbP.align === 'right'
                ? blockX + blockW
                : blockX;
          const titleAnchor =
            wbP.align === 'center' ? 'middle' : wbP.align === 'right' ? 'end' : 'start';
          elements.push(
            `<text x="${titleX}" y="${wbY + 14}" text-anchor="${titleAnchor}" font-family="${fontStack}" font-size="13" font-weight="700" fill="${palette.primary}">Banco de palabras (${data.placements.length})</text>`
          );
          wbY += 26;
          cursorY += 26;
        } else {
          wbY += 8;
          cursorY += 8;
        }

        data.placements.forEach((p, idx) => {
          const colIdx = idx % cols;
          const rowIdx = Math.floor(idx / cols);
          const x = blockX + colIdx * itemColW;
          const y = wbY + rowIdx * 20;
          elements.push(
            `<rect x="${x}" y="${y - 9}" width="9" height="9" rx="2" fill="none" stroke="${palette.border}" stroke-width="1.2" />` +
              `<text x="${x + 16}" y="${y}" font-family="${fontStack}" font-size="11.5" fill="#1E293B">${escapeXml(p.word)}</text>`
          );
        });
        cursorY += Math.ceil(data.placements.length / cols) * 20 + 18;
      } else if (data.type === 'crossword') {
        const across = data.clues.filter((c) => c.direction === 'across');
        const down = data.clues.filter((c) => c.direction === 'down');
        const halfW = (contentWidth - 24) / 2;

        elements.push(
          `<text x="${margin}" y="${cursorY + 14}" font-family="${fontStack}" font-size="12.5" font-weight="700" fill="${palette.primary}">Horizontales</text>` +
            `<text x="${margin + halfW + 24}" y="${cursorY + 14}" font-family="${fontStack}" font-size="12.5" font-weight="700" fill="${palette.primary}">Verticales</text>`
        );
        cursorY += 26;

        across.forEach((clue, idx) => {
          elements.push(
            `<text x="${margin}" y="${cursorY + idx * 18}" font-family="${fontStack}" font-size="10.5" fill="#334155">${clue.number}. ${escapeXml(clue.clue.slice(0, 56))}</text>`
          );
        });
        down.forEach((clue, idx) => {
          elements.push(
            `<text x="${margin + halfW + 24}" y="${cursorY + idx * 18}" font-family="${fontStack}" font-size="10.5" fill="#334155">${clue.number}. ${escapeXml(clue.clue.slice(0, 56))}</text>`
          );
        });
        cursorY += Math.max(across.length, down.length) * 18 + 18;
      }
    }

    if (block === 'footer') {
      const hasFooterText = showFooter && Boolean(design.footerNote.trim());
      if (hasFooterText || design.showSolution) {
        elements.push(
          `<line x1="${margin}" y1="${height - 54}" x2="${margin + contentWidth}" y2="${height - 54}" stroke="#E2E8F0" stroke-width="1" />` +
            (hasFooterText
              ? `<text x="${margin}" y="${height - 34}" font-family="${fontStack}" font-size="10.5" fill="#64748B">${escapeXml(design.footerNote)}</text>`
              : '') +
            (design.showSolution
              ? `<text x="${margin + contentWidth}" y="${height - 34}" text-anchor="end" font-family="${fontStack}" font-size="10.5" font-weight="600" fill="${palette.accent}">Solucionario</text>`
              : '')
        );
      }
    }
  }

  const bg = resolveBackground(design.background);
  const defs: string[] = [];
  const bgElements: string[] = [
    `<rect width="${width}" height="${height}" fill="#FFFFFF" />`,
  ];

  if (bg.mode === 'solid') {
    bgElements.push(
      `<rect width="${width}" height="${height}" fill="${escapeXml(bg.solidColor || '#FFFFFF')}" />`
    );
  } else if (bg.mode === 'gradient') {
    const colors = bg.gradientColors.length >= 2 ? bg.gradientColors : ['#EFF6FF', '#DBEAFE'];
    const coords =
      bg.gradientDirection === 'to-r'
        ? 'x1="0%" y1="0%" x2="100%" y2="0%"'
        : bg.gradientDirection === 'to-b'
          ? 'x1="0%" y1="0%" x2="0%" y2="100%"'
          : bg.gradientDirection === 'to-tr'
            ? 'x1="0%" y1="100%" x2="100%" y2="0%"'
            : 'x1="0%" y1="0%" x2="100%" y2="100%"';
    const stops = colors
      .map((c, idx) => {
        const offset = Math.round((idx / (colors.length - 1)) * 100);
        return `<stop offset="${offset}%" stop-color="${escapeXml(c)}" />`;
      })
      .join('');
    defs.push(`<linearGradient id="ps-bg-grad" ${coords}>${stops}</linearGradient>`);
    bgElements.push(`<rect width="${width}" height="${height}" fill="url(#ps-bg-grad)" />`);
  } else if (bg.mode === 'pattern') {
    const spacing = 28;
    const patStroke = escapeXml(bg.patternColor || '#94A3B8');
    const patOpacity = bg.patternIntensity;
    let patContent = '';
    if (bg.patternVariant === 'vertical') {
      patContent = `<line x1="0" y1="0" x2="0" y2="${spacing}" stroke="${patStroke}" stroke-width="1.5" stroke-opacity="${patOpacity}" />`;
    } else if (bg.patternVariant === 'horizontal') {
      patContent = `<line x1="0" y1="0" x2="${spacing}" y2="0" stroke="${patStroke}" stroke-width="1.5" stroke-opacity="${patOpacity}" />`;
    } else {
      patContent = `<path d="M ${spacing} 0 L 0 0 0 ${spacing}" fill="none" stroke="${patStroke}" stroke-width="1.2" stroke-opacity="${patOpacity}" />`;
    }
    defs.push(
      `<pattern id="ps-bg-pat" width="${spacing}" height="${spacing}" patternUnits="userSpaceOnUse">${patContent}</pattern>`
    );
    bgElements.push(`<rect width="${width}" height="${height}" fill="url(#ps-bg-pat)" />`);
  } else if (bg.mode === 'image' && bg.imageDataUrl) {
    const ratio = bg.imageFit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
    bgElements.push(
      `<image href="${escapeXml(bg.imageDataUrl)}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="${ratio}" opacity="${bg.imageOpacity}" />`
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  ${defs.length > 0 ? `<defs>${defs.join('')}</defs>` : ''}
  ${bgElements.join('\n  ')}
  ${elements.join('\n  ')}
</svg>`;
}

export function downloadSvg(data: PuzzleData, design: DesignConfig, filenameBase: string): void {
  const svg = buildWorksheetSvg(data, design);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadPng(
  data: PuzzleData,
  design: DesignConfig,
  filenameBase: string
): Promise<void> {
  const svg = buildWorksheetSvg(data, design);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  const isPortrait = design.orientation === 'portrait';
  const scale = 2.5;
  const width = (isPortrait ? 794 : 1123) * scale;
  const height = (isPortrait ? 1123 : 794) * scale;

  await new Promise<void>((resolve, reject) => {
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) {
            const pngUrl = URL.createObjectURL(pngBlob);
            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `${filenameBase}.png`;
            a.click();
            URL.revokeObjectURL(pngUrl);
          }
          resolve();
        }, 'image/png');
      } else {
        resolve();
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export function downloadJson(payload: unknown, filenameBase: string): void {
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filenameBase}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
