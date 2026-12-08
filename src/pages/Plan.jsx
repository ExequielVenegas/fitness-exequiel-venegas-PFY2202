import { Link } from 'react-router-dom';
import { usePlan } from '../plan/PlanContext';
import { useCatalog } from '../api/CatalogContext';
import RequestState from '../components/RequestState';
export default function Plan() {
  const { entries, toggle, remove } = usePlan();
  const { workouts, loading, error, retry } = useCatalog();
  const items = entries.map(entry => ({ ...entry, workout: workouts.find(workout => workout.id === entry.id) })).filter(item => item.workout);
  const completed = items.filter(item => item.completed).length;
  return <><section className="intro"><p className="eyebrow">UN PASO A LA VEZ</p><h1>Mi plan de entrenamiento</h1><p>Guarda las sesiones que quieres realizar y marca tu progreso.</p></section><RequestState loading={loading} error={error?.message} retry={retry} />{!loading && !error && (items.length ? <><section className="progress-summary" aria-label="Progreso del plan"><strong>{completed} de {items.length} completados</strong><progress max={items.length} value={completed} aria-label="Entrenamientos completados" /><span>{items.reduce((total, item) => total + item.workout.duration, 0)} minutos en tu plan</span></section><div className="plan-list">{items.map(({ id, completed, workout }) => <article className="plan-item" key={id}><div><span className="category">{workout.category}</span><h2><Link to={`/entrenamientos/${id}`}>{workout.title}</Link></h2><p>{workout.duration} min · {completed ? 'Completado' : 'Pendiente'}</p></div><div className="plan-controls"><button className="button secondary" onClick={() => toggle(id)}>{completed ? 'Marcar pendiente' : 'Marcar completado'}</button><button className="remove-button" aria-label={`Eliminar ${workout.title}`} onClick={() => remove(id)}>Eliminar</button></div></article>)}</div></> : <section className="empty-state"><h2>Tu plan está vacío</h2><p>Explora el catálogo y agrega una sesión desde su detalle.</p><Link className="button" to="/">Explorar entrenamientos</Link></section>)}</>;
}
