import { describe, test, expect, jest } from '@jest/globals';
import { screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { renderApp } from './support/renderApp';
import { server } from './support/server.js';
import { storageKey } from '../src/plan/storage.js';
import { workouts } from '../src/mocks/data.js';
async function openWorkout(user, name) {
  const title = await screen.findByRole('heading', { name, exact: true });
  await user.click(within(title.closest('article')).getByRole('link', { name: 'Ver entrenamiento' }));
}
describe('Catálogo REST', () => {
  test('muestra carga y después entrenamientos con título, duración y categoría', async () => {
    renderApp();
    expect(screen.getByText('Cargando entrenamientos…')).toBeInTheDocument();
    const title = await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true });
    expect(title.closest('article')).toHaveTextContent('Cardio');
    expect(title.closest('article')).toHaveTextContent('20 min');
    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(document.title).toBe('Entrenamientos | Activa');
  });
  test('filtra sin eliminar el catálogo y permite volver a todas las categorías', async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true });
    await user.selectOptions(screen.getByLabelText('Categoría'), 'Fuerza');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByRole('heading', { name: 'Cardio para empezar' })).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Categoría'), 'Todas');
    expect(screen.getAllByRole('article')).toHaveLength(4);
  });
  test('informa un catálogo vacío', async () => {
    server.use(http.get('*/api/workouts', () => HttpResponse.json([])));
    renderApp();
    expect(await screen.findByRole('heading', { name: 'No hay entrenamientos disponibles' })).toBeInTheDocument();
  });
  test('se recupera de un fallo REST al reintentar', async () => {
    server.use(http.get('*/api/workouts', () => HttpResponse.json({}, { status: 500 }), { once: true }));
    const user = userEvent.setup();
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar el catálogo');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  test('presenta un error de red comprensible', async () => {
    server.use(http.get('*/api/workouts', () => HttpResponse.error()));
    renderApp();
    expect(await screen.findByRole('alert')).toHaveTextContent('Comprueba tu conexión');
  });
});
describe('Detalle GraphQL', () => {
  test('navega al detalle y muestra ejercicios, repeticiones y calorías', async () => {
    const user = userEvent.setup();
    renderApp();
    await openWorkout(user, 'Cardio para empezar');
    expect(screen.getByText('Cargando ejercicios…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Marcha en el lugar' })).toBeInTheDocument();
    expect(screen.getByText('140 kcal')).toBeInTheDocument();
    expect(screen.getByText('3 series de 40 repeticiones')).toBeInTheDocument();
    expect(screen.getAllByText('Descanso: 30 segundos')).toHaveLength(2);
    expect(window.location.hash).toBe('#/entrenamientos/cardio-inicial');
    expect(document.title).toBe('Detalle del entrenamiento | Activa');
  });
  test('vuelve al catálogo y consulta otro entrenamiento', async () => {
    const user = userEvent.setup();
    renderApp('/entrenamientos/cardio-inicial');
    await screen.findByRole('heading', { name: 'Marcha en el lugar' });
    await user.click(screen.getByRole('link', { name: 'Todos los entrenamientos' }));
    await openWorkout(user, 'Movilidad diaria');
    expect(await screen.findByRole('heading', { name: 'Círculos de hombros' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Marcha en el lugar' })).not.toBeInTheDocument();
  });
  test('maneja un error GraphQL con HTTP exitoso y permite reintentar', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'Servicio no disponible' }] }), { once: true }));
    const user = userEvent.setup();
    renderApp('/entrenamientos/fuerza-corporal');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar los ejercicios');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Sentadillas', exact: true })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  test('maneja un fallo HTTP de GraphQL sin mostrar datos incorrectos', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({}, { status: 503 })));
    renderApp('/entrenamientos/cardio-inicial');
    expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos consultar los ejercicios');
    expect(screen.queryByRole('heading', { name: 'Marcha en el lugar' })).not.toBeInTheDocument();
  });
  test('informa una rutina sin ejercicios', async () => {
    server.use(http.post('*/graphql', () => HttpResponse.json({ data: { workout: { id: 'cardio-inicial', calories: 0, exercises: [] } } })));
    renderApp('/entrenamientos/cardio-inicial');
    expect(await screen.findByRole('heading', { name: 'No hay ejercicios disponibles' })).toBeInTheDocument();
    expect(screen.getByText('0 kcal')).toBeInTheDocument();
  });
  test('muestra una alternativa cuando el entrenamiento no existe', async () => {
    renderApp('/entrenamientos/no-existe');
    expect(await screen.findByRole('heading', { name: 'Entrenamiento no encontrado' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver entrenamientos' })).toHaveAttribute('href', '#/');
  });
  test('maneja un error de catálogo al abrir directamente un detalle', async () => {
    server.use(http.get('*/api/workouts', () => HttpResponse.json({}, { status: 500 })));
    renderApp('/entrenamientos/cardio-inicial');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
  test('reutiliza REST y GraphQL durante la navegación', async () => {
    let restRequests = 0;
    let queryRequests = 0;
    server.use(
      http.get('*/api/workouts', () => { restRequests++; return HttpResponse.json(workouts); }),
      http.post('*/graphql', async () => { queryRequests++; await delay(20); return HttpResponse.json({ data: { workout: { id: 'cardio-inicial', calories: 140, exercises: [] } } }); }),
    );
    const user = userEvent.setup();
    renderApp();
    await openWorkout(user, 'Cardio para empezar');
    await screen.findByRole('heading', { name: 'No hay ejercicios disponibles' });
    await user.click(screen.getByRole('link', { name: 'Todos los entrenamientos' }));
    await openWorkout(user, 'Cardio para empezar');
    await screen.findByRole('heading', { name: 'No hay ejercicios disponibles' });
    expect(restRequests).toBe(1);
    expect(queryRequests).toBe(1);
  });
});
describe('Plan personal', () => {
  test('muestra el plan vacío y permite regresar al catálogo', async () => {
    const user = userEvent.setup();
    renderApp('/mi-plan');
    await user.click(await screen.findByRole('link', { name: 'Explorar entrenamientos' }));
    expect(await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true })).toBeInTheDocument();
  });
  test('agrega, completa, vuelve a pendiente y elimina una sesión', async () => {
    const user = userEvent.setup();
    renderApp('/entrenamientos/cardio-inicial');
    await user.click(await screen.findByRole('button', { name: 'Agregar a mi plan' }));
    expect(screen.getByRole('button', { name: 'Agregado a mi plan' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Mi plan (1)' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Ver mi plan' }));
    expect(await screen.findByText('0 de 1 completados')).toBeInTheDocument();
    expect(screen.getByText('20 minutos en tu plan')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Marcar completado' }));
    expect(screen.getByText('1 de 1 completados')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '1');
    expect(JSON.parse(localStorage.getItem(storageKey))).toEqual([{ id: 'cardio-inicial', completed: true }]);
    await user.click(screen.getByRole('button', { name: 'Marcar pendiente' }));
    expect(screen.getByText('0 de 1 completados')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Eliminar Cardio para empezar' }));
    expect(screen.getByRole('heading', { name: 'Tu plan está vacío' })).toBeInTheDocument();
    expect(localStorage.getItem(storageKey)).toBe('[]');
  });
  test('restaura el progreso guardado y descarta referencias que no están en el catálogo', async () => {
    localStorage.setItem(storageKey, JSON.stringify([{ id: 'cardio-inicial', completed: true }, { id: 'fuerza-corporal', completed: false }, { id: 'no-existe', completed: false }]));
    const user = userEvent.setup();
    renderApp('/mi-plan');
    expect(await screen.findByText('1 de 2 completados')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText('50 minutos en tu plan')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Cardio para empezar', exact: true }));
    expect(await screen.findByRole('button', { name: 'Agregado a mi plan' })).toBeDisabled();
  });
  test('muestra un error REST también desde el plan', async () => {
    server.use(http.get('*/api/workouts', () => HttpResponse.json({}, { status: 500 })));
    renderApp('/mi-plan');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tu plan está vacío' })).not.toBeInTheDocument();
  });
  test('advierte si el navegador no permite guardar y conserva las interacciones', async () => {
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Almacenamiento bloqueado'); });
    const user = userEvent.setup();
    renderApp('/entrenamientos/cardio-inicial');
    await user.click(await screen.findByRole('button', { name: 'Agregar a mi plan' }));
    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos guardar el plan');
    expect(screen.getByRole('link', { name: 'Mi plan (1)' })).toBeInTheDocument();
  });
});
describe('Rutas y accesibilidad', () => {
  test('permite recuperarse de una ruta desconocida', async () => {
    const user = userEvent.setup();
    renderApp('/no-existe');
    expect(screen.getByRole('heading', { name: 'Esta página no existe' })).toBeInTheDocument();
    expect(document.title).toBe('Página no encontrada | Activa');
    await user.click(screen.getByRole('link', { name: 'Ver entrenamientos' }));
    expect(await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true })).toBeInTheDocument();
  });
  test('lleva el foco al contenido mediante el enlace de salto', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('link', { name: 'Saltar al contenido' }));
    await waitFor(() => expect(screen.getByRole('main')).toHaveFocus());
    await screen.findByRole('heading', { name: 'Cardio para empezar', exact: true });
  });
});
