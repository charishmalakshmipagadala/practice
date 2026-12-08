import { ValidationError } from '../error.js';

// Middleware factory: validate(schema) returns a middleware that checks req[source].
// On success the cleaned data goes on req.validated (req.query is read-only in Express 5).
export function validate(schema, source = 'body') {
  console.log("schema",schema);
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    console.log(result);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || null,
        message: issue.message,
      }));
      throw new ValidationError(details);
    }

    req.validated = result.data;
    next();
  };
}
