const handleRequest = jest.fn(async () => ({ data: { getUserStatistics: {} } }));
jest.mock('../../src/handlers/game.handler', () => ({
  GameHandler: jest.fn().mockImplementation(() => ({ handleRequest })),
}));

import { suggestNickname } from '@memory-game/shared';
import { handler } from '../../src/index';

const SUB = '00000002-0000-4000-8000-000000000000';

function graphqlEvent(claims: Record<string, string>) {
  return {
    rawPath: '/graphql',
    headers: {},
    body: JSON.stringify({ query: 'query GetUserStatistics { getUserStatistics { totalGames } }', operationName: 'GetUserStatistics' }),
    requestContext: { requestId: 'req-1', http: { path: '/graphql' }, authorizer: { jwt: { claims } } },
  };
}

function usernamePassed(): string | undefined {
  const calls = handleRequest.mock.calls as unknown as Array<[{ username?: string }]>;
  return calls[calls.length - 1]?.[0].username;
}

describe('public username from the JWT claims', () => {
  beforeEach(() => handleRequest.mockClear());

  it('an Apple user without a name gets the suggested nickname, not the email or Cognito id', async () => {
    await handler(
      graphqlEvent({ sub: SUB, email: 'x@privaterelay.appleid.com', 'cognito:username': 'SignInWithApple_1' }),
      { functionName: 'f' }
    );
    expect(handleRequest).toHaveBeenCalledTimes(1);
    expect(usernamePassed()).toBe(suggestNickname(SUB));
  });

  it('an Apple user with a first name keeps it', async () => {
    await handler(
      graphqlEvent({ sub: SUB, email: 'x@privaterelay.appleid.com', given_name: 'Ana', 'cognito:username': 'SignInWithApple_1' }),
      { functionName: 'f' }
    );
    expect(usernamePassed()).toBe('Ana');
  });

  it('a chosen nickname wins over the provider name', async () => {
    await handler(graphqlEvent({ sub: SUB, preferred_username: 'BlueRocket42', name: 'Ana Silva' }), { functionName: 'f' });
    expect(usernamePassed()).toBe('BlueRocket42');
  });
});
