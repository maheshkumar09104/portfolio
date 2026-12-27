/* eslint-disable no-console */
/**
 * Automated security regression check against the Express app (no database write required).
 * Run with: npm run verify:security
 */
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-verification-secret-at-least-32-chars';

const http = require('http');
const assert = require('assert');
const jwt = require('jsonwebtoken');
const { app } = require('../app');
const { stripMongoOperators, isSafeHttpUrl } = require('../utils/sanitize');

async function request(server, method, path, { headers = {}, body } = {}) {
  const { port } = server.address();
  return new Promise((resolve, reject) => {
    const payload = body !== undefined ? JSON.stringify(body) : undefined;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {
            json = { raw: data };
          }
          resolve({ status: res.statusCode, body: json, headers: res.headers });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  const server = app.listen(0);
  const results = [];

  const check = async (name, fn) => {
    await fn();
    results.push(`PASS: ${name}`);
  };

  try {
    await check('Sanitizer strips MongoDB operators ($ne, dotted keys)', async () => {
      const cleaned = stripMongoOperators({
        email: { $ne: '' },
        'profile.role': 'admin',
        ok: 'value',
        nested: [{ $gt: 0, keep: true }],
      });
      assert.deepStrictEqual(cleaned, { email: {}, ok: 'value', nested: [{ keep: true }] });
    });

    await check('URL validator blocks javascript: and data: schemes', async () => {
      assert.strictEqual(isSafeHttpUrl('https://github.com/user'), true);
      assert.strictEqual(isSafeHttpUrl('http://localhost:5173'), true);
      assert.strictEqual(isSafeHttpUrl(''), true);
      assert.strictEqual(isSafeHttpUrl('javascript:alert(1)'), false);
      assert.strictEqual(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
    });

    await check('Health endpoint responds 200 OK', async () => {
      const res = await request(server, 'GET', '/api/health');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
    });

    await check('No public registration endpoint exists', async () => {
      const res = await request(server, 'POST', '/api/auth/register', {
        body: { email: 'hacker@example.com', password: 'password12345' },
      });
      assert.strictEqual(res.status, 404);
    });

    await check('Public endpoints reject POST/PUT/DELETE with 405 Method Not Allowed', async () => {
      const endpoints = [
        ['POST', '/api/projects'],
        ['PUT', '/api/profile'],
        ['DELETE', '/api/skills'],
        ['POST', '/api/certifications'],
        ['PATCH', '/api/experience'],
        ['DELETE', '/api/education'],
        ['POST', '/api/resume'],
      ];
      for (const [method, path] of endpoints) {
        const res = await request(server, method, path, { body: {} });
        assert.strictEqual(res.status, 405, `Expected 405 for ${method} ${path}, got ${res.status}`);
      }
    });

    await check('All admin routes reject unauthenticated requests with 401', async () => {
      const adminEndpoints = [
        ['GET', '/api/auth/me'],
        ['GET', '/api/admin/overview'],
        ['GET', '/api/admin/preview'],
        ['PUT', '/api/admin/profile'],
        ['POST', '/api/admin/skills'],
        ['POST', '/api/admin/projects'],
        ['GET', '/api/admin/certifications'],
        ['GET', '/api/admin/experience'],
        ['GET', '/api/admin/education'],
        ['GET', '/api/admin/resume'],
        ['DELETE', '/api/admin/upload'],
      ];
      for (const [method, path] of adminEndpoints) {
        const res = await request(server, method, path);
        assert.strictEqual(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
      }
    });

    await check('Admin routes reject forged JWT signatures with 401', async () => {
      const forged = jwt.sign({ sub: '507f1f77bcf86cd799439011', role: 'admin', tv: 0 }, 'wrong-secret');
      const res = await request(server, 'GET', '/api/admin/overview', {
        headers: { Authorization: `Bearer ${forged}` },
      });
      assert.strictEqual(res.status, 401);
    });

    await check('Admin routes reject non-admin role JWTs with 403', async () => {
      const userToken = jwt.sign(
        { sub: '507f1f77bcf86cd799439011', role: 'user', tv: 0 },
        process.env.JWT_SECRET
      );
      const res = await request(server, 'GET', '/api/admin/overview', {
        headers: { Authorization: `Bearer ${userToken}` },
      });
      assert.strictEqual(res.status, 403);
    });

    await check('Login rejects malformed payload with 400 validation error', async () => {
      const res = await request(server, 'POST', '/api/auth/login', {
        body: { email: 'not-an-email', password: '' },
      });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
      assert.ok(Array.isArray(res.body.details));
    });

    console.log('\nSecurity Verification Results:');
    results.forEach((line) => console.log(`  ✓ ${line}`));
    console.log(`\nAll ${results.length} security checks passed!`);
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('Security verification FAILED:', err);
  process.exit(1);
});
