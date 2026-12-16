import type { z } from 'zod';
import { env } from '@/env';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<S extends z.ZodType>(
  method: string,
  path: string,
  responseSchema: S,
  body?: unknown,
): Promise<z.output<S>> {
  const res = await fetch(new URL(path, env.NEXT_PUBLIC_API_URL), {
    method,
    headers: {
      accept: 'application/json',
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new ApiError(res.status, `${method} ${path} → ${res.status}`);
  return responseSchema.parse(await res.json());
}

/** GET tipado: valida la respuesta con el mismo schema de @repo/shared que usa la API. */
export async function apiGet<S extends z.ZodType>(path: string, responseSchema: S) {
  return request('GET', path, responseSchema);
}

/** POST tipado: valida el body antes de enviarlo y la respuesta al recibirla. */
export async function apiPost<B extends z.ZodType, S extends z.ZodType>(
  path: string,
  bodySchema: B,
  body: z.input<B>,
  responseSchema: S,
) {
  return request('POST', path, responseSchema, bodySchema.parse(body));
}
