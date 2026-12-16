import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { ENV, type Env } from './config/env.js';

export const DOCS_PATH = 'docs';

/** Configuración HTTP común a main.ts y a los tests: logs, seguridad, CORS y OpenAPI. */
export function configureApp(app: INestApplication): Env {
  const env = app.get<Env>(ENV);
  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.enableCors({ origin: env.CORS_ORIGIN, credentials: true });
  app.enableShutdownHooks();

  if (env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder().setTitle('API').setVersion('1.0').build();
    // Swagger UI en /docs y el JSON en /docs-json.
    SwaggerModule.setup(DOCS_PATH, app, () => SwaggerModule.createDocument(app, config));
  }
  return env;
}
