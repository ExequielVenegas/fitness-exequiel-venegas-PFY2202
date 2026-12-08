import React from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { createClient } from './api/apollo.js';
import { CatalogProvider } from './api/CatalogContext';
import { PlanProvider } from './plan/PlanContext';
import App from './App';
export async function start(root) {
  try {
    const { worker } = await import('./mocks/browser.js');
    const base = new URL(import.meta.env.BASE_URL, window.location.href);
    await worker.start({ serviceWorker: { url: new URL('mockServiceWorker.js', base).href }, onUnhandledRequest: 'bypass', quiet: true });
    if (import.meta.env.DEV && window.Cypress) {
      const { http, HttpResponse, delay } = await import('msw');
      window.msw = { worker, http, HttpResponse, delay };
    }
    const client = createClient(new URL('graphql', base).href);
    root.render(<React.StrictMode><ApolloProvider client={client}><CatalogProvider><PlanProvider><App /></PlanProvider></CatalogProvider></ApolloProvider></React.StrictMode>);
  } catch {
    root.render(<main className="startup-error"><h1>No pudimos abrir el catálogo</h1><p>Recarga la página para volver a intentarlo.</p><button className="button" onClick={() => window.location.reload()}>Reintentar</button></main>);
  }
}
