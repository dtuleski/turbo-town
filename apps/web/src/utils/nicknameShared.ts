// Nicknames - shared rules funnel.
//
// This is the ONLY module in apps/web that names packages/shared/src/nickname. Everything else in
// the web imports the nickname rules through this file (same pattern as questShared.ts), so a later
// switch to a package-name import is a change to a few lines here and nothing else. The server
// (services/game setNickname) runs the same rules; the web uses them only for instant feedback and
// for the display name.
//
// DEPLOYMENT RISK: same as questShared.ts (these relative imports reach outside apps/web).
export type { NicknameErrorCode } from '../../../../packages/shared/src/nickname/index'
export {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
  needsNickname,
  publicDisplayName,
  randomNickname,
  suggestNickname,
  validateNickname,
} from '../../../../packages/shared/src/nickname/index'
