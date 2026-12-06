import { randomBytes, randomUUID } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPool } from './db-tool.mjs';
import { hashPassword } from '../src/lib/server/password.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOKEN = randomUUID();
const SOURCE_PAGE = `/__e2e_${TOKEN}__`;
const ADMIN_EMAIL = `e2e-admin-${TOKEN}@example.invalid`;
const COUNSELOR_EMAIL = `e2e-counselor-${TOKEN}@example.invalid`;
const ADMIN_PASSWORD = randomBytes(24).toString('base64url');
const COUNSELOR_PASSWORD = randomBytes(24).toString('base64url');
const CHANGED_ADMIN_PASSWORD = randomBytes(24).toString('base64url');
const PHONE = `98${String(randomBytes(4).readUInt32BE(0) % 100_000_000).padStart(8, '0')}`;
const pool = getPool();
let server;
let adminCookie = '';
let adminCsrf = '';
let counselorCookie = '';
let counselorCsrf = '';
let testUserId = '';
let enquiryId = '';
let checks = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
  checks += 1;
}

async function reservePort() {
  const listener = createServer();
  await new Promise((resolve, reject) => listener.listen(0, '127.0.0.1', resolve).once('error', reject));
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return port;
}

function cookieFrom(response) {
  const cookieHeader = response.headers.get('set-cookie') || '';
  const match = cookieHeader.match(/reason_admin_session=[^;]*/);
  return match?.[0] || '';
}

