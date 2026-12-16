import { makeQueryClient } from './query-client';

describe('makeQueryClient', () => {
  it('considera frescos los datos por un minuto (evita refetch al hidratar)', () => {
    expect(makeQueryClient().getDefaultOptions().queries?.staleTime).toBe(60_000);
  });

  it('crea un cliente nuevo en cada llamada', () => {
    expect(makeQueryClient()).not.toBe(makeQueryClient());
  });
});
