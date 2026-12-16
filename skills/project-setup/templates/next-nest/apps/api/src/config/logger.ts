import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Params } from 'nestjs-pino';
import type { Env } from './env.js';

/** Usa el x-request-id que llega (o genera uno) y lo devuelve en la respuesta. */
export function requestId(req: IncomingMessage, res: ServerResponse): string {
  const incoming = req.headers['x-request-id'];
  const id = (Array.isArray(incoming) ? incoming[0] : incoming) || randomUUID();
  res.setHeader('x-request-id', id);
  return id;
}

/** Los probes de health llegan cada pocos segundos: no se loguean (si fallan, Terminus loguea el error). */
export function isHealthProbe(req: IncomingMessage): boolean {
  return req.url?.startsWith('/health') ?? false;
}

/** Logs JSON estructurados (pino). En desarrollo, legibles con pino-pretty; en tests, silenciados. */
export function loggerParams(env: Pick<Env, 'NODE_ENV' | 'LOG_LEVEL'>): Params {
  return {
    pinoHttp: {
      level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
      genReqId: requestId,
      autoLogging: { ignore: isHealthProbe },
      redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
      transport:
        env.NODE_ENV === 'development'
          ? { target: 'pino-pretty', options: { singleLine: true } }
          : undefined,
    },
  };
}
