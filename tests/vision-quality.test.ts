import { afterEach, expect, it, vi } from 'vitest';
import { readServerConfig } from '../server/config/serverConfig';
import { createCapabilityRouter } from '../server/compositionRoot';
import {
  deterministicVisionSeed,
  visionRequestOptions,
} from '../server/ai/visionRequestOptions';
import { createAnalyzeMealHandler } from '../server/http/analyzeMealHandler';
import sharp from 'sharp';

const validResponse = (rawName: string) =>
  Response.json({
    choices: [
      {
        message: {
          content: JSON.stringify({
            candidates: [
              {
                raw_name: rawName,
                suggested_portion_multiplier: null,
                suggested_portion_label: null,
                provider_confidence: null,
              },
            ],
          }),
        },
      },
    ],
  });

it('configures provider-specific options without leaking unsupported fields', () => {
  expect(visionRequestOptions('cohere', 'command-a-plus-05-2026')).toEqual({
    temperature: 0,
    reasoning_effort: 'none',
  });
  expect(visionRequestOptions('cohere', 'command-a-vision-07-2025')).toEqual({
    temperature: 0,
  });
  expect(
    visionRequestOptions('nvidia', 'nvidia/nemotron-3.5-super-vl-120b-a12b'),
  ).toEqual({
    temperature: 0,
    seed: 42,
    chat_template_kwargs: { enable_thinking: false },
  });
  expect(
    visionRequestOptions('huggingface', 'Qwen/Qwen3-VL-235B-A22B-Instruct'),
  ).toEqual({
    temperature: 0,
    seed: 42,
  });
});

afterEach(() => vi.unstubAllGlobals());

it('follows nvidia -> groq -> cohere -> openrouter default order and fails over across 429/timeout/malformed while skipping missing keys', async () => {
  const bytes = new Uint8Array([1, 2, 3]);
  const calls: { url: string; model: string; body: Record<string, unknown> }[] =
    [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
      calls.push({ url: String(url), model: String(body.model), body });
      if (calls.length === 1) return new Response('', { status: 429 });
      if (calls.length === 2) return Response.json({ choices: [{ message: { content: 'not-json' } }] });
      return validResponse('Bún thịt nướng');
    }),
  );
  const config = readServerConfig({
    NVIDIA_NIM_API_KEY: 'test-only',
    GROQ_API_KEY: 'test-only',
    COHERE_API_KEY: 'test-only',
    // OPENROUTER_API_KEY omitted to verify missing key is skipped cleanly
  });
  if (!config.success) throw new Error('Invalid fixture');
  expect(config.data.AI_PROVIDER_ORDER).toEqual([
    'nvidia',
    'groq',
    'cohere',
    'openrouter',
  ]);
  expect(config.data.NVIDIA_VISION_MODEL).toBe(
    'nvidia/nemotron-3.5-super-vl-120b-a12b',
  );
  expect(config.data.OPENROUTER_VISION_MODEL).toBe(
    'nvidia/nemotron-3.5-super-vl:free',
  );

  const result = await createCapabilityRouter(config.data).route(
    'VISION_MEAL_UNDERSTANDING',
    {
      image: { bytes, mimeType: 'image/jpeg' },
      locale: 'vi-VN',
      requestId: 'test',
    },
    new AbortController().signal,
  );
  expect(result.ok && result.value.candidates[0]?.rawName).toBe(
    'Bún thịt nướng',
  );
  expect(calls.map((c) => ({ url: c.url, model: c.model }))).toEqual([
    {
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      model: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
    },
    {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'qwen/qwen3.8-27b',
    },
    {
      url: 'https://api.cohere.ai/compatibility/v1/chat/completions',
      model: 'command-a-plus-05-2026',
    },
  ]);
  expect(calls[0]!.body).toMatchObject({
    temperature: 0,
    seed: deterministicVisionSeed(bytes),
    chat_template_kwargs: { enable_thinking: false },
  });
});

it('skips missing keys without calling unconfigured providers and handles timeout failover', async () => {
  const calls: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, init) => {
      calls.push(String(url));
      if (calls.length === 1) {
        return new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener(
            'abort',
            () => reject(new DOMException('Aborted', 'AbortError')),
            { once: true },
          );
        });
      }
      return validResponse('Canh rau');
    }),
  );
  const config = readServerConfig({
    NVIDIA_NIM_API_KEY: 'test-only',
    GROQ_API_KEY: '', // missing: must be skipped
    COHERE_API_KEY: 'test-only',
    AI_PROVIDER_TIMEOUT_MS: '100',
  });
  if (!config.success) throw new Error('Invalid fixture');
  const result = await createCapabilityRouter(config.data).route(
    'VISION_MEAL_UNDERSTANDING',
    {
      image: { bytes: new Uint8Array([9]), mimeType: 'image/jpeg' },
      locale: 'vi-VN',
      requestId: 'test-timeout',
    },
    new AbortController().signal,
  );
  expect(result.ok && result.value.candidates[0]?.rawName).toBe('Canh rau');
  expect(calls).toEqual([
    'https://integrate.api.nvidia.com/v1/chat/completions',
    'https://api.cohere.ai/compatibility/v1/chat/completions',
  ]);
});

it('rejects invalid user input immediately without invoking any provider in the chain', async () => {
  const fetchSpy = vi.fn<typeof fetch>();
  vi.stubGlobal('fetch', fetchSpy);
  const config = readServerConfig({
    NVIDIA_NIM_API_KEY: 'test-only',
    GROQ_API_KEY: 'test-only',
    COHERE_API_KEY: 'test-only',
  });
  if (!config.success) throw new Error('Invalid fixture');
  const router = createCapabilityRouter(config.data);
  const handler = createAnalyzeMealHandler({
    analyze: (input, signal) =>
      router.route('VISION_MEAL_UNDERSTANDING', input, signal),
  });

  const tinyPng = await sharp({
    create: { width: 2, height: 2, channels: 3, background: '#fff' },
  })
    .png()
    .toBuffer();
  const form = new FormData();
  form.set('image', new Blob([tinyPng], { type: 'image/png' }), 'bad.png');
  form.set('request_id', 'bad id with spaces!');

  const res = await handler(
    new Request('http://localhost/api/v2/vision/analyze-meal', {
      method: 'POST',
      body: form,
    }),
  );
  expect(res.status).toBe(400);
  expect(fetchSpy).not.toHaveBeenCalled();
});

it('preserves explicit deployment model/order overrides and privacy controls', () => {
  const config = readServerConfig({
    AI_PROVIDER_ORDER: 'groq,cohere',
    COHERE_VISION_MODEL: 'command-a-vision-07-2025',
  });
  expect(config.success && config.data).toMatchObject({
    AI_PROVIDER_ORDER: ['groq', 'cohere'],
    COHERE_VISION_MODEL: 'command-a-vision-07-2025',
    OPENROUTER_REQUIRE_ZDR: false,
    OPENROUTER_DENY_DATA_COLLECTION: false,
  });

  const strict = readServerConfig({
    OPENROUTER_REQUIRE_ZDR: 'true',
    OPENROUTER_DENY_DATA_COLLECTION: 'true',
  });
  expect(strict.success && strict.data).toMatchObject({
    OPENROUTER_REQUIRE_ZDR: true,
    OPENROUTER_DENY_DATA_COLLECTION: true,
  });
});
