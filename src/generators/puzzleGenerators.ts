import type {
  CrosswordClue,
  CrosswordData,
  MazeCell,
  MazeData,
  SudokuData,
  WordSearchData,
  WordSearchPlacement,
  WordSearchShape,
} from '../types/puzzle';
import { buildShapeMask } from './shapeMasks';

const SPANISH_FILL_ALPHABET = 'AAAAAAAAEEEEEEEIIIIIOOOOOOUUUBCCDDFFGGHHJLLMMNNPPRRSSSSTTVYZ';

function normalizeWord(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-ZÑ]/g, '');
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateWordSearch(
  rawWords: string[],
  requestedSize: number,
  allowDiagonal: boolean,
  allowReverse: boolean,
  shape: WordSearchShape = 'square',
  shapeLetter: string = 'A'
): WordSearchData {
  const cleaned = Array.from(
    new Set(
      rawWords
        .map(normalizeWord)
        .filter((w) => w.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  const size = Math.max(8, Math.min(30, requestedSize));
  const normalizedLetter = (shapeLetter || 'A').toUpperCase().replace(/[^A-Z]/g, '') || 'A';
  const activeMask = buildShapeMask(size, shape, normalizedLetter);

  const baseDirs: [number, number][] = [
    [0, 1],
    [1, 0],
  ];
  if (allowDiagonal) {
    baseDirs.push([1, 1], [-1, 1]);
  }
  const directions: [number, number][] = [...baseDirs];
  if (allowReverse) {
    for (const [dr, dc] of baseDirs) {
      directions.push([-dr, -dc]);
    }
  }

  const runAttempt = (attemptIdx: number) => {
    const grid: string[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => '')
    );
    const placements: WordSearchPlacement[] = [];
    const unplacedWords: string[] = [];

    // Keep longest words early with slight randomization on retries
    const orderedWords =
      attemptIdx === 0
        ? cleaned
        : [...cleaned].sort(
            (a, b) => b.length - a.length + (Math.random() - 0.5) * 3
          );

    for (const word of orderedWords) {
      let placed = false;
      const candidateStarts: {
        r: number;
        c: number;
        dr: number;
        dc: number;
        score: number;
      }[] = [];

      for (const [dr, dc] of directions) {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            const endR = r + dr * (word.length - 1);
            const endC = c + dc * (word.length - 1);
            if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;

            let valid = true;
            let overlaps = 0;
            for (let i = 0; i < word.length; i++) {
              const nr = r + dr * i;
              const nc = c + dc * i;
              if (!activeMask[nr][nc]) {
                valid = false;
                break;
              }
              const cell = grid[nr][nc];
              if (cell !== '' && cell !== word[i]) {
                valid = false;
                break;
              }
              if (cell === word[i]) overlaps++;
            }
            if (valid) {
              candidateStarts.push({ r, c, dr, dc, score: overlaps });
            }
          }
        }
      }

      if (candidateStarts.length > 0) {
        // Mix intersection preference with exploration on later attempts
        const shuffled = shuffleArray(candidateStarts);
        let chosen = shuffled[0];
        if (attemptIdx % 3 !== 2) {
          shuffled.sort((a, b) => b.score - a.score);
          const topPool = shuffled.filter((item) => item.score === shuffled[0].score);
          chosen = topPool[Math.floor(Math.random() * topPool.length)];
        }
        for (let i = 0; i < word.length; i++) {
          grid[chosen.r + chosen.dr * i][chosen.c + chosen.dc * i] = word[i];
        }
        placements.push({
          word,
          startRow: chosen.r,
          startCol: chosen.c,
          endRow: chosen.r + chosen.dr * (word.length - 1),
          endCol: chosen.c + chosen.dc * (word.length - 1),
          dRow: chosen.dr,
          dCol: chosen.dc,
        });
        placed = true;
      }

      if (!placed) {
        unplacedWords.push(word);
      }
    }

    return { grid, placements, unplacedWords };
  };

  let bestResult = runAttempt(0);
  for (let attempt = 1; attempt < 24 && bestResult.unplacedWords.length > 0; attempt++) {
    const candidate = runAttempt(attempt);
    if (candidate.unplacedWords.length < bestResult.unplacedWords.length) {
      bestResult = candidate;
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (activeMask[r][c] && bestResult.grid[r][c] === '') {
        bestResult.grid[r][c] =
          SPANISH_FILL_ALPHABET[Math.floor(Math.random() * SPANISH_FILL_ALPHABET.length)];
      }
    }
  }

  return {
    type: 'wordsearch',
    size,
    shape,
    shapeLetter: shape === 'letter' ? normalizedLetter : undefined,
    activeMask,
    grid: bestResult.grid,
    placements: bestResult.placements.sort((a, b) => a.word.localeCompare(b.word)),
    unplacedWords: bestResult.unplacedWords,
  };
}

