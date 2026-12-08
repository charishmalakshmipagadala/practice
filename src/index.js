import { getTodos, getTodoById } from './todoStore.js';

const { PORT, APP_NAME } = process.env;

console.log(`Starting ${APP_NAME} on port ${PORT}`);
console.log('typeof PORT:', typeof PORT);

async function main() {
  const todos = await getTodos();
  console.log('All todos:', todos);

  const first = await getTodoById(1);
  console.log('Todo 1:', first);

  try {
    await getTodoById(99);
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
