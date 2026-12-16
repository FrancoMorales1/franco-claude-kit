import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

/**
 * Variables de entorno validadas. Se validan al arrancar `next dev` / `next build`
 * (next.config.ts importa este archivo), así un valor faltante falla temprano.
 * Las NEXT_PUBLIC_* se inyectan en el bundle al compilar.
 */
export const env = createEnv({
  server: {},
  client: {
    NEXT_PUBLIC_API_URL: z.url(),
  },
  runtimeEnv: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  emptyStringAsUndefined: true,
});
