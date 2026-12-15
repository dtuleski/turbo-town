import { describe, expect, it } from 'vitest';
import en from '../en.json';
import es from '../es.json';
import pt from '../pt.json';

/**
 * The nickname prompt and the admin sign-in labels. i18n.ts falls back to English silently, so
 * this keeps es and pt in step with en for the `nickname` and `admin` blocks.
 */

type JsonValue = string | number | boolean | null | JsonObject | JsonValue[];
interface JsonObject {
  [key: string]: JsonValue;
}

const flatten = (value: JsonObject, prefix = ''): Map<string, JsonValue> => {
  const leaves = new Map<string, JsonValue>();
  for (const [key, child] of Object.entries(value)) {
    const path = `${prefix}${key}`;
    if (child !== null && typeof child === 'object' && !Array.isArray(child)) {
      for (const [nested, leaf] of flatten(child as JsonObject, `${path}.`)) leaves.set(nested, leaf);
    } else {
      leaves.set(path, child);
    }
  }
  return leaves;
};

const blocksOf = (locale: unknown): Map<string, JsonValue> => {
  const root = locale as JsonObject;
  const picked: JsonObject = {};
  for (const name of ['nickname', 'admin']) {
    const block = root[name];
    if (block === null || typeof block !== 'object' || Array.isArray(block)) {
      throw new Error(`locale has no ${name} block`);
    }
    picked[name] = block;
  }
  return flatten(picked);
};

/** Brand names are the same in every language. */
const IDENTICAL_ALLOWED: ReadonlySet<string> = new Set(['admin.provider.google', 'admin.provider.apple']);

const EN = blocksOf(en);

describe('nickname and admin locale completeness', () => {
  it('en declares both blocks', () => {
    expect(EN.has('nickname.title')).toBe(true);
    expect(EN.has('admin.provider.apple')).toBe(true);
  });

  for (const [name, locale] of [
    ['es', es],
    ['pt', pt],
  ] as const) {
    describe(name, () => {
      const translation = blocksOf(locale);

      it('has exactly the en keys', () => {
        expect([...translation.keys()].sort()).toEqual([...EN.keys()].sort());
      });

      it('has a non-empty string for every key', () => {
        const bad = [...translation.entries()]
          .filter(([, value]) => typeof value !== 'string' || value.trim().length === 0)
          .map(([key]) => key);
        expect(bad).toEqual([]);
      });

      it('leaves no value byte-identical to en outside the brand names', () => {
        const copied = [...EN.entries()]
          .filter(([key, value]) => !IDENTICAL_ALLOWED.has(key) && translation.get(key) === value)
          .map(([key]) => key);
        expect(copied).toEqual([]);
      });
    });
  }
});
