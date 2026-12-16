// APIs del navegador que jsdom no implementa.

type Listener =
  | EventListenerOrEventListenerObject
  | ((this: MediaQueryList, event: MediaQueryListEvent) => unknown);

let reducedMotion = false;
const listeners = new Set<Listener>();

function matchesQuery(media: string): boolean {
  if (media.includes('prefers-reduced-motion: reduce')) return reducedMotion;
  if (media.includes('prefers-reduced-motion: no-preference')) return !reducedMotion;
  return false;
}

/** Instala matchMedia con la preferencia de movimiento reducido elegida. */
export function mockMatchMedia(options: { reducedMotion: boolean }): void {
  reducedMotion = options.reducedMotion;
  listeners.clear();
  window.matchMedia = (media: string): MediaQueryList => ({
    get matches() {
      return matchesQuery(media);
    },
    media,
    onchange: null,
    addEventListener: (_type: string, listener: Listener) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: Listener) => {
      listeners.delete(listener);
    },
    addListener: (listener: Listener | null) => {
      if (listener) listeners.add(listener);
    },
    removeListener: (listener: Listener | null) => {
      if (listener) listeners.delete(listener);
    },
    dispatchEvent: () => false,
  });
}

/** Simula que el usuario cambia la preferencia en el sistema operativo. */
export function setReducedMotion(value: boolean): void {
  reducedMotion = value;
  const event = Object.assign(new Event('change'), { matches: value, media: '' });
  listeners.forEach((listener) => {
    if (typeof listener === 'function') listener.call(window.matchMedia(''), event);
    else listener.handleEvent(event);
  });
}

/** Cantidad de listeners de matchMedia activos (para verificar que se limpian). */
export function matchMediaListenerCount(): number {
  return listeners.size;
}

/** ResizeObserver vacío (lo usan Lenis y varios componentes de MUI). */
export function stubResizeObserver(): void {
  globalThis.ResizeObserver ??= class {
    observe = () => {};

    unobserve = () => {};

    disconnect = () => {};
  };
}
