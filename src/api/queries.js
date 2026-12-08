import { gql } from '@apollo/client';
export const GET_WORKOUT = gql`
  query GetWorkout($id: ID!) {
    workout(id: $id) {
      id
      calories
      exercises {
        id
        name
        sets
        repetitions
        restSeconds
      }
    }
  }
`;
