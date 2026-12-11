// Unit tests: the todo schemas are pure functions (input in, result out),
// so no server or database is needed.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  listTodosQuerySchema,
  createTodoSchema,
  replaceTodoSchema,
  patchTodoSchema,
} from '../../src/schemas/todos.schemas.js';

describe('createTodoSchema', () => {
  test('accepts a title and trims it', () => {
    const result = createTodoSchema.safeParse({ title: '  Buy milk ' });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { title: 'Buy milk' });
  });

  test('rejects a title that is only spaces', () => {
    const result = createTodoSchema.safeParse({ title: '   ' });
    assert.equal(result.success, false);
  });

  test('rejects a title that is not a string', () => {
    const result = createTodoSchema.safeParse({ title: 42 });
    assert.equal(result.success, false);
    assert.deepEqual(result.error.issues[0].path, ['title']);
  });

  test('strips unknown fields', () => {
    const result = createTodoSchema.safeParse({ title: 'x', id: 999, user_id: 1 });
    assert.deepEqual(result.data, { title: 'x' });
  });
});

describe('replaceTodoSchema (PUT)', () => {
  test('requires both title and done', () => {
    assert.equal(replaceTodoSchema.safeParse({ title: 'x' }).success, false);
    assert.equal(replaceTodoSchema.safeParse({ done: true }).success, false);
    assert.equal(replaceTodoSchema.safeParse({ title: 'x', done: true }).success, true);
  });
});

describe('patchTodoSchema (PATCH)', () => {
  test('accepts just one field', () => {
    assert.deepEqual(patchTodoSchema.safeParse({ done: true }).data, { done: true });
  });

  test('rejects an empty body', () => {
    const result = patchTodoSchema.safeParse({});
    assert.equal(result.success, false);
    assert.match(result.error.issues[0].message, /at least one/);
  });

  test('rejects done as a string', () => {
    assert.equal(patchTodoSchema.safeParse({ done: 'true' }).success, false);
  });
});

describe('listTodosQuerySchema', () => {
  test('uses default paging when nothing is sent', () => {
    assert.deepEqual(listTodosQuerySchema.parse({}), { limit: 20, offset: 0 });
  });

  test("turns the strings 'true' and 'false' into booleans", () => {
    assert.equal(listTodosQuerySchema.parse({ done: 'true' }).done, true);
    assert.equal(listTodosQuerySchema.parse({ done: 'false' }).done, false); // not true!
  });

  test('turns limit and offset strings into numbers', () => {
    const data = listTodosQuerySchema.parse({ limit: '5', offset: '10' });
    assert.equal(data.limit, 5);
    assert.equal(data.offset, 10);
  });

  // The same check with several inputs: one test per bad value.
  for (const query of [{ done: 'maybe' }, { limit: '0' }, { limit: '500' }, { limit: 'abc' }, { offset: '-1' }]) {
    test(`rejects ${JSON.stringify(query)}`, () => {
      assert.equal(listTodosQuerySchema.safeParse(query).success, false);
    });
  }
});
