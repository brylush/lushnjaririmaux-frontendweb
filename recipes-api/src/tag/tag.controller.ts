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
import { TagService } from './tag.service';
import {
  CreateTagRequestDto,
  TagListResponseDto,
  TagResponseDto,
  UpdateTagRequestDto,
} from './tag.dto';

@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Get()
  async getAllTags(): Promise<TagListResponseDto> {
    return this.tagService.getAll();
  }

  @Get(':id')
  async getTagById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<TagResponseDto> {
    return this.tagService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTag(
    @Body() createTagDto: CreateTagRequestDto,
  ): Promise<TagResponseDto> {
    return this.tagService.create(createTagDto);
  }

  @Put(':id')
  async updateTag(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTagDto: UpdateTagRequestDto,
  ): Promise<TagResponseDto> {
    return this.tagService.updateById(id, updateTagDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTag(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.tagService.deleteById(id);
  }
}
