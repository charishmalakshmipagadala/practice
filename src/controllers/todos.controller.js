// Controllers: the HTTP layer.
// Each one reads the request, checks the input, calls the service,
// and decides which status code and body to send back.
import * as todoService from '../services/todos.service.js';

// GET /todos            → all todos
// GET /todos?done=true  → only finished ones
// GET /todos?search=api → titles containing "api" (any case)
export async function listTodos(req, res) {
  const { done, search } = req.query;
  let todos = await todoService.getTodos();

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
}

// GET /todos/:id
export async function getTodo(req, res) {
  try {
    const todo = await todoService.getTodoById(req.todoId);
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

// POST /todos
export async function createTodo(req, res) {
  const { title } = req.body;
  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  const todo = await todoService.createTodo(title.trim());
  res.status(201).json(todo);
}

// PUT /todos/:id: replaces the whole todo, so both fields are required.
export async function replaceTodo(req, res) {
  const { title, done } = req.body;
  if (typeof title !== 'string' || title.trim() === '' || typeof done !== 'boolean') {
    return res.status(400).json({ error: 'PUT needs both title (string) and done (boolean)' });
  }

  try {
    const todo = await todoService.updateTodo(req.todoId, { title: title.trim(), done });
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

// PATCH /todos/:id: changes only the fields that were sent.
export async function patchTodo(req, res) {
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
    const todo = await todoService.updateTodo(req.todoId, fields);
    res.json(todo);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

// DELETE /todos/:id
export async function deleteTodo(req, res) {
  try {
    await todoService.deleteTodo(req.todoId);
    res.status(204).end(); // success, nothing to send back
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}
