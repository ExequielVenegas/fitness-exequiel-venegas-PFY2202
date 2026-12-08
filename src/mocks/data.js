export const workouts = [
  { id: 'cardio-inicial', title: 'Cardio para empezar', duration: 20, category: 'Cardio', level: 'Inicial', description: 'Una sesión de movimientos sencillos para activar todo el cuerpo.' },
  { id: 'fuerza-corporal', title: 'Fuerza con tu propio peso', duration: 30, category: 'Fuerza', level: 'Intermedio', description: 'Trabaja piernas, brazos y zona media sin equipamiento.' },
  { id: 'movilidad-diaria', title: 'Movilidad diaria', duration: 15, category: 'Movilidad', level: 'Inicial', description: 'Dedica unos minutos a mover las articulaciones y soltar tensiones.' },
  { id: 'circuito-completo', title: 'Circuito de cuerpo completo', duration: 35, category: 'Fuerza', level: 'Intermedio', description: 'Combina ejercicios de fuerza y movimiento en una sesión completa.' },
];
export const details = [
  { id: 'cardio-inicial', calories: 140, exercises: [
    { id: 'c1', name: 'Marcha en el lugar', sets: 3, repetitions: 40, restSeconds: 30 },
    { id: 'c2', name: 'Pasos laterales', sets: 3, repetitions: 20, restSeconds: 30 },
    { id: 'c3', name: 'Rodillas alternadas', sets: 3, repetitions: 20, restSeconds: 40 },
  ] },
  { id: 'fuerza-corporal', calories: 210, exercises: [
    { id: 'f1', name: 'Sentadillas', sets: 3, repetitions: 12, restSeconds: 60 },
    { id: 'f2', name: 'Flexiones con apoyo de rodillas', sets: 3, repetitions: 8, restSeconds: 60 },
    { id: 'f3', name: 'Puente de glúteos', sets: 3, repetitions: 15, restSeconds: 45 },
  ] },
  { id: 'movilidad-diaria', calories: 60, exercises: [
    { id: 'm1', name: 'Círculos de hombros', sets: 2, repetitions: 10, restSeconds: 15 },
    { id: 'm2', name: 'Rotaciones de cadera', sets: 2, repetitions: 10, restSeconds: 15 },
    { id: 'm3', name: 'Movilidad de tobillos', sets: 2, repetitions: 12, restSeconds: 15 },
  ] },
  { id: 'circuito-completo', calories: 260, exercises: [
    { id: 't1', name: 'Zancadas alternadas', sets: 3, repetitions: 12, restSeconds: 60 },
    { id: 't2', name: 'Escaladores', sets: 3, repetitions: 20, restSeconds: 45 },
    { id: 't3', name: 'Sentadillas con elevación de brazos', sets: 3, repetitions: 15, restSeconds: 60 },
    { id: 't4', name: 'Abdominales cortos', sets: 3, repetitions: 12, restSeconds: 45 },
  ] },
];