async function send(pathname, { method = 'GET', body, cookie = '', csrf = '', origin, headers = {} } = {}) {
  const requestHeaders = { origin: origin || BASE_URL, ...headers };
  if (cookie) requestHeaders.cookie = cookie;
  if (csrf) requestHeaders['x-csrf-token'] = csrf;
  if (body !== undefined) requestHeaders['content-type'] = 'application/json';
  return fetch(`${BASE_URL}${pathname}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
    redirect: 'manual',
  });
}

async function expectStatus(pathname, status, options = {}) {
  const response = await send(pathname, options);
  assert(response.status === status, `${options.method || 'GET'} ${pathname}: expected ${status}, got ${response.status}`);
  return response;
}

async function expectJson(pathname, status, options = {}) {
  const response = await expectStatus(pathname, status, options);
  return { response, body: await response.json() };
}

async function admin(pathname, options = {}) {
  return send(pathname, {
    ...options,
    cookie: adminCookie,
    csrf: ['GET', 'HEAD', 'OPTIONS'].includes((options.method || 'GET').toUpperCase()) ? '' : adminCsrf,
  });
}

async function login(email, password) {
  const { response, body } = await expectJson('/api/admin/auth/login', 200, {
    method: 'POST',
    body: { email, password },
  });
  const cookie = cookieFrom(response);
  assert(cookie.length > 0, 'Successful login must issue the admin session cookie');
  assert(response.headers.get('set-cookie')?.includes('HttpOnly'), 'Session cookie must be HttpOnly');
  assert(response.headers.get('set-cookie')?.includes('SameSite=Lax'), 'Session cookie must be SameSite=Lax');
  assert(response.headers.get('set-cookie')?.includes('Secure'), 'Production session cookie must be Secure');
  assert(typeof body.csrfToken === 'string' && body.csrfToken.length === 64, 'Login must issue a CSRF token');
  return { cookie, csrf: body.csrfToken, user: body.user };
}

function logRoute(method, pathname, status) {
  console.log(`PASS ${method.padEnd(6)} ${pathname} (${status})`);
}

const port = await reservePort();
const BASE_URL = `http://127.0.0.1:${port}`;
const configuredDatabase = new URL(process.env.DATABASE_URL);
if (!['127.0.0.1', 'localhost', '::1'].includes(configuredDatabase.hostname)) {
  await pool.end();
  throw new Error('E2E API tests refuse to write to a non-local database. Use a local test database.');
}
if (!process.argv.includes('--allow-db-writes')) {
  await pool.end();
  throw new Error('These tests create and clean up temporary database fixtures. Re-run with --allow-db-writes to confirm.');
}
if (process.env.TURNSTILE_SECRET_KEY) {
  await pool.end();
  throw new Error('TURNSTILE_SECRET_KEY is enabled. Configure a Turnstile test key/token before running the enquiry E2E test.');
}

async function startServer() {
  server = spawn(process.execPath, [path.join(ROOT, 'scripts', 'start-production.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), NODE_ENV: 'production' },
  });
  const startTime = Date.now();
  while (Date.now() - startTime < 60_000) {
    if (server.exitCode !== null) throw new Error(`Server exited during startup with code ${server.exitCode}`);
    try {
      const response = await fetch(`${BASE_URL}/healthz`);
      if (response.ok) {
        logRoute('GET', '/healthz', response.status);
        return;
      }
    } catch {
      // Wait for Next.js to bind the selected local port.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Timed out waiting for the application health endpoint.');
}

async function stopServer() {
  if (!server || server.exitCode !== null || server.signalCode !== null) return;
  const exited = new Promise((resolve) => server.once('exit', resolve));
  server.kill('SIGTERM');
  const stopped = await Promise.race([exited.then(() => true), new Promise((resolve) => setTimeout(() => resolve(false), 10_000))]);
  if (!stopped && process.platform === 'win32') {
    spawnSync('taskkill.exe', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  } else if (!stopped) {
    server.kill('SIGKILL');
  }
}

try {
  await startServer();

  for (const pathname of ['/admin/login', '/']) {
    const response = await expectStatus(pathname, 200);
    logRoute('GET', pathname, response.status);
  }

  for (const pathname of [
    '/api/admin/analytics', '/api/admin/auth/me', '/api/admin/enquiries',
    '/api/admin/enquiries.csv', '/api/admin/meta', '/api/admin/stats', '/api/admin/users',
  ]) {
    const response = await expectStatus(pathname, 401);
    logRoute('GET', pathname, response.status);
  }
  for (const [method, pathname] of [
    ['POST', '/api/admin/auth/password'], ['POST', '/api/admin/auth/logout'],
    ['POST', '/api/admin/enquiries/00000000-0000-4000-8000-000000000000/notes'],
    ['PATCH', '/api/admin/enquiries/00000000-0000-4000-8000-000000000000'],
    ['POST', '/api/admin/users'], ['PATCH', '/api/admin/users/00000000-0000-4000-8000-000000000000'],
    ['POST', '/api/admin/users/00000000-0000-4000-8000-000000000000/password'],
  ]) {
    const response = await expectStatus(pathname, method === 'POST' && pathname.endsWith('/logout') ? 200 : 401, { method, body: {} });
    logRoute(method, pathname, response.status);
  }

  const invalidEnquiry = await expectStatus('/api/enquiries', 400, { method: 'POST', body: {} });
  logRoute('POST', '/api/enquiries (invalid payload)', invalidEnquiry.status);
  const trap = await expectJson('/api/enquiries', 201, {
    method: 'POST', body: { website: 'bot-filled-honeypot' },
  });
  assert(trap.body.success === true, 'Honeypot submissions should be safely accepted without saving');
  logRoute('POST', '/api/enquiries (honeypot)', trap.response.status);

  await pool.query(
    'INSERT INTO users (email, name, role, password_hash) VALUES ($1, $2, $3, $4)',
    [ADMIN_EMAIL, 'E2E Temporary Admin', 'ADMIN', await hashPassword(ADMIN_PASSWORD)]
  );

  const invalidLogin = await expectStatus('/api/admin/auth/login', 401, {
    method: 'POST', body: { email: `missing-${TOKEN}@example.invalid`, password: 'not-a-password' },
  });
  logRoute('POST', '/api/admin/auth/login (invalid credentials)', invalidLogin.status);
  const adminSession = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  adminCookie = adminSession.cookie;
  adminCsrf = adminSession.csrf;
  assert(adminSession.user.role === 'ADMIN', 'Login response should identify the fixture admin');
  logRoute('POST', '/api/admin/auth/login (valid credentials)', 200);

  const missingCsrf = await expectStatus('/api/admin/auth/password', 403, {
    method: 'POST', cookie: adminCookie, body: { currentPassword: ADMIN_PASSWORD, newPassword: CHANGED_ADMIN_PASSWORD },
  });
  logRoute('POST', '/api/admin/auth/password (missing CSRF)', missingCsrf.status);
  const crossOrigin = await expectStatus('/api/admin/auth/password', 403, {
    method: 'POST', cookie: adminCookie, csrf: adminCsrf, origin: 'https://attacker.invalid',
    body: { currentPassword: ADMIN_PASSWORD, newPassword: CHANGED_ADMIN_PASSWORD },
  });
  logRoute('POST', '/api/admin/auth/password (cross-origin)', crossOrigin.status);

  const me = await expectJson('/api/admin/auth/me', 200, { cookie: adminCookie });
  assert(me.body.user.email === ADMIN_EMAIL, 'Current-user endpoint should resolve the logged-in user');
  logRoute('GET', '/api/admin/auth/me (authenticated)', 200);

  for (const pathname of ['/api/admin/meta', '/api/admin/stats', '/api/admin/analytics', '/api/admin/enquiries', '/api/admin/users']) {
    const response = await admin(pathname);
    assert(response.status === 200, `GET ${pathname}: expected 200, got ${response.status}`);
    await response.arrayBuffer();
    logRoute('GET', pathname, response.status);
  }

  const csv = await admin('/api/admin/enquiries.csv');
  assert(csv.status === 200 && (csv.headers.get('content-type') || '').includes('text/csv'), 'CSV export should return CSV');
  await csv.arrayBuffer();
  logRoute('GET', '/api/admin/enquiries.csv', csv.status);

  const enquiryPayload = {
    fullName: `E2E Student ${TOKEN.slice(0, 8)}`,
    phone: PHONE,
    email: `e2e-student-${TOKEN}@example.invalid`,
    preferredDestination: 'Australia',
    studyLevel: 'Bachelor',
    sourcePage: SOURCE_PAGE,
    referrer: '',
    utmSource: 'e2e-test',
  };
  const created = await expectJson('/api/enquiries', 201, { method: 'POST', body: enquiryPayload });
  assert(created.body.success === true && typeof created.body.leadNumber === 'string', 'Valid enquiry should persist and return a lead reference');
  logRoute('POST', '/api/enquiries (valid submission)', created.response.status);

  const duplicate = await expectJson('/api/enquiries', 200, { method: 'POST', body: enquiryPayload });
  assert(duplicate.body.success === true && duplicate.body.leadNumber === created.body.leadNumber, 'Duplicate enquiry should resolve to the existing lead');
  logRoute('POST', '/api/enquiries (duplicate)', duplicate.response.status);

  const fixture = await pool.query('SELECT id FROM student_enquiries WHERE phone = $1 AND source_page = $2', [PHONE, SOURCE_PAGE]);
  assert(fixture.rowCount === 1, 'Exactly one synthetic enquiry should be stored');
  enquiryId = fixture.rows[0].id;

  const detail = await expectJson(`/api/admin/enquiries/${enquiryId}`, 200, { cookie: adminCookie });
  assert(detail.body.enquiry.phone === PHONE, 'Admin enquiry detail should return the synthetic lead');
  logRoute('GET', '/api/admin/enquiries/[id]', detail.response.status);

  const updated = await expectJson(`/api/admin/enquiries/${enquiryId}`, 200, {
    method: 'PATCH', cookie: adminCookie, csrf: adminCsrf,
    body: { status: 'CONTACTED', priority: 'HIGH', nextFollowUpAt: '2027-01-01T10:00:00.000Z' },
  });
  assert(updated.body.enquiry.status === 'CONTACTED' && updated.body.enquiry.priority === 'HIGH', 'Enquiry update should persist status and priority');
  logRoute('PATCH', '/api/admin/enquiries/[id]', updated.response.status);

  const note = await expectJson(`/api/admin/enquiries/${enquiryId}/notes`, 200, {
    method: 'POST', cookie: adminCookie, csrf: adminCsrf, body: { body: `E2E note ${TOKEN}` },
  });
  assert(note.body.notes.some((entry) => entry.body === `E2E note ${TOKEN}`), 'Admin note should be saved and returned');
  logRoute('POST', '/api/admin/enquiries/[id]/notes', note.response.status);

  const filtered = await expectJson(`/api/admin/enquiries?q=${encodeURIComponent(PHONE)}`, 200, { cookie: adminCookie });
  assert(filtered.body.enquiries.some((entry) => entry.id === enquiryId), 'Enquiry search should find the synthetic lead');
  logRoute('GET', '/api/admin/enquiries?q=phone', filtered.response.status);

  const createdUser = await expectJson('/api/admin/users', 201, {
    method: 'POST', cookie: adminCookie, csrf: adminCsrf,
    body: { email: COUNSELOR_EMAIL, name: 'E2E Temporary Counselor', role: 'COUNSELOR', password: COUNSELOR_PASSWORD },
  });
  testUserId = createdUser.body.user.id;
  assert(createdUser.body.user.role === 'COUNSELOR', 'User creation should preserve counselor role');
  logRoute('POST', '/api/admin/users', createdUser.response.status);

  const patchedUser = await expectJson(`/api/admin/users/${testUserId}`, 200, {
    method: 'PATCH', cookie: adminCookie, csrf: adminCsrf,
    body: { name: 'E2E Counselor Updated' },
  });
  assert(patchedUser.body.user.name === 'E2E Counselor Updated', 'Staff profile update should persist');
  logRoute('PATCH', '/api/admin/users/[id]', patchedUser.response.status);

  const resetPassword = await expectJson(`/api/admin/users/${testUserId}/password`, 200, {
    method: 'POST', cookie: adminCookie, csrf: adminCsrf,
    body: { password: COUNSELOR_PASSWORD },
  });
  assert(resetPassword.body.ok === true, 'Admin password reset should complete');
  logRoute('POST', '/api/admin/users/[id]/password', resetPassword.response.status);

  const counselorSession = await login(COUNSELOR_EMAIL, COUNSELOR_PASSWORD);
  counselorCookie = counselorSession.cookie;
  counselorCsrf = counselorSession.csrf;
  const forbiddenUsers = await expectStatus('/api/admin/users', 403, { cookie: counselorCookie });
  logRoute('GET', '/api/admin/users (counselor forbidden)', forbiddenUsers.status);
  const counselorMeta = await expectStatus('/api/admin/meta', 200, { cookie: counselorCookie });
  logRoute('GET', '/api/admin/meta (counselor)', counselorMeta.status);
  const counselorLogout = await expectStatus('/api/admin/auth/logout', 200, { method: 'POST', cookie: counselorCookie });
  counselorCookie = '';
  counselorCsrf = '';
  logRoute('POST', '/api/admin/auth/logout (counselor)', counselorLogout.status);

  const changedPassword = await expectJson('/api/admin/auth/password', 200, {
    method: 'POST', cookie: adminCookie, csrf: adminCsrf,
    body: { currentPassword: ADMIN_PASSWORD, newPassword: CHANGED_ADMIN_PASSWORD },
  });
  adminCookie = cookieFrom(changedPassword.response);
  adminCsrf = changedPassword.body.csrfToken;
  assert(changedPassword.body.ok === true && adminCookie, 'Self-service password change should rotate the session');
  logRoute('POST', '/api/admin/auth/password', changedPassword.response.status);

  const oldPasswordLogin = await expectStatus('/api/admin/auth/login', 401, {
    method: 'POST', body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  logRoute('POST', '/api/admin/auth/login (old password rejected)', oldPasswordLogin.status);
  const replacementSession = await login(ADMIN_EMAIL, CHANGED_ADMIN_PASSWORD);
  adminCookie = replacementSession.cookie;
  adminCsrf = replacementSession.csrf;
  logRoute('POST', '/api/admin/auth/login (rotated password)', 200);

  const disabledUser = await expectJson(`/api/admin/users/${testUserId}`, 200, {
    method: 'PATCH', cookie: adminCookie, csrf: adminCsrf, body: { active: false },
  });
  assert(disabledUser.body.user.active === false, 'Admin should be able to deactivate the temporary counselor');
  logRoute('PATCH', '/api/admin/users/[id] (deactivate)', disabledUser.response.status);
  const inactiveLogin = await expectStatus('/api/admin/auth/login', 401, {
    method: 'POST', body: { email: COUNSELOR_EMAIL, password: COUNSELOR_PASSWORD },
  });
  logRoute('POST', '/api/admin/auth/login (inactive account rejected)', inactiveLogin.status);

  const loggedOut = await expectStatus('/api/admin/auth/logout', 200, { method: 'POST', cookie: adminCookie });
  adminCookie = '';
  logRoute('POST', '/api/admin/auth/logout (admin)', loggedOut.status);
  const afterLogout = await expectStatus('/api/admin/auth/me', 401);
  logRoute('GET', '/api/admin/auth/me (after logout)', afterLogout.status);

  const unknown = await expectStatus('/api/this-route-does-not-exist', 404);
  logRoute('GET', '/api/[...path] (unknown route)', unknown.status);
  const unknownPost = await expectStatus('/api/this-route-does-not-exist', 404, { method: 'POST', body: {} });
  logRoute('POST', '/api/[...path] (unknown route)', unknownPost.status);

  console.log(`\n${checks} assertions passed.`);
} finally {
  try {
    await stopServer();
  } finally {
    try {
      const fixtures = await pool.query('SELECT id FROM student_enquiries WHERE source_page = $1 AND phone = $2', [SOURCE_PAGE, PHONE]);
      const fixtureIds = fixtures.rows.map((row) => row.id);
      if (fixtureIds.length) {
        await pool.query('DELETE FROM enquiry_events WHERE enquiry_id = ANY($1::uuid[])', [fixtureIds]);
        await pool.query('DELETE FROM enquiry_notes WHERE enquiry_id = ANY($1::uuid[])', [fixtureIds]);
        await pool.query('DELETE FROM student_enquiries WHERE id = ANY($1::uuid[])', [fixtureIds]);
      }
      await pool.query('DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE email = ANY($1::text[]))', [[ADMIN_EMAIL, COUNSELOR_EMAIL]]);
      await pool.query('DELETE FROM users WHERE email = ANY($1::text[])', [[ADMIN_EMAIL, COUNSELOR_EMAIL]]);
    } finally {
      await pool.end();
    }
  }
}
