// Routes: map each URL + method to its middleware and controller. No logic here.
// Mounted at /todos in app.js, so '/' here means /todos and '/:id' means /todos/:id.
import { Router } from 'express';
import * as todos from '../controllers/todos.controller.js';
import { validateId } from '../middleware/validateId.js';
import { requireJsonBody } from '../middleware/requireJsonBody.js';

const router = Router();

router.get('/', todos.listTodos);
router.get('/:id', validateId, todos.getTodo);
router.post('/', requireJsonBody, todos.createTodo);
router.put('/:id', validateId, requireJsonBody, todos.replaceTodo);
router.patch('/:id', validateId, requireJsonBody, todos.patchTodo);
router.delete('/:id', validateId, todos.deleteTodo);

export default router;
