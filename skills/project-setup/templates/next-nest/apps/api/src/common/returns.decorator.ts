import { applyDecorators, HttpStatus, SerializeOptions } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import type { z } from 'zod';

/**
 * Declara el contrato de salida de un endpoint: valida la respuesta con el schema
 * (StandardSchemaSerializerInterceptor) y la documenta en OpenAPI. Usar siempre este
 * decorador en vez de @SerializeOptions suelto. En POST pasar el status real (201).
 */
export function Returns(schema: z.ZodType, status: number = HttpStatus.OK) {
  return applyDecorators(
    SerializeOptions({ schema }),
    ApiResponse({ status, standardSchema: schema }),
  );
}
