const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Board = fs.existsSync('board.js') ? require('../board.js') : {};

test('adding a sign saves it once and toggling again removes it', () => {
  const first = Board.toggleSign([], 'water');
  assert.deepEqual(first.items, [{ id: 'sign-water', type: 'sign', signId: 'water' }]);
  assert.deepEqual(Board.toggleSign(first.items, 'water').items, []);
});

test('custom phrases require text, trim it, and retain one-language phrases', () => {
  assert.equal(Board.savePhrase([], { en: ' ', ar: '' }, 'phrase-one').error, 'empty');
  const result = Board.savePhrase([], { en: '  Call Mum  ', ar: '' }, 'phrase-one');
  assert.deepEqual(result.items, [{ id: 'phrase-one', type: 'phrase', en: 'Call Mum', ar: '' }]);
  assert.equal(Board.savePhrase([], { en: 'a'.repeat(121), ar: '' }, 'phrase-one').error, 'long');
});

test('editing preserves a phrase position and ID', () => {
  const initial = [{ id: 'sign-water', type: 'sign', signId: 'water' }, { id: 'phrase-one', type: 'phrase', en: 'Mum', ar: '' }];
  const result = Board.savePhrase(initial, { id: 'phrase-one', en: 'Call Mum', ar: 'اتصل بأمي' });
  assert.equal(result.items[1].id, 'phrase-one');
  assert.equal(result.items[1].ar, 'اتصل بأمي');
  assert.equal(initial[1].en, 'Mum');
});

test('reordering moves only the requested item and stops at board edges', () => {
  const items = ['a', 'b', 'c'].map(id => ({ id }));
  assert.deepEqual(Board.move(items, 'b', -1).map(item => item.id), ['b', 'a', 'c']);
  assert.deepEqual(Board.move(items, 'a', -1), items);
  assert.deepEqual(Board.move(items, 'c', 1), items);
  assert.deepEqual(Board.move(items, 'b', 2), items);
  assert.deepEqual(Board.remove(items, 'b').map(item => item.id), ['a', 'c']);
});

test('restoring discards corrupt entries, duplicate IDs and unknown signs without losing order', () => {
  const saved = { version: 1, items: [null, { type: 'sign', signId: 'water' }, { type: 'sign', signId: 'missing' },
    { type: 'sign', signId: 'water' }, { id: 'phrase-one', type: 'phrase', en: 'Mum', ar: '' },
    { id: 'phrase-one', type: 'phrase', en: 'duplicate', ar: '' }, { id: 'bad"id', type: 'phrase', en: 'bad' },
    { id: 'phrase-empty', type: 'phrase', en: '', ar: '' }] };
  assert.deepEqual(Board.restore(saved, ['water']).map(item => item.id), ['sign-water', 'phrase-one']);
  assert.deepEqual(Board.restore({ version: 99, items: saved.items }), []);
  assert.deepEqual(Board.restore('broken'), []);
});

test('a full board rejects additions but still allows editing and removal', () => {
  const items = Array.from({ length: 40 }, (_, i) => ({ id: `phrase-${i}`, type: 'phrase', en: 'Hello', ar: '' }));
  assert.equal(Board.toggleSign(items, 'food').error, 'full');
  assert.equal(Board.savePhrase(items, { en: 'New' }, 'phrase-new').error, 'full');
  assert.equal(Board.savePhrase(items, { id: 'phrase-0', en: 'Updated' }).items[0].en, 'Updated');
  assert.equal(Board.remove(items, 'phrase-0').length, 39);
});

test('language fallback speaks a phrase in the language actually provided', () => {
  assert.deepEqual(Board.text({ en: 'Call Mum', ar: '' }, 'ar'), { text: 'Call Mum', lang: 'en' });
  assert.deepEqual(Board.text({ en: '', ar: 'أمي' }, 'en'), { text: 'أمي', lang: 'ar' });
});
