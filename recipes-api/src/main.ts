import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { CorsConfig, ServerConfig } from './config/configuration';
import { DrizzleQueryErrorFilter } from './drizzle/drizzle-query-error.filter';
import { formatValidationErrors } from './lib/format-validation-errors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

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

  await app.listen(port);
}
void bootstrap();
