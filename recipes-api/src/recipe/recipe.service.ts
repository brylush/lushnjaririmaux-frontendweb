import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Readable } from 'node:stream';
import type { ServerConfig } from '../config/configuration';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { recipeIngredients, recipes, recipeTags } from '../drizzle/schema';
import { StorageService } from '../storage/storage.service';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';
import { TagResponseDto } from '../tag/tag.dto';

type Recipe = typeof recipes.$inferSelect;
// de lijst toont geen stappen: die horen bij de details
type RecipeWithTags = Omit<Recipe, 'instructions'> & {
  tags: { tag: TagResponseDto }[];
};
type Transaction = Parameters<
  Parameters<DatabaseProvider['transaction']>[0]
>[0];

@Injectable()
export class RecipeService {
  private readonly logger = new Logger(RecipeService.name);
  private readonly publicUrl: string;

  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
    private readonly storageService: StorageService,
    configService: ConfigService<ServerConfig>,
  ) {
    this.publicUrl = configService.get('publicUrl', { infer: true })!;
  }

  // de databank kent enkel de sleutel, de client krijgt een URL naar GET /api/recipes/:id/image
  // ?v= verandert bij een nieuwe foto: anders toont de browser de oude uit zijn cache
  private toListItem({ imageKey, tags, ...recipe }: RecipeWithTags) {
    return {
      ...recipe,
      imageUrl: imageKey
        ? `${this.publicUrl}/api/recipes/${recipe.id}/image?v=${imageKey.split('/').pop()}`
        : null,
      tags: tags.map(({ tag }) => tag),
    };
  }

  // tussentabellen hebben geen eigen service: ze worden samen met het recept bewaard
  private async insertRelations(
    tx: Transaction,
    recipeId: number,
    { ingredients, tagIds }: UpdateRecipeRequestDto,
  ): Promise<void> {
    // Drizzle aanvaardt geen insert met een lege array
    if (ingredients?.length) {
      await tx.insert(recipeIngredients).values(
        ingredients.map(({ ingredientId, amount, unit }) => ({
          recipeId,
          ingredientId,
          amount,
          unit,
        })),
      );
    }
    if (tagIds?.length) {
      await tx
        .insert(recipeTags)
        .values(tagIds.map((tagId) => ({ recipeId, tagId })));
    }
  }

  private async findOrThrow(id: number): Promise<Recipe> {
    const recipe = await this.db.query.recipes.findFirst({
      where: eq(recipes.id, id),
    });

    if (!recipe) {
      throw new NotFoundException('No recipe with this id exists');
    }

    return recipe;
  }

  // een foto die blijft hangen is minder erg dan een request dat faalt nadat de databank al aangepast is
  private async removeImage(key: string): Promise<void> {
    try {
      await this.storageService.remove(key);
    } catch (error) {
      this.logger.warn(`Could not remove image ${key}: ${String(error)}`);
    }
  }

  async getAll(): Promise<RecipeListResponseDto> {
    const items = await this.db.query.recipes.findMany({
      columns: { instructions: false },
      with: { tags: { columns: {}, with: { tag: true } } },
    });
    return { items: items.map((recipe) => this.toListItem(recipe)) };
  }

  async getById(id: number): Promise<RecipeResponseDto> {
    const recipe = await this.db.query.recipes.findFirst({
      where: eq(recipes.id, id),
      with: {
        tags: { columns: {}, with: { tag: true } },
        ingredients: {
          columns: { amount: true, unit: true },
          with: { ingredient: true },
        },
      },
    });

    if (!recipe) {
      throw new NotFoundException('No recipe with this id exists');
    }

    const { ingredients, instructions, ...rest } = recipe;
    return {
      ...this.toListItem(rest),
      instructions,
      ingredients: ingredients.map(({ ingredient, amount, unit }) => ({
        ...ingredient,
        amount,
        unit,
      })),
    };
  }

  async create(dto: CreateRecipeRequestDto): Promise<RecipeResponseDto> {
    const { name, description, servings, instructions = [] } = dto;

    // transactie: bij een onbekend ingrediënt of tag blijft er geen half recept achter
    const id = await this.db.transaction(async (tx) => {
      const [newRecipe] = await tx
        .insert(recipes)
        .values({ name, description, servings, instructions })
        .$returningId();
      await this.insertRelations(tx, newRecipe.id, dto);
      return newRecipe.id;
    });

    return this.getById(id);
  }

  async updateById(
    id: number,
    dto: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    const { name, description, servings, instructions, ingredients, tagIds } =
      dto;
    await this.findOrThrow(id);

    await this.db.transaction(async (tx) => {
      await tx
        .update(recipes)
        // instructions undefined = Drizzle laat de kolom ongemoeid
        .set({ name, description, servings, instructions })
        .where(eq(recipes.id, id));

      // meegegeven relaties worden volledig vervangen
      if (ingredients) {
        await tx
          .delete(recipeIngredients)
          .where(eq(recipeIngredients.recipeId, id));
      }
      if (tagIds) {
        await tx.delete(recipeTags).where(eq(recipeTags.recipeId, id));
      }
      await this.insertRelations(tx, id, dto);
    });

    return this.getById(id);
  }

  async deleteById(id: number): Promise<void> {
    const { imageKey } = await this.findOrThrow(id);

    await this.db.delete(recipes).where(eq(recipes.id, id));

    if (imageKey) {
      await this.removeImage(imageKey);
    }
  }

  async getImage(
    id: number,
  ): Promise<{ stream: Readable; contentType: string }> {
    const { imageKey } = await this.findOrThrow(id);

    if (!imageKey) {
      throw new NotFoundException('This recipe has no image');
    }

    return this.storageService.download(imageKey);
  }

  async updateImage(
    id: number,
    file: Express.Multer.File,
  ): Promise<RecipeResponseDto> {
    // eerst controleren: geen bestand uploaden voor een recept dat niet bestaat
    const { imageKey: oldKey } = await this.findOrThrow(id);

    const imageKey = await this.storageService.upload(file);
    await this.db.update(recipes).set({ imageKey }).where(eq(recipes.id, id));

    if (oldKey) {
      await this.removeImage(oldKey);
    }

    return this.getById(id);
  }

  async deleteImage(id: number): Promise<void> {
    const { imageKey } = await this.findOrThrow(id);

    if (!imageKey) {
      throw new NotFoundException('This recipe has no image');
    }

    await this.db
      .update(recipes)
      .set({ imageKey: null })
      .where(eq(recipes.id, id));
    await this.removeImage(imageKey);
  }
}
