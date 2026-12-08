import express from 'express';
import cors from 'cors';
import { createTodo, deleteTodo, getTodoById, getTodos, updateTodo } from './todoStore.js';
import { logger, requireJsonBody, validateId } from './middleware.js';

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const APP_NAME = process.env.APP_NAME || 'My API';

// Global middleware: runs for every request, top to bottom, before the routes.
app.use(logger);                    // first, so it times everything below it
// app.use(morgan('dev'));          // ready-made alternative to our logger
app.use(cors());                    // let frontends on other origins call this API
app.use(express.json());            // reads JSON request bodies into req.body
app.use(express.static('public'));  // serves public/index.html at GET /

app.get('/', (req, res) => {
  res.send(`Welcome to ${APP_NAME}`);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// GET /todos            → all todos
// GET /todos?done=true  → only finished ones
// GET /todos?search=api → titles containing "api" (any case)
app.get('/todos', async (req, res) => {
  const { done, search } = req.query;
  let todos = await getTodos();

  if (done !== undefined) {
    if (done !== 'true' && done !== 'false') {
      return res.status(400).json({ error: 'done must be "true" or "false"' });
    }
    todos = todos.filter((t) => t.done === (done === 'true'));
  }

  if (search) {
    const word = search.toLowerCase();
    todos = todos.filter((t) => t.title.toLowerCase().includes(word));
  }

  res.json(todos);
});

app.get('/todos/:id', validateId, async (req, res) => {
  const id = req.todoId;

  try {
    const todo = await getTodoById(id);
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.post('/todos',requireJsonBody, async (req, res) => {
  const { title } = req.body;
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  const todo = await createTodo(title.trim());
  res.status(201).json(todo);
});

// PUT replaces the whole todo, so both fields are required.
app.put('/todos/:id',validateId, requireJsonBody, async (req, res) => {
  const id = req.todoId;

  const { title, done } = req.body;
  if (typeof title !== 'string' || title.trim() === '' || typeof done !== 'boolean') {
    return res.status(400).json({ error: 'PUT needs both title (string) and done (boolean)' });
  }

  try {
    const todo = await updateTodo(id, { title: title.trim(), done });
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// PATCH changes only the fields that were sent.
app.patch('/todos/:id',validateId,requireJsonBody, async (req, res) => {
  const id = req.todoId;

  const { title, done } = req.body;
  const fields = {};

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    fields.title = title.trim();
  }
  if (done !== undefined) {
    if (typeof done !== 'boolean') {
      return res.status(400).json({ error: 'done must be true or false' });
    }
    fields.done = done;
  }
  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ error: 'send at least one of: title, done' });
  }

  try {
    const todo = await updateTodo(id, fields);
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.delete('/todos/:id',validateId, async (req, res) => {
  const id = req.todoId;

  try {
    await deleteTodo(id);
    res.status(204).end(); // success, nothing to send back
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`${APP_NAME} running on http://localhost:${PORT}`);
});
