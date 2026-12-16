import { render, screen } from '@testing-library/react';
import type Lenis from 'lenis';
import { useLenis } from 'lenis/react';
import { useEffect } from 'react';
import { gsap } from '@/lib/gsap';
import { mockMatchMedia } from '@/test/browser-apis';
import { SmoothScroll } from './smooth-scroll';

function CaptureLenis({ onReady }: { onReady: (lenis: Lenis) => void }) {
  const lenis = useLenis();
  useEffect(() => {
    if (lenis) onReady(lenis);
  }, [lenis, onReady]);
  return null;
}

describe('SmoothScroll', () => {
  afterEach(() => {
    document.documentElement.className = '';
    vi.restoreAllMocks();
  });

  it('mueve Lenis con el reloj de GSAP y se desconecta al desmontar', async () => {
    const add = vi.spyOn(gsap.ticker, 'add');
    const remove = vi.spyOn(gsap.ticker, 'remove');
    const lagSmoothing = vi.spyOn(gsap.ticker, 'lagSmoothing');
    let lenis: Lenis | undefined;
    const { unmount } = render(
      <SmoothScroll>
        <CaptureLenis
          onReady={(instance) => {
            lenis = instance;
          }}
        />
      </SmoothScroll>,
    );
    await vi.waitFor(() => expect(lenis).toBeDefined());

    const update = add.mock.calls.at(-1)?.[0];
    const raf = vi.spyOn(lenis!, 'raf');
    update?.(2, 0, 0, 0);
    expect(raf).toHaveBeenCalledWith(2000);
    expect(lagSmoothing).toHaveBeenCalledWith(0);

    unmount();
    expect(remove).toHaveBeenCalledWith(update);
  });

  it('con movimiento reducido no engancha nada al ticker', () => {
    mockMatchMedia({ reducedMotion: true });
    const add = vi.spyOn(gsap.ticker, 'add');
    render(<SmoothScroll>contenido</SmoothScroll>);
    expect(add).not.toHaveBeenCalled();
  });

  it('activa Lenis sobre el documento', () => {
    mockMatchMedia({ reducedMotion: false });
    render(<SmoothScroll>contenido</SmoothScroll>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('lenis');
  });

  it('usa el scroll nativo si el usuario pide reducir movimiento', () => {
    mockMatchMedia({ reducedMotion: true });
    render(<SmoothScroll>contenido</SmoothScroll>);
    expect(screen.getByText('contenido')).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('lenis');
  });
});
