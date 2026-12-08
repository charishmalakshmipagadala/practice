// Controllers: the HTTP layer.
// By the time these run, middleware has already checked the input (req.todoId, req.validated).
// Errors thrown here (e.g. NotFoundError from the service) go straight to the error handler.
import * as todoService from '../services/todos.service.js';

// GET /todos?done=true&search=api
export async function listTodos(req, res) {
  const { done, search } = req.validated;
  let todos = await todoService.getTodos();

  if (done !== undefined) {
    todos = todos.filter((t) => t.done === done);
  }
  if (search) {
    const word = search.toLowerCase();
    todos = todos.filter((t) => t.title.toLowerCase().includes(word));
  }

  res.json(todos);
}

// GET /todos/:id
export async function getTodo(req, res) {
  const todo = await todoService.getTodoById(req.todoId);
  res.json(todo);
}

// POST /todos
export async function createTodo(req, res) {
  const todo = await todoService.createTodo(req.validated.title);
  res.status(201).json(todo);
}

// PUT /todos/:id
export async function replaceTodo(req, res) {
  const todo = await todoService.updateTodo(req.todoId, req.validated);
  res.json(todo);
}

// PATCH /todos/:id
export async function patchTodo(req, res) {
  const todo = await todoService.updateTodo(req.todoId, req.validated);
  res.json(todo);
}

// DELETE /todos/:id
export async function deleteTodo(req, res) {
  await todoService.deleteTodo(req.todoId);
  res.status(204).end();
}
