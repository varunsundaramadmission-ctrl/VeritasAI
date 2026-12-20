process.env.JWT_SECRET = 'test-secret-test-secret-test-secret';
const test = require('node:test');
const assert = require('node:assert');
const app = require('../backend/server');

let server, base;
test.before(() => new Promise((r) => { server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); }); }));
test.after(() => server.close());

test('health reports model unavailable', async () => {
  const body = await (await fetch(base + '/api/health')).json();
  assert.equal(body.model.available, false);
});
test('analyze rejects missing file', async () => {
  const r = await fetch(base + '/api/analyze/image', { method: 'POST' });
  assert.equal(r.status, 400);
});
test('analyze rejects spoofed image', async () => {
  const fd = new FormData();
  fd.append('image', new Blob(['not an image'], { type: 'image/png' }), 'x.png');
  const r = await fetch(base + '/api/analyze/image', { method: 'POST', body: fd });
  assert.equal(r.status, 400);
});
test('history requires auth', async () => {
  assert.equal((await fetch(base + '/api/history')).status, 401);
});
test('register then login', async () => {
  const creds = { email: 'a@b.co', password: 'a-long-password' };
  const h = { 'Content-Type': 'application/json' };
  assert.equal((await fetch(base + '/api/auth/register', { method: 'POST', headers: h, body: JSON.stringify(creds) })).status, 201);
  assert.equal((await fetch(base + '/api/auth/login', { method: 'POST', headers: h, body: JSON.stringify(creds) })).status, 200);
});
