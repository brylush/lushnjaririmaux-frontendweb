import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import {
  type DatabaseProvider,
  InjectDrizzle,
} from '../drizzle/drizzle.provider';
import { tags } from '../drizzle/schema';
import {
  CreateTagRequestDto,
  TagListResponseDto,
  TagResponseDto,
  UpdateTagRequestDto,
} from './tag.dto';

@Injectable()
export class TagService {
  constructor(
    @InjectDrizzle()
    private readonly db: DatabaseProvider,
  ) {}

  async getAll(): Promise<TagListResponseDto> {
    const items = await this.db.query.tags.findMany({
      orderBy: tags.name,
    });
    return { items };
  }

  async getById(id: number): Promise<TagResponseDto> {
    const tag = await this.db.query.tags.findFirst({
      where: eq(tags.id, id),
    });

    if (!tag) {
      throw new NotFoundException('No tag with this id exists');
    }

    return tag;
  }

  async create(tag: CreateTagRequestDto): Promise<TagResponseDto> {
    const [newTag] = await this.db.insert(tags).values(tag).$returningId();

    return this.getById(newTag.id);
  }

  async updateById(
    id: number,
    tag: UpdateTagRequestDto,
  ): Promise<TagResponseDto> {
    await this.db.update(tags).set(tag).where(eq(tags.id, id));

    // getById gooit 404 als het id niet bestaat
    return this.getById(id);
  }

  async deleteById(id: number): Promise<void> {
    const [result] = await this.db.delete(tags).where(eq(tags.id, id));

    if (result.affectedRows === 0) {
      throw new NotFoundException('No tag with this id exists');
    }
  }
}
