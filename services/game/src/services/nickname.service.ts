import {
  AdminUpdateUserAttributesCommand,
  CognitoIdentityProviderClient,
} from '@aws-sdk/client-cognito-identity-provider';
import { AppError, NicknameErrorCode, validateNickname } from '@memory-game/shared';
import { attributeMap, listAllCognitoUsers } from '../utils/cognito-users';
import { logger } from '../utils/logger';

export interface NicknameServiceDeps {
  cognito: { send(command: any): Promise<any> };
  userPoolId: string;
}

const MESSAGES: Record<NicknameErrorCode, string> = {
  NICKNAME_LENGTH: 'Nickname must be 3 to 20 characters',
  NICKNAME_CHARS: 'Nickname can only use letters, numbers and underscores',
  NICKNAME_NOT_ALLOWED: 'That nickname is not allowed',
  NICKNAME_TAKEN: 'That nickname is already taken',
};

/**
 * Sets the caller's public nickname. The nickname is Cognito `preferred_username`, the first
 * field of the public display name rule, so leaderboards pick it up from the next ID token.
 * Validation (packages/shared validateNickname) and uniqueness are enforced here, not in clients.
 * Uniqueness is check-then-write: two players saving the same new name at the same moment could
 * both succeed. Accepted at the current pool size.
 */
export class NicknameService {
  constructor(private readonly deps: NicknameServiceDeps) {}

  async setNickname(userId: string, raw: unknown): Promise<{ nickname: string }> {
    // Length and characters first, before any AWS call.
    const early = validateNickname(raw);
    if (!early.ok && early.error !== 'NICKNAME_NOT_ALLOWED') throw nicknameError(early.error);

    const users = await listAllCognitoUsers(this.deps.cognito, this.deps.userPoolId, [
      'sub',
      'preferred_username',
    ]);
    const caller = users.find((user) => attributeMap(user).sub === userId);
    if (!caller?.Username) throw new AppError('NOT_FOUND', 'Account not found', 404);

    const current = attributeMap(caller).preferred_username;
    const result = validateNickname(raw, current ? { current } : {});
    if (!result.ok) throw nicknameError(result.error);
    const nickname = result.nickname;

    const lower = nickname.toLowerCase();
    const taken = users.some(
      (user) => user !== caller && (attributeMap(user).preferred_username || '').toLowerCase() === lower
    );
    if (taken) throw nicknameError('NICKNAME_TAKEN');

    await this.deps.cognito.send(
      new AdminUpdateUserAttributesCommand({
        UserPoolId: this.deps.userPoolId,
        Username: caller.Username,
        UserAttributes: [{ Name: 'preferred_username', Value: nickname }],
      })
    );
    logger.info('Nickname set', { userId });
    return { nickname };
  }
}

function nicknameError(code: NicknameErrorCode): AppError {
  return new AppError(code, MESSAGES[code], code === 'NICKNAME_TAKEN' ? 409 : 400);
}

export function createNicknameService(): NicknameService {
  return new NicknameService({
    cognito: new CognitoIdentityProviderClient({}),
    userPoolId: process.env.COGNITO_USER_POOL_ID ?? '',
  });
}
