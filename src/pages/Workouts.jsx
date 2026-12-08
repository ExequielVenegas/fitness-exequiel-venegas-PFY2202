import { useState } from 'react';
import { useCatalog } from '../api/CatalogContext';
import RequestState from '../components/RequestState';
import WorkoutCard from '../components/WorkoutCard';
export default function Workouts() {
  const { workouts, loading, error, retry } = useCatalog();
  const [category, setCategory] = useState('Todas');
  const filtered = workouts.filter(workout => category === 'Todas' || workout.category === category);
  return <><section className="intro"><p className="eyebrow">ACTIVA TU RUTINA</p><h1>Tu próximo entrenamiento,<br />a tu ritmo.</h1><p>Explora las sesiones, conoce sus ejercicios y organiza tu plan personal.</p></section><section aria-labelledby="catalog-title"><div className="section-heading"><h2 id="catalog-title">Entrenamientos</h2><label className="filter">Categoría<select value={category} onChange={event => setCategory(event.target.value)}><option>Todas</option>{[...new Set(workouts.map(workout => workout.category))].map(item => <option key={item}>{item}</option>)}</select></label></div><RequestState loading={loading} error={error?.message} retry={retry} />{!loading && !error && (filtered.length ? <div className="workout-grid">{filtered.map(workout => <WorkoutCard key={workout.id} workout={workout} />)}</div> : <div className="empty-state"><h3>No hay entrenamientos disponibles</h3><p>Vuelve a consultar más tarde.</p></div>)}</section></>;
}
