import { Link } from 'react-router-dom';
export default function WorkoutCard({ workout }) {
  return <article className="workout-card"><span className="category">{workout.category}</span><h2>{workout.title}</h2><p>{workout.description}</p><p className="metadata">{workout.duration} min <span aria-hidden="true">·</span> {workout.level}</p><Link className="button" to={`/entrenamientos/${workout.id}`}>Ver entrenamiento</Link></article>;
}
