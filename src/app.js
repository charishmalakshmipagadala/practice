// Builds the Express app. Does NOT start listening; server.js does that,
// so tests can import the app without opening a port.
import express from 'express';
import cors from 'cors';
import { logger } from './middleware/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { NotFoundError } from './error.js';
import authRouter from './routes/auth.routes.js';
import todosRouter from './routes/todos.routes.js';

const app = express();

// Global middleware: runs for every request, top to bottom, before the routes.
app.use(logger);                    // first, so it times everything below it
// app.use(morgan('dev'));          // ready-made alternative to our logger
app.use(cors());                    // let frontends on other origins call this API
app.use(express.json());            // reads JSON request bodies into req.body
app.use(express.static('public'));  // serves public/index.html at GET /

// Routes
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});
app.use('/auth', authRouter);
app.use('/todos', todosRouter);

// 404 for anything no route above handled.
app.use((req) => {
  throw new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`);
});

// Turns every thrown error into a JSON response. Must be registered last.
app.use(errorHandler);

export default app;
