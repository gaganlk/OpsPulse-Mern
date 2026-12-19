import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp({ enableLogging: false });

test('GET /api/health returns 503 degraded status when MongoDB is disconnected', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 503);
  assert.equal(res.body.success, false);
  assert.equal(res.body.data.database, 'disconnected');
});

test('Unknown route returns structured 404 JSON error', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.match(res.body.error.message, /Route not found/);
});

test('POST /api/services returns 400 with field details for invalid payload', async () => {
  const res = await request(app)
    .post('/api/services')
    .send({ name: 'A', ownerTeam: '' });

  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.message, 'Validation failed');
  assert.ok(Array.isArray(res.body.error.details));
  assert.ok(res.body.error.details.length >= 2);
});

test('POST /api/incidents returns 400 when serviceId is not a valid ObjectId', async () => {
  const res = await request(app).post('/api/incidents').send({
    title: 'Database timeout',
    description: 'Queries timing out after 5s on primary cluster.',
    severity: 'P1',
    serviceId: 'invalid-id',
  });

  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.details[0].field, 'serviceId');
});

test('POST /api/runbooks returns 400 when steps array is empty', async () => {
  const res = await request(app).post('/api/runbooks').send({
    title: 'Drain node pool',
    category: 'compute',
    summary: 'Cordon and drain failing worker node.',
    steps: [],
  });

  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});
