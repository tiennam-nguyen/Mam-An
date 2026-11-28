import { describe, expect, it, vi } from 'vitest';
import {
  CachedAiGateway,
  SessionVisionCache,
  VISION_CACHE_PREFIX,
  VISION_CACHE_VERSION,
  hashImageBytesSha256,
  type StorageLike,
} from '../src/infrastructure/ai/sessionVisionCache';
import type {
  AiGateway,
  AnalysisResult,
} from '../src/application/ports/aiGateway';
import { ok } from '../src/domain/common/result';
import { fail } from '../src/shared/errors/appError';
import { AnalysisSessionService } from '../src/application/services/analysisSessionService';
import { MockLLM } from '../src/infrastructure/demo/mockLlm';
import { catalog, now } from './fixtures/helpers';

function createMemoryStorage(): StorageLike & {
  dump: () => Record<string, string>;
} {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
    removeItem(key: string) {
      map.delete(key);
    },
    dump() {
      return Object.fromEntries(map.entries());
    },
  };
}

const sampleResult = (rawName = 'Bún thịt nướng'): AnalysisResult => ({
  requestId: 'req-123',
  candidates: [
    {
      candidateDishTemplateId: null,
      rawName,
      suggestedPortionMultiplier: 1,
      suggestedPortionLabel: '1 tô',
      providerConfidence: 0.88,
      suggestedComponents: [
        {
          rawName: 'Bún tươi',
          role: 'STARCH',
          suggestedPortionMultiplier: 1,
          suggestedPortionLabel: null,
        },
        {
          rawName: 'Thịt heo nướng',
          role: 'PROTEIN',
          suggestedPortionMultiplier: 1,
          suggestedPortionLabel: null,
        },
      ],
    },
  ],
});

