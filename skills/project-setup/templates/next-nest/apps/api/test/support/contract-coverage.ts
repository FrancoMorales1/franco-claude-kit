import 'reflect-metadata';
import { SerializeOptions } from '@nestjs/common';
// `internal` es el módulo que usan los propios paquetes de Nest para leer esta metadata.
// No es API pública: si Nest lo cambia, el autochequeo de contract-coverage.spec.ts falla.
import {
  CONTROLLER_WATERMARK,
  METHOD_METADATA,
  ROUTE_ARGS_METADATA,
  RouteParamtypes,
} from '@nestjs/common/internal';

// Key con la que @SerializeOptions guarda su metadata (Nest no la exporta como constante).
const SERIALIZE_OPTIONS_KEY = SerializeOptions({}).KEY;

/** Parámetros de entrada que deben declarar `{ schema }`. */
const VALIDATED_PARAMS = new Map<number, string>([
  [RouteParamtypes.BODY, '@Body'],
  [RouteParamtypes.QUERY, '@Query'],
  [RouteParamtypes.PARAM, '@Param'],
  [RouteParamtypes.RAW_BODY, '@RawBody'],
]);

/** Parámetros que saltean la validación y no se permiten en endpoints. */
const FORBIDDEN_PARAMS = new Map<number, string>([[RouteParamtypes.REQUEST, '@Req']]);

type ControllerClass = abstract new (...args: never[]) => unknown;

interface RouteArgMetadata {
  index: number;
  schema?: unknown;
}

export interface ContractViolation {
  route: string;
  problem: string;
}

function isStandardSchema(value: unknown): boolean {
  return typeof value === 'object' && value !== null && '~standard' in value;
}

/** Schemas exportados por un módulo (por ejemplo, `import * as shared from '@repo/shared'`). */
export function collectSchemas(moduleExports: Record<string, unknown>): Set<unknown> {
  return new Set(Object.values(moduleExports).filter(isStandardSchema));
}

/** Clases marcadas con @Controller() entre los exports de los módulos dados. */
export function findControllers(modules: Record<string, unknown>[]): ControllerClass[] {
  const found = new Set<ControllerClass>();
  for (const moduleExports of modules) {
    for (const value of Object.values(moduleExports)) {
      if (
        typeof value === 'function' &&
        Reflect.getMetadata(CONTROLLER_WATERMARK, value) === true
      ) {
        found.add(value as ControllerClass);
      }
    }
  }
  return [...found];
}

function routeHandlerNames(controller: ControllerClass): string[] {
  const names = new Set<string>();
  for (
    let proto = controller.prototype as object | null;
    proto && proto !== Object.prototype;
    proto = Object.getPrototypeOf(proto) as object | null
  ) {
    for (const name of Object.getOwnPropertyNames(proto)) {
      const member = (proto as Record<string, unknown>)[name];
      if (
        name !== 'constructor' &&
        typeof member === 'function' &&
        Reflect.getMetadata(METHOD_METADATA, member) !== undefined
      ) {
        names.add(name);
      }
    }
  }
  return [...names];
}

/**
 * Revisa que cada endpoint:
 *  - declare schema de salida con @SerializeOptions({ schema }) (en el método o en la clase),
 *  - declare `{ schema }` en cada @Body/@Query/@Param/@RawBody,
 *  - no use @Req() (lee el request crudo, sin validar),
 *  - use solo schemas exportados desde el paquete compartido.
 */
export function findContractViolations(
  controllers: ControllerClass[],
  sharedSchemas: Set<unknown>,
): ContractViolation[] {
  const violations: ContractViolation[] = [];

  for (const controller of controllers) {
    for (const name of routeHandlerNames(controller)) {
      const route = `${controller.name}.${name}`;
      const handler = (controller.prototype as Record<string, unknown>)[name] as object;

      const outputSchema: unknown =
        Reflect.getMetadata(SERIALIZE_OPTIONS_KEY, handler)?.schema ??
        Reflect.getMetadata(SERIALIZE_OPTIONS_KEY, controller)?.schema;
      if (!outputSchema) {
        violations.push({
          route,
          problem: 'salida sin schema: agregar @SerializeOptions({ schema })',
        });
      } else if (!sharedSchemas.has(outputSchema)) {
        violations.push({
          route,
          problem: 'el schema de salida no se exporta desde el paquete shared',
        });
      }

      const args: Record<string, RouteArgMetadata> =
        Reflect.getMetadata(ROUTE_ARGS_METADATA, controller, name) ?? {};
      for (const [key, arg] of Object.entries(args)) {
        const paramtype = Number(key.split(':')[0]);
        const forbidden = FORBIDDEN_PARAMS.get(paramtype);
        const label = VALIDATED_PARAMS.get(paramtype);
        if (forbidden) {
          violations.push({
            route,
            problem: `parámetro ${arg.index}: ${forbidden}() saltea la validación; usar @Body/@Query/@Param con schema o un decorador propio`,
          });
        } else if (label && !arg.schema) {
          violations.push({ route, problem: `parámetro ${arg.index}: ${label}() sin { schema }` });
        } else if (label && !sharedSchemas.has(arg.schema)) {
          violations.push({
            route,
            problem: `parámetro ${arg.index}: el schema de ${label}() no se exporta desde el paquete shared`,
          });
        }
        // Otros parámetros (decoradores propios con createParamDecorator, @Headers, etc.) no se revisan.
      }
    }
  }

  return violations;
}
