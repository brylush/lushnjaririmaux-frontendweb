import type { LogLevel } from '@nestjs/common';

export default (): ServerConfig => ({
  env: process.env.NODE_ENV || '',
  port: parseInt(process.env.PORT || '3000'),
  log: {
    // JSON-array in .env, bv. ["log","error","warn","debug"]
    levels: process.env.LOG_LEVELS
      ? (JSON.parse(process.env.LOG_LEVELS) as LogLevel[])
      : ['log', 'error', 'warn'],
    // in de testen staat logging uit, zo blijft de uitvoer leesbaar
    disabled: process.env.LOG_DISABLED === 'true',
  },
  cors: {
    // JSON-array in .env, bv. ["http://localhost:5173"]
    origins: process.env.CORS_ORIGINS
      ? (JSON.parse(process.env.CORS_ORIGINS) as string[])
      : [],
    maxAge: parseInt(process.env.CORS_MAX_AGE || String(3 * 60 * 60)),
  },
  database: {
    url: process.env.DATABASE_URL || '',
  },
  auth: {
    hashLength: parseInt(process.env.AUTH_HASH_LENGTH || '32'),
    timeCost: parseInt(process.env.AUTH_HASH_TIME_COST || '6'),
    memoryCost: parseInt(process.env.AUTH_HASH_MEMORY_COST || '65536'),
    jwt: {
      expirationInterval:
        Number(process.env.AUTH_JWT_EXPIRATION_INTERVAL) || 3600,
      secret: process.env.AUTH_JWT_SECRET || '',
      audience: process.env.AUTH_JWT_AUDIENCE || 'recipes.local',
      issuer: process.env.AUTH_JWT_ISSUER || 'recipes.local',
    },
  },
  storage: {
    endPoint: process.env.STORAGE_ENDPOINT || 'localhost',
    port: parseInt(process.env.STORAGE_PORT || '9000'),
    useSSL: process.env.STORAGE_USE_SSL === 'true',
    accessKey: process.env.STORAGE_ACCESS_KEY || '',
    secretKey: process.env.STORAGE_SECRET_KEY || '',
    bucket: process.env.STORAGE_BUCKET || 'recipe-images',
    // URL waarop de browser de foto's ophaalt (kan verschillen van endPoint, bv. achter een proxy)
    publicUrl: process.env.STORAGE_PUBLIC_URL || 'http://localhost:9000',
  },
});

export interface ServerConfig {
  env: string;
  port: number;
  log: LogConfig;
  cors: CorsConfig;
  database: DatabaseConfig;
  auth: AuthConfig;
  storage: StorageConfig;
}

export interface LogConfig {
  levels: LogLevel[];
  disabled: boolean;
}

export interface CorsConfig {
  origins: string[];
  maxAge: number;
}

export interface DatabaseConfig {
  url: string;
}

export interface JwtConfig {
  expirationInterval: number;
  secret: string;
  audience: string;
  issuer: string;
}

export interface AuthConfig {
  hashLength: number;
  timeCost: number;
  memoryCost: number;
  jwt: JwtConfig;
}

export interface StorageConfig {
  endPoint: string;
  port: number;
  useSSL: boolean;
  accessKey: string;
  secretKey: string;
  bucket: string;
  publicUrl: string;
}
