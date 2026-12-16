import { loadEnv } from './env.js';

const valid = {
  DATABASE_URL: 'postgres://app:app@localhost:5432/app',
  REDIS_URL: 'redis://localhost:6379',
};

describe('loadEnv', () => {
  it('aplica defaults y convierte tipos', () => {
    expect(loadEnv({ ...valid, PORT: '4100' })).toEqual({
      ...valid,
      NODE_ENV: 'development',
      PORT: 4100,
      LOG_LEVEL: 'info',
      CORS_ORIGIN: ['http://localhost:3000'],
    });
  });

  it('acepta varios orígenes de CORS separados por coma', () => {
    expect(loadEnv({ ...valid, CORS_ORIGIN: 'https://a.com, https://b.com' }).CORS_ORIGIN).toEqual([
      'https://a.com',
      'https://b.com',
    ]);
  });

  it('falla indicando qué variable falta', () => {
    expect(() => loadEnv({ REDIS_URL: valid.REDIS_URL })).toThrow(/DATABASE_URL/);
  });

  it('rechaza valores inválidos', () => {
    expect(() => loadEnv({ ...valid, NODE_ENV: 'staging' })).toThrow(/NODE_ENV/);
    expect(() => loadEnv({ ...valid, LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL/);
  });
});
