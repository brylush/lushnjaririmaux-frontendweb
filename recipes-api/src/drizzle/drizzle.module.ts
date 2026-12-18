import { Logger, Module, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import path from 'node:path';
import {
  type DatabaseProvider,
  DrizzleAsyncProvider,
  drizzleProvider,
  InjectDrizzle,
} from './drizzle.provider';

@Module({
  providers: [drizzleProvider],
  exports: [DrizzleAsyncProvider],
})
export class DrizzleModule implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DrizzleModule.name);

  constructor(@InjectDrizzle() private readonly db: DatabaseProvider) {}

  // migraties bij het opstarten: ook in Docker en op de server is het schema meteen up-to-date (cursus H4)
  async onModuleInit() {
    this.logger.log('⏳ Running migrations...');
    await migrate(this.db, {
      migrationsFolder: path.resolve('migrations'),
    });
    this.logger.log('✅ Migrations completed!');
  }

  async onModuleDestroy() {
    await this.db.$client.end();
  }
}
