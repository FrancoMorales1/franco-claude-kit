/// <reference types="vite/client" />
import { Body, Controller, Get, Post, Query, Req, SerializeOptions } from '@nestjs/common';
import * as shared from '@repo/shared';
import { z } from 'zod';
import {
  collectSchemas,
  findContractViolations,
  findControllers,
} from './support/contract-coverage.js';

// Todos los controllers de la app, sin levantar Nest ni bases de datos.
const controllerModules = import.meta.glob<Record<string, unknown>>('../src/**/*.controller.ts', {
  eager: true,
});

describe('Contratos de la API', () => {
  const sharedSchemas = collectSchemas(shared);
  const controllers = findControllers(Object.values(controllerModules));

  it('encuentra los controllers de la app', () => {
    expect(controllers.length).toBeGreaterThan(0);
  });

  it('todos los endpoints validan entrada y salida con schemas de @repo/shared', () => {
    expect(findContractViolations(controllers, sharedSchemas)).toEqual([]);
  });

  // Si Nest cambia cómo guarda la metadata, este test falla en vez de dejar pasar todo.
  it('autochequeo: detecta endpoints sin contrato', () => {
    @Controller('fixture')
    class FixtureController {
      @Get()
      noOutput() {
        return {};
      }

      @Post()
      @SerializeOptions({ schema: z.object({ ok: z.boolean() }) })
      unvalidated(
        @Body() _body: unknown,
        @Query({ schema: z.object({}) }) _query: unknown,
        @Req() _req: unknown,
      ) {
        return { ok: true };
      }
    }

    const problems = findContractViolations([FixtureController], sharedSchemas).map(
      (v) => `${v.route}: ${v.problem}`,
    );

    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/FixtureController\.noOutput: salida sin schema/),
        expect.stringMatching(/FixtureController\.unvalidated: el schema de salida no se exporta/),
        expect.stringMatching(
          /FixtureController\.unvalidated: parámetro 0: @Body\(\) sin \{ schema \}/,
        ),
        expect.stringMatching(
          /FixtureController\.unvalidated: parámetro 1: el schema de @Query\(\)/,
        ),
        expect.stringMatching(/FixtureController\.unvalidated: parámetro 2: @Req\(\) saltea/),
      ]),
    );
    expect(problems).toHaveLength(5);
  });
});