describe('SessionVisionCache and CachedAiGateway', () => {
  it('hits cache for identical processed bytes without calling the network twice', async () => {
    const storage = createMemoryStorage();
    const innerCalls: number[] = [];
    const inner: AiGateway = {
      understandMealImage: vi.fn(async () => {
        innerCalls.push(1);
        return ok(sampleResult());
      }),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const gateway = new CachedAiGateway(inner, new SessionVisionCache(storage));
    const bytes = new Uint8Array([10, 20, 30, 40, 50]);
    const imageA = new Blob([bytes], { type: 'image/jpeg' });
    const imageB = new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' });

    const first = await gateway.understandMealImage({
      image: imageA,
      locale: 'vi-VN',
    });
    const second = await gateway.understandMealImage({
      image: imageB,
      locale: 'vi-VN',
    });

    expect(innerCalls).toHaveLength(1);
    expect(first).toEqual(ok(sampleResult()));
    expect(second).toEqual(first);
  });

  it('sends a new network request when processed bytes differ', async () => {
    const storage = createMemoryStorage();
    let count = 0;
    const inner: AiGateway = {
      understandMealImage: vi.fn(async () =>
        ok(sampleResult(++count === 1 ? 'Bún thịt nướng' : 'Phở bò')),
      ),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const gateway = new CachedAiGateway(inner, new SessionVisionCache(storage));

    const first = await gateway.understandMealImage({
      image: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });
    const second = await gateway.understandMealImage({
      image: new Blob([new Uint8Array([1, 2, 4])], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });

    expect(inner.understandMealImage).toHaveBeenCalledTimes(2);
    expect(first.ok && first.value.candidates[0]?.rawName).toBe(
      'Bún thịt nướng',
    );
    expect(second.ok && second.value.candidates[0]?.rawName).toBe('Phở bò');
  });

  it('does not persist raw image bytes or base64 data URLs in session cache', async () => {
    const storage = createMemoryStorage();
    const inner: AiGateway = {
      understandMealImage: vi.fn(async () => ok(sampleResult())),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const gateway = new CachedAiGateway(inner, new SessionVisionCache(storage));
    const secretPayload = Buffer.from('RAW_JPEG_MARKER_BYTES_ABCXYZ');

    await gateway.understandMealImage({
      image: new Blob([secretPayload], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });

    const dump = storage.dump();
    const keys = Object.keys(dump);
    expect(keys).toHaveLength(1);
    expect(keys[0]).toMatch(new RegExp(`^${VISION_CACHE_PREFIX}[0-9a-f]{64}$`));
    const persisted = dump[keys[0]!]!;
    expect(persisted).not.toContain('RAW_JPEG_MARKER_BYTES_ABCXYZ');
    expect(persisted).not.toContain(secretPayload.toString('base64'));
    expect(persisted).not.toContain('data:image');
    const parsed = JSON.parse(persisted);
    expect(parsed.version).toBe(VISION_CACHE_VERSION);
  });

  it('never caches error responses and ignores corrupt or outdated cache entries', async () => {
    const storage = createMemoryStorage();
    let attempt = 0;
    const inner: AiGateway = {
      understandMealImage: vi.fn(async () =>
        ++attempt === 1
          ? fail('AI_RATE_LIMITED', 'AI', true)
          : ok(sampleResult('Canh rau')),
      ),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const gateway = new CachedAiGateway(inner, new SessionVisionCache(storage));
    const bytes = new Uint8Array([99, 100, 101]);
    const hash = await hashImageBytesSha256(bytes);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);

    // 1. Error must not be cached
    const err = await gateway.understandMealImage({
      image: new Blob([bytes], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });
    expect(err.ok).toBe(false);
    expect(Object.keys(storage.dump())).toHaveLength(0);

    // 2. Corrupt or outdated version entry must be ignored and evicted
    storage.setItem(
      `${VISION_CACHE_PREFIX}${hash}`,
      JSON.stringify({ version: 0, candidates: [{ rawName: 'Stale' }] }),
    );
    const recovered = await gateway.understandMealImage({
      image: new Blob([bytes], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });
    expect(recovered.ok && recovered.value.candidates[0]?.rawName).toBe(
      'Canh rau',
    );
    expect(inner.understandMealImage).toHaveBeenCalledTimes(2);
  });

  it('degrades safely when sessionStorage throws on write', async () => {
    const throwingStorage: StorageLike = {
      length: 0,
      key: () => null,
      getItem: () => null,
      setItem: () => {
        throw new DOMException('QuotaExceededError', 'QuotaExceededError');
      },
      removeItem: () => {},
    };
    const inner: AiGateway = {
      understandMealImage: vi.fn(async () => ok(sampleResult())),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const gateway = new CachedAiGateway(
      inner,
      new SessionVisionCache(throwingStorage),
    );

    const res = await gateway.understandMealImage({
      image: new Blob([new Uint8Array([7, 8, 9])], { type: 'image/jpeg' }),
      locale: 'vi-VN',
    });
    expect(res).toEqual(ok(sampleResult()));
  });

  it('reuses cached normalized analysis across repeated selections of the same image in AnalysisSessionService', async () => {
    const storage = createMemoryStorage();
    const liveInner: AiGateway = {
      understandMealImage: vi.fn(async () =>
        ok(sampleResult('Bún thịt heo nướng')),
      ),
      analyzeMealImage: vi.fn(async () => ok(sampleResult())),
    };
    const cachedLive = new CachedAiGateway(
      liveInner,
      new SessionVisionCache(storage),
    );
    let n = 0;
    const processedBytes = new Uint8Array([42, 43, 44, 45]);
    const session = new AnalysisSessionService(
      catalog,
      cachedLive,
      new MockLLM(),
      {
        prepare: async () =>
          ok({
            analysisBlob: new Blob([processedBytes], { type: 'image/jpeg' }),
            thumbnail: null,
          }),
      },
      {
        save: async () => ok(undefined),
        getById: async () => ok(null),
        list: async () => ok([]),
      },
      { now: () => now },
      () => String(++n),
    );

    const originalCreateObjectUrl = URL.createObjectURL;
    const originalRevokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = () => 'blob:mock-preview';
    URL.revokeObjectURL = () => {};
    try {
      await session.select(new Blob(['x'], { type: 'image/jpeg' }), 'FILE');
      await session.analyze();
      expect(session.getSnapshot().draft?.entries[0]?.displayName).toBe(
        'Bún thịt nướng',
      );

      session.cancel();
      await session.select(new Blob(['x'], { type: 'image/jpeg' }), 'FILE');
      await session.analyze();
      expect(session.getSnapshot().draft?.entries[0]?.displayName).toBe(
        'Bún thịt nướng',
      );
      expect(liveInner.understandMealImage).toHaveBeenCalledTimes(1);
    } finally {
      URL.createObjectURL = originalCreateObjectUrl;
      URL.revokeObjectURL = originalRevokeObjectUrl;
    }
  });
});
