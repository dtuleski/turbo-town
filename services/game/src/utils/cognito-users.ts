import { ListUsersCommand, ListUsersCommandOutput, UserType } from '@aws-sdk/client-cognito-identity-provider';
import { publicDisplayName } from '@memory-game/shared';

/** Cognito identity provider names -> the short provider ids the admin page shows. */
const PROVIDER_IDS: Record<string, string> = {
  Google: 'google',
  SignInWithApple: 'apple',
  Facebook: 'facebook',
  LoginWithAmazon: 'amazon',
};

export interface AdminCognitoUser {
  userId: string;
  email: string;
  username: string;
  createdAt: string;
  cognitoStatus: string;
  signInProviders: string[];
}

/** A Cognito user's attributes as a name -> value map. */
export function attributeMap(user: UserType): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const attr of user.Attributes || []) {
    if (attr.Name && attr.Value !== undefined) attrs[attr.Name] = attr.Value;
  }
  return attrs;
}

function providerId(name: string): string {
  return PROVIDER_IDS[name] || name.toLowerCase();
}

/**
 * How the user signs in: "email" for a native (email/password) account, then one entry per linked
 * identity provider ("google", "apple", ...). Cognito reports every federated user as
 * EXTERNAL_PROVIDER, so the provider comes from the `identities` attribute, or from the Cognito
 * username prefix ("SignInWithApple_...") when that attribute is missing or unreadable.
 */
export function signInProvidersOf(user: UserType): string[] {
  const providers: string[] = [];
  const external = user.UserStatus === 'EXTERNAL_PROVIDER';
  if (!external) providers.push('email');

  const identities = attributeMap(user).identities;
  let parsed = false;
  if (identities) {
    try {
      const list = JSON.parse(identities);
      if (Array.isArray(list)) {
        parsed = true;
        for (const identity of list) {
          const name = identity && typeof identity.providerName === 'string' ? identity.providerName : '';
          const id = name ? providerId(name) : '';
          if (id && providers.indexOf(id) === -1) providers.push(id);
        }
      }
    } catch {
      parsed = false;
    }
  }

  if (external && (!parsed || providers.length === 0)) {
    const username = user.Username || '';
    const cut = username.indexOf('_');
    if (cut > 0) providers.push(providerId(username.slice(0, cut)));
  }
  return providers;
}

/** The admin list row for a Cognito user. The name follows the public display name rule. */
export function toAdminCognitoUser(user: UserType): AdminCognitoUser {
  const attrs = attributeMap(user);
  return {
    userId: attrs.sub || user.Username || '',
    email: attrs.email || '',
    username: publicDisplayName(attrs),
    createdAt: user.UserCreateDate?.toISOString() || new Date().toISOString(),
    cognitoStatus: user.UserStatus || 'UNKNOWN',
    signInProviders: signInProvidersOf(user),
  };
}

/** Every user in the pool (ListUsers returns at most 60 per page). */
export async function listAllCognitoUsers(
  client: { send(command: ListUsersCommand): Promise<ListUsersCommandOutput> },
  userPoolId: string,
  attributesToGet?: string[]
): Promise<UserType[]> {
  const users: UserType[] = [];
  let paginationToken: string | undefined;
  do {
    const response = await client.send(
      new ListUsersCommand({
        UserPoolId: userPoolId,
        Limit: 60,
        ...(attributesToGet ? { AttributesToGet: attributesToGet } : {}),
        ...(paginationToken ? { PaginationToken: paginationToken } : {}),
      })
    );
    users.push(...(response.Users || []));
    paginationToken = response.PaginationToken;
  } while (paginationToken);
  return users;
}
