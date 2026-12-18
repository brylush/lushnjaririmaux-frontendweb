import {
  BadRequestException,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { DrizzleQueryErrorFilter } from '../../src/drizzle/drizzle-query-error.filter';
import { formatValidationErrors } from '../../src/lib/format-validation-errors';
import { StorageService } from '../../src/storage/storage.service';

// in de testen geen echte RustFS nodig: de opslag wordt vervangen door deze nep-versie
export const storageMock = {
  upload: jest.fn((file: Express.Multer.File) =>
    Promise.resolve(`recipes/${file.originalname}`),
  ),
  remove: jest.fn(() => Promise.resolve()),
  getUrl: jest.fn((key: string) => `http://storage.test/${key}`),
};

// zelfde pipes en filters als in src/main.ts
export async function createTestApp(): Promise<INestApplication> {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(StorageService)
    .useValue(storageMock)
    .compile();

  const app = moduleFixture.createNestApplication();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      forbidUnknownValues: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException({
          details: { body: formatValidationErrors(errors) },
        }),
    }),
  );
  app.useGlobalFilters(new DrizzleQueryErrorFilter());
  await app.init();
  return app;
}
