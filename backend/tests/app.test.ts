import { afterEach, describe, expect, it, jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { app } from '../src/app.js';
import { config, loadConfig } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

describe('GET /api/v1/health', () => {
  it('reports ok', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      uptime: expect.any(Number),
      timestamp: expect.any(String),
    });
  });

  it('allows the configured frontend origin', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(res.headers['access-control-allow-origin']).toBe(config.corsOrigin);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });
});

describe('error handling', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v1/missing');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{"broken":');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('returns 413 for an oversized body', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .send({ data: 'x'.repeat(200 * 1024) });

    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('hides details of unexpected errors', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const failing = express();
    failing.get('/', async () => {
      throw new Error('sensitive detail');
    });
    failing.use(errorHandler);

    const res = await request(failing).get('/');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
  });
});

describe('environment config', () => {
  it.each([
    { NODE_ENV: 'staging' },
    { PORT: 'abc' },
    { PORT: '70000' },
    { CORS_ORIGIN: '*' },
  ])('rejects %p', (source) => {
    expect(() => loadConfig(source as NodeJS.ProcessEnv)).toThrow();
  });
});
