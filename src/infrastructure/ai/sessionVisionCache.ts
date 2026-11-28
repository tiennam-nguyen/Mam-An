import { z } from 'zod';
import { componentRoles } from '../../domain/meal/mealEntry';
import type { AiGateway, AnalysisResult } from '../../application/ports/aiGateway';
import { ok } from '../../domain/common/result';
import { fail } from '../../shared/errors/appError';

export const VISION_CACHE_VERSION = 1;
export const VISION_CACHE_PREFIX = 'mam-an:vision:v1:';
const MAX_CACHE_ENTRIES = 20;

export interface StorageLike {
  readonly length: number;
  key(index: number): string | null;
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const CachedComponentSchema = z.object({
  rawName: z.string().trim().min(1).max(120),
  role: z.enum(componentRoles),
  suggestedPortionMultiplier: z.number().finite().positive().nullable(),
  suggestedPortionLabel: z.string().max(80).nullable(),
});

const CachedCandidateSchema = z.object({
  candidateDishTemplateId: z.string().max(80).nullable().optional(),
  suggestedComponents: z.array(CachedComponentSchema).max(20).optional(),
  rawName: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .refine((v) => !/^data:image\//i.test(v)),
  suggestedPortionMultiplier: z.number().finite().positive().nullable(),
  suggestedPortionLabel: z.string().max(80).nullable(),
  providerConfidence: z.number().min(0).max(1).nullable(),
});

const CachedVisionEntrySchema = z.object({
  version: z.literal(VISION_CACHE_VERSION),
  apiVersion: z.enum(['v1', 'v2']),
  locale: z.literal('vi-VN'),
  requestId: z.string().min(1),
  candidates: z.array(CachedCandidateSchema).min(1).max(20),
});

function defaultSessionStorage(): StorageLike | null {
  try {
    return typeof globalThis.sessionStorage !== 'undefined'
      ? globalThis.sessionStorage
      : null;
  } catch {
    return null;
  }
}

/** Computes lowercase hex SHA-256 of processed image bytes via Web Crypto. */
export async function hashImageBytesSha256(
  bytes: Uint8Array,
): Promise<string | null> {
  try {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) return null;
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const digest = await subtle.digest('SHA-256', copy.buffer);
    return Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  } catch {
    return null;
  }
}

/**
 * Session-scoped memoization cache for normalized vision analysis results.
 * Never persists raw image bytes, base64 URLs, or error responses.
 */
export class SessionVisionCache {
  private readonly storage: StorageLike | null;

  constructor(storage: StorageLike | null = defaultSessionStorage()) {
    this.storage = storage;
  }

  get(
    imageHash: string,
    locale: 'vi-VN',
    apiVersion: 'v1' | 'v2' = 'v2',
  ): AnalysisResult | null {
    if (!this.storage) return null;
    const key = VISION_CACHE_PREFIX + imageHash;
    let raw: string | null = null;
    try {
      raw = this.storage.getItem(key);
    } catch {
      return null;
    }
    if (raw === null) return null;
    try {
      const parsed = CachedVisionEntrySchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        this.removeSafe(key);
        return null;
      }
      if (parsed.data.locale !== locale || parsed.data.apiVersion !== apiVersion) {
        return null;
      }
      return {
        requestId: parsed.data.requestId,
        candidates: parsed.data.candidates,
      };
    } catch {
      this.removeSafe(key);
      return null;
    }
  }

  set(
    imageHash: string,
    locale: 'vi-VN',
    apiVersion: 'v1' | 'v2',
    result: AnalysisResult,
  ): void {
    if (!this.storage) return;
    const validated = CachedVisionEntrySchema.safeParse({
      version: VISION_CACHE_VERSION,
      apiVersion,
      locale,
      requestId: result.requestId,
      candidates: result.candidates,
    });
    if (!validated.success) return;

    const key = VISION_CACHE_PREFIX + imageHash;
    try {
      if (this.storage.getItem(key) === null) {
        this.evictIfFull();
      }
      this.storage.setItem(key, JSON.stringify(validated.data));
    } catch {
      /* Storage may be unavailable or full; bypass cache cleanly. */
    }
  }

  private evictIfFull(): void {
    if (!this.storage) return;
    const keys: string[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const k = this.storage.key(i);
      if (k?.startsWith(VISION_CACHE_PREFIX)) keys.push(k);
    }
    while (keys.length >= MAX_CACHE_ENTRIES) {
      const oldest = keys.shift();
      if (oldest) this.removeSafe(oldest);
    }
  }

  private removeSafe(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      /* Ignore storage removal errors. */
    }
  }
}

export class CachedAiGateway implements AiGateway {
  constructor(
    private readonly inner: AiGateway,
    private readonly cache: SessionVisionCache = new SessionVisionCache(),
  ) {}

  understandMealImage(
    input: { image: Blob; locale: 'vi-VN' },
    signal?: AbortSignal,
  ) {
    return this.execute(input, 'v2', signal);
  }

  analyzeMealImage(
    input: { image: Blob; locale: 'vi-VN' },
    signal?: AbortSignal,
  ) {
    return this.execute(input, 'v1', signal);
  }

  private async execute(
    input: { image: Blob; locale: 'vi-VN' },
    apiVersion: 'v1' | 'v2',
    signal?: AbortSignal,
  ) {
    if (signal?.aborted) return fail('AI_UNAVAILABLE', 'AI');
    const hash = await this.computeHash(input.image);
    if (signal?.aborted) return fail('AI_UNAVAILABLE', 'AI');

    if (hash) {
      const cached = this.cache.get(hash, input.locale, apiVersion);
      if (cached) return ok(cached);
    }

    const call =
      apiVersion === 'v2' && this.inner.understandMealImage
        ? this.inner.understandMealImage.bind(this.inner)
        : this.inner.analyzeMealImage.bind(this.inner);

    const result = await call(input, signal);
    if (!signal?.aborted && result.ok && hash) {
      this.cache.set(hash, input.locale, apiVersion, result.value);
    }
    return result;
  }

  private async computeHash(blob: Blob): Promise<string | null> {
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      return await hashImageBytesSha256(bytes);
    } catch {
      return null;
    }
  }
}
