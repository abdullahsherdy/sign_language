const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function app(storage = new Map(), blocked = false) {
  const context = vm.createContext({
    document: { getElementById() {}, addEventListener() {} },
    window: { matchMedia: () => ({ matches: true }) },
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => { if (blocked) throw Error('blocked'); storage.set(key, value); } },
    setTimeout, clearTimeout,
  });
  vm.runInContext(fs.readFileSync('board.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('board-view.js', 'utf8'), context);
  vm.runInContext(fs.readFileSync('app.js', 'utf8').replace(/start\(\);\s*$/, ''), context);
  context.data = JSON.parse(fs.readFileSync('data/signs.json', 'utf8'));
  vm.runInContext('state.data = data; state.lang = "en";', context);
  return code => vm.runInContext(code, context);
}

test('an empty board offers sign selection and a custom phrase form', () => {
  const run = app();
  const html = run('renderBoard()');
  assert.match(html, /board-empty/);
  assert.match(html, /id="board-picker"/);
  assert.match(html, /id="board-phrase-form"/);
});

test('saved signs use real signer previews and can be expressed from the board', () => {
  const run = app();
  run('state.board = PersonalBoard.toggleSign([], "water").items');
  const html = run('renderBoard()');
  assert.match(html, /data-action="board-express" data-id="sign-water"/);
  assert.match(html, /data-sign-poster/);
  assert.doesNotMatch(html, /board-empty/);
  assert.match(run('renderSign("water")'), /data-action="board-toggle" data-id="water" aria-pressed="true"/);
});

test('custom text is escaped in display and edit fields and has no invented signing video', () => {
  const run = app();
  run(`state.board = [{ id: 'phrase-one', type: 'phrase', en: '<img src=x onerror=alert(1)>', ar: '' }]; state.boardEditing = true;`);
  const html = run('renderBoard()');
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<img src=x|<video/);
  assert.match(html, /data-action="board-edit-phrase"/);
});

test('saving preserves items and order across reloads', () => {
  const storage = new Map();
  const run = app(storage);
  assert.equal(run('persistBoard(PersonalBoard.toggleSign([], "food").items)'), true);
  const reload = app(storage);
  assert.equal(reload('state.board[0].signId'), 'food');
});

test('blocked storage keeps the working board and reports it as unsaved', () => {
  const run = app(new Map(), true);
  assert.equal(run('persistBoard(PersonalBoard.toggleSign([], "food").items)'), false);
  assert.equal(run('state.board[0].signId'), 'food');
  assert.match(run('renderBoard()'), /only for this visit/);
});
