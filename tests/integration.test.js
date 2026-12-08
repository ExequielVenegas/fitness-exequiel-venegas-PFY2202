import { beforeAll, afterAll, afterEach, test, expect } from '@jest/globals';
import { setupServer } from 'msw/node';
import { http, HttpResponse, delay } from 'msw';
import { print } from 'graphql';
import { handlers } from '../src/mocks/handlers.js';
import { GET_WORKOUT } from '../src/api/queries.js';
import { createClient } from '../src/api/apollo.js';
import { createApiClient } from '../src/api/restClient.js';
const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
const endpoint = 'http://localhost:5173/graphql';
async function query(id, source = print(GET_WORKOUT)) {
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: source, variables: { id } }) });
  return response.json();
}
test('REST entrega entrenamientos con título, duración y categoría', async () => {
  const result = await fetch('http://localhost:5173/api/workouts').then(response => response.json());
  expect(result).toHaveLength(4);
  expect(result.every(workout => workout.title && workout.duration > 0 && workout.category)).toBe(true);
});
test('GraphQL devuelve los ejercicios, repeticiones y calorías del entrenamiento', async () => {
  const result = await query('fuerza-corporal');
  expect(result.errors).toBeUndefined();
  expect(result.data.workout.calories).toBe(210);
  expect(result.data.workout.exercises[0]).toMatchObject({ name: 'Sentadillas', sets: 3, repetitions: 12 });
});
test('GraphQL devuelve únicamente los campos solicitados', async () => {
  const result = await query('cardio-inicial', 'query Small($id: ID!) { workout(id: $id) { calories } }');
  expect(result.data.workout).toEqual({ calories: 140 });
});
test('GraphQL rechaza campos inexistentes y entrenamientos desconocidos', async () => {
  const unknown = await query('no-existe');
  expect(unknown.errors[0].extensions.code).toBe('NOT_FOUND');
  const invalid = await query('cardio-inicial', 'query Invalid { campoInexistente }');
  expect(invalid.errors.length).toBeGreaterThan(0);
});
test('Apollo mantiene los resultados en caché y permite recuperarse de fallos', async () => {
  const client = createClient(endpoint);
  const options = { query: GET_WORKOUT, variables: { id: 'cardio-inicial' } };
  try {
    await client.query(options);
    server.use(http.post('*/graphql', () => HttpResponse.json({}, { status: 500 })));
    expect((await client.query(options)).data.workout.id).toBe('cardio-inicial');
    await expect(client.query({ ...options, fetchPolicy: 'network-only' })).rejects.toThrow();
    server.resetHandlers();
    expect((await client.query({ ...options, fetchPolicy: 'network-only' })).data.workout.id).toBe('cardio-inicial');
  } finally { client.stop(); }
});
test('REST deduplica consultas y permite actualizar sus resultados', async () => {
  const get = createApiClient('http://localhost:5173/');
  let requests = 0;
  server.use(http.get('*/api/workouts', async () => { requests++; await delay(20); return HttpResponse.json([]); }));
  await Promise.all([get('api/workouts'), get('api/workouts')]);
  await get('api/workouts');
  expect(requests).toBe(1);
  await get('api/workouts', { refresh: true });
  expect(requests).toBe(2);
});
test('REST distingue fallos HTTP y recupera una consulta tras un error de red', async () => {
  const get = createApiClient('http://localhost:5173/');
  for (const status of [404, 400, 500]) {
    server.use(http.get('*/api/workouts', () => HttpResponse.json({}, { status })));
    await expect(get('api/workouts')).rejects.toMatchObject({ status });
  }
  server.use(http.get('*/api/workouts', () => HttpResponse.error()));
  await expect(get('api/workouts')).rejects.toMatchObject({ status: 0 });
  server.resetHandlers();
  expect(await get('api/workouts')).toHaveLength(4);
});
