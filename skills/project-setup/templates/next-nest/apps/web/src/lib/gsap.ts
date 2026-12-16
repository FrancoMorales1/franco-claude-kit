/**
 * Punto único de entrada a GSAP: registra los plugins una sola vez.
 * Importar solo desde componentes cliente ('use client'). Licencia: GSAP "Standard
 * no-charge license" (uso libre, incluido comercial, salvo herramientas que compitan con Webflow).
 */
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };
