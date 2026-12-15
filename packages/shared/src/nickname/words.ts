/**
 * Nicknames - kid-friendly word lists for suggested nicknames (Adjective + Noun + two digits).
 *
 * The order is part of the contract: suggestNickname(sub) indexes into these lists, so reordering
 * or editing them changes every player's suggested name. The Flutter app keeps a copy in
 * apps/mobile/lib/auth/nickname.dart, checked against apps/mobile/test/fixtures/nickname_golden.json.
 * Each word is at most 8 letters, so a suggestion is at most 18 characters.
 */
export const NICKNAME_ADJECTIVES: readonly string[] = [
  'Blue', 'Brave', 'Bright', 'Bouncy', 'Calm', 'Clever', 'Cosmic', 'Cozy',
  'Daring', 'Dizzy', 'Eager', 'Fancy', 'Fluffy', 'Friendly', 'Gentle', 'Giggly',
  'Golden', 'Happy', 'Jolly', 'Lucky', 'Mighty', 'Noble', 'Peppy', 'Quick',
  'Silver', 'Sleepy', 'Speedy', 'Sunny', 'Super', 'Swift', 'Witty', 'Zippy',
];

export const NICKNAME_NOUNS: readonly string[] = [
  'Badger', 'Beaver', 'Comet', 'Dolphin', 'Dragon', 'Falcon', 'Fox', 'Gecko',
  'Hippo', 'Jaguar', 'Kitten', 'Koala', 'Lion', 'Llama', 'Moose', 'Narwhal',
  'Otter', 'Owl', 'Panda', 'Penguin', 'Pirate', 'Planet', 'Puffin', 'Rabbit',
  'Robot', 'Rocket', 'Squid', 'Tiger', 'Turtle', 'Unicorn', 'Wizard', 'Yeti',
];
