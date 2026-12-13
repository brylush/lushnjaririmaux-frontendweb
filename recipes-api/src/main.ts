import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { CorsConfig, ServerConfig } from './config/configuration';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');

  const config = app.get(ConfigService<ServerConfig>);
  const port = config.get<number>('port')!;
  const cors = config.get<CorsConfig>('cors')!;

  // enkel deze origins (de front-end) mogen de API vanuit de browser aanspreken
  app.enableCors({
    origin: cors.origins,
    maxAge: cors.maxAge,
  });

  await app.listen(port);
}
void bootstrap();
