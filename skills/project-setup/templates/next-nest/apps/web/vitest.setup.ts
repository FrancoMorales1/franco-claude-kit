/// <reference types="vitest/globals" />
import '@testing-library/jest-dom/vitest';
import { mockMatchMedia, stubResizeObserver } from './src/test/browser-apis';
import { server } from './src/test/msw/server';

// GSAP consulta matchMedia apenas se importa: los stubs tienen que existir antes.
mockMatchMedia({ reducedMotion: false });
stubResizeObserver();

// Un request a la API sin handler hace fallar el test: nada sale a la red.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => mockMatchMedia({ reducedMotion: false }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
