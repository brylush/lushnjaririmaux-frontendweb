import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { CorsConfig, LogConfig, ServerConfig } from './config/configuration';
import CustomLogger from './core/customLogger';
import { DrizzleQueryErrorFilter } from './drizzle/drizzle-query-error.filter';
import { formatValidationErrors } from './lib/format-validation-errors';

async function bootstrap() {
  // de ConfigService bestaat nog niet voor de app gemaakt is: daarom process.env
  const app = await NestFactory.create(AppModule, {
    logger: process.env.LOG_DISABLED === 'true' ? false : undefined,
  });
  app.setGlobalPrefix('api');
  // zonder shutdown hooks loopt onModuleDestroy (connectie sluiten) niet bij SIGTERM, bv. docker stop
  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      transform: true,
      // fouten per veld groeperen: { details: { body: { name: [...] } } }
      exceptionFactory: (errors) =>
        new BadRequestException({
          details: { body: formatValidationErrors(errors) },
        }),
    }),
  );
  app.useGlobalFilters(new DrizzleQueryErrorFilter());

  const config = app.get(ConfigService<ServerConfig>);
  const port = config.get<number>('port')!;
  const cors = config.get<CorsConfig>('cors')!;
  const log = config.get<LogConfig>('log')!;

  if (!log.disabled) {
    app.useLogger(new CustomLogger({ logLevels: log.levels }));
  }

  // enkel deze origins (de front-end) mogen de API vanuit de browser aanspreken
  app.enableCors({
    origin: cors.origins,
    maxAge: cors.maxAge,
  });

  // Swagger UI op /docs, de OpenAPI-specificatie als JSON op /docs-json
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Recipes Web Services')
    .setDescription('API for recipes, ingredients, tags and recipe images')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port, () => {
    new Logger().log(`🚀 Server listening on http://127.0.0.1:${port}`);
  });
}
void bootstrap();
