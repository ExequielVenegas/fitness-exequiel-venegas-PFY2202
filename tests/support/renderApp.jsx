import { render } from '@testing-library/react';
import { ApolloProvider } from '@apollo/client/react';
import { afterEach } from '@jest/globals';
import { createClient } from '../../src/api/apollo.js';
import { CatalogProvider } from '../../src/api/CatalogContext';
import { PlanProvider } from '../../src/plan/PlanContext';
import App from '../../src/App';
const clients = [];
afterEach(() => { clients.splice(0).forEach(client => client.stop()); });
export function renderApp(path = '/') {
  window.history.replaceState(null, '', `/#${path}`);
  const client = createClient('http://localhost:5173/graphql');
  clients.push(client);
  return { ...render(<ApolloProvider client={client}><CatalogProvider><PlanProvider><App /></PlanProvider></CatalogProvider></ApolloProvider>), client };
}
