import { plainToInstance, Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

/**
 * The full set of environment variables the app depends on, with the types they
 * are coerced to. Anything money-adjacent must fail loudly at boot if missing or
 * malformed — a backend that starts with a bad DB target is worse than one that
 * refuses to start.
 *
 * Required (no default — boot fails if absent): DB_USERNAME, DB_PASSWORD, DB_NAME.
 * Defaulted (safe to omit locally): NODE_ENV, PORT, DB_HOST, DB_PORT, DB_LOGGING.
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  NODE_ENV: NodeEnv = NodeEnv.Development;

  // Env values arrive as strings. Numbers use an explicit @Type(() => Number)
  // for deterministic coercion; booleans use @Transform. We deliberately do NOT
  // enable class-transformer's implicit conversion — its Boolean() coercion
  // turns the string 'false' into `true`.
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 4000;

  @IsString()
  @IsNotEmpty()
  DB_URL: string;

  @IsString()
  @IsNotEmpty()
  DB_HOST: string = 'localhost';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number = 5432;

  @IsString()
  @IsNotEmpty()
  DB_USERNAME!: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD!: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME!: string;

  // Env values are strings; coerce the usual truthy spellings to a real boolean.
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  DB_LOGGING: boolean = false;

  // Most managed Postgres providers (Neon, Supabase, RDS, Render external DBs)
  // require TLS and reject a plain connection outright. Defaults false since
  // local dev Postgres normally has no TLS listener at all.
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  DB_SSL: boolean = false;

  // --- Auth & Security ---
  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;

  @IsString()
  @IsNotEmpty()
  JWT_EXPIRES_IN!: string;

  @IsOptional()
  @IsString()
  JWT_REFRESH_SECRET?: string;

  @IsOptional()
  @IsString()
  JWT_REFRESH_TTL_DAYS?: string;

  //   @IsString()
  //   @IsNotEmpty()
  //   ENCRYPTION_KEY!: string;

  // --- Admin Seeder ---
  //   @IsString()
  //   @IsNotEmpty()
  //   ADMIN_EMAIL!: string;

  //   @IsString()
  //   @IsNotEmpty()
  //   @MinLength(8)
  //   ADMIN_PASSWORD!: string;
}

/**
 * Validate + transform raw env into a typed config object. Wired into
 * ConfigModule.forRoot({ validate }) so ConfigService serves these typed values,
 * and called directly by the standalone TypeORM CLI DataSource (which runs
 * outside the Nest DI container). Single validation gate for both paths.
 */
export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  // No enableImplicitConversion — coercion is explicit via @Type/@Transform on
  // each field (implicit Boolean() conversion would turn 'false' into true).
  const validated = plainToInstance(EnvironmentVariables, config);

  const errors = validateSync(validated, {
    skipMissingProperties: false,
    forbidUnknownValues: false,
  });

  if (errors.length > 0) {
    const details = errors
      .map((e) => Object.values(e.constraints ?? {}).join(', '))
      .join('\n  - ');
    throw new Error(
      `Invalid environment configuration:\n  - ${details}\n` +
        `See .env.example for the required variables.`,
    );
  }

  return validated;
}
