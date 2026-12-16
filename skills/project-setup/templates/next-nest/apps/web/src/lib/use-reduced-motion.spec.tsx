import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { matchMediaListenerCount, mockMatchMedia, setReducedMotion } from '@/test/browser-apis';
import { usePrefersReducedMotion } from './use-reduced-motion';

function Probe() {
  return <span>{String(usePrefersReducedMotion())}</span>;
}

describe('usePrefersReducedMotion', () => {
  it('es false por defecto', () => {
    mockMatchMedia({ reducedMotion: false });
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });

  it('es true si el sistema pide reducir movimiento', () => {
    mockMatchMedia({ reducedMotion: true });
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(true);
  });

  it('se actualiza si el usuario cambia la preferencia y deja de escuchar al desmontar', () => {
    mockMatchMedia({ reducedMotion: false });
    const { result, unmount } = renderHook(() => usePrefersReducedMotion());
    act(() => setReducedMotion(true));
    expect(result.current).toBe(true);
    unmount();
    expect(matchMediaListenerCount()).toBe(0);
  });

  it('en el servidor asume que no hay preferencia', () => {
    mockMatchMedia({ reducedMotion: true });
    expect(renderToString(<Probe />)).toBe('<span>false</span>');
  });
});
