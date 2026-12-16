import { HealthLiveResponseSchema } from '@repo/shared';
import { http, HttpResponse } from 'msw';
import { z } from 'zod';
import { apiUrl } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { ApiError, apiGet, apiPost } from './api-client';

describe('api-client', () => {
  it('devuelve la respuesta validada con el contrato', async () => {
    server.use(
      http.get(apiUrl('/health/live'), () => HttpResponse.json({ status: 'ok', extra: 1 })),
    );
    await expect(apiGet('/health/live', HealthLiveResponseSchema)).resolves.toEqual({
      status: 'ok',
    });
  });

  it('falla si la respuesta no cumple el contrato', async () => {
    server.use(http.get(apiUrl('/health/live'), () => HttpResponse.json({ status: 'down' })));
    await expect(apiGet('/health/live', HealthLiveResponseSchema)).rejects.toThrow();
  });

  it('lanza ApiError con el status si la API responde error', async () => {
    server.use(http.get(apiUrl('/health/live'), () => new HttpResponse(null, { status: 503 })));
    await expect(apiGet('/health/live', HealthLiveResponseSchema)).rejects.toMatchObject({
      name: 'ApiError',
      status: 503,
      message: 'GET /health/live → 503',
    } satisfies Partial<ApiError>);
  });

  it('pide JSON y no manda content-type si no hay body', async () => {
    let headers: Headers | undefined;
    server.use(
      http.get(apiUrl('/health/live'), ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({ status: 'ok' });
      }),
    );
    await apiGet('/health/live', HealthLiveResponseSchema);
    expect(headers?.get('accept')).toBe('application/json');
    expect(headers?.get('content-type')).toBeNull();
  });

  describe('apiPost', () => {
    const Body = z.object({ name: z.string().min(1) });
    const Res = z.object({ id: z.number() });

    it('envía el body como JSON y valida la respuesta', async () => {
      let received: unknown;
      let contentType: string | null = null;
      server.use(
        http.post(apiUrl('/items'), async ({ request }) => {
          contentType = request.headers.get('content-type');
          received = await request.json();
          return HttpResponse.json({ id: 7 }, { status: 201 });
        }),
      );
      await expect(apiPost('/items', Body, { name: 'a' }, Res)).resolves.toEqual({ id: 7 });
      expect(received).toEqual({ name: 'a' });
      expect(contentType).toBe('application/json');
    });

    it('no llama a la API si el body es inválido', async () => {
      const handler = vi.fn(() => HttpResponse.json({ id: 1 }));
      server.use(http.post(apiUrl('/items'), handler));
      await expect(apiPost('/items', Body, { name: '' }, Res)).rejects.toThrow();
      expect(handler).not.toHaveBeenCalled();
    });
  });
});
