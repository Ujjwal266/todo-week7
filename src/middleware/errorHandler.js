// 404 for unknown routes
function notFound(req, res) {
  res.status(404).json({ error: 'Not Found', message: `Route ${req.method} ${req.originalUrl} not found` });
}

// Global error handler: never leaks stack traces to the client
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON body
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({ error: 'Bad Request', message: 'Malformed JSON in request body' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload Too Large', message: 'Request body is too large' });
  }
  // Mongoose validation / cast problems -> 400
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: Object.values(err.errors).map((e) => e.message),
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Bad Request', message: 'Invalid input value' });
  }

  // Everything else (DB outage, bugs...) -> log internally, generic 500 externally
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({ error: 'Internal Server Error', message: 'Something went wrong on our side. Please try again later.' });
}

module.exports = { notFound, errorHandler };
