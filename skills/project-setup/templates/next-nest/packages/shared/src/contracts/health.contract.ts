import { z } from 'zod';

/** GET /health/live: el proceso responde (no mira dependencias). */
export const HealthLiveResponseSchema = z.object({ status: z.literal('ok') });
export type HealthLiveResponse = z.infer<typeof HealthLiveResponseSchema>;

// z.object descarta las claves no declaradas: es una lista blanca de lo que sale de la API.
const HealthIndicatorSchema = z.object({
  status: z.enum(['up', 'down', 'degraded']),
  responseTime: z.number().optional(),
  message: z.string().optional(),
});
const HealthIndicatorsSchema = z.record(z.string(), HealthIndicatorSchema);

/** GET /health/ready: estado de cada dependencia (base de datos, Redis...). */
export const HealthReadyResponseSchema = z.object({
  status: z.enum(['ok', 'error', 'degraded', 'shutting_down']),
  info: HealthIndicatorsSchema.optional(),
  error: HealthIndicatorsSchema.optional(),
  details: HealthIndicatorsSchema,
});
export type HealthReadyResponse = z.infer<typeof HealthReadyResponseSchema>;