export function generateCrossword(
  rawEntries: { word: string; clue: string }[]
): CrosswordData {
  const entries = rawEntries
    .map((e) => ({
      word: normalizeWord(e.word),
      clue: e.clue.trim() || `Define: ${e.word.trim()}`,
    }))
    .filter((e) => e.word.length >= 2);

  const uniqueMap = new Map<string, { word: string; clue: string }>();
  for (const e of entries) {
    if (!uniqueMap.has(e.word)) uniqueMap.set(e.word, e);
  }
  const sorted = Array.from(uniqueMap.values()).sort((a, b) => b.word.length - a.word.length);

  if (sorted.length === 0) {
    return {
      type: 'crossword',
      rows: 7,
      cols: 7,
      grid: Array.from({ length: 7 }, () => Array(7).fill(null)),
      numbers: Array.from({ length: 7 }, () => Array(7).fill(null)),
      clues: [],
      unplacedWords: [],
    };
  }

  const BOARD = 31;
  const board: (string | null)[][] = Array.from({ length: BOARD }, () =>
    Array(BOARD).fill(null)
  );

  interface PlacedWord {
    word: string;
    clue: string;
    row: number;
    col: number;
    direction: 'across' | 'down';
  }

  const placed: PlacedWord[] = [];
  const unplacedWords: string[] = [];

  const canPlace = (
    word: string,
    row: number,
    col: number,
    dir: 'across' | 'down'
  ): { ok: boolean; intersections: number } => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;

    if (
      row < 0 ||
      col < 0 ||
      row + dr * (word.length - 1) >= BOARD ||
      col + dc * (word.length - 1) >= BOARD
    ) {
      return { ok: false, intersections: 0 };
    }

    // Check cell right before start and right after end
    const beforeR = row - dr;
    const beforeC = col - dc;
    if (beforeR >= 0 && beforeC >= 0 && board[beforeR][beforeC] !== null) {
      return { ok: false, intersections: 0 };
    }
    const afterR = row + dr * word.length;
    const afterC = col + dc * word.length;
    if (afterR < BOARD && afterC < BOARD && board[afterR][afterC] !== null) {
      return { ok: false, intersections: 0 };
    }

    let intersections = 0;

    for (let i = 0; i < word.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const existing = board[r][c];

      if (existing !== null) {
        if (existing !== word[i]) {
          return { ok: false, intersections: 0 };
        }
        // Prevent overlapping two words in the exact same orientation
        const prevR = r - dr;
        const prevC = c - dc;
        const nextR = r + dr;
        const nextC = c + dc;
        const hasParallelBefore =
          prevR >= 0 && prevC >= 0 && board[prevR][prevC] !== null && i === 0;
        const hasParallelAfter =
          nextR < BOARD && nextC < BOARD && board[nextR][nextC] !== null && i === word.length - 1;
        if (hasParallelBefore || hasParallelAfter) {
          return { ok: false, intersections: 0 };
        }
        intersections++;
      } else {
        // Side neighbors must be empty if this cell wasn't already occupied
        if (dir === 'across') {
          if (r - 1 >= 0 && board[r - 1][c] !== null) return { ok: false, intersections: 0 };
          if (r + 1 < BOARD && board[r + 1][c] !== null) return { ok: false, intersections: 0 };
        } else {
          if (c - 1 >= 0 && board[r][c - 1] !== null) return { ok: false, intersections: 0 };
          if (c + 1 < BOARD && board[r][c + 1] !== null) return { ok: false, intersections: 0 };
        }
      }
    }

    return { ok: intersections > 0 || placed.length === 0, intersections };
  };

  const commitPlace = (entry: { word: string; clue: string }, row: number, col: number, dir: 'across' | 'down') => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < entry.word.length; i++) {
      board[row + dr * i][col + dc * i] = entry.word[i];
    }
    placed.push({ word: entry.word, clue: entry.clue, row, col, direction: dir });
  };

  // Place first word centered
  const first = sorted[0];
  const startR = Math.floor(BOARD / 2);
  const startC = Math.max(0, Math.floor((BOARD - first.word.length) / 2));
  commitPlace(first, startR, startC, 'across');

  // Multiple passes so words that failed early might intersect later words
  let pending = sorted.slice(1);
  for (let pass = 0; pass < 3 && pending.length > 0; pass++) {
    const nextPending: typeof pending = [];

    for (const entry of pending) {
      let best: { row: number; col: number; dir: 'across' | 'down'; score: number } | null = null;

      for (const existing of placed) {
        const candidateDir: 'across' | 'down' = existing.direction === 'across' ? 'down' : 'across';
        for (let ei = 0; ei < existing.word.length; ei++) {
          for (let wi = 0; wi < entry.word.length; wi++) {
            if (existing.word[ei] !== entry.word[wi]) continue;

            const er = existing.row + (existing.direction === 'down' ? ei : 0);
            const ec = existing.col + (existing.direction === 'across' ? ei : 0);
            const row = candidateDir === 'down' ? er - wi : er;
            const col = candidateDir === 'across' ? ec - wi : ec;

            const check = canPlace(entry.word, row, col, candidateDir);
            if (check.ok) {
              const centerDist = Math.abs(row - BOARD / 2) + Math.abs(col - BOARD / 2);
              const score = check.intersections * 100 - centerDist;
              if (!best || score > best.score) {
                best = { row, col, dir: candidateDir, score };
              }
            }
          }
        }
      }

      if (best) {
        commitPlace(entry, best.row, best.col, best.dir);
      } else {
        nextPending.push(entry);
      }
    }

    pending = nextPending;
  }

  for (const rem of pending) {
    unplacedWords.push(rem.word);
  }

  // Compute tight bounding box with 1-cell padding? No padding needed, clean tight grid
  let minR = BOARD;
  let maxR = 0;
  let minC = BOARD;
  let maxC = 0;
  for (let r = 0; r < BOARD; r++) {
    for (let c = 0; c < BOARD; c++) {
      if (board[r][c] !== null) {
        minR = Math.min(minR, r);
        maxR = Math.max(maxR, r);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }

  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const trimmedGrid: (string | null)[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => board[minR + r][minC + c])
  );
  const numbers: (number | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  );

  const shifted = placed.map((p) => ({
    ...p,
    row: p.row - minR,
    col: p.col - minC,
  }));

  // Number cells in reading order
  const startCoordMap = new Map<string, number>();
  let currentNum = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const startsHere = shifted.some((p) => p.row === r && p.col === c);
      if (startsHere) {
        numbers[r][c] = currentNum;
        startCoordMap.set(`${r},${c}`, currentNum);
        currentNum++;
      }
    }
  }

  const clues: CrosswordClue[] = shifted
    .map((p) => ({
      number: startCoordMap.get(`${p.row},${p.col}`) || 1,
      direction: p.direction,
      word: p.word,
      clue: p.clue,
      row: p.row,
      col: p.col,
    }))
    .sort((a, b) => a.number - b.number || a.direction.localeCompare(b.direction));

  return {
    type: 'crossword',
    rows,
    cols,
    grid: trimmedGrid,
    numbers,
    clues,
    unplacedWords,
  };
}

