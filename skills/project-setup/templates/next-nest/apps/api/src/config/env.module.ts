import { Global, Module } from '@nestjs/common';
import { ENV, loadEnv } from './env.js';

/** Expone las variables de entorno validadas como el token ENV en toda la app. */
@Global()
@Module({
  providers: [{ provide: ENV, useFactory: () => loadEnv() }],
  exports: [ENV],
})
export class EnvModule {}
