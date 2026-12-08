import { createContext, useContext, useEffect, useState } from 'react';
import { createApiClient } from './restClient.js';
const CatalogContext = createContext(null);
export function CatalogProvider({ children }) {
  const [get] = useState(() => createApiClient(new URL(import.meta.env.BASE_URL, window.location.href)));
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ workouts: [], loading: true, error: null });
  useEffect(() => {
    let active = true;
    setState(current => ({ ...current, loading: true, error: null }));
    get('api/workouts', { refresh: attempt > 0 }).then(
      workouts => { if (active) setState({ workouts, loading: false, error: null }); },
      error => { if (active) setState({ workouts: [], loading: false, error }); },
    );
    return () => { active = false; };
  }, [attempt, get]);
  return <CatalogContext.Provider value={{ ...state, retry: () => setAttempt(value => value + 1) }}>{children}</CatalogContext.Provider>;
}
export function useCatalog() { return useContext(CatalogContext); }
