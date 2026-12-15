import { UserType } from '@aws-sdk/client-cognito-identity-provider';
import { suggestNickname } from '@memory-game/shared';
import {
  attributeMap,
  listAllCognitoUsers,
  signInProvidersOf,
  toAdminCognitoUser,
} from '../../../src/utils/cognito-users';

const SUB = '00000001-0000-4000-8000-000000000000';
const created = new Date('2026-01-02T03:04:05.000Z');

function user(username: string, status: string, attrs: Record<string, string>): UserType {
  return {
    Username: username,
    UserStatus: status as UserType['UserStatus'],
    UserCreateDate: created,
    Attributes: Object.entries({ sub: SUB, ...attrs }).map(([Name, Value]) => ({ Name, Value })),
  };
}

const identities = (providerName: string) =>
  JSON.stringify([{ userId: '1', providerName, providerType: providerName === 'Google' ? 'Google' : 'SignInWithApple' }]);

describe('cognito-users', () => {
  it('Apple user with only first/last name: shows the first name and "apple"', () => {
    const apple = user('SignInWithApple_001', 'EXTERNAL_PROVIDER', {
      email: 'x@privaterelay.appleid.com',
      given_name: 'Ana',
      family_name: 'Silva',
      identities: identities('SignInWithApple'),
    });
    expect(toAdminCognitoUser(apple)).toEqual({
      userId: SUB,
      email: 'x@privaterelay.appleid.com',
      username: 'Ana',
      createdAt: created.toISOString(),
      cognitoStatus: 'EXTERNAL_PROVIDER',
      signInProviders: ['apple'],
    });
  });

  it('Google user: name and "google"', () => {
    const google = user('Google_123', 'EXTERNAL_PROVIDER', { name: 'Ana Silva', identities: identities('Google') });
    const row = toAdminCognitoUser(google);
    expect(row.username).toBe('Ana Silva');
    expect(row.signInProviders).toEqual(['google']);
  });

  it('native user: preferred_username and "email"', () => {
    const native = user('abc-uuid', 'CONFIRMED', { preferred_username: 'ana_s', name: 'Other' });
    const row = toAdminCognitoUser(native);
    expect(row.username).toBe('ana_s');
    expect(row.signInProviders).toEqual(['email']);
    expect(signInProvidersOf(user('u', 'UNCONFIRMED', {}))).toEqual(['email']);
  });

  it('native user linked with Google: both providers', () => {
    const linked = user('abc-uuid', 'CONFIRMED', { preferred_username: 'ana_s', identities: identities('Google') });
    expect(signInProvidersOf(linked)).toEqual(['email', 'google']);
  });

  it('user without any name field: the suggested nickname, never the email', () => {
    const noName = user('SignInWithApple_002', 'EXTERNAL_PROVIDER', {
      email: 'x@privaterelay.appleid.com',
      identities: identities('SignInWithApple'),
    });
    const row = toAdminCognitoUser(noName);
    expect(row.username).toBe(suggestNickname(SUB));
    expect(row.username).not.toContain('privaterelay');
    expect(row.username).not.toBe('Unknown');
  });

  it('external user with missing or malformed identities: provider from the username prefix', () => {
    expect(signInProvidersOf(user('SignInWithApple_003', 'EXTERNAL_PROVIDER', { identities: 'not json' }))).toEqual([
      'apple',
    ]);
    expect(signInProvidersOf(user('Google_004', 'EXTERNAL_PROVIDER', {}))).toEqual(['google']);
    expect(signInProvidersOf(user('Facebook_5', 'EXTERNAL_PROVIDER', { identities: '[]' }))).toEqual(['facebook']);
    expect(signInProvidersOf(user('nounderscore', 'EXTERNAL_PROVIDER', {}))).toEqual([]);
  });

  it('attributeMap skips attributes without a value', () => {
    expect(attributeMap({ Attributes: [{ Name: 'a', Value: '1' }, { Name: 'b' }] })).toEqual({ a: '1' });
    expect(attributeMap({})).toEqual({});
  });

  it('listAllCognitoUsers follows pagination and passes AttributesToGet', async () => {
    const send = jest
      .fn()
      .mockResolvedValueOnce({ Users: [user('a', 'CONFIRMED', {})], PaginationToken: 'next' })
      .mockResolvedValueOnce({ Users: [user('b', 'CONFIRMED', {})] });
    const users = await listAllCognitoUsers({ send } as any, 'pool-1', ['sub', 'preferred_username']);
    expect(users.map((u) => u.Username)).toEqual(['a', 'b']);
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][0].input).toEqual({
      UserPoolId: 'pool-1',
      Limit: 60,
      AttributesToGet: ['sub', 'preferred_username'],
    });
    expect(send.mock.calls[1][0].input).toEqual({
      UserPoolId: 'pool-1',
      Limit: 60,
      AttributesToGet: ['sub', 'preferred_username'],
      PaginationToken: 'next',
    });
  });

  it('listAllCognitoUsers without AttributesToGet asks for all attributes', async () => {
    const send = jest.fn().mockResolvedValueOnce({});
    expect(await listAllCognitoUsers({ send } as any, 'pool-1')).toEqual([]);
    expect(send.mock.calls[0][0].input).toEqual({ UserPoolId: 'pool-1', Limit: 60 });
  });
});
