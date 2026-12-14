const ALLOWED = ['title', 'description', 'isCompleted', 'dueDate'];
const OBJECT_ID_RE = /^[0-9a-f]{24}$/i;

function validateId(req, res, next) {
  if (!OBJECT_ID_RE.test(req.params.id)) {
    return res.status(400).json({ error: 'Validation failed', details: ['id must be a valid 24-character ObjectId'] });
  }
  next();
}

/**
 * Validates + sanitises the request body.
 * partial=false (POST, PUT): title is required.
 * partial=true  (PATCH):     every field optional, but at least one must be present.
 * Only whitelisted fields are passed on (prevents mass-assignment of id/createdAt).
 */
function validateTaskBody({ partial }) {
  return (req, res, next) => {
    const body = req.body;
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Validation failed', details: ['Request body must be a JSON object'] });
    }

    const errors = [];
    const clean = {};

    // title
    if (body.title === undefined) {
      if (!partial) errors.push('title is required');
    } else if (typeof body.title !== 'string') {
      errors.push('title must be a string');
    } else {
      const t = body.title.trim();
      if (t.length === 0) errors.push('title must not be empty');
      else if (t.length > 100) errors.push('title must be at most 100 characters');
      else clean.title = t;
    }

    // description
    if (body.description !== undefined) {
      if (body.description !== null && typeof body.description !== 'string') {
        errors.push('description must be a string');
      } else clean.description = body.description;
    }

    // isCompleted
    if (body.isCompleted !== undefined) {
      if (typeof body.isCompleted !== 'boolean') errors.push('isCompleted must be a boolean');
      else clean.isCompleted = body.isCompleted;
    }

    // dueDate
    if (body.dueDate !== undefined) {
      if (body.dueDate === null) clean.dueDate = null;
      else if (typeof body.dueDate !== 'string' && typeof body.dueDate !== 'number') {
        errors.push('dueDate must be a valid ISO date string');
      } else {
        const d = new Date(body.dueDate);
        if (Number.isNaN(d.getTime())) errors.push('dueDate must be a valid ISO date string');
        else clean.dueDate = d;
      }
    }

    if (partial && errors.length === 0 && Object.keys(clean).length === 0) {
      errors.push(`Provide at least one of: ${ALLOWED.join(', ')}`);
    }

    if (errors.length) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    req.validatedBody = clean;
    next();
  };
}

module.exports = { validateId, validateTaskBody };
