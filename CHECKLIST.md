# Building APIs with Express — Checklist

Node v26 · Express 5 · ES modules (`"type": "module"`)
Each step = a small piece of code you write and run yourself.

Running project: a **Todo API**, which grows a little in every phase.

---

## Phase 0 — Just enough Node
- [x] `npm init -y`, add `"type": "module"`, `npm install express`
- [x] npm scripts: `"dev": "node --watch --env-file=.env src/server.js"`
- [x] `import` / `export` between your own files
- [x] `async/await` and `try/catch` (needed for every route)
- [x] Reading config from `process.env` (e.g. `PORT`)

## Phase 1 — First server
- [x] Hello-world: `express()`, `app.get`, `app.listen`
- [x] What a request/response is: method, URL, headers, body, status code
- [x] Testing endpoints with `curl` / the VS Code REST Client / Postman
- [x] `res.send` vs `res.json` vs `res.status().json()`

## Phase 2 — Routes & request data
- [x] HTTP methods: GET, POST, PUT, PATCH, DELETE
- [x] Route params: `/todos/:id` → `req.params`
- [x] Query strings: `/todos?done=true&page=2` → `req.query`
- [x] JSON body: `express.json()` → `req.body`
- [x] Correct status codes: 200, 201, 204, 400, 404, 500

**Build:** full CRUD Todo API using an in-memory array.

## Phase 3 — Middleware
- [x] What middleware is and how `next()` works
- [x] Order matters: global vs route-level middleware
- [x] Write your own: request logger, request timer
- [x] Built-ins: `express.json()`, `express.static()`
- [x] Third-party: `cors`, `morgan`

## Phase 4 — Project structure
- [x] `express.Router()` — move todo routes into `routes/todos.js`
- [x] Split into routes → controllers → services
- [x] Separate `app.js` (the app) from `server.js` (listen) — needed for testing
- [x] 404 handler for unknown routes

## Phase 5 — Validation & errors
- [x] Validate `req.body` / `req.params` with `zod`
- [x] Reusable `validate(schema)` middleware
- [x] Central error-handling middleware `(err, req, res, next)`
- [x] Custom error class (`AppError` with a status code)
- [x] How Express 5 catches errors thrown in async routes
- [x] Consistent error response shape: `{ error: { message, details } }`

## Phase 6 — Database
- [x] Postgres basics: create a `todos` table
- [x] `pg` connection `Pool`
- [x] Parameterized queries (`$1`) — why they prevent SQL injection
- [x] Replace the in-memory array with the database
- [x] Pagination (`limit` / `offset`), filtering, sorting

## Phase 7 — Authentication
- [ ] `users` table + register endpoint, hash passwords with `bcrypt`
- [ ] Login endpoint returning a JWT (`jsonwebtoken`)
- [ ] `requireAuth` middleware → `req.user`
- [ ] Each user sees only their own todos (authorization)

## Phase 8 — Testing
- [ ] `node:test` + `node:assert` basics
- [ ] Test routes with `supertest` (no real server needed)
- [ ] Test success cases, validation errors, 404s, and auth failures

## Phase 9 — Production readiness
- [ ] Security headers with `helmet`
- [ ] Rate limiting with `express-rate-limit`
- [ ] Structured logging with `pino`
- [ ] File uploads with `multer` (e.g. todo attachments)
- [ ] Health-check endpoint, graceful shutdown
- [ ] API docs (OpenAPI / Swagger)

---

## Interview questions to be able to answer
- [ ] What is middleware, and what happens if you forget `next()`?
- [ ] PUT vs PATCH? 401 vs 403?
- [ ] How does Express handle errors in async code?
- [ ] What is CORS and why does the browser block requests?
- [ ] How do JWTs work, and where should the client store them?
- [ ] What is REST? How do you design clean resource URLs?
