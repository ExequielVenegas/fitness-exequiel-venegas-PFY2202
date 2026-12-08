function openWorkout(title) {
  cy.contains('article.workout-card', title).contains('a', 'Ver entrenamiento').click();
}
describe('Activa: catálogo, ejercicios y plan personal', () => {
  beforeEach(() => {
    cy.clearAllLocalStorage();
    cy.visit('/');
    cy.contains('article', 'Cardio para empezar').should('be.visible');
  });
  it('muestra entrenamientos REST y permite filtrar y recuperar el catálogo completo', () => {
    cy.get('article.workout-card').should('have.length', 4);
    cy.contains('article', 'Cardio para empezar').should('contain.text', '20 min').and('contain.text', 'Cardio');
    cy.get('select').select('Fuerza');
    cy.get('article.workout-card').should('have.length', 2);
    cy.contains('h2', 'Cardio para empezar').should('not.exist');
    cy.get('select').select('Todas');
    cy.get('article.workout-card').should('have.length', 4);
    cy.screenshot('catalogo', { capture: 'fullPage' });
  });
  it('consulta ejercicios, repeticiones y calorías por GraphQL', () => {
    openWorkout('Cardio para empezar');
    cy.location('hash').should('eq', '#/entrenamientos/cardio-inicial');
    cy.contains('Cargando ejercicios…').should('be.visible');
    cy.contains('h3', 'Marcha en el lugar').should('be.visible');
    cy.contains('140 kcal').should('be.visible');
    cy.contains('3 series de 40 repeticiones').should('be.visible');
    cy.get('ol.exercise-list > li').should('have.length', 3);
    cy.contains('Descanso: 40 segundos').should('be.visible');
  });
  it('vuelve al listado y actualiza los ejercicios al cambiar de entrenamiento', () => {
    openWorkout('Cardio para empezar');
    cy.contains('h3', 'Marcha en el lugar').should('be.visible');
    cy.contains('a', 'Todos los entrenamientos').click();
    openWorkout('Fuerza con tu propio peso');
    cy.contains('h3', 'Sentadillas').should('be.visible');
    cy.contains('210 kcal').should('be.visible');
    cy.contains('h3', 'Marcha en el lugar').should('not.exist');
  });
  it('registra una sesión en el plan, conserva el progreso al recargar y permite eliminarla', () => {
    openWorkout('Cardio para empezar');
    cy.contains('button', 'Agregar a mi plan').click();
    cy.contains('button', 'Agregado a mi plan').should('be.disabled');
    cy.contains('a', 'Mi plan (1)').should('be.visible');
    cy.contains('a', 'Ver mi plan').click();
    cy.get('article.plan-item').should('have.length', 1);
    cy.contains('0 de 1 completados').should('be.visible');
    cy.contains('button', 'Marcar completado').click();
    cy.contains('1 de 1 completados').should('be.visible');
    cy.reload();
    cy.contains('1 de 1 completados').should('be.visible');
    cy.contains('button', 'Marcar pendiente').click();
    cy.contains('0 de 1 completados').should('be.visible');
    cy.contains('button', 'Eliminar').click();
    cy.contains('h2', 'Tu plan está vacío').should('be.visible');
    cy.contains('a', 'Mi plan (0)').should('be.visible');
  });
  it('recupera los ejercicios después de un fallo de GraphQL mediante reintento', () => {
    cy.window().its('msw').should('exist').then(({ worker, http, HttpResponse }) => {
      worker.use(http.post('*/graphql', () => HttpResponse.json({ errors: [{ message: 'Fallo temporal' }] }), { once: true }));
    });
    openWorkout('Movilidad diaria');
    cy.get('[role="alert"]').should('contain.text', 'No pudimos consultar los ejercicios');
    cy.contains('button', 'Agregar a mi plan').should('not.exist');
    cy.contains('button', 'Reintentar').click();
    cy.contains('h3', 'Círculos de hombros').should('be.visible');
    cy.get('[role="alert"]').should('not.exist');
  });
  it('permite consultar y guardar una sesión desde una pantalla móvil', () => {
    cy.viewport(390, 844);
    openWorkout('Movilidad diaria');
    cy.contains('h1', 'Movilidad diaria').should('be.visible');
    cy.contains('h3', 'Círculos de hombros').should('be.visible');
    cy.contains('button', 'Agregar a mi plan').scrollIntoView().click();
    cy.contains('a', 'Ver mi plan').click();
    cy.contains('h2', 'Movilidad diaria').should('be.visible');
    cy.document().then(document => {
      expect(document.documentElement.scrollWidth).to.be.at.most(390);
    });
  });
  it('maneja entrenamientos inexistentes y permite regresar al catálogo', () => {
    cy.visit('/#/entrenamientos/no-existe');
    cy.contains('h1', 'Entrenamiento no encontrado').should('be.visible');
    cy.contains('a', 'Ver entrenamientos').click();
    cy.get('article.workout-card').should('have.length', 4);
  });
});
