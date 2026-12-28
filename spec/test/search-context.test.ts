import { expect, it } from 'vitest';
import { readContexts, matchContexts } from '../src/search/context';

const context = {
  en: [
    ['chest', 'treasure box'],
    ['open*', 'unlock*'],
  ],
  ru: [['сундук*'], ['откр*']],
  zh: [['宝箱'], ['开启']],
  ja: [['宝箱'], ['開け']],
};
const rules = readContexts({ variant: 'pickup/chest_open', context }, 0.6);

it('matches two distinct clues in either order, within one short instruction', () => {
  for (const phrase of [
    'when a treasure box unlocks',
    'the chest before it opens',
    'chest open',
    'OPEN CHEST',
    'В сундуке при открытии',
    '开启这个宝箱',
    '宝箱を勢いよく開ける',
  ])
    expect(matchContexts(rules, phrase), phrase).toHaveLength(1);
});

it('respects word boundaries, sentence ends, distance and language', () => {
  for (const phrase of [
    'chest',
    'reopen a chest',
    'open the chestnut',
    'chest. Open a door',
    '宝箱。開ける',
    'open the ' + 'distant '.repeat(16) + 'chest',
    'open сундук',
    'open 宝箱',
    '开宝箱',
  ])
    expect(matchContexts(rules, phrase), phrase).toEqual([]);
  const collision = readContexts({ variant: 'test/mist', context: { en: [['smokestack'], ['smok*']] } }, 1);
  expect(matchContexts(collision, 'smokestack')).toEqual([]);
  expect(matchContexts(collision, 'smokestack blowing smoke')).toHaveLength(1);
});

it('rejects missing targets, ambiguous prefixes and incomplete rules when loading the taxonomy', () => {
  expect(() => readContexts({ context }, 1)).toThrow(/effect ID/);
  for (const groups of [
    [['chest']],
    [[], ['open']],
    [['a*'], ['open']],
    [['che*t'], ['open']],
    [['*'], ['chest']],
  ])
    expect(() => readContexts({ variant: 'pickup/chest_open', context: { en: groups } }, 1)).toThrow(
      /search clue/,
    );
});
