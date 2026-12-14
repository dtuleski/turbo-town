import 'package:dashden_mobile/game/data/quiz_data.dart';
import 'package:dashden_mobile/game/word_puzzle/word_puzzle_logic.dart';
import 'package:flutter_test/flutter_test.dart';

/// Word list rules for Hangman and Word Puzzle, the same ones the web checks in
/// `apps/web/src/utils/__tests__/wordLists.test.ts`. Bubble Pop's are in
/// `bubble_pop_logic_test.dart`.

const _languages = ['en', 'es', 'pt'];
const _difficulties = ['easy', 'medium', 'hard'];
final _letters = RegExp(r'^[A-Z]+$');

/// Hangman lengths from the setup page: up to 5, 6-10, 11+ (13 is the longest
/// word the game had before).
const _hangmanLength = {'easy': (3, 5), 'medium': (6, 10), 'hard': (11, 13)};

/// Words that were in the game before the 50-per-level change and do not fit
/// the setup page's length. They stay in the game; they do not count toward
/// the 50.
const _hangmanLegacyOutOfRange = {
  'en/hard': {'JELLYFISH', 'SKATEBOARD', 'XYLOPHONE', 'BLACKSMITH', 'DRAGONFLY', 'TRAMPOLINE', 'WOODPECKER', 'THUMBTACK'},
  'es/hard': {'FOTOGRAFIA', 'TERMOMETRO', 'VECINDARIO', 'TRAMPOLIN'},
  'pt/easy': {'QUEIJO'},
  'pt/hard': {'FOTOGRAFIA', 'IMAGINACAO', 'TERMOMETRO', 'GAFANHOTO', 'VIZINHANCA', 'TRAMPOLIM', 'COMPUTADOR', 'MATEMATICA'},
};

/// Word Puzzle lengths: the range of the words each level had before, and
/// never longer than the grid.
const _wordPuzzleLength = {'easy': (3, 5), 'medium': (4, 7), 'hard': (6, 12)};

void main() {
  for (final lang in _languages) {
    test('hangman $lang: 50+ playable words per level, no repeats', () {
      final seen = <String>{};
      for (final d in _difficulties) {
        final words = hangmanWords[lang]![d]!.map((w) => w.word).toList();
        expect(words.toSet(), hasLength(words.length), reason: '$lang/$d has a duplicate');
        expect(seen.intersection(words.toSet()), isEmpty, reason: '$lang/$d repeats another level');
        seen.addAll(words);
        final (min, max) = _hangmanLength[d]!;
        final legacy = _hangmanLegacyOutOfRange['$lang/$d'] ?? const <String>{};
        final valid = words.where((w) => _letters.hasMatch(w) && w.length >= min && w.length <= max);
        final invalid = words.where((w) => !valid.contains(w) && !legacy.contains(w));
        expect(invalid, isEmpty, reason: '$lang/$d');
        expect(valid.length, greaterThanOrEqualTo(50), reason: '$lang/$d');
        for (final w in hangmanWords[lang]![d]!) {
          expect(w.hint.trim(), isNotEmpty, reason: w.word);
          expect(w.category.trim(), isNotEmpty, reason: w.word);
        }
      }
    });

    test('word puzzle $lang: 50+ words per level that fit the grid, no repeats', () {
      final seen = <String>{};
      for (final d in _difficulties) {
        final words = wordPuzzleLists[lang]![d]!;
        expect(words.toSet(), hasLength(words.length), reason: '$lang/$d has a duplicate');
        expect(seen.intersection(words.toSet()), isEmpty, reason: '$lang/$d repeats another level');
        seen.addAll(words);
        final (min, max) = _wordPuzzleLength[d]!;
        final grid = wordPuzzleDifficultyById(d).gridSize;
        final bad = words.where((w) => !_letters.hasMatch(w) || w.length < min || w.length > max || w.length > grid);
        expect(bad, isEmpty, reason: '$lang/$d');
        expect(words.length, greaterThanOrEqualTo(50), reason: '$lang/$d');
      }
    });
  }
}
