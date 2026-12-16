import { env } from '@/env';

// Garantía de vitest.setup.ts: un request sin handler es un error de MSW, no un aviso.
describe('MSW', () => {
  it('trata como error los requests sin handler', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await fetch(new URL('/sin-handler', env.NEXT_PUBLIC_API_URL)).catch(() => {});
    expect(error).toHaveBeenCalledWith(expect.stringMatching(/without a matching request handler/));
    error.mockRestore();
  });
});
