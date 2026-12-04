import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createApiApp } from './app.ts';

async function withServer(run: (baseUrl: string) => Promise<void>) {
  const app = createApiApp({ enableCsp: false });
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    const addr = server.address() as AddressInfo;
    await run(`http://127.0.0.1:${addr.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

test('GET /health returns service readiness JSON', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      status: string;
      service: string;
      capabilities: Record<string, boolean>;
    };
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'sankalp-ias-api');
    assert.equal(typeof body.capabilities.supabaseAuthConfigured, 'boolean');
    assert.equal(typeof body.capabilities.aiMainsFeedbackConfigured, 'boolean');
  });
});

test('protected user and admin endpoints enforce authentication', async () => {
  await withServer(async (baseUrl) => {
    const protectedRequests: Array<{ method: string; path: string; body?: unknown }> = [
      { method: 'GET', path: '/api/v1/auth/me' },
      { method: 'POST', path: '/api/v1/prelims/attempts', body: {} },
      { method: 'PUT', path: '/api/v1/mains/submissions/sub-1', body: {} },
      { method: 'POST', path: '/api/v1/mains/feedback', body: {} },
      { method: 'POST', path: '/api/v1/sync/push', body: { items: [] } },
      { method: 'GET', path: '/api/v1/admin/analytics' },
    ];

    for (const req of protectedRequests) {
      const res = await fetch(`${baseUrl}${req.path}`, {
        method: req.method,
        headers: req.body ? { 'Content-Type': 'application/json' } : undefined,
        body: req.body ? JSON.stringify(req.body) : undefined,
      });
      assert.equal(res.status, 401, `Expected 401 on ${req.method} ${req.path}`);
    }
  });
});

test('scheduled publishing cron endpoint rejects unauthorized calls', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/v1/cron/publish-scheduled`, {
      method: 'POST',
    });
    assert.ok(
      res.status === 401 || res.status === 503,
      `Expected 401 or 503 without cron secret, got ${res.status}`
    );
  });
});

test('CORS allows same-origin requests and rejects unauthorized cross-origin API calls', async () => {
  await withServer(async (baseUrl) => {
    const allowedRes = await fetch(`${baseUrl}/health`, {
      headers: {
        Origin: 'https://ais-dev-preview.example.com',
        'X-Forwarded-Host': 'ais-dev-preview.example.com',
      },
    });
    assert.equal(allowedRes.status, 200);

    const blockedRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: {
        Origin: 'https://untrusted.example.com',
      },
    });
    assert.equal(blockedRes.status, 403);
  });
});
