const LETTERS = ['A', 'B', 'C', 'D'] as const;

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface ShuffledOptionsResult {
  options: string[];
  correctIdx: number;
  optionAnalysis?: string[];
}

export function shuffleOptionsAndRemap(
  options: readonly string[],
  correctIdx: number,
  optionAnalysis?: readonly string[]
): ShuffledOptionsResult {
  const indices = shuffleArray(options.map((_, i) => i));
  const newOptions = indices.map((origIdx) => options[origIdx]);
  const newCorrectIdx = indices.indexOf(correctIdx);

  let newAnalysis: string[] | undefined;
  if (optionAnalysis && optionAnalysis.length === options.length) {
    newAnalysis = indices.map((origIdx, newPos) => {
      const raw = optionAnalysis[origIdx] || '';
      const stripped = raw.replace(/^[A-D]\s*[:.)-]\s*/i, '');
      const label = LETTERS[newPos] ?? String.fromCharCode(65 + newPos);
      return `${label}: ${stripped}`;
    });
  }

  return {
    options: newOptions,
    correctIdx: newCorrectIdx,
    optionAnalysis: newAnalysis,
  };
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m === 0) return `${s} সে`;
  return `${m} মি ${String(s).padStart(2, '0')} সে`;
}
