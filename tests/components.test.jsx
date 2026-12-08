import { describe, test, expect, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import RequestState from '../src/components/RequestState';
import WorkoutCard from '../src/components/WorkoutCard';
import { workouts } from '../src/mocks/data.js';
import { readPlan, savePlan, storageKey } from '../src/plan/storage.js';
import { PlanProvider, usePlan } from '../src/plan/PlanContext';
describe('Componentes', () => {
  test('muestra la carga y no acciones de error', () => {
    render(<MemoryRouter><RequestState loading label="Esperando ejercicios" /></MemoryRouter>);
    expect(screen.getByRole('status')).toHaveTextContent('Esperando ejercicios');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
  test('permite reintentar y navegar al catálogo', async () => {
    const retry = jest.fn();
    const user = userEvent.setup();
    render(<MemoryRouter><RequestState error="Servicio no disponible" retry={retry} /></MemoryRouter>);
    expect(screen.getByRole('alert')).toHaveTextContent('Servicio no disponible');
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/');
  });
  test('no muestra mensajes al terminar correctamente', () => {
    const { container } = render(<RequestState />);
    expect(container).toBeEmptyDOMElement();
  });
  test('muestra una tarjeta con duración, categoría y enlace de detalle', () => {
    render(<MemoryRouter><WorkoutCard workout={workouts[0]} /></MemoryRouter>);
    expect(screen.getByRole('article')).toHaveTextContent('20 min');
    expect(screen.getByText('Cardio')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/entrenamientos/cardio-inicial');
  });
});
describe('Almacenamiento local', () => {
  test('lee un plan nuevo y permite guardar sesiones', () => {
    expect(readPlan()).toEqual([]);
    expect(savePlan([{ id: 'a', completed: false }])).toBe(true);
    expect(readPlan()).toEqual([{ id: 'a', completed: false }]);
  });
  test('tolera JSON corrupto y formatos inesperados', () => {
    localStorage.setItem(storageKey, '{incorrecto');
    expect(readPlan()).toEqual([]);
    localStorage.setItem(storageKey, '{}');
    expect(readPlan()).toEqual([]);
  });
  test('elimina datos inválidos y duplicados', () => {
    localStorage.setItem(storageKey, JSON.stringify([null, {}, { id: 2, completed: true }, { id: '', completed: false }, { id: 'a', completed: 'sí' }, { id: 'a', completed: false, extra: 'dato' }, { id: 'a', completed: true }]));
    expect(readPlan()).toEqual([{ id: 'a', completed: false }]);
  });
  test('tolera fallos de lectura y escritura', () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Bloqueado'); });
    expect(readPlan()).toEqual([]);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Sin espacio'); });
    expect(savePlan([])).toBe(false);
  });
  test('el registro es idempotente y las acciones mantienen independientes las sesiones', async () => {
    function Controls() {
      const { entries, add, toggle, remove } = usePlan();
      return <><output aria-label="Sesiones">{JSON.stringify(entries)}</output><button onClick={() => add('a')}>Agregar A</button><button onClick={() => add('b')}>Agregar B</button><button onClick={() => toggle('a')}>Cambiar A</button><button onClick={() => remove('a')}>Quitar A</button></>;
    }
    const user = userEvent.setup();
    render(<PlanProvider><Controls /></PlanProvider>);
    await user.click(screen.getByRole('button', { name: 'Agregar A' }));
    await user.click(screen.getByRole('button', { name: 'Agregar A' }));
    await user.click(screen.getByRole('button', { name: 'Agregar B' }));
    await user.click(screen.getByRole('button', { name: 'Cambiar A' }));
    expect(JSON.parse(screen.getByLabelText('Sesiones').textContent)).toEqual([{ id: 'a', completed: true }, { id: 'b', completed: false }]);
    await user.click(screen.getByRole('button', { name: 'Quitar A' }));
    expect(JSON.parse(screen.getByLabelText('Sesiones').textContent)).toEqual([{ id: 'b', completed: false }]);
  });
});
