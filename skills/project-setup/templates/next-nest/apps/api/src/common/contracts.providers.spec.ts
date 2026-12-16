import { StandardSchemaSerializerInterceptor, StandardSchemaValidationPipe } from '@nestjs/common';
import type { ClassProvider, ValueProvider } from '@nestjs/common';
import { APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { contractProviders } from './contracts.providers.js';

describe('contractProviders', () => {
  it('registra la validación de entrada como pipe global', () => {
    const pipe = contractProviders.find(
      (p): p is ValueProvider => typeof p === 'object' && p.provide === APP_PIPE,
    );
    expect(pipe?.useValue).toBeInstanceOf(StandardSchemaValidationPipe);
  });

  it('registra la validación de salida como interceptor global', () => {
    const interceptor = contractProviders.find(
      (p): p is ClassProvider => typeof p === 'object' && p.provide === APP_INTERCEPTOR,
    );
    expect(interceptor?.useClass).toBe(StandardSchemaSerializerInterceptor);
  });
});
