import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { RecipeService } from './recipe.service';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

@Controller('recipes')
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @Get()
  async getAllRecipes(): Promise<RecipeListResponseDto> {
    return this.recipeService.getAll();
  }

  @Get(':id')
  async getRecipeById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRecipe(
    @Body() createRecipeDto: CreateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.create(createRecipeDto);
  }

  @Put(':id')
  async updateRecipe(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRecipeDto: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.updateById(id, updateRecipeDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecipe(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.recipeService.deleteById(id);
  }

  // PUT: de foto is een deelresource die je vervangt (idempotent)
  @Put(':id/image')
  // Multer bewaart het bestand in het geheugen (file.buffer); te groot = 413
  @UseInterceptors(
    FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_SIZE } }),
  )
  async updateRecipeImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          // controleert de magic number van het bestand, niet enkel wat de client beweert
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
            overrideMimeType: true,
          }),
        ],
      }),
    )
    image: Express.Multer.File,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.updateImage(id, image);
  }

  @Delete(':id/image')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecipeImage(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.recipeService.deleteImage(id);
  }
}
