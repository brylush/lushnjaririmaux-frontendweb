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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { TagService } from './tag.service';
import {
  CreateTagRequestDto,
  TagListResponseDto,
  TagResponseDto,
  UpdateTagRequestDto,
} from './tag.dto';

@ApiTags('Tags')
@ApiBearerAuth()
@ApiUnauthorizedResponse({
  description: 'Unauthorized - you need to be signed in',
})
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @ApiOkResponse({ description: 'Get all tags', type: TagListResponseDto })
  @Get()
  async getAllTags(): Promise<TagListResponseDto> {
    return this.tagService.getAll();
  }

  @ApiOkResponse({ description: 'Get tag by ID', type: TagResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Tag not found' })
  @Get(':id')
  async getTagById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TagResponseDto> {
    return this.tagService.getById(id);
  }

  @ApiCreatedResponse({ description: 'Create tag', type: TagResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Tag name already exists' })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTag(
    @Body() createTagDto: CreateTagRequestDto,
  ): Promise<TagResponseDto> {
    return this.tagService.create(createTagDto);
  }

  @ApiOkResponse({ description: 'Update tag', type: TagResponseDto })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiNotFoundResponse({ description: 'Tag not found' })
  @ApiConflictResponse({ description: 'Tag name already exists' })
  @Put(':id')
  async updateTag(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTagDto: UpdateTagRequestDto,
  ): Promise<TagResponseDto> {
    return this.tagService.updateById(id, updateTagDto);
  }

  @ApiNoContentResponse({ description: 'Delete tag' })
  @ApiBadRequestResponse({ description: 'Invalid id' })
  @ApiNotFoundResponse({ description: 'Tag not found' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTag(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.tagService.deleteById(id);
  }
}
