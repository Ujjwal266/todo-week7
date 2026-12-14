const Task = require('../models/Task');

// Wraps async handlers so rejected promises reach the global error handler
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const notFoundTask = (res, id) =>
  res.status(404).json({ error: 'Not Found', message: `Task with id ${id} not found` });

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const task = await Task.create(req.validatedBody);
  res.status(201).json(task);
});

// GET /api/tasks?completed=true|false
exports.getTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.completed !== undefined) {
    const v = String(req.query.completed).toLowerCase();
    if (v !== 'true' && v !== 'false') {
      return res.status(400).json({
        error: 'Validation failed',
        details: ['query param "completed" must be "true" or "false"'],
      });
    }
    filter.isCompleted = v === 'true';
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.status(200).json(tasks);
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return notFoundTask(res, req.params.id);
  res.status(200).json(task);
});

// PUT (full) and PATCH (partial) /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return notFoundTask(res, req.params.id);

  const updates = req.validatedBody;
  if (req.method === 'PUT') {
    // PUT replaces the resource: omitted optional fields reset to defaults
    updates.description = updates.description ?? null;
    updates.isCompleted = updates.isCompleted ?? false;
    updates.dueDate = updates.dueDate ?? null;
  }
  task.set(updates);
  await task.save(); // runs schema validators and bumps updatedAt
  res.status(200).json(task);
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return notFoundTask(res, req.params.id);
  res.status(200).json({ message: 'Task deleted successfully', id: req.params.id });
});
