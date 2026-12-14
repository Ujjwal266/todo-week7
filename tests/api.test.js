// Integration tests: run with `npm test` (needs MongoDB running; uses the separate MONGODB_TEST_URI database)
require('dotenv').config();
const test = require('node:test');
const assert = require('node:assert');
const app = require('../src/app');
const { connectDB, mongoose } = require('../src/config/db');
const Task = require('../src/models/Task');

let server, base;
const call = async (method, path, body, raw) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: raw ?? (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test.before(async () => {
  await connectDB(process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/todo_db_test');
  await Task.deleteMany({});
  server = app.listen(0);
  base = `http://localhost:${server.address().port}`;
});
test.after(async () => { server.close(); await mongoose.connection.close(); });

test('full CRUD lifecycle', async () => {
  // CREATE
  let r = await call('POST', '/api/tasks', { title: '  Buy milk  ', description: ' 2L', dueDate: '2026-12-31T10:00:00Z' });
  assert.equal(r.status, 201);
  assert.equal(r.body.title, 'Buy milk');
  assert.equal(r.body.isCompleted, false);
  assert.ok(r.body.id && r.body.createdAt && r.body.updatedAt);
  const id = r.body.id;

  // READ ONE
  r = await call('GET', `/api/tasks/${id}`);
  assert.equal(r.status, 200);
  assert.equal(r.body.id, id);

  // PATCH
  r = await call('PATCH', `/api/tasks/${id}`, { isCompleted: true });
  assert.equal(r.status, 200);
  assert.equal(r.body.isCompleted, true);
  assert.equal(r.body.title, 'Buy milk');

  // PUT (full replace resets omitted optional fields)
  r = await call('PUT', `/api/tasks/${id}`, { title: 'Buy oat milk' });
  assert.equal(r.status, 200);
  assert.equal(r.body.title, 'Buy oat milk');
  assert.equal(r.body.isCompleted, false);
  assert.equal(r.body.description, null);

  // READ ALL + filter
  await call('POST', '/api/tasks', { title: 'Done task', isCompleted: true });
  r = await call('GET', '/api/tasks');
  assert.equal(r.status, 200);
  assert.equal(r.body.length, 2);
  r = await call('GET', '/api/tasks?completed=true');
  assert.deepEqual(r.body.map((t) => t.title), ['Done task']);
  r = await call('GET', '/api/tasks?completed=false');
  assert.deepEqual(r.body.map((t) => t.title), ['Buy oat milk']);
  r = await call('GET', '/api/tasks?completed=maybe');
  assert.equal(r.status, 400);

  // DELETE
  r = await call('DELETE', `/api/tasks/${id}`);
  assert.equal(r.status, 200);
  r = await call('GET', `/api/tasks/${id}`);
  assert.equal(r.status, 404);
});

test('validation errors -> 400', async () => {
  assert.equal((await call('POST', '/api/tasks', {})).status, 400);
  assert.equal((await call('POST', '/api/tasks', { title: '   ' })).status, 400);
  assert.equal((await call('POST', '/api/tasks', { title: 'x'.repeat(101) })).status, 400);
  assert.equal((await call('POST', '/api/tasks', { title: 'ok', isCompleted: 'yes' })).status, 400);
  assert.equal((await call('POST', '/api/tasks', { title: 'ok', dueDate: 'not-a-date' })).status, 400);
  assert.equal((await call('POST', '/api/tasks', null, '{bad json')).status, 400);
  const t = (await call('POST', '/api/tasks', { title: 'v' })).body;
  assert.equal((await call('PUT', `/api/tasks/${t.id}`, { description: 'no title' })).status, 400);
  assert.equal((await call('PATCH', `/api/tasks/${t.id}`, {})).status, 400);
  assert.equal((await call('GET', '/api/tasks/not-an-objectid')).status, 400);
});

test('unknown ids -> 404 JSON', async () => {
  const ghost = '64b7f0c2a1b2c3d4e5f60718';
  for (const [m, b] of [['GET'], ['PUT', { title: 'x' }], ['PATCH', { title: 'x' }], ['DELETE']]) {
    const r = await call(m, `/api/tasks/${ghost}`, b);
    assert.equal(r.status, 404, m);
    assert.ok(r.body.message);
  }
  assert.equal((await call('GET', '/nope')).status, 404);
});

test('mass assignment ignored, DB failure -> clean 500', async () => {
  const r = await call('POST', '/api/tasks', { title: 'm', id: '64b7f0c2a1b2c3d4e5f60999', createdAt: '2000-01-01' });
  assert.notEqual(r.body.id, '64b7f0c2a1b2c3d4e5f60999');
  assert.ok(new Date(r.body.createdAt).getFullYear() >= 2025);

  const orig = Task.find;
  Task.find = async () => { throw new Error('connection terminated: secret-host:5432'); };
  const origErr = console.error; console.error = () => {};
  const e = await call('GET', '/api/tasks');
  console.error = origErr; Task.find = orig;
  assert.equal(e.status, 500);
  assert.equal(e.body.error, 'Internal Server Error');
  assert.ok(!JSON.stringify(e.body).includes('secret-host'));
  assert.ok(!JSON.stringify(e.body).includes('at '));
});
