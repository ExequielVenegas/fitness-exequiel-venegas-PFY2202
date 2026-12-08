# Activa

Activa permite explorar entrenamientos y organizar un plan personal. El catálogo muestra el título, la duración, la categoría y el nivel de cada sesión. En el detalle puedes consultar ejercicios, series, repeticiones, descansos y calorías estimadas.

## Cómo funciona

El catálogo se obtiene desde una API REST simulada. Los ejercicios se consultan por GraphQL con Apollo Client. MSW responde las peticiones en el navegador, sin necesitar un backend externo.

Puedes filtrar por categoría, agregar sesiones a **Mi plan**, marcarlas como completadas y eliminarlas. El plan se guarda en el almacenamiento local del navegador y se conserva al recargar. No se sincroniza entre equipos. Las rutinas y calorías son datos de demostración.

## Ejecutar

Necesitas Node.js 22.12 o superior. Desde la carpeta del proyecto:

```bash
npm ci
npm run dev
```

Abre la dirección que aparece en la terminal.

## Comprobar el proyecto

```bash
npm run lint
npm run test:coverage
npm run test:e2e
npm run build
```

Jest y React Testing Library comprueban los componentes, las peticiones y el plan. MSW simula REST y GraphQL en las pruebas. El reporte se genera en `coverage/index.html`; se exige al menos 90% en sentencias, funciones y líneas de todo `src`.

Cypress inicia el servidor en el puerto 5176, prueba los recorridos completos y lo detiene al terminar. Si falta su ejecutable, usa `npx cypress install`. Las capturas de fallos se guardan en `cypress/screenshots/`.

Para usar Cypress de forma interactiva, ejecuta `npm run e2e:server` y, en otra terminal, `npm run e2e:open`.

La compilación se guarda en `dist/`. Puedes revisarla con `npm run preview`.

## Tecnologías

React, React Router, CSS, Vite, Apollo Client, GraphQL, MSW, Jest, React Testing Library, Cypress y ESLint.
