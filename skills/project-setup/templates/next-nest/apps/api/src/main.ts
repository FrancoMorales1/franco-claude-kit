import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { loadDotEnv } from './config/dotenv.js';

loadDotEnv();
const app = await NestFactory.create(AppModule, { bufferLogs: true });
const env = configureApp(app);
await app.listen(env.PORT);
