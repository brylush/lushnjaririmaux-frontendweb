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
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiPayloadTooLargeResponse,
  ApiProduces,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { RecipeService } from './recipe.service';
import {
  CreateRecipeRequestDto,
  RecipeListResponseDto,
  RecipeResponseDto,
  UpdateRecipeRequestDto,
} from './recipe.dto';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

@ApiTags('Recipes')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - you need to be signed in',
})
@Controller('recipes')
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @ApiOkResponse({
    description: 'Get all recipes',
    type: RecipeListResponseDto,
  })
  @Get()
  async getAllRecipes(): Promise<RecipeListResponseDto> {
    return this.recipeService.getAll();
  }

  @ApiOkResponse({
    description: 'Get recipe by ID, including its ingredients',
    type: RecipeResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Recipe not found' })
  @Get(':id')
  async getRecipeById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.getById(id);
  }

  @ApiCreatedResponse({ description: 'Create recipe', type: RecipeResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Ingredient or tag not found' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRecipe(
    @Body() createRecipeDto: CreateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.create(createRecipeDto);
  }

  @ApiOkResponse({ description: 'Update recipe', type: RecipeResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Recipe, ingredient or tag not found' })
  @Put(':id')
  async updateRecipe(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateRecipeDto: UpdateRecipeRequestDto,
  ): Promise<RecipeResponseDto> {
    return this.recipeService.updateById(id, updateRecipeDto);
  }

  @ApiNoContentResponse({ description: 'Delete recipe and its image' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Recipe not found' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecipe(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.recipeService.deleteById(id);
  }

  // publiek: een <img> in de browser kan geen token meesturen (de foto's waren al publiek leesbaar)
  @Public()
  @ApiOkResponse({ description: 'Get the image of a recipe' })
  @ApiProduces('image/jpeg', 'image/png', 'image/webp')
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({
    description: 'Recipe not found or recipe has no image',
  })
  @Get(':id/image')
  async getRecipeImage(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<StreamableFile> {
    const { stream, contentType } = await this.recipeService.getImage(id);
    return new StreamableFile(stream, { type: contentType });
  }

  // PUT: de foto is een deelresource die je vervangt (idempotent)
  @ApiOkResponse({
    description: 'Add or replace the image of a recipe',
    type: RecipeResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'File is missing or is not a JPEG, PNG or WebP',
  })
  @ApiNotFoundResponse({ description: 'Recipe not found' })
  @ApiPayloadTooLargeResponse({ description: 'File is larger than 5 MB' })
  // Nest leidt een bestand niet zelf af uit FileInterceptor
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['image'],
      properties: { image: { type: 'string', format: 'binary' } },
    },
  })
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

  @ApiNoContentResponse({ description: 'Delete the image of a recipe' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({
    description: 'Recipe not found or recipe has no image',
  })
  @Delete(':id/image')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecipeImage(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.recipeService.deleteImage(id);
  }
}
