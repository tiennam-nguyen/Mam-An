import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_VISION_SEED,
  buildChatVisionRequestBody,
  buildGeminiVisionRequestBody,
  deterministicVisionSeed,
  geminiGenerationOptions,
  visionRequestOptions,
} from '../server/ai/visionRequestOptions';
import { visionPrompt, componentPrompt } from '../server/ai/prompt';
import { GroqVisionProvider } from '../server/ai/groqVisionProvider';
import { OpenRouterVisionProvider } from '../server/ai/openRouterVisionProvider';
import { MistralVisionProvider } from '../server/ai/mistralVisionProvider';
import { CohereVisionProvider } from '../server/ai/cohereVisionProvider';
import { GeminiVisionProvider } from '../server/ai/geminiVisionProvider';
import { ChatVisionProvider } from '../server/ai/chatVisionProvider';

const sampleBytesA = new Uint8Array([1, 2, 3, 4, 5]);
const sampleBytesB = new Uint8Array([1, 2, 3, 4, 6]);
const validChatResponse = () =>
  Response.json({
    choices: [
      {
        message: {
          content: JSON.stringify({
            candidates: [
              {
                raw_name: 'Cơm trắng',
                suggested_portion_multiplier: 1,
                suggested_portion_label: null,
                provider_confidence: null,
              },
            ],
          }),
        },
      },
    ],
  });

describe('deterministicVisionSeed', () => {
  it('derives a stable positive 31-bit seed from image bytes and varies across distinct images', () => {
    const seedA1 = deterministicVisionSeed(sampleBytesA);
    const seedA2 = deterministicVisionSeed(new Uint8Array(sampleBytesA));
    const seedB = deterministicVisionSeed(sampleBytesB);

    expect(seedA1).toBe(seedA2);
    expect(seedA1).not.toBe(seedB);
    expect(Number.isInteger(seedA1)).toBe(true);
    expect(seedA1).toBeGreaterThanOrEqual(1);
    expect(seedA1).toBeLessThanOrEqual(0x7fffffff);
  });
});

