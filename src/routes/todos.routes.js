// Routes: map each URL + method to its middleware and controller. No logic here.
// Mounted at /todos in app.js, so '/' here means /todos and '/:id' means /todos/:id.
import { Router } from 'express';
import * as todos from '../controllers/todos.controller.js';
import { validateId } from '../middleware/validateId.js';
import { requireJsonBody } from '../middleware/requireJsonBody.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import {
  listTodosQuerySchema,
  createTodoSchema,
  replaceTodoSchema,
  patchTodoSchema,
} from '../schemas/todos.schemas.js';

const router = Router();

// Every todos route needs a logged-in user. Sets req.user.id for the controllers.
router.use(requireAuth);

router.get('/', validate(listTodosQuerySchema, 'query'), todos.listTodos);
router.get('/:id', validateId, todos.getTodo);
router.post('/', requireJsonBody, validate(createTodoSchema), todos.createTodo);
router.put('/:id', validateId, requireJsonBody, validate(replaceTodoSchema), todos.replaceTodo);
router.patch('/:id', validateId, requireJsonBody, validate(patchTodoSchema), todos.patchTodo);
router.delete('/:id', validateId, todos.deleteTodo);

export default router;
