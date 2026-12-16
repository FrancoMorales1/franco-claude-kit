import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { RATE_LIMIT } from '../src/app.module.js';
import { DOCS_PATH } from '../src/app.setup.js';
import { createApp, fakeInfra, testEnv, type FakeInfra } from './support/app.js';

// La app completa con Postgres y Redis falsos: corre en `pnpm test`, sin Docker.
describe('App (sin infraestructura real)', () => {
  let app: INestApplication;
  let infra: FakeInfra;
  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    infra = fakeInfra();
    app = await createApp({
      env: testEnv({ CORS_ORIGIN: 'http://localhost:3000' }),
      overrides: infra.overrides,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('health', () => {
    it('GET /health/live responde ok', async () => {
      const res = await http().get('/health/live').expect(200);
      expect(res.body).toEqual({ status: 'ok' });
    });

    it('GET /health/ready responde ok con Postgres y Redis arriba', async () => {
      const res = await http().get('/health/ready').expect(200);
      expect(res.body).toMatchObject({
        status: 'ok',
        details: { database: { status: 'up' }, redis: { status: 'up' } },
      });
    });

    it('GET /health/ready no expone datos internos del driver', async () => {
      infra.pool.query.mockResolvedValue({ rows: [{ secret: 1 }], fields: [] });
      const res = await http().get('/health/ready').expect(200);
      expect(Object.keys(res.body.details.database).sort()).toEqual(['responseTime', 'status']);
    });

    it('GET /health/ready responde 503 si Postgres falla', async () => {
      infra.pool.query.mockRejectedValue(new Error('connection refused'));
      const res = await http().get('/health/ready').expect(503);
      expect(res.body).toMatchObject({ status: 'error', error: { database: { status: 'down' } } });
    });
  });

  describe('seguridad', () => {
    it('agrega los headers de helmet', async () => {
      const res = await http().get('/health/live');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('permite CORS solo a los orígenes configurados', async () => {
      const allowed = await http().get('/health/live').set('Origin', 'http://localhost:3000');
      const denied = await http().get('/health/live').set('Origin', 'https://evil.example');
      expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:3000');
      expect(denied.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('aplica rate limit a los endpoints', async () => {
      const res = await http().get('/__test__').expect(200);
      expect(res.headers['x-ratelimit-limit']).toBe(String(RATE_LIMIT.limit));
    });
  });

  describe('logs', () => {
    it('propaga el x-request-id', async () => {
      const res = await http().get('/health/live').set('x-request-id', 'req-123');
      expect(res.headers['x-request-id']).toBe('req-123');
    });
  });

  describe('OpenAPI', () => {
    it(`publica el documento en /${DOCS_PATH}-json`, async () => {
      const res = await http().get(`/${DOCS_PATH}-json`).expect(200);
      expect(res.body.openapi).toMatch(/^3\./);
    });

    // Cada endpoint documenta su respuesta JSON (sale de @Returns). Si alguien usa
    // @SerializeOptions suelto, el endpoint queda sin documentar y este test falla.
    it('todos los endpoints documentan su respuesta', async () => {
      const { body } = await http().get(`/${DOCS_PATH}-json`);
      const undocumented = Object.entries(body.paths as Record<string, Record<string, any>>)
        .filter(([path]) => !path.startsWith('/__test__'))
        .flatMap(([path, operations]) =>
          Object.entries(operations)
            .filter(([, op]) =>
              Object.entries(op.responses ?? {}).every(
                ([status, response]: [string, any]) =>
                  !status.startsWith('2') || !response.content?.['application/json']?.schema,
              ),
            )
            .map(([method]) => `${method.toUpperCase()} ${path}`),
        );
      expect(undocumented).toEqual([]);
    });
  });
});

describe('App en producción', () => {
  it('no publica la documentación', async () => {
    const app = await createApp({
      env: testEnv({ NODE_ENV: 'production' }),
      overrides: fakeInfra().overrides,
    });
    await request(app.getHttpServer()).get(`/${DOCS_PATH}-json`).expect(404);
    await app.close();
  });
});
