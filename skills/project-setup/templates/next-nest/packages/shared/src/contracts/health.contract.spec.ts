import { HealthLiveResponseSchema, HealthReadyResponseSchema } from './health.contract.js';

describe('HealthLiveResponseSchema', () => {
  it('acepta { status: "ok" }', () => {
    expect(HealthLiveResponseSchema.parse({ status: 'ok' })).toEqual({ status: 'ok' });
  });

  it('rechaza otro estado', () => {
    expect(HealthLiveResponseSchema.safeParse({ status: 'down' }).success).toBe(false);
  });
});

describe('HealthReadyResponseSchema', () => {
  const up = { status: 'up', responseTime: 3 };

  it('acepta el resultado de Terminus', () => {
    const body = { status: 'ok', info: { database: up }, error: {}, details: { database: up } };
    expect(HealthReadyResponseSchema.parse(body)).toEqual(body);
  });

  it('descarta los datos no declarados de cada indicador', () => {
    const body = { status: 'ok', details: { database: { ...up, rows: [{ secret: 1 }] } } };
    expect(HealthReadyResponseSchema.parse(body).details.database).toEqual(up);
  });

  it.each(['ok', 'error', 'degraded', 'shutting_down'])(
    'acepta el estado general "%s"',
    (status) => {
      expect(HealthReadyResponseSchema.safeParse({ status, details: {} }).success).toBe(true);
    },
  );

  it.each(['up', 'down', 'degraded'])('acepta indicadores en estado "%s"', (status) => {
    const body = { status: 'ok', details: { redis: { status, message: 'detalle' } } };
    expect(HealthReadyResponseSchema.parse(body).details.redis).toEqual({
      status,
      message: 'detalle',
    });
  });

  it('rechaza indicadores con estado desconocido', () => {
    const body = { status: 'error', details: { redis: { status: 'broken' } } };
    expect(HealthReadyResponseSchema.safeParse(body).success).toBe(false);
  });
});
