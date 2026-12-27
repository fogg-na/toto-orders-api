const express = require('express');
const orders = require('../data/orders.json');

const app = express();
app.use(express.json());
const findOrder = (id) => orders.find((order) => String(order.id) === id);
const notFound = (res) => res.status(404).json({ error: 'order not found' });

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/orders', (req, res) => {
  let list = orders;
  if (req.query.region) list = list.filter((order) => order.region === req.query.region);
  const limit = Number.parseInt(req.query.limit, 10);
  if (limit >= 0) list = list.slice(0, limit);
  res.json(list);
});

app.get('/orders/:id', (req, res) => {
  const order = findOrder(req.params.id);
  return order ? res.json(order) : notFound(res);
});

app.post('/orders/:id/cancel', (req, res) => {
  const order = findOrder(req.params.id);
  if (!order) return notFound(res);
  const reason = (req.body && req.body.reason) || 'not given';
  res.json({ id: order.id, status: 'canceled', reason });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`orders-api listening on port ${port}`));
}

module.exports = app;