export function generateSudoku(
  size: 4 | 6 | 9,
  difficulty: 'easy' | 'medium' | 'hard'
): SudokuData {
  const boxRows = size === 4 ? 2 : size === 6 ? 2 : 3;
  const boxCols = size === 4 ? 2 : size === 6 ? 3 : 3;

  const board: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  const digits = Array.from({ length: size }, (_, i) => i + 1);

  const isValid = (b: number[][], row: number, col: number, val: number): boolean => {
    for (let i = 0; i < size; i++) {
      if (b[row][i] === val || b[i][col] === val) return false;
    }
    const startR = Math.floor(row / boxRows) * boxRows;
    const startC = Math.floor(col / boxCols) * boxCols;
    for (let r = startR; r < startR + boxRows; r++) {
      for (let c = startC; c < startC + boxCols; c++) {
        if (b[r][c] === val) return false;
      }
    }
    return true;
  };

  const solve = (cellIndex: number): boolean => {
    if (cellIndex === size * size) return true;
    const row = Math.floor(cellIndex / size);
    const col = cellIndex % size;

    const candidates = shuffleArray(digits);
    for (const val of candidates) {
      if (isValid(board, row, col, val)) {
        board[row][col] = val;
        if (solve(cellIndex + 1)) return true;
        board[row][col] = 0;
      }
    }
    return false;
  };

  solve(0);

  const solution = board.map((row) => [...row]);
  const puzzle: (number | null)[][] = board.map((row) => [...row]);

  const totalCells = size * size;
  const removalRatio =
    difficulty === 'easy' ? 0.42 : difficulty === 'medium' ? 0.56 : 0.68;
  const cellsToRemove = Math.floor(totalCells * removalRatio);

  const allCoords = shuffleArray(
    Array.from({ length: totalCells }, (_, idx) => ({
      r: Math.floor(idx / size),
      c: idx % size,
    }))
  );

  for (let i = 0; i < cellsToRemove && i < allCoords.length; i++) {
    puzzle[allCoords[i].r][allCoords[i].c] = null;
  }

  return {
    type: 'sudoku',
    size,
    boxRows,
    boxCols,
    difficulty,
    puzzle,
    solution,
  };
}

