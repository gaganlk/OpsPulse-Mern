import { Service } from '../models/Service.js';
import { Runbook } from '../models/Runbook.js';
import { Incident } from '../models/Incident.js';

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Incident.deleteMany({}),
      Runbook.deleteMany({}),
      Service.deleteMany({}),
    ]);
  }

  const services = await Service.insertMany([
    {
      name: 'API Gateway',
      environment: 'production',
      ownerTeam: 'Platform Core',
      status: 'operational',
      endpointUrl: 'https://api.opspulse.internal/health',
      description: 'Primary ingress proxy and rate limiter for external traffic.',
    },
    {
      name: 'Auth Token Service',
      environment: 'production',
      ownerTeam: 'Identity & Security',
      status: 'degraded',
      endpointUrl: 'https://auth.opspulse.internal/health',
      description: 'JWT issuance, OAuth callbacks, and session validation.',
    },
    {
      name: 'Telemetry Ingest Worker',
      environment: 'production',
      ownerTeam: 'Observability',
      status: 'outage',
      endpointUrl: 'https://ingest.opspulse.internal/health',
      description: 'Consumes metrics and container logs from cluster agents.',
    },
    {
      name: 'Billing Ledger DB',
      environment: 'staging',
      ownerTeam: 'FinOps',
      status: 'operational',
      endpointUrl: 'https://billing-staging.opspulse.internal/health',
      description: 'Cloud usage aggregation and invoice pipeline.',
    },
  ]);

  const [gateway, authSvc, ingestSvc] = services;

  const runbooks = await Runbook.insertMany([
    {
      title: 'Restart Stuck Telemetry Consumers & Clear Lag',
      category: 'compute',
      summary: 'Steps to inspect consumer group lag and perform a rolling pod restart safely.',
      steps: [
        'Check active queue depth and consumer lag via cluster metrics dashboard.',
        'Scale Telemetry Ingest Worker replicas from 3 to 5 to drain backlog.',
        'Inspect container OOMKills using `kubectl describe pod` on failing pods.',
        'Roll restart unhealthy deployment and verify error rate drops below 1%.',
      ],
      tags: ['kubernetes', 'queue-lag', 'oom'],
      serviceId: ingestSvc._id,
    },
    {
      title: 'Mitigate Auth Redis Connection Pool Exhaustion',
      category: 'database',
      summary: 'Recover Auth Token Service latency spikes caused by stale Redis connections.',
      steps: [
        'Verify Redis active client connections and CPU utilization.',
        'Enable short-lived connection idle timeout in Auth config map.',
        'Flush stale idle client connections safely without dropping active sessions.',
        'Confirm P95 latency returns under 120ms for /oauth/token.',
      ],
      tags: ['redis', 'latency', 'auth'],
      serviceId: authSvc._id,
    },
    {
      title: 'Rollback Bad Ingress Route Configuration',
      category: 'deployment',
      summary: 'Revert recent API Gateway route or rate-limit changes causing 502 responses.',
      steps: [
        'Compare last two ingress manifests in Git deployment history.',
        'Run `kubectl rollout undo deployment/api-gateway` in production namespace.',
        'Smoke-test critical endpoints (/health, /v1/events) with curl.',
      ],
      tags: ['ingress', 'rollback', '502'],
      serviceId: gateway._id,
    },
  ]);

  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60 * 1000);

  await Incident.insertMany([
    {
      title: 'Telemetry Ingest Worker crashing with OOMKilled',
      description:
        'Log ingestion pods in us-east-1 are restarting every 4 minutes after a spike in debug log volume from batch jobs.',
      severity: 'P1',
      status: 'investigating',
      serviceId: ingestSvc._id,
      runbookId: runbooks[0]._id,
      assignee: 'Gagan L K',
      createdAt: minsAgo(45),
      updatedAt: minsAgo(10),
      timeline: [
        {
          message: 'Alert triggered: Pod restart count > 5 in 10m',
          author: 'AlertManager',
          statusAtTime: 'open',
          createdAt: minsAgo(45),
        },
        {
          message: 'Scaled worker replicas from 3 to 5 and reviewing heap snapshots.',
          author: 'Gagan L K',
          statusAtTime: 'investigating',
          createdAt: minsAgo(20),
        },
      ],
    },
    {
      title: 'Elevated P95 latency on Auth /token endpoint',
      description:
        'Token refresh latency increased from 65ms to 950ms during peak login traffic; Redis pool nearing limit.',
      severity: 'P2',
      status: 'mitigated',
      serviceId: authSvc._id,
      runbookId: runbooks[1]._id,
      assignee: 'Priya Nair',
      rootCause: 'Missing idle connection timeout on Redis client pool after v2.4 release.',
      createdAt: minsAgo(180),
      updatedAt: minsAgo(35),
      timeline: [
        {
          message: 'Incident created with severity P2',
          author: 'Priya Nair',
          statusAtTime: 'open',
          createdAt: minsAgo(180),
        },
        {
          message: 'Identified Redis pool saturation; applying idle timeout hotfix.',
          author: 'Priya Nair',
          statusAtTime: 'mitigated',
          createdAt: minsAgo(35),
        },
      ],
    },
    {
      title: 'Brief 502 spike on API Gateway after canary weight shift',
      description:
        '2% of /api/v1/webhooks requests returned 502 Bad Gateway for 18 minutes following canary promotion.',
      severity: 'P3',
      status: 'resolved',
      serviceId: gateway._id,
      runbookId: runbooks[2]._id,
      assignee: 'Arjun Rao',
      rootCause: 'Upstream keep-alive timeout mismatch between Envoy ingress and Node HTTP server.',
      createdAt: minsAgo(420),
      resolvedAt: minsAgo(390),
      updatedAt: minsAgo(390),
      timeline: [
        {
          message: 'Incident created with severity P3',
          author: 'Arjun Rao',
          statusAtTime: 'open',
          createdAt: minsAgo(420),
        },
        {
          message: 'Rolled back canary ingress weight and aligned keepAliveTimeout to 65s.',
          author: 'Arjun Rao',
          statusAtTime: 'resolved',
          createdAt: minsAgo(390),
        },
      ],
    },
  ]);
}

export async function seedIfEmpty() {
  const existingCount = await Service.countDocuments();
  if (existingCount > 0) {
    return false;
  }
  await seedDatabase({ reset: false });
  return true;
}
