import { createHash } from 'node:crypto';
import { visionPrompt, componentPrompt } from './prompt.js';

export const DEFAULT_VISION_SEED = 42;

/**
 * Derives a stable positive 31-bit integer seed from the processed image bytes
 * so repeated requests for identical bytes stay deterministic across providers.
 */
export function deterministicVisionSeed(imageBytes: Uint8Array): number {
  const digest = createHash('sha256').update(imageBytes).digest();
  const value = digest.readUInt32BE(0) & 0x7fffffff;
  return value === 0 ? 1 : value;
}

// Use Command A+ direct vision within the interactive request deadline.
// Live fixture probes with this option returned valid JSON in 2–4 seconds;
// default-mode probes included a timeout and malformed output (cause unknown).
// https://docs.cohere.com/docs/compatibility-api
export function visionRequestOptions(
  provider: string,
  model: string,
  imageBytes?: Uint8Array,
) {
  const seed = imageBytes
    ? deterministicVisionSeed(imageBytes)
    : DEFAULT_VISION_SEED;

  switch (provider) {
    case 'cohere':
      return model === 'command-a-plus-05-2026'
        ? { temperature: 0 as const, reasoning_effort: 'none' as const }
        : { temperature: 0 as const };
    case 'mistral':
      return { temperature: 0 as const, random_seed: seed };
    case 'nvidia':
      return model === 'nvidia/nemotron-3.5-super-vl-120b-a12b'
        ? {
            temperature: 0 as const,
            seed,
            chat_template_kwargs: { enable_thinking: false },
          }
        : { temperature: 0 as const, seed };
    case 'openrouter':
      return model === 'nvidia/nemotron-3.5-super-vl:free'
        ? {
            temperature: 0 as const,
            seed,
            reasoning: { enabled: false },
          }
        : { temperature: 0 as const, seed };
    case 'groq':
    case 'huggingface':
    case 'cloudflare':
      return { temperature: 0 as const, seed };
    default:
      return {};
  }
}

export function geminiGenerationOptions(
  _model: string,
  imageBytes?: Uint8Array,
) {
  const seed = imageBytes
    ? deterministicVisionSeed(imageBytes)
    : DEFAULT_VISION_SEED;
  return {
    responseMimeType: 'application/json' as const,
    maxOutputTokens: 2048,
    temperature: 0 as const,
    seed,
  };
}

export function buildChatVisionRequestBody(params: {
  provider: string;
  model: string;
  bytes: Uint8Array;
  mimeType: string;
  privacy?: Record<string, unknown> | null;
  prompt?: string;
}) {
  const prompt = params.prompt ?? visionPrompt + componentPrompt;
  return {
    model: params.model,
    ...visionRequestOptions(params.provider, params.model, params.bytes),
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url:
                'data:' +
                params.mimeType +
                ';base64,' +
                Buffer.from(params.bytes).toString('base64'),
            },
          },
        ],
      },
    ],
    response_format: { type: 'json_object' },
    max_tokens: 2048,
    stream: false,
    ...(params.privacy ? { provider: params.privacy } : {}),
  };
}

export function buildGeminiVisionRequestBody(params: {
  model: string;
  bytes: Uint8Array;
  mimeType: string;
  prompt?: string;
}) {
  const prompt = params.prompt ?? visionPrompt + componentPrompt;
  return {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: params.mimeType,
              data: Buffer.from(params.bytes).toString('base64'),
            },
          },
        ],
      },
    ],
    generationConfig: geminiGenerationOptions(params.model, params.bytes),
  };
}
