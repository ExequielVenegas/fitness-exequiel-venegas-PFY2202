import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { useCatalog } from '../api/CatalogContext';
import { GET_WORKOUT } from '../api/queries.js';
import { usePlan } from '../plan/PlanContext';
import RequestState from '../components/RequestState';
export default function WorkoutDetail() {
  const { workoutId } = useParams();
  const { workouts, loading, error, retry } = useCatalog();
  const workout = workouts.find(item => item.id === workoutId);
  if (loading || error) return <RequestState loading={loading} error={error?.message} retry={retry} />;
  if (!workout) return <section className="empty-state"><h1>Entrenamiento no encontrado</h1><p>El entrenamiento que buscas no está disponible.</p><Link className="button" to="/">Ver entrenamientos</Link></section>;
  return <Detail key={workoutId} workout={workout} />;
}
function Detail({ workout }) {
  const { data, loading, error, refetch } = useQuery(GET_WORKOUT, { variables: { id: workout.id } });
  const { entries, add } = usePlan();
  const added = entries.some(entry => entry.id === workout.id);
  return <><Link className="back-link" to="/">Todos los entrenamientos</Link><section className="detail-intro"><span className="category">{workout.category}</span><h1>{workout.title}</h1><p>{workout.description}</p><p className="metadata">{workout.duration} minutos · Nivel {workout.level.toLowerCase()}</p></section><RequestState loading={loading} error={error ? 'No pudimos consultar los ejercicios. Comprueba tu conexión o vuelve a intentarlo.' : null} retry={() => { refetch().catch(() => {}); }} label="Cargando ejercicios…" />{!loading && !error && data && <section aria-labelledby="exercises-title"><div className="detail-summary"><div><strong>{data.workout.calories} kcal</strong><span>Calorías estimadas por sesión</span></div><div><strong>{data.workout.exercises.length} ejercicios</strong><span>Rutina guiada por series y repeticiones</span></div></div><div className="section-heading"><h2 id="exercises-title">Ejercicios de la sesión</h2></div>{data.workout.exercises.length ? <ol className="exercise-list">{data.workout.exercises.map(exercise => <li key={exercise.id}><h3>{exercise.name}</h3><p>{exercise.sets} series de {exercise.repetitions} repeticiones</p><span>Descanso: {exercise.restSeconds} segundos</span></li>)}</ol> : <div className="empty-state"><h3>No hay ejercicios disponibles</h3><p>Puedes explorar otra sesión del catálogo.</p></div>}<div className="actions plan-actions"><button className="button" disabled={added} onClick={() => add(workout.id)}>{added ? 'Agregado a mi plan' : 'Agregar a mi plan'}</button><Link to="/mi-plan">Ver mi plan</Link></div></section>}</>;
}
