export const storageKey = 'activa-plan-v1';
export function readPlan() {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(value)) return [];
    const ids = new Set();
    return value.filter(item => {
      if (!item || typeof item.id !== 'string' || !item.id || typeof item.completed !== 'boolean' || ids.has(item.id)) return false;
      ids.add(item.id);
      return true;
    }).map(({ id, completed }) => ({ id, completed }));
  } catch { return []; }
}
export function savePlan(entries) {
  try { localStorage.setItem(storageKey, JSON.stringify(entries)); return true; }
  catch { return false; }
}
