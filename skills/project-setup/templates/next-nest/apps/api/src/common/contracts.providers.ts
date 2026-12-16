import { StandardSchemaSerializerInterceptor, StandardSchemaValidationPipe } from '@nestjs/common';
import type { Provider } from '@nestjs/common';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';

/**
 * Validación global con los schemas Zod de @repo/shared (Standard Schema, nativo en Nest):
 * - Entrada: @Body/@Query/@Param({ schema }) → 400 si no cumple; devuelve el valor parseado.
 * - Salida: @SerializeOptions({ schema }) → quita campos que no están en el schema; 500 si no cumple.
 *
 * test/contract-coverage.spec.ts obliga a que todos los endpoints declaren ambos.
 */
export const contractProviders: Provider[] = [
  { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  { provide: APP_INTERCEPTOR, useClass: StandardSchemaSerializerInterceptor },
];
