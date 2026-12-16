'use client';

import Chip from '@mui/material/Chip';
import { HealthLiveResponseSchema } from '@repo/shared';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api-client';

/** Indicador de conexión con la API. Ejemplo de query con TanStack Query + contrato compartido. */
export function ApiStatus() {
  const { isPending, isError } = useQuery({
    queryKey: ['health', 'live'],
    queryFn: () => apiGet('/health/live', HealthLiveResponseSchema),
  });

  if (isPending) return <Chip label="API: verificando…" />;
  if (isError) return <Chip color="error" label="API: sin conexión" />;
  return <Chip color="success" label="API: ok" />;
}
