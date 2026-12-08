import { createContext, useContext, useEffect, useState } from 'react';
import { readPlan, savePlan } from './storage.js';
const PlanContext = createContext(null);
export function PlanProvider({ children }) {
  const [entries, setEntries] = useState(readPlan);
  const [storageError, setStorageError] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { setStorageError(!savePlan(entries)); }, [entries]);
  function add(id) {
    setEntries(current => current.some(entry => entry.id === id) ? current : [...current, { id, completed: false }]);
    setMessage('Entrenamiento agregado a tu plan.');
  }
  function toggle(id) {
    setEntries(current => current.map(entry => entry.id === id ? { ...entry, completed: !entry.completed } : entry));
    setMessage('Progreso actualizado.');
  }
  function remove(id) {
    setEntries(current => current.filter(entry => entry.id !== id));
    setMessage('Entrenamiento eliminado de tu plan.');
  }
  return <PlanContext.Provider value={{ entries, add, toggle, remove, message, storageError }}>{children}</PlanContext.Provider>;
}
export function usePlan() { return useContext(PlanContext); }
