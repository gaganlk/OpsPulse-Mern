import test from 'node:test';
import assert from 'node:assert/strict';
import { createServiceSchema, updateServiceSchema } from '../src/validators/serviceValidator.js';
import {
  createIncidentSchema,
  addTimelineNoteSchema,
} from '../src/validators/incidentValidator.js';
import { createRunbookSchema } from '../src/validators/runbookValidator.js';
import { calculateMttrMinutes } from '../src/services/dashboardService.js';

test('createServiceSchema accepts valid payload and normalizes optional fields', () => {
  const result = createServiceSchema.safeParse({
    name: 'Payment Worker',
    environment: 'production',
    ownerTeam: 'Checkout',
    status: 'operational',
    endpointUrl: '',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.endpointUrl, '');
  assert.equal(result.data.description, '');
});

test('createServiceSchema rejects invalid endpointUrl', () => {
  const result = createServiceSchema.safeParse({
    name: 'Payment Worker',
    ownerTeam: 'Checkout',
    endpointUrl: 'ftp://invalid.local',
  });
  assert.equal(result.success, false);
});

test('updateServiceSchema rejects empty body', () => {
  const result = updateServiceSchema.safeParse({});
  assert.equal(result.success, false);
});

test('createIncidentSchema validates ObjectId and transforms empty runbookId to null', () => {
  const validId = '507f1f77bcf86cd799439011';
  const result = createIncidentSchema.safeParse({
    title: 'High CPU on API nodes',
    description: 'CPU crossed 95% for 10 minutes across us-east pods.',
    severity: 'P1',
    serviceId: validId,
    runbookId: '',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.runbookId, null);
  assert.equal(result.data.status, 'open');
});

test('createIncidentSchema rejects malformed serviceId', () => {
  const result = createIncidentSchema.safeParse({
    title: 'High CPU on API nodes',
    description: 'CPU crossed 95% for 10 minutes.',
    serviceId: 'not-an-object-id',
  });
  assert.equal(result.success, false);
});

test('createRunbookSchema requires at least one step', () => {
  const result = createRunbookSchema.safeParse({
    title: 'Restart ingress pods',
    category: 'deployment',
    summary: 'Safe rolling restart of ingress controller.',
    steps: [],
  });
  assert.equal(result.success, false);
});

test('addTimelineNoteSchema rejects short notes', () => {
  const result = addTimelineNoteSchema.safeParse({ message: 'x' });
  assert.equal(result.success, false);
});

test('calculateMttrMinutes computes rounded average resolution time', () => {
  const base = new Date('2026-12-19T10:00:00Z').getTime();
  const mttr = calculateMttrMinutes([
    { createdAt: new Date(base), resolvedAt: new Date(base + 30 * 60000) },
    { createdAt: new Date(base), resolvedAt: new Date(base + 45 * 60000) },
  ]);
  assert.equal(mttr, 38);
  assert.equal(calculateMttrMinutes([]), 0);
});
