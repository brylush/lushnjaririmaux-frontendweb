import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { ServerConfig, StorageConfig } from '../config/configuration';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MIME_TYPES = Object.fromEntries(
  Object.entries(EXTENSIONS).map(([mimeType, extension]) => [
    extension,
    mimeType,
  ]),
);

// praat met de S3-compatibele opslag (RustFS) via de minio-client
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private readonly config: StorageConfig;
  private readonly client: Minio.Client;

  constructor(configService: ConfigService<ServerConfig>) {
    this.config = configService.get<StorageConfig>('storage')!;
    const { endPoint, port, useSSL, accessKey, secretKey } = this.config;
    this.client = new Minio.Client({
      endPoint,
      port,
      useSSL,
      accessKey,
      secretKey,
    });
  }

  // bucket bij het opstarten aanmaken, zodat een lege opslag meteen werkt
  async onModuleInit(): Promise<void> {
    const { bucket } = this.config;
    if (await this.client.bucketExists(bucket)) {
      return;
    }

    await this.client.makeBucket(bucket);
    // iedereen mag foto's lezen (niet schrijven): zo kan de front-end ze tonen via een gewone <img>
    await this.client.setBucketPolicy(
      bucket,
      JSON.stringify({
        Version: '2012-10-17',
        Statement: [
          {
            Effect: 'Allow',
            Principal: { AWS: ['*'] },
            Action: ['s3:GetObject'],
            Resource: [`arn:aws:s3:::${bucket}/*`],
          },
        ],
      }),
    );
    this.logger.log(`Bucket "${bucket}" created`);
  }

  // geeft de sleutel terug waaronder het bestand bewaard is
  async upload(file: Express.Multer.File): Promise<string> {
    // willekeurige naam: niet te raden en geen botsingen tussen uploads
    const key = `recipes/${randomUUID()}.${EXTENSIONS[file.mimetype]}`;
    await this.client.putObject(
      this.config.bucket,
      key,
      file.buffer,
      file.size,
      {
        'Content-Type': file.mimetype,
      },
    );
    return key;
  }

  async remove(key: string): Promise<void> {
    await this.client.removeObject(this.config.bucket, key);
  }

  // de API stuurt de foto door: online is enkel de API publiek bereikbaar, de opslag niet
  async download(
    key: string,
  ): Promise<{ stream: Readable; contentType: string }> {
    try {
      const stream = await this.client.getObject(this.config.bucket, key);
      return { stream, contentType: MIME_TYPES[key.split('.').pop()!] };
    } catch (error) {
      if ((error as { code?: string }).code === 'NoSuchKey') {
        throw new NotFoundException('This recipe has no image');
      }
      throw error;
    }
  }
}
