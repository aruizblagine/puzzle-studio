import type { WordSearchShape } from '../types/puzzle';

type Segment = [number, number, number, number]; // x1, y1, x2, y2 in [0..1]
interface ArcSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  startDeg: number;
  endDeg: number;
}

interface LetterGeometry {
  segments?: Segment[];
  arcs?: ArcSpec[];
}

function distToSegment(px: number, py: number, [x1, y1, x2, y2]: Segment): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(px - projX, py - projY);
}

function distToArc(px: number, py: number, arc: ArcSpec): number {
  let minD = Infinity;
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const deg = arc.startDeg + ((arc.endDeg - arc.startDeg) * i) / steps;
    const rad = (deg * Math.PI) / 180;
    const ax = arc.cx + arc.rx * Math.cos(rad);
    const ay = arc.cy + arc.ry * Math.sin(rad);
    const d = Math.hypot(px - ax, py - ay);
    if (d < minD) minD = d;
  }
  return minD;
}

// Normalized [0..1] x [0..1] uppercase A-Z geometric stroke definitions
const LETTER_GEOMETRIES: Record<string, LetterGeometry> = {
  A: {
    segments: [
      [0.5, 0.08, 0.14, 0.92],
      [0.5, 0.08, 0.86, 0.92],
      [0.26, 0.62, 0.74, 0.62],
    ],
  },
  B: {
    segments: [
      [0.2, 0.08, 0.2, 0.92],
      [0.2, 0.08, 0.56, 0.08],
      [0.2, 0.48, 0.58, 0.48],
      [0.2, 0.92, 0.6, 0.92],
    ],
    arcs: [
      { cx: 0.56, cy: 0.28, rx: 0.24, ry: 0.2, startDeg: -90, endDeg: 90 },
      { cx: 0.6, cy: 0.7, rx: 0.26, ry: 0.22, startDeg: -90, endDeg: 90 },
    ],
  },
  C: {
    arcs: [{ cx: 0.56, cy: 0.5, rx: 0.36, ry: 0.41, startDeg: 45, endDeg: 315 }],
  },
  D: {
    segments: [
      [0.18, 0.08, 0.18, 0.92],
      [0.18, 0.08, 0.48, 0.08],
      [0.18, 0.92, 0.48, 0.92],
    ],
    arcs: [{ cx: 0.48, cy: 0.5, rx: 0.36, ry: 0.42, startDeg: -90, endDeg: 90 }],
  },
  E: {
    segments: [
      [0.22, 0.08, 0.22, 0.92],
      [0.22, 0.08, 0.82, 0.08],
      [0.22, 0.5, 0.72, 0.5],
      [0.22, 0.92, 0.82, 0.92],
    ],
  },
  F: {
    segments: [
      [0.22, 0.08, 0.22, 0.92],
      [0.22, 0.08, 0.82, 0.08],
      [0.22, 0.5, 0.72, 0.5],
    ],
  },
  G: {
    arcs: [{ cx: 0.54, cy: 0.5, rx: 0.36, ry: 0.41, startDeg: 35, endDeg: 318 }],
    segments: [
      [0.54, 0.54, 0.86, 0.54],
      [0.86, 0.54, 0.86, 0.82],
    ],
  },
  H: {
    segments: [
      [0.2, 0.08, 0.2, 0.92],
      [0.8, 0.08, 0.8, 0.92],
      [0.2, 0.5, 0.8, 0.5],
    ],
  },
  I: {
    segments: [
      [0.26, 0.08, 0.74, 0.08],
      [0.5, 0.08, 0.5, 0.92],
      [0.26, 0.92, 0.74, 0.92],
    ],
  },
  J: {
    segments: [
      [0.32, 0.08, 0.76, 0.08],
      [0.7, 0.08, 0.7, 0.68],
    ],
    arcs: [{ cx: 0.45, cy: 0.68, rx: 0.25, ry: 0.24, startDeg: 0, endDeg: 175 }],
  },
  K: {
    segments: [
      [0.2, 0.08, 0.2, 0.92],
      [0.8, 0.08, 0.24, 0.52],
      [0.34, 0.45, 0.82, 0.92],
    ],
  },
  L: {
    segments: [
      [0.22, 0.08, 0.22, 0.92],
      [0.22, 0.92, 0.82, 0.92],
    ],
  },
  M: {
    segments: [
      [0.14, 0.92, 0.14, 0.08],
      [0.14, 0.08, 0.5, 0.62],
      [0.5, 0.62, 0.86, 0.08],
      [0.86, 0.08, 0.86, 0.92],
    ],
  },
  N: {
    segments: [
      [0.18, 0.92, 0.18, 0.08],
      [0.18, 0.08, 0.82, 0.92],
      [0.82, 0.92, 0.82, 0.08],
    ],
  },
  O: {
    arcs: [{ cx: 0.5, cy: 0.5, rx: 0.36, ry: 0.41, startDeg: 0, endDeg: 360 }],
  },
  P: {
    segments: [
      [0.2, 0.08, 0.2, 0.92],
      [0.2, 0.08, 0.58, 0.08],
      [0.2, 0.54, 0.58, 0.54],
    ],
    arcs: [{ cx: 0.58, cy: 0.31, rx: 0.24, ry: 0.23, startDeg: -90, endDeg: 90 }],
  },
  Q: {
    arcs: [{ cx: 0.48, cy: 0.47, rx: 0.34, ry: 0.38, startDeg: 0, endDeg: 360 }],
    segments: [[0.56, 0.62, 0.88, 0.92]],
  },
  R: {
    segments: [
      [0.2, 0.08, 0.2, 0.92],
      [0.2, 0.08, 0.56, 0.08],
      [0.2, 0.52, 0.56, 0.52],
      [0.5, 0.52, 0.82, 0.92],
    ],
    arcs: [{ cx: 0.56, cy: 0.3, rx: 0.24, ry: 0.22, startDeg: -90, endDeg: 90 }],
  },
  S: {
    arcs: [
      { cx: 0.5, cy: 0.29, rx: 0.28, ry: 0.2, startDeg: 120, endDeg: 345 },
      { cx: 0.5, cy: 0.71, rx: 0.29, ry: 0.2, startDeg: -60, endDeg: 165 },
    ],
    segments: [[0.34, 0.45, 0.66, 0.55]],
  },
  T: {
    segments: [
      [0.12, 0.09, 0.88, 0.09],
      [0.5, 0.09, 0.5, 0.92],
    ],
  },
  U: {
    segments: [
      [0.2, 0.08, 0.2, 0.62],
      [0.8, 0.08, 0.8, 0.62],
    ],
    arcs: [{ cx: 0.5, cy: 0.62, rx: 0.3, ry: 0.29, startDeg: 0, endDeg: 180 }],
  },
  V: {
    segments: [
      [0.14, 0.08, 0.5, 0.92],
      [0.86, 0.08, 0.5, 0.92],
    ],
  },
  W: {
    segments: [
      [0.1, 0.08, 0.3, 0.92],
      [0.3, 0.92, 0.5, 0.4],
      [0.5, 0.4, 0.7, 0.92],
      [0.7, 0.92, 0.9, 0.08],
    ],
  },
  X: {
    segments: [
      [0.15, 0.08, 0.85, 0.92],
      [0.85, 0.08, 0.15, 0.92],
    ],
  },
  Y: {
    segments: [
      [0.15, 0.08, 0.5, 0.52],
      [0.85, 0.08, 0.5, 0.52],
      [0.5, 0.52, 0.5, 0.92],
    ],
  },
  Z: {
    segments: [
      [0.16, 0.09, 0.84, 0.09],
      [0.84, 0.09, 0.16, 0.91],
      [0.16, 0.91, 0.84, 0.91],
    ],
  },
};

export const ALPHABET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function buildShapeMask(
  size: number,
  shape: WordSearchShape,
  letter: string = 'A'
): boolean[][] {
  if (shape === 'square') {
    return Array.from({ length: size }, () => Array.from({ length: size }, () => true));
  }

  if (shape === 'circle') {
    const center = (size - 1) / 2;
    const radius = size / 2 - 0.15;
    return Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => Math.hypot(r - center, c - center) <= radius)
    );
  }

  const normalizedLetter = (letter || 'A').toUpperCase();
  const geom = LETTER_GEOMETRIES[normalizedLetter] ?? LETTER_GEOMETRIES.A;
  const strokeRadius = size <= 12 ? 0.155 : size <= 18 ? 0.14 : 0.128;

  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      const px = (c + 0.5) / size;
      const py = (r + 0.5) / size;

      let minD = Infinity;
      if (geom.segments) {
        for (const seg of geom.segments) {
          minD = Math.min(minD, distToSegment(px, py, seg));
        }
      }
      if (geom.arcs) {
        for (const arc of geom.arcs) {
          minD = Math.min(minD, distToArc(px, py, arc));
        }
      }
      return minD <= strokeRadius;
    })
  );
}
