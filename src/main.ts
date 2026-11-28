import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AllExceptionsFilter } from './common/filters/http-exception.filter.js';
import { TransformInterceptor } from './common/interceptors/transform.interceptor.js';
import { EnvironmentVariables } from './config/env.validation.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // strip properties without a DTO decorator
      forbidNonWhitelisted: true, // reject requests that send unknown properties
      transform: true, // coerce payloads to their DTO class instances
      transformOptions: { enableImplicitConversion: false },
    }),
  );
  app.enableVersioning({
    defaultVersion: '1',
    type: VersioningType.URI,
  });
  const logger = new Logger('Server');

  // Run onModuleDestroy hooks on SIGTERM/SIGINT — lets Redis quit(), BullMQ
  // workers finish in-flight jobs, and TypeORM close cleanly on shutdown.
  app.enableShutdownHooks();
  app.setGlobalPrefix('api');

  app.useGlobalInterceptors(new TransformInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new AllExceptionsFilter());

  const config =
    app.get<ConfigService<EnvironmentVariables, true>>(ConfigService);
  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  logger.log(`Application is running on: http://localhost:${port}/api/v1`);
}
await bootstrap();
