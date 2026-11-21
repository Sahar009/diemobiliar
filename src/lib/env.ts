import { z } from "zod";

const boolFromString = z
  .stringbool({ truthy: ["true", "1"], falsy: ["false", "0"] })
  .optional();

const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    NEXT_PUBLIC_APP_NAME: z.string().default("Die Mobiliar Demo"),
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
    APP_URL: z.string().url().default("http://localhost:3000"),
    DEMO_MODE: boolFromString.default(true),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    JWT_ACCESS_SECRET: z.string().min(16, "JWT_ACCESS_SECRET must be at least 16 chars"),
    JWT_REFRESH_SECRET: z.string().min(16, "JWT_REFRESH_SECRET must be at least 16 chars"),
    JWT_ACCESS_TTL: z.string().default("15m"),
    JWT_REFRESH_TTL: z.string().default("7d"),
    COOKIE_DOMAIN: z.string().optional(),
    COOKIE_SECURE: boolFromString.default(false),
    DEMO_DEFAULT_PASSWORD: z.string().min(8).optional(),
    DEMO_SEED_ENABLED: boolFromString.default(true),
    EMAIL_PROVIDER: z.enum(["mailpit", "smtp", "resend", "none"]).default("mailpit"),
    EMAIL_FROM: z.string().default("Die Mobiliar Demo <demo@example.local>"),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.coerce.number().int().positive().optional(),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_SECURE: boolFromString.default(false),
    RESEND_API_KEY: z.string().optional(),
    STORAGE_PROVIDER: z.enum(["local", "s3"]).default("local"),
    LOCAL_STORAGE_PATH: z.string().default("./storage/uploads"),
    S3_ENDPOINT: z.string().optional(),
    S3_REGION: z.string().optional(),
    S3_BUCKET: z.string().optional(),
    S3_ACCESS_KEY: z.string().optional(),
    S3_SECRET_KEY: z.string().optional(),
    NEXT_PUBLIC_SOCKET_URL: z.string().url().default("http://localhost:3001"),
    SOCKET_PORT: z.coerce.number().int().positive().default(3001),
    AUTH_RATE_LIMIT: z.coerce.number().int().positive().default(5),
    API_RATE_LIMIT: z.coerce.number().int().positive().default(100),
    LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("debug"),
    PAYMENT_SIMULATOR_ENABLED: boolFromString.default(true),
    DOCUMENT_STORAGE_PATH: z.string().default("./storage/documents"),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production") {
      if (!env.COOKIE_SECURE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["COOKIE_SECURE"],
          message: "COOKIE_SECURE must be true in production",
        });
      }
      if (env.DEMO_MODE) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["DEMO_MODE"],
          message: "DEMO_MODE must be false in production",
        });
      }
      if (env.PAYMENT_SIMULATOR_ENABLED) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["PAYMENT_SIMULATOR_ENABLED"],
          message: "Payment simulator must be disabled in production",
        });
      }
      if (env.JWT_ACCESS_SECRET.includes("change-me") || env.JWT_REFRESH_SECRET.includes("change-me")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["JWT_ACCESS_SECRET"],
          message: "Default JWT secrets are not allowed in production",
        });
      }
    }
    if (env.EMAIL_PROVIDER === "smtp" && (!env.SMTP_HOST || !env.SMTP_PORT)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SMTP_HOST"],
        message: "SMTP_HOST and SMTP_PORT are required when EMAIL_PROVIDER=smtp",
      });
    }
    if (env.EMAIL_PROVIDER === "resend" && !env.RESEND_API_KEY) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["RESEND_API_KEY"],
        message: "RESEND_API_KEY is required when EMAIL_PROVIDER=resend",
      });
    }
    if (env.STORAGE_PROVIDER === "s3" && (!env.S3_BUCKET || !env.S3_ACCESS_KEY || !env.S3_SECRET_KEY)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["S3_BUCKET"],
        message: "S3 credentials are required when STORAGE_PROVIDER=s3",
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}
