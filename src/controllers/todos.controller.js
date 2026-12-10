// Controllers: the HTTP layer.
// By the time these run, middleware has already checked the input (req.user, req.todoId, req.validated).
// Errors thrown here (e.g. NotFoundError from the service) go straight to the error handler.
// Every call passes req.user.id, so the service only ever touches the logged-in user's todos.
import * as todoService from '../services/todos.service.js';

// GET /todos?done=true&search=api&limit=10&offset=0
export async function listTodos(req, res) {
  const todos = await todoService.getTodos(req.user.id, req.validated); // filtering happens in SQL
  res.json(todos);
}

// GET /todos/:id
export async function getTodo(req, res) {
  const todo = await todoService.getTodoById(req.user.id, req.todoId);
  res.json(todo);
}

// POST /todos
export async function createTodo(req, res) {
  const todo = await todoService.createTodo(req.user.id, req.validated.title);
  res.status(201).json(todo);
}

// PUT /todos/:id
export async function replaceTodo(req, res) {
  const todo = await todoService.updateTodo(req.user.id, req.todoId, req.validated);
  res.json(todo);
}

// PATCH /todos/:id
export async function patchTodo(req, res) {
  const todo = await todoService.updateTodo(req.user.id, req.todoId, req.validated);
  res.json(todo);
}

// DELETE /todos/:id
export async function deleteTodo(req, res) {
  await todoService.deleteTodo(req.user.id, req.todoId);
  res.status(204).end();
}
