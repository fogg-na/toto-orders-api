const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/server');

let server;
let base;
before(() => new Promise((resolve) => {
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; resolve(); });
}));
after(() => { server.closeAllConnections(); server.close(); });

const call = async (path, init) => {
  const res = await fetch(base + path, init);
  return { status: res.status, body: await res.json() };
};
const ids = async (path) => (await call(path)).body.map((order) => order.id);
const cancel = (id, body) => call(`/orders/${id}/cancel`, body === undefined ? { method: 'POST' }
  : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('GET /health', async () => {
  assert.deepEqual(await call('/health'), { status: 200, body: { status: 'ok' } });
});

test('GET /orders keeps file order and applies region and limit', async () => {
  assert.deepEqual(await ids('/orders'), [1001, 1002, 1003, 1004]);
  assert.deepEqual(await ids('/orders?region=KR'), [1001, 1002]);
  assert.deepEqual(await ids('/orders?limit=2'), [1001, 1002]);
  assert.deepEqual(await ids('/orders?region=KR&limit=1'), [1001]);
});

test('GET /orders/:id returns the order or 404', async () => {
  assert.equal((await call('/orders/1003')).body.item, 'backpack');
  assert.deepEqual(await call('/orders/9999'), { status: 404, body: { error: 'order not found' } });
});

test('POST /orders/:id/cancel returns the reason or "not given"', async () => {
  assert.deepEqual((await cancel(1003, { reason: 'changed my mind' })).body,
    { id: 1003, status: 'canceled', reason: 'changed my mind' });
  assert.deepEqual((await cancel(1003)).body, { id: 1003, status: 'canceled', reason: 'not given' });
  assert.equal((await cancel(9999, {})).status, 404);
});