export function generateMaze(requestedCols: number, requestedRows: number): MazeData {
  const cols = Math.max(6, Math.min(24, requestedCols));
  const rows = Math.max(6, Math.min(24, requestedRows));

  const cells: MazeCell[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      row: r,
      col: c,
      walls: { top: true, right: true, bottom: true, left: true },
    }))
  );

  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const stack: { r: number; c: number }[] = [{ r: 0, c: 0 }];
  visited[0][0] = true;

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors: { r: number; c: number; dir: 'top' | 'right' | 'bottom' | 'left' }[] = [];

    if (current.r > 0 && !visited[current.r - 1][current.c]) {
      neighbors.push({ r: current.r - 1, c: current.c, dir: 'top' });
    }
    if (current.c < cols - 1 && !visited[current.r][current.c + 1]) {
      neighbors.push({ r: current.r, c: current.c + 1, dir: 'right' });
    }
    if (current.r < rows - 1 && !visited[current.r + 1][current.c]) {
      neighbors.push({ r: current.r + 1, c: current.c, dir: 'bottom' });
    }
    if (current.c > 0 && !visited[current.r][current.c - 1]) {
      neighbors.push({ r: current.r, c: current.c - 1, dir: 'left' });
    }

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      if (next.dir === 'top') {
        cells[current.r][current.c].walls.top = false;
        cells[next.r][next.c].walls.bottom = false;
      } else if (next.dir === 'right') {
        cells[current.r][current.c].walls.right = false;
        cells[next.r][next.c].walls.left = false;
      } else if (next.dir === 'bottom') {
        cells[current.r][current.c].walls.bottom = false;
        cells[next.r][next.c].walls.top = false;
      } else {
        cells[current.r][current.c].walls.left = false;
        cells[next.r][next.c].walls.right = false;
      }
      visited[next.r][next.c] = true;
      stack.push({ r: next.r, c: next.c });
    }
  }

  // Open entrance (top-left) and exit (bottom-right)
  cells[0][0].walls.left = false;
  cells[rows - 1][cols - 1].walls.right = false;

  // BFS shortest path from (0,0) to (rows-1, cols-1)
  const queue: { r: number; c: number }[] = [{ r: 0, c: 0 }];
  const parent = new Map<string, string | null>();
  parent.set('0,0', null);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.r === rows - 1 && curr.c === cols - 1) break;
    const cell = cells[curr.r][curr.c];
    const moves: { r: number; c: number; open: boolean }[] = [
      { r: curr.r - 1, c: curr.c, open: !cell.walls.top },
      { r: curr.r, c: curr.c + 1, open: !cell.walls.right },
      { r: curr.r + 1, c: curr.c, open: !cell.walls.bottom },
      { r: curr.r, c: curr.c - 1, open: !cell.walls.left },
    ];
    for (const m of moves) {
      if (!m.open || m.r < 0 || m.r >= rows || m.c < 0 || m.c >= cols) continue;
      const key = `${m.r},${m.c}`;
      if (!parent.has(key)) {
        parent.set(key, `${curr.r},${curr.c}`);
        queue.push({ r: m.r, c: m.c });
      }
    }
  }

  const solutionPath: { row: number; col: number }[] = [];
  let cursor: string | null = `${rows - 1},${cols - 1}`;
  while (cursor) {
    const [r, c] = cursor.split(',').map(Number);
    solutionPath.unshift({ row: r, col: c });
    cursor = parent.get(cursor) ?? null;
  }

  return {
    type: 'maze',
    rows,
    cols,
    cells,
    solutionPath,
  };
}