describe('visionRequestOptions and geminiGenerationOptions', () => {
  it('builds provider-supported deterministic options without leaking unsupported fields', () => {
    const expectedSeed = deterministicVisionSeed(sampleBytesA);

    expect(
      visionRequestOptions('groq', 'qwen/qwen3.8-27b', sampleBytesA),
    ).toEqual({ temperature: 0, seed: expectedSeed });

    expect(
      visionRequestOptions(
        'openrouter',
        'nvidia/nemotron-3.5-super-vl:free',
        sampleBytesA,
      ),
    ).toEqual({
      temperature: 0,
      seed: expectedSeed,
      reasoning: { enabled: false },
    });

    expect(
      visionRequestOptions(
        'openrouter',
        'google/gemma-4-31b-it:free',
        sampleBytesA,
      ),
    ).toEqual({ temperature: 0, seed: expectedSeed });

    expect(
      visionRequestOptions(
        'nvidia',
        'nvidia/nemotron-3.5-super-vl-120b-a12b',
        sampleBytesA,
      ),
    ).toEqual({
      temperature: 0,
      seed: expectedSeed,
      chat_template_kwargs: { enable_thinking: false },
    });

    expect(
      visionRequestOptions(
        'cloudflare',
        '@cf/google/gemma-4-26b-a4b-it',
        sampleBytesA,
      ),
    ).toEqual({ temperature: 0, seed: expectedSeed });

    expect(
      visionRequestOptions('mistral', 'mistral-medium-2604', sampleBytesA),
    ).toEqual({ temperature: 0, random_seed: expectedSeed });

    expect(
      visionRequestOptions('cohere', 'command-a-plus-05-2026', sampleBytesA),
    ).toEqual({ temperature: 0, reasoning_effort: 'none' });

    expect(
      visionRequestOptions('cohere', 'command-a-vision-07-2025', sampleBytesA),
    ).toEqual({ temperature: 0 });

    expect(
      visionRequestOptions('unknown-provider', 'some-model', sampleBytesA),
    ).toEqual({});

    expect(visionRequestOptions('groq', 'qwen/qwen3.8-27b')).toEqual({
      temperature: 0,
      seed: DEFAULT_VISION_SEED,
    });

    expect(geminiGenerationOptions('gemini-3.8-flash', sampleBytesA)).toEqual({
      responseMimeType: 'application/json',
      maxOutputTokens: 2048,
      temperature: 0,
      seed: expectedSeed,
    });
  });

  it('sends provider-specific determinism fields inside real adapter payloads', async () => {
    const expectedSeed = deterministicVisionSeed(sampleBytesA);
    const input = {
      image: { bytes: sampleBytesA, mimeType: 'image/jpeg' },
      locale: 'vi-VN' as const,
      requestId: 'req-det',
    };

    const groqBodies: Record<string, unknown>[] = [];
    await new GroqVisionProvider('k', 'qwen/qwen3.8-27b', async (_u, init) => {
      groqBodies.push(JSON.parse(String(init?.body)));
      return validChatResponse();
    }).analyze(input, new AbortController().signal);
    expect(groqBodies[0]).toMatchObject({
      temperature: 0,
      seed: expectedSeed,
    });

    const mistralBodies: Record<string, unknown>[] = [];
    await new MistralVisionProvider(
      'k',
      'mistral-medium-2604',
      async (_u, init) => {
        mistralBodies.push(JSON.parse(String(init?.body)));
        return validChatResponse();
      },
    ).analyze(input, new AbortController().signal);
    expect(mistralBodies[0]).toMatchObject({
      temperature: 0,
      random_seed: expectedSeed,
    });
    expect(mistralBodies[0]).not.toHaveProperty('seed');

    const cohereBodies: Record<string, unknown>[] = [];
    await new CohereVisionProvider(
      'k',
      'command-a-plus-05-2026',
      async (_u, init) => {
        cohereBodies.push(JSON.parse(String(init?.body)));
        return validChatResponse();
      },
    ).analyze(input, new AbortController().signal);
    expect(cohereBodies[0]).toMatchObject({
      temperature: 0,
      reasoning_effort: 'none',
    });
    expect(cohereBodies[0]).not.toHaveProperty('seed');

    const openRouterBodies: Record<string, unknown>[] = [];
    await new OpenRouterVisionProvider(
      'k',
      'nvidia/nemotron-3.5-super-vl:free',
      { denyDataCollection: false, requireZdr: false },
      async (_u, init) => {
        openRouterBodies.push(JSON.parse(String(init?.body)));
        return validChatResponse();
      },
    ).analyze(input, new AbortController().signal);
    expect(openRouterBodies[0]).toMatchObject({
      temperature: 0,
      seed: expectedSeed,
      reasoning: { enabled: false },
      provider: { data_collection: 'allow', zdr: false },
    });

    const unknownProviderBodies: Record<string, unknown>[] = [];
    await new ChatVisionProvider(
      'unlisted' as never,
      'https://example.invalid/v1/chat/completions',
      'k',
      'm',
      null,
      async (_u, init) => {
        unknownProviderBodies.push(JSON.parse(String(init?.body)));
        return validChatResponse();
      },
    ).analyze(input, new AbortController().signal);
    expect(unknownProviderBodies[0]).not.toHaveProperty('temperature');
    expect(unknownProviderBodies[0]).not.toHaveProperty('seed');
    expect(unknownProviderBodies[0]).not.toHaveProperty('random_seed');

    const geminiBodies: Record<string, unknown>[] = [];
    const geminiSend = vi.fn<typeof fetch>(async (_u, init) => {
      geminiBodies.push(JSON.parse(String(init?.body)));
      return Response.json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    candidates: [
                      {
                        raw_name: 'Cơm trắng',
                        suggested_portion_multiplier: 1,
                        suggested_portion_label: null,
                        provider_confidence: null,
                      },
                    ],
                  }),
                },
              ],
            },
          },
        ],
      });
    });
    await new GeminiVisionProvider(
      'k',
      'gemini-3.8-flash',
      geminiSend,
    ).analyze(input, new AbortController().signal);
    expect(geminiBodies[0]).toMatchObject({
      generationConfig: {
        responseMimeType: 'application/json',
        maxOutputTokens: 2048,
        temperature: 0,
        seed: expectedSeed,
      },
    });
  });

  it('keeps full production prompt and deterministic options in shared request builders', () => {
    const chatBody = buildChatVisionRequestBody({
      provider: 'groq',
      model: 'qwen/qwen3.8-27b',
      bytes: sampleBytesA,
      mimeType: 'image/jpeg',
    });
    expect(chatBody.messages[0]?.content[0]).toEqual({
      type: 'text',
      text: visionPrompt + componentPrompt,
    });
    expect(chatBody).toMatchObject({
      temperature: 0,
      seed: deterministicVisionSeed(sampleBytesA),
    });

    const geminiBody = buildGeminiVisionRequestBody({
      model: 'gemini-3.8-flash',
      bytes: sampleBytesA,
      mimeType: 'image/jpeg',
    });
    expect(geminiBody.contents[0]?.parts[0]).toEqual({
      text: visionPrompt + componentPrompt,
    });
    expect(geminiBody.generationConfig).toMatchObject({
      temperature: 0,
      seed: deterministicVisionSeed(sampleBytesA),
    });
  });
});
