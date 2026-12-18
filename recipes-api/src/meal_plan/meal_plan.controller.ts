import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/currentUser.decorator';
import { ShoppingListResponseDto } from '../shopping_list/shopping_list.dto';
import type { Session } from '../types/auth';
import {
  CreateMealPlanRequestDto,
  MealPlanListResponseDto,
  MealPlanResponseDto,
  UpdateMealPlanRequestDto,
} from './meal_plan.dto';
import { MealPlanService } from './meal_plan.service';

// elke gebruiker beheert enkel zijn eigen weekplanningen, een admin ziet alles
@ApiTags('Meal plans')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - you need to be signed in',
})
@Controller('meal-plans')
export class MealPlanController {
  constructor(private readonly mealPlanService: MealPlanService) {}

  @ApiOkResponse({
    description: 'Get all meal plans of the signed in user',
    type: MealPlanListResponseDto,
  })
  @Get()
  async getAllMealPlans(
    @CurrentUser() user: Session,
  ): Promise<MealPlanListResponseDto> {
    return this.mealPlanService.getAll(user);
  }

  @ApiOkResponse({
    description: 'Get meal plan by ID',
    type: MealPlanResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Meal plan not found' })
  @Get(':id')
  async getMealPlanById(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: Session,
  ): Promise<MealPlanResponseDto> {
    return this.mealPlanService.getById(id, user);
  }

  @ApiCreatedResponse({
    description: 'Create meal plan for the signed in user',
    type: MealPlanResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Recipe not found' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createMealPlan(
    @Body() createMealPlanDto: CreateMealPlanRequestDto,
    @CurrentUser() user: Session,
  ): Promise<MealPlanResponseDto> {
    return this.mealPlanService.create(createMealPlanDto, user);
  }

  @ApiOkResponse({ description: 'Update meal plan', type: MealPlanResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Meal plan or recipe not found' })
  @Put(':id')
  async updateMealPlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMealPlanDto: UpdateMealPlanRequestDto,
    @CurrentUser() user: Session,
  ): Promise<MealPlanResponseDto> {
    return this.mealPlanService.updateById(id, updateMealPlanDto, user);
  }

  @ApiNoContentResponse({ description: 'Delete meal plan' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Meal plan not found' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMealPlan(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: Session,
  ): Promise<void> {
    await this.mealPlanService.deleteById(id, user);
  }

  // de boodschappenlijst is geen tabel: ze wordt telkens berekend uit de planning
  @ApiOkResponse({
    description:
      'Shopping list of the meal plan: ingredients summed and scaled to the planned servings',
    type: ShoppingListResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Meal plan not found' })
  @Get(':id/shopping-list')
  async getShoppingList(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: Session,
  ): Promise<ShoppingListResponseDto> {
    return this.mealPlanService.getShoppingList(id, user);
  }
}
