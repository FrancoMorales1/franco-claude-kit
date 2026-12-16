import { HealthLiveResponseSchema } from '@repo/shared';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import type { z } from 'zod';
import { env } from '@/env';

export const apiUrl = (path: string): string => new URL(path, env.NEXT_PUBLIC_API_URL).toString();

/**
 * @public
 * Respuesta JSON que pasa por el schema de @repo/shared: un mock no puede devolver
 * algo que la API real rechazaría.
 */
export function contractJson<S extends z.ZodType<JsonBodyType>>(
  schema: S,
  data: z.input<S>,
  init?: ResponseInit,
) {
  return HttpResponse.json(schema.parse(data), init);
}

/** Respuestas por defecto de la API en los tests. Cada test puede pisarlas con server.use(). */
export const handlers = [
  http.get(apiUrl('/health/live'), () => contractJson(HealthLiveResponseSchema, { status: 'ok' })),
];
