// Schemas describe what valid input looks like. The validate middleware checks requests against them.
import { z } from 'zod';

const title = z.string().trim().min(1, 'title must be a non-empty string');

// GET /todos?done=true&search=milk  (query values always arrive as strings)
export const listTodosQuerySchema = z.object({
  done: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
  search: z.string().optional(),
});

// POST /todos
export const createTodoSchema = z.object({
  title,
});

// PUT /todos/:id: replaces the whole todo, so both fields are required.
export const replaceTodoSchema = z.object({
  title,
  done: z.boolean(),
});

// PATCH /todos/:id: both optional, but at least one must be sent.
export const patchTodoSchema = z
  .object({
    title: title.optional(),
    done: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'send at least one of: title, done',
  });
