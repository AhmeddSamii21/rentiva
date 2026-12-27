const KEY = 'rentiva-compare';
export const COMPARE_EVENT = 'rentiva-compare-changed';
export const MAX_COMPARE = 3;

export function loadCompareIds(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as string[]).slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
}

export function saveCompareIds(ids: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX_COMPARE)));
  } catch {
    /* التخزين المحلي غير متاح */
  }
  window.dispatchEvent(new Event(COMPARE_EVENT));
}

export function toggleCompareId(id: string): { ids: string[]; result: 'added' | 'removed' | 'full' } {
  const ids = loadCompareIds();
  if (ids.includes(id)) {
    const next = ids.filter((x) => x !== id);
    saveCompareIds(next);
    return { ids: next, result: 'removed' };
  }
  if (ids.length >= MAX_COMPARE) {
    return { ids, result: 'full' };
  }
  const next = [...ids, id];
  saveCompareIds(next);
  return { ids: next, result: 'added' };
}
