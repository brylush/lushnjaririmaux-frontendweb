import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { mealPlanRecipes, mealPlans } from '../drizzle/schema';
import { buildShoppingList } from '../shopping_list/shopping_list.builder';
import { ShoppingListResponseDto } from '../shopping_list/shopping_list.dto';
import type { Unit } from '../shopping_list/units';
import { Role, type Session } from '../types/auth';
import {
  CreateMealPlanRequestDto,
  MealPlanListResponseDto,
  MealPlanResponseDto,
  UpdateMealPlanRequestDto,
} from './meal_plan.dto';

type Transaction = Parameters<
  Parameters<DatabaseProvider['transaction']>[0]
>[0];

const WITH_RECIPES = {
  recipes: {
    columns: { day: true, servings: true },
    with: {
      recipe: { columns: { id: true, name: true, servings: true } },
    },
    orderBy: mealPlanRecipes.day,
  },
} as const;

@Injectable()
export class MealPlanService {
  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
  ) {}

  private isAdmin(user: Session): boolean {
    return user.roles.includes(Role.ADMIN);
  }

  // tussentabel zonder eigen service: de geplande recepten worden samen met de planning bewaard
  private async insertRecipes(
    tx: Transaction,
    mealPlanId: number,
    { recipes }: UpdateMealPlanRequestDto,
  ): Promise<void> {
    // Drizzle aanvaardt geen insert met een lege array
    if (recipes.length) {
      await tx.insert(mealPlanRecipes).values(
        recipes.map(({ recipeId, day, servings }) => ({
          mealPlanId,
          recipeId,
          day,
          servings,
        })),
      );
    }
  }

  async getAll(user: Session): Promise<MealPlanListResponseDto> {
    const items = await this.db.query.mealPlans.findMany({
      // een admin ziet alle planningen, een gebruiker enkel de zijne
      where: this.isAdmin(user) ? undefined : eq(mealPlans.userId, user.id),
      orderBy: mealPlans.weekStart,
      with: WITH_RECIPES,
    });
    return { items };
  }

  async getById(id: number, user: Session): Promise<MealPlanResponseDto> {
    const mealPlan = await this.db.query.mealPlans.findFirst({
      where: eq(mealPlans.id, id),
      with: WITH_RECIPES,
    });

    // 404 i.p.v. 403: niet verklappen dat de planning van iemand anders bestaat
    if (!mealPlan || (mealPlan.userId !== user.id && !this.isAdmin(user))) {
      throw new NotFoundException('No meal plan with this id exists');
    }

    return mealPlan;
  }

  async create(
    dto: CreateMealPlanRequestDto,
    user: Session,
  ): Promise<MealPlanResponseDto> {
    // transactie: bij een onbekend recept blijft er geen lege planning achter
    const id = await this.db.transaction(async (tx) => {
      const [newMealPlan] = await tx
        .insert(mealPlans)
        .values({ userId: user.id, weekStart: dto.weekStart })
        .$returningId();
      await this.insertRecipes(tx, newMealPlan.id, dto);
      return newMealPlan.id;
    });

    return this.getById(id, user);
  }

  async updateById(
    id: number,
    dto: UpdateMealPlanRequestDto,
    user: Session,
  ): Promise<MealPlanResponseDto> {
    await this.getById(id, user);

    // de geplande recepten worden volledig vervangen
    await this.db.transaction(async (tx) => {
      await tx
        .update(mealPlans)
        .set({ weekStart: dto.weekStart })
        .where(eq(mealPlans.id, id));
      await tx
        .delete(mealPlanRecipes)
        .where(eq(mealPlanRecipes.mealPlanId, id));
      await this.insertRecipes(tx, id, dto);
    });

    return this.getById(id, user);
  }

  async deleteById(id: number, user: Session): Promise<void> {
    await this.getById(id, user);
    await this.db.delete(mealPlans).where(eq(mealPlans.id, id));
  }

  // domeinlogica: alle ingrediënten van de week, omgerekend naar het geplande aantal porties en opgeteld
  async getShoppingList(
    id: number,
    user: Session,
  ): Promise<ShoppingListResponseDto> {
    await this.getById(id, user);

    const planned = await this.db.query.mealPlanRecipes.findMany({
      where: eq(mealPlanRecipes.mealPlanId, id),
      columns: { servings: true },
      with: {
        recipe: {
          columns: { servings: true },
          with: {
            ingredients: {
              columns: { amount: true, unit: true },
              with: { ingredient: true },
            },
          },
        },
      },
    });

    const rows = planned.flatMap(({ servings, recipe }) =>
      recipe.ingredients.map(({ amount, unit, ingredient }) => ({
        ingredientId: ingredient.id,
        ingredientName: ingredient.name,
        amount,
        unit: unit as Unit,
        recipeServings: recipe.servings,
        plannedServings: servings,
      })),
    );

    const items = buildShoppingList(rows).sort((a, b) =>
      a.ingredientName.localeCompare(b.ingredientName),
    );
    return { items };
  }
}
