import { buildSchema, GraphQLError } from 'graphql';
import { details } from './data.js';
export const schema = buildSchema(`
  type Exercise {
    id: ID!
    name: String!
    sets: Int!
    repetitions: Int!
    restSeconds: Int!
  }
  type WorkoutDetail {
    id: ID!
    calories: Int!
    exercises: [Exercise!]!
  }
  type Query {
    workout(id: ID!): WorkoutDetail!
  }
`);
export const rootValue = {
  workout({ id }) {
    const workout = details.find(item => item.id === id);
    if (!workout) throw new GraphQLError('El entrenamiento no existe.', { extensions: { code: 'NOT_FOUND' } });
    return workout;
  },
};
