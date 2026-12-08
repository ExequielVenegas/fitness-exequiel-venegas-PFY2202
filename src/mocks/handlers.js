import { http, HttpResponse, delay, graphql as mockGraphql } from 'msw';
import { graphql } from 'graphql';
import { workouts } from './data.js';
import { schema, rootValue } from './schema.js';
export const handlers = [
  http.get('*/api/workouts', async () => {
    await delay(350);
    return HttpResponse.json(workouts);
  }),
  mockGraphql.link('*/graphql').operation(async ({ query, variables, operationName }) => {
    await delay(500);
    return HttpResponse.json(await graphql({ schema, source: query, rootValue, variableValues: variables, operationName }));
  }),
];
