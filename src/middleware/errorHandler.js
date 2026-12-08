// The one place that turns errors into responses. Must be registered last in app.js.
// Express knows it's an error handler because it has 4 parameters, so keep `next` even though it's unused.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // statusCode: our AppErrors. status: errors from Express itself (e.g. malformed JSON → 400).
  const status = err.statusCode ?? err.status ?? 500;

  if (status >= 500) {
    console.error(err); // full details for us in the terminal...
  }

  res.status(status).json({
    error: {
      // ...but never leak internals to the client on a server crash.
      message: status >= 500 ? 'Internal server error' : err.message,
      ...(err.details && { details: err.details }),
    },
  });
}
