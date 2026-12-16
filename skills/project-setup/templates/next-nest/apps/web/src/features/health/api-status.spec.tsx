import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { apiUrl } from '@/test/msw/handlers';
import { server } from '@/test/msw/server';
import { renderWithProviders } from '@/test/render';
import { ApiStatus } from './api-status';

describe('ApiStatus', () => {
  it('muestra que la API responde', async () => {
    const { queryClient } = renderWithProviders(<ApiStatus />);
    expect(screen.getByText('API: verificando…')).toBeInTheDocument();
    expect(await screen.findByText('API: ok')).toBeInTheDocument();
    // La key es la que otros componentes usan para invalidar o leer este dato.
    expect(queryClient.getQueryData(['health', 'live'])).toEqual({ status: 'ok' });
  });

  it('muestra el error si la API no responde', async () => {
    server.use(http.get(apiUrl('/health/live'), () => new HttpResponse(null, { status: 503 })));
    renderWithProviders(<ApiStatus />);
    expect(await screen.findByText('API: sin conexión')).toBeInTheDocument();
  });
});
