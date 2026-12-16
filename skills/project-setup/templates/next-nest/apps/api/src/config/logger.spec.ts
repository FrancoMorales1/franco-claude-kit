import type { IncomingMessage, ServerResponse } from 'node:http';
import { isHealthProbe, loggerParams, requestId } from './logger.js';

const fakeRes = () => {
  const headers: Record<string, string> = {};
  return {
    headers,
    res: {
      setHeader: (k: string, v: string) => Object.assign(headers, { [k]: v }),
    } as unknown as ServerResponse,
  };
};

describe('loggerParams', () => {
  it('silencia los logs en tests', () => {
    expect(loggerParams({ NODE_ENV: 'test', LOG_LEVEL: 'debug' }).pinoHttp).toMatchObject({
      level: 'silent',
    });
  });

  it('usa pino-pretty solo en desarrollo', () => {
    const dev = loggerParams({ NODE_ENV: 'development', LOG_LEVEL: 'info' }).pinoHttp;
    const prod = loggerParams({ NODE_ENV: 'production', LOG_LEVEL: 'warn' }).pinoHttp;
    expect(dev).toMatchObject({ level: 'info', transport: { target: 'pino-pretty' } });
    expect(prod).toMatchObject({ level: 'warn', transport: undefined });
  });
});

describe('requestId', () => {
  it('reutiliza el x-request-id recibido y lo devuelve', () => {
    const { headers, res } = fakeRes();
    const req = { headers: { 'x-request-id': 'abc' } } as unknown as IncomingMessage;
    expect(requestId(req, res)).toBe('abc');
    expect(headers['x-request-id']).toBe('abc');
  });

  it('genera uno nuevo si no viene', () => {
    const { headers, res } = fakeRes();
    const id = requestId({ headers: {} } as IncomingMessage, res);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(headers['x-request-id']).toBe(id);
  });
});

describe('isHealthProbe', () => {
  it.each([
    ['/health/live', true],
    ['/health/ready', true],
    ['/users', false],
    [undefined, false],
  ])('%s → %s', (url, expected) => {
    expect(isHealthProbe({ url } as IncomingMessage)).toBe(expected);
  });
});
