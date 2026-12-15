import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { recipes } from '../drizzle/schema';
import { StorageService } from '../storage/storage.service';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

type Recipe = typeof recipes.$inferSelect;

@Injectable()
export class RecipeService {
  private readonly logger = new Logger(RecipeService.name);

  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
    private readonly storageService: StorageService,
  ) {}

  // de databank kent enkel de sleutel, de client krijgt een bruikbare URL
  private toResponse({ imageKey, ...recipe }: Recipe): RecipeResponseDto {
    return {
      ...recipe,
      imageUrl: imageKey ? this.storageService.getUrl(imageKey) : null,
    };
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
    const items = await this.db.query.recipes.findMany();
    return { items: items.map((recipe) => this.toResponse(recipe)) };
  }

  async getById(id: number): Promise<RecipeResponseDto> {
    return this.toResponse(await this.findOrThrow(id));
  }

  async create(recipe: CreateRecipeRequestDto): Promise<RecipeResponseDto> {
    const [newRecipe] = await this.db
      .insert(recipes)
      .values(recipe)
      .$returningId();

    return this.getById(newRecipe.id);
  }

  async updateById(
    id: number,
    recipe: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    await this.db.update(recipes).set(recipe).where(eq(recipes.id, id));

    return this.getById(id);
  }

  async deleteById(id: number): Promise<void> {
    const { imageKey } = await this.findOrThrow(id);

    await this.db.delete(recipes).where(eq(recipes.id, id));

    if (imageKey) {
      await this.removeImage(imageKey);
    }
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
