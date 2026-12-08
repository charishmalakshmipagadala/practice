import { NotFoundError } from '../error.js';

// Our "database" for now: an array of todo objects.
let todos = [
  { id: 1, title: 'Learn Node', done: false },
  { id: 2, title: 'Build an API', done: false },
];

// Never reused, even after a delete, so every id stays unique.
let nextId = 3;

// Simulates a slow database call: waits `ms` milliseconds.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getTodos() {
  await delay(500);
  return todos;
}

export async function getTodoById(id) {
  const all = await getTodos();
  const todo = all.find((t) => t.id === id);

  if (!todo) {
    throw new NotFoundError('Todo not found'); // the error handler turns this into a 404
  }
  return todo;
}

export async function createTodo(title) {
  const todo = {
    id: nextId,
    title: title,
    done: false,
  };
  todos = [...todos, todo];
  nextId = nextId + 1;
  return todo;
}

// `fields` holds only what should change, e.g. { done: true }.
export async function updateTodo(id, fields) {
  const todo = await getTodoById(id); // throws if missing
  Object.assign(todo, fields);        // changes the todo inside the array
  return todo;
}

export async function deleteTodo(id) {
  await getTodoById(id); // throws if missing
  todos = todos.filter((t) => t.id !== id);
}
