import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, type HealthCheckResult } from '@nestjs/terminus';
import { ApiServiceUnavailableResponse } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import {
  HealthLiveResponseSchema,
  HealthReadyResponseSchema,
  type HealthLiveResponse,
} from '@repo/shared';
import { Returns } from '../common/returns.decorator.js';
import { InfraHealthIndicators } from './health.indicators.js';

@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: InfraHealthIndicators,
  ) {}

  /** Liveness: el proceso está vivo. No consulta dependencias. */
  @Get('live')
  @Returns(HealthLiveResponseSchema)
  live(): HealthLiveResponse {
    return { status: 'ok' };
  }

  /**
   * Readiness: Postgres y Redis responden. 503 si alguno falla.
   * Devuelve el tipo de Terminus (más estricto que el contrato); @Returns valida la forma igual.
   */
  @Get('ready')
  @HealthCheck({ swaggerDocumentation: false })
  @Returns(HealthReadyResponseSchema)
  @ApiServiceUnavailableResponse({ standardSchema: HealthReadyResponseSchema })
  ready(): Promise<HealthCheckResult> {
    return this.health.check([() => this.indicators.database(), () => this.indicators.cache()]);
  }
}
