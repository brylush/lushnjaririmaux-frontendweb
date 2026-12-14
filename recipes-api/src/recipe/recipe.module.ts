import { Module } from '@nestjs/common';
import { RecipeController } from './recipe.controller';
import { RecipeService } from './recipe.service';
import { DrizzleModule } from '../drizzle/drizzle.module';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [DrizzleModule, StorageModule],
  controllers: [RecipeController],
  providers: [RecipeService],
})
export class RecipeModule {}
