import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { NicknameService } from '../../../src/services/nickname.service';

function cognitoUser(username: string, sub: string, preferred?: string): UserType {
  const attrs = [{ Name: 'sub', Value: sub }];
  if (preferred) attrs.push({ Name: 'preferred_username', Value: preferred });
  return { Username: username, Attributes: attrs };
}

/** Fake Cognito: ListUsers returns the given pages in order, AdminUpdateUserAttributes is recorded. */
function fakeCognito(pages: UserType[][]) {
  const updates: any[] = [];
  const lists: any[] = [];
  let page = 0;
  const send = jest.fn(async (command: any) => {
    const name = command.constructor.name;
    if (name === 'ListUsersCommand') {
      lists.push(command.input);
      const users = pages[page] || [];
      page++;
      return { Users: users, PaginationToken: page < pages.length ? `p${page}` : undefined };
    }
    if (name === 'AdminUpdateUserAttributesCommand') {
      updates.push(command.input);
      return {};
    }
    throw new Error(`unexpected command ${name}`);
  });
  return { send, updates, lists };
}

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    return (error as { code?: string }).code;
  }
}

describe('NicknameService.setNickname', () => {
  const me = cognitoUser('Google_me', 'sub-me');
  const other = cognitoUser('other-uuid', 'sub-other', 'Rocket_Kid');

  it('saves a valid nickname to the caller (trimmed) and returns it', async () => {
    const cognito = fakeCognito([[me, other]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await service.setNickname('sub-me', '  BlueRocket42 ')).toEqual({ nickname: 'BlueRocket42' });
    expect(cognito.updates).toEqual([
      {
        UserPoolId: 'pool-1',
        Username: 'Google_me',
        UserAttributes: [{ Name: 'preferred_username', Value: 'BlueRocket42' }],
      },
    ]);
    expect(cognito.lists[0]).toEqual({ UserPoolId: 'pool-1', Limit: 60, AttributesToGet: ['sub', 'preferred_username'] });
  });

  it.each([
    ['ab', 'NICKNAME_LENGTH'],
    [42, 'NICKNAME_LENGTH'],
    [undefined, 'NICKNAME_LENGTH'],
    ['a'.repeat(21), 'NICKNAME_LENGTH'],
    ['blue rocket', 'NICKNAME_CHARS'],
    ['<script>', 'NICKNAME_CHARS'],
  ])('rejects %p with %s before calling Cognito', async (input, code) => {
    const cognito = fakeCognito([[me]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await codeOf(service.setNickname('sub-me', input))).toBe(code);
    expect(cognito.send).not.toHaveBeenCalled();
  });

  it.each(['Admin', 'dtuleski', 'Google_1', 'sh1tface', 'kick_ass'])('rejects %p as NICKNAME_NOT_ALLOWED', async (input) => {
    const cognito = fakeCognito([[me, other]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await codeOf(service.setNickname('sub-me', input))).toBe('NICKNAME_NOT_ALLOWED');
    expect(cognito.updates).toEqual([]);
  });

  it('rejects a name another user has, ignoring case', async () => {
    const cognito = fakeCognito([[me, other]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    const error = await service.setNickname('sub-me', 'rocket_KID').catch((e) => e);
    expect(error.code).toBe('NICKNAME_TAKEN');
    expect(error.statusCode).toBe(409);
    expect(cognito.updates).toEqual([]);
  });

  it('lets the caller re-case their own name', async () => {
    const cognito = fakeCognito([[me, other]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await service.setNickname('sub-other', 'ROCKET_kid')).toEqual({ nickname: 'ROCKET_kid' });
    expect(cognito.updates[0].Username).toBe('other-uuid');
  });

  it('checks users on every page', async () => {
    const cognito = fakeCognito([[me], [cognitoUser('x', 'sub-x', 'SpeedyKoala33')]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await codeOf(service.setNickname('sub-me', 'speedykoala33'))).toBe('NICKNAME_TAKEN');
    expect(cognito.lists).toHaveLength(2);
    expect(cognito.lists[1].PaginationToken).toBe('p1');
  });

  it('finds the caller on a later page', async () => {
    const cognito = fakeCognito([[other], [me]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await service.setNickname('sub-me', 'HappyOtter12')).toEqual({ nickname: 'HappyOtter12' });
    expect(cognito.updates[0].Username).toBe('Google_me');
  });

  it('an unknown caller is NOT_FOUND', async () => {
    const cognito = fakeCognito([[other]]);
    const service = new NicknameService({ cognito, userPoolId: 'pool-1' });
    expect(await codeOf(service.setNickname('sub-missing', 'HappyOtter12'))).toBe('NOT_FOUND');
    expect(cognito.updates).toEqual([]);
  });
});
