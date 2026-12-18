import { Module } from '@nestjs/common';
import { DrizzleModule } from '../drizzle/drizzle.module';
import { MealPlanController } from './meal_plan.controller';
import { MealPlanService } from './meal_plan.service';

@Module({
  imports: [DrizzleModule],
  controllers: [MealPlanController],
  providers: [MealPlanService],
})
export class MealPlanModule {}
