import test from 'node:test';
import assert from 'node:assert/strict';
import { chips, parseTags, parseLines, fmtSize, fmtDuration, rankSuggestions, splitEmoji, markSegments } from './lib.js';

test('chips', () => {
  const q = {
    kinds: ['video'], styles: ['anime'], added_after: '2024-03-01T00:00:00Z', added_before: '2024-04-01T00:00:00Z',
    terms: ['cat'], phrases: ['may'], emoji: [{ emoji: '😂', keywords: ['lol', 'laugh'] }],
  };
  assert.deepEqual(chips(q).map((c) => c.label), ['video', 'anime', '2024-03-01 – 2024-04-01', '😂 lol, laugh', '“may”', 'cat']);
  assert.deepEqual(chips({ added_after: '2026-10-02T00:00:00Z' }).map((c) => c.label), ['after 2026-10-02']);
  assert.deepEqual(chips({ added_before: '2026-10-02T00:00:00Z' }).map((c) => c.label), ['before 2026-10-02']);
  assert.deepEqual(chips(null), []);
});

test('parsers and formatters', () => {
  assert.deepEqual(parseTags(' Cat, dog,,cat '), ['cat', 'dog']);
  assert.deepEqual(parseLines('a\n\n b \n'), ['a', 'b']);
  assert.equal(fmtSize(500), '500 B');
  assert.equal(fmtSize(11700), '11.4 KB');
  assert.equal(fmtDuration(65000), '1:05');
  assert.equal(fmtDuration(null), '');
});

test('rankSuggestions', () => {
  const emoji = [{ name: 'smiley', char: '😃' }, { name: 'smirk', char: '😏' }, { name: 'cat_smirk', char: '😼' }, { name: 'sob', char: '😭' }];
  const tags = [{ tag: 'smug', count: 3 }];
  const r = rankSuggestions(':smi', tags, emoji);
  assert.deepEqual(r.map((o) => o.value), ['smug', '😏', '😃', '😼']);
  assert.equal(r[1].hint, ':smirk:');
  assert.deepEqual(rankSuggestions('  ', tags, emoji), []);
  assert.equal(rankSuggestions('s', [], emoji, 2).length, 2);
});

test('rankSuggestions leaves out what the item already has', () => {
  const emoji = [{ name: 'smiley', char: '😃' }, { name: 'smirk', char: '😏' }];
  const tags = [{ tag: 'smug', count: 3 }, { tag: 'smile', count: 1 }];
  assert.deepEqual(rankSuggestions('sm', tags, emoji, 8, ['smug', '😏']).map((o) => o.value), ['smile', '😃']);
});

test('splitEmoji', () => {
  assert.deepEqual(splitEmoji('cat 😏'), { emoji: ['😏'], rest: 'cat ' });
  assert.deepEqual(splitEmoji('👨‍👩‍👧🇺🇸👍🏽'), { emoji: ['👨‍👩‍👧', '🇺🇸', '👍🏽'], rest: '' });
  assert.deepEqual(splitEmoji('rock lee'), { emoji: [], rest: 'rock lee' });
  assert.deepEqual(splitEmoji('3'), { emoji: [], rest: '3' });
});

test('markSegments', () => {
  assert.deepEqual(markSegments('When the Cat is smug', ['cat', 'smug']), [
    { text: 'When the ', hit: false }, { text: 'Cat', hit: true }, { text: ' is ', hit: false }, { text: 'smug', hit: true },
  ]);
  assert.deepEqual(markSegments('abc', []), [{ text: 'abc', hit: false }]);
});
