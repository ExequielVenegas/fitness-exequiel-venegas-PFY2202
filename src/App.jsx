import { useEffect } from 'react';
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import Workouts from './pages/Workouts';
import WorkoutDetail from './pages/WorkoutDetail';
import Plan from './pages/Plan';
import { usePlan } from './plan/PlanContext';
function Layout() {
  const { pathname } = useLocation();
  const { entries, message, storageError } = usePlan();
  useEffect(() => { document.title = `${pathname === '/' ? 'Entrenamientos' : pathname === '/mi-plan' ? 'Mi plan' : pathname.startsWith('/entrenamientos/') ? 'Detalle del entrenamiento' : 'Página no encontrada'} | Activa`; window.scrollTo(0, 0); }, [pathname]);
  return <><a className="skip-link" href="#contenido" onClick={event => { event.preventDefault(); document.getElementById('contenido').focus(); }}>Saltar al contenido</a><header className="header"><Link className="brand" to="/" aria-label="Activa, ir al inicio"><span className="brand-icon" aria-hidden="true">a</span><span>activa<small>ENTRENAMIENTO A TU RITMO</small></span></Link><nav aria-label="Navegación principal"><NavLink to="/" end>Entrenamientos</NavLink><NavLink to="/mi-plan">Mi plan ({entries.length})</NavLink></nav></header><main id="contenido" tabIndex={-1}><p className="demo-notice">Catálogo de demostración. Las rutinas y las calorías son datos simulados; el plan se guarda en este navegador.</p><p className="message" role="status" aria-live="polite">{message}</p>{storageError && <p role="alert" className="storage-warning">No pudimos guardar el plan en este navegador. Tus cambios se mantienen mientras navegas, pero podrían perderse al recargar.</p>}<Routes><Route path="/" element={<Workouts />} /><Route path="/entrenamientos/:workoutId" element={<WorkoutDetail />} /><Route path="/mi-plan" element={<Plan />} /><Route path="*" element={<section className="empty-state"><h1>Esta página no existe</h1><Link className="button" to="/">Ver entrenamientos</Link></section>} /></Routes></main><footer><span>Activa</span><span>Organiza tu rutina, registra tu progreso.</span></footer></>;
}
export default function App() { return <HashRouter><Layout /></HashRouter>; }
