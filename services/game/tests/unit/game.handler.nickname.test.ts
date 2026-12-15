import { GameHandler } from '../../src/handlers/game.handler';

function call(
  handler: GameHandler,
  operationName: string,
  variables: Record<string, unknown> = {},
  extra: { username?: string; email?: string } = {}
) {
  return handler.handleRequest({ query: '', operationName, variables, userId: 'u1', ...extra } as any) as Promise<any>;
}

describe('GameHandler setNickname', () => {
  it('passes the JWT user id and the nickname to the service', async () => {
    const handler = new GameHandler();
    const setNickname = jest.fn().mockResolvedValue({ nickname: 'BlueRocket42' });
    (handler as any).nicknameService = { setNickname };
    const res = await call(handler, 'SetNickname', { nickname: 'BlueRocket42', userId: 'someone-else' });
    expect(setNickname).toHaveBeenCalledWith('u1', 'BlueRocket42');
    expect(res).toEqual({ data: { setNickname: { nickname: 'BlueRocket42' } } });
  });

  it('returns the service error code as a GraphQL error code', async () => {
    const handler = new GameHandler();
    const { AppError } = jest.requireActual('@memory-game/shared');
    (handler as any).nicknameService = {
      setNickname: jest.fn().mockRejectedValue(new AppError('NICKNAME_TAKEN', 'That nickname is already taken', 409)),
    };
    const res = await call(handler, 'setNickname', { nickname: 'Taken_1' });
    expect(res.errors[0].extensions.code).toBe('NICKNAME_TAKEN');
    expect(res.errors[0].message).toBe('That nickname is already taken');
  });
});

describe('GameHandler admin access', () => {
  it('a player-chosen username does not grant admin', async () => {
    const handler = new GameHandler();
    const getAdminAnalytics = jest.fn().mockResolvedValue({ overview: {} });
    (handler as any).adminService = { getAdminAnalytics };
    const res = await call(handler, 'getAdminAnalytics', {}, { username: 'dtuleski', email: 'player@example.com' });
    expect(res.errors).toHaveLength(1);
    expect(res.data).toBeUndefined();
    expect(getAdminAnalytics).not.toHaveBeenCalled();
  });

  it('a reserved staff username without an admin email does not grant admin', async () => {
    const handler = new GameHandler();
    const listAllUsers = jest.fn().mockResolvedValue({ users: [] });
    (handler as any).adminService = { listAllUsers };
    const res = await call(handler, 'listAllUsers', {}, { username: 'bentuleski' });
    expect(res.errors).toHaveLength(1);
    expect(listAllUsers).not.toHaveBeenCalled();
  });
});
