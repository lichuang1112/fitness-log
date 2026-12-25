import type { Express } from 'express';
import request from 'supertest';

import { freshApp, register } from './helpers.js';

let app: Express;

beforeEach(() => {
  app = freshApp();
});

describe('health and error envelope', () => {
  test('GET /health returns ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  test('unknown routes answer with the JSON NOT_FOUND envelope, not HTML', async () => {
    const response = await request(app).get('/api/nope');
    expect(response.status).toBe(404);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body.error.code).toBe('NOT_FOUND');
    expect(typeof response.body.error.message).toBe('string');
  });

  test('malformed JSON returns VALIDATION_ERROR without a stack trace', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('content-type', 'application/json')
      .send('{"email": "a@example.com"');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details[0]).toMatchObject({ field: 'body' });
    expect(JSON.stringify(response.body)).not.toContain('at ');
  });
});

describe('POST /api/auth/register', () => {
  test('creates a user and returns a token + public user', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: '  Alex@Example.com ',
      password: 'password123',
      displayName: 'Alex',
    });

    expect(response.status).toBe(201);
    expect(typeof response.body.token).toBe('string');
    expect(response.body.token.split('.')).toHaveLength(3);
    expect(response.body.user).toEqual(
      expect.objectContaining({ email: 'alex@example.com', displayName: 'Alex' }),
    );
    expect(response.body.user.id).toEqual(expect.any(Number));
    expect(response.body.user.createdAt).toEqual(expect.any(String));
    expect(response.body.user).not.toHaveProperty('password');
    expect(response.body.user).not.toHaveProperty('passwordHash');
    expect(response.body.user).not.toHaveProperty('password_hash');
  });

  test('rejects a duplicate email with 409 EMAIL_TAKEN (case-insensitive)', async () => {
    await register(app, 'alex@example.com');
    const response = await request(app).post('/api/auth/register').send({
      email: 'ALEX@example.com',
      password: 'password123',
      displayName: 'Other',
    });
    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('EMAIL_TAKEN');
  });

  test('validates email, password and display name with field details', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'not-an-email',
      password: 'short',
      displayName: '   ',
    });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    const fields = (response.body.error.details as { field: string }[]).map((detail) => detail.field);
    expect(fields).toEqual(expect.arrayContaining(['email', 'password', 'displayName']));
  });

  test('rejects a missing body with 400', async () => {
    const response = await request(app).post('/api/auth/register').send({});
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/auth/login', () => {
  test('returns a fresh token for the right credentials', async () => {
    await register(app, 'alex@example.com', 'password123', 'Alex');
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@example.com', password: 'password123' });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');
    expect(response.body.user).toEqual(
      expect.objectContaining({ email: 'alex@example.com', displayName: 'Alex' }),
    );
  });

  test('rejects a wrong password or unknown email with the same 401 INVALID_CREDENTIALS', async () => {
    await register(app, 'alex@example.com');
    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alex@example.com', password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});

describe('GET /api/auth/me', () => {
  test('returns the current user for a valid token', async () => {
    const { token, user } = await register(app);
    const response = await request(app).get('/api/auth/me').set('authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.user).toEqual(
      expect.objectContaining({ id: user.id, email: user.email, displayName: user.displayName }),
    );
  });

  test('rejects a missing, malformed or forged token with 401 UNAUTHORIZED', async () => {
    const { token } = await register(app);
    const forged = `${token.slice(0, -2)}xx`;

    const noToken = await request(app).get('/api/auth/me');
    const badScheme = await request(app).get('/api/auth/me').set('authorization', `Token ${token}`);
    const badSignature = await request(app).get('/api/auth/me').set('authorization', `Bearer ${forged}`);

    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe('UNAUTHORIZED');
    expect(badScheme.status).toBe(401);
    expect(badSignature.status).toBe(401);
  });
});
