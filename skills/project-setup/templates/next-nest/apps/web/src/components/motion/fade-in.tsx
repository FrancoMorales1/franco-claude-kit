'use client';

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';

interface FadeInProps {
  children: ReactNode;
  /** Segundos de espera antes de animar. */
  delay?: number;
}

/**
 * Aparece con un fade hacia arriba cuando entra en pantalla. Patrón para toda animación:
 * useGSAP (limpia solo al desmontar) + gsap.matchMedia para respetar prefers-reduced-motion.
 */
export function FadeIn({ children, delay = 0 }: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Stryker disable all: valores de diseño (distancia, duración, easing); se ajustan a ojo.
        gsap.from(ref.current, {
          autoAlpha: 0,
          y: 24,
          duration: 0.6,
          delay,
          ease: 'power2.out',
          scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        });
        // Stryker restore all
      });
    },
    { scope: ref, dependencies: [delay] },
  );

  return <div ref={ref}>{children}</div>;
}
