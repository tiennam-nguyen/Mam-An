import { z } from 'zod';
const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
const schema = z.object({
  AI_VISION_ENABLED: bool.default(true),
  AI_VISION_MAX_ATTEMPTS: z.coerce.number().int().min(0).max(5).default(5),
  AI_TEXT_ENABLED: bool.default(false),
  AI_TEXT_PROVIDER_ORDER: z
    .string()
    .default('groq,mistral')
    .transform((v) =>
      v
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    )
    .refine(
      (v) =>
        new Set(v).size === v.length &&
        v.every((s) => ['groq', 'mistral'].includes(s)),
    ),
  AI_TEXT_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(100)
    .max(20000)
    .default(10000),
  AI_TEXT_MAX_ATTEMPTS: z.coerce.number().int().min(0).max(2).default(2),
  GROQ_TEXT_MODEL: z.string().default(''),
  MISTRAL_TEXT_MODEL: z.string().default(''),
  AI_PROVIDER_ORDER: z
    .string()
    .default('nvidia,groq,cohere,openrouter')
    .transform((v) => v.split(',').map((s) => s.trim()))
    .refine(
      (v) =>
        v.length > 0 &&
        new Set(v).size === v.length &&
        v.every((s) =>
          [
            'nvidia',
            'groq',
            'openrouter',
            'mistral',
            'cohere',
            'gemini',
            'huggingface',
          ].includes(s),
        ),
    ),
  NVIDIA_NIM_API_KEY: z.string().default(''),
  NVIDIA_VISION_MODEL: z
    .string()
    .default('nvidia/nemotron-3.5-super-vl-120b-a12b'),
  GROQ_API_KEY: z.string().default(''),
  GROQ_VISION_MODEL: z.string().default('qwen/qwen3.8-27b'),
  OPENROUTER_API_KEY: z.string().default(''),
  OPENROUTER_VISION_MODEL: z
    .string()
    .default('nvidia/nemotron-3.5-super-vl:free'),
  MISTRAL_API_KEY: z.string().default(''),
  MISTRAL_VISION_MODEL: z.string().default('mistral-medium-2604'),
  COHERE_API_KEY: z.string().default(''),
  COHERE_VISION_MODEL: z.string().default('command-a-plus-05-2026'),
  HUGGINGFACEHUB_API_KEY: z.string().default(''),
  HUGGINGFACE_VISION_MODEL: z
    .string()
    .default('Qwen/Qwen3-VL-235B-A22B-Instruct'),
  GEMINI_API_KEY: z.string().default(''),
  GEMINI_VISION_MODEL: z.string().default('gemini-3.8-flash'),
  AI_PROVIDER_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(100)
    .max(30000)
    .default(15000),
  AI_REQUEST_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(1000)
    .max(3000000)
    .default(3000000),
  OPENROUTER_REQUIRE_ZDR: bool.default(false),
  OPENROUTER_DENY_DATA_COLLECTION: bool.default(false),
});
export type ServerConfig = z.infer<typeof schema>;
export const readServerConfig = (environment: unknown) =>
  schema.safeParse(environment);
