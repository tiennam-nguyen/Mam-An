# Mâm An · Tài liệu kỹ thuật & vận hành (Prototype v0.2)

[← Quay lại Hướng dẫn sử dụng cho người dùng (README)](../README.md)

Vietnamese mobile-first meal journal: React/TypeScript/Vite, Dexie/IndexedDB and an optional stateless AI proxy. No account, backend database or health-history upload.

## Run

Use Node 24 and npm:
```sh
npm ci
npm run dev
```
Open the URL printed by Vite. The sample path needs no API keys:
**Ghi bữa ăn → Dùng bữa ăn mẫu → correct food/portion → Lưu bữa ăn → Thêm số đo → Tuần của tôi → Xem báo cáo**.

**Dữ liệu mẫu** seeds seven days; reset replaces only sample records. For offline reload, first load a production build online and let its service worker install:
```sh
npm run build
npm run preview
```

## v0.2 decision workflow

Review editable entries/components → **Thử phương án khác** → compare portions/removal/replacement/addition → Apply or Discard → explicitly Save. Simulation never writes history. Personal evidence and explanations remain usable offline; sample history stays separate from user history for matching.

Routes: `/meal/new`, `/meal/review`, `/meal/simulate`, `/history`, `/meal/:mealId`, `/week`, `/report`, `/settings`. Old routes remain usable. Reports select a seven-day local period and print only on user action. Settings enable large text and supported-browser voice; transcripts require confirmation. Saved meals support favourites and reuse as new drafts.

Schema v2 upgrades the actual v1 wrapper transactionally, preserves old estimates and stops on malformed records without clearing data. Do not downgrade a migrated browser profile to the v1 client. See [implementation handoff](../IMPLEMENTATION_STATUS.md) for verified bounds and recovery notes.

Optional text explanations use `/api/v2/explanations/generate`. They require `VITE_ENABLE_TEXT_EXPLANATION=true`, server `AI_TEXT_ENABLED=true`, and an explicit `GROQ_TEXT_MODEL` or `MISTRAL_TEXT_MODEL`. Defaults keep text disabled. Only a minimized aggregate payload is sent after the user invokes the control; invalid/unavailable output returns to local templates. No live text provider was certified in this phase.

Food/portion/template/knowledge authoring files are built by `npm run catalog:build` and checked reproducibly during build. Unverified household conversions remain unknown; no new nutrient values were invented. Voice uses the browser adapter; cloud speech and P2 devices are not configured.

## AI configuration

Keys belong in ignored `.env.local`, never `.env.example` or a VITE_ variable. The example contains empty keys and model defaults. The operator's supplied keys were moved into the ignored file before verification; they are not committed.

To enable live analysis locally, add `VITE_ENABLE_LIVE_AI=true` to `.env.local`, run `npm run dev:api` in a second terminal, and restart `npm run dev`. The app discloses transmission before sending an image. Vite preserves Host for same-origin checking.

Supported providers and model defaults (access checked 2026-11-28; see [vision evaluation](../verification/vision-quality/REPORT-2026-11-28.md) for benchmark results, failures and limits):

| Provider | Model | Configuration |
| --- | --- | --- |
| NVIDIA NIM | `nvidia/nemotron-3.5-super-vl-120b-a12b` | `NVIDIA_NIM_API_KEY`, `NVIDIA_VISION_MODEL` |
| Groq | `qwen/qwen3.8-27b` | `GROQ_API_KEY`, `GROQ_VISION_MODEL` |
| Cohere | `command-a-plus-05-2026` | `COHERE_API_KEY`, `COHERE_VISION_MODEL` |
| OpenRouter | `nvidia/nemotron-3.5-super-vl:free` | `OPENROUTER_API_KEY`, `OPENROUTER_VISION_MODEL` |
| Mistral (override) | `mistral-medium-2604` | `MISTRAL_API_KEY`, `MISTRAL_VISION_MODEL` |
| Hugging Face (override) | `Qwen/Qwen3-VL-235B-A22B-Instruct` | `HUGGINGFACEHUB_API_KEY`, `HUGGINGFACE_VISION_MODEL` |
| Gemini (opt-in) | `gemini-3.8-flash` | `GEMINI_API_KEY`, `GEMINI_VISION_MODEL` |

Default `AI_PROVIDER_ORDER=nvidia,groq,cohere,openrouter`; missing keys are skipped. NVIDIA Nemotron 3.5 Super VL (`enable_thinking: false`) was fastest and most reliable across the 2026-11-28 fixtures without hitting Groq's tight 7,000 ITPM burst cap, while preserving Cohere's monthly trial quota as third failover. Mistral and Hugging Face currently return HTTP 402 (billing/credits required) on the tested no-card account and remain supported only for explicit overrides. Existing explicit orders and model overrides remain in force: update them during an authorized deployment to adopt these defaults. Gemini uses its native API and must be explicitly added to the order; its free tier may use content to improve products. Review service retention terms before sending personal images. For this prototype, OpenRouter defaults to `OPENROUTER_REQUIRE_ZDR=false` and `OPENROUTER_DENY_DATA_COLLECTION=false` (`data_collection: allow`, `zdr: false`, `reasoning: { enabled: false }` on `nvidia/nemotron-3.5-super-vl:free`) so free-tier routing stays operational as the fourth fallback; set both variables to `true` when strict zero-data-retention is required. Free allowances can expire or throttle. The app never enables billing; usage follows the configured account plans. OpenRouter stays on an explicitly free model.

Vision requests apply deterministic variance-reduction controls where supported (`temperature: 0`, SHA-256-derived `seed` or Mistral `random_seed`, `enable_thinking: false` on NIM Nemotron, `reasoning: { enabled: false }` on OpenRouter Nemotron free, `reasoning_effort: 'none'` on Cohere Command A+). Responses pass through a pure domain canonicalizer (`../src/domain/meal/canonicalDishResolver.ts`) for curated demo phrasings while keeping unknown dishes open-world and low-confidence matches flagged for user review. Preprocessed image hashes (`mam-an:vision:v1:<sha256>`) are memoized in browser `sessionStorage` with normalized candidates only (no raw images or errors are persisted).

Provider failures, including stale models and malformed output, try the next configured provider once, within a 25-second total budget. No same-provider retry or automatic sample substitution occurs. The client has a 30-second deadline. User/input failures stop immediately. AI supplies candidate names, component roles and portion hints only; nutrition remains a deterministic local catalog calculation.

`npm run verify:ai` checks configuration without network access. Provider discovery and bounded live tests are separate from CI:

```sh
npm run discover:providers
npm run test:providers -- --provider nvidia --model nvidia/nemotron-3.5-super-vl-120b-a12b --timeout 15000
# Optional, one request per candidate; no automatic retries:
npm run test:providers -- --all
```

The default fixture is the bundled synthetic illustration; `--fixture PATH` selects another explicitly authorized image. The [provider matrix](../verification/provider-matrix.json) records each request's timestamp, command, commit, fixture hash and outcome without raw responses or keys. See [provider strategy](../verification/PROVIDER_STRATEGY.md) for access/privacy limitations. These are connectivity observations, not recognition benchmarks.

Use `--output verification/vision-quality/your-run.json` to keep new evaluations separate. The evaluator sends the same dish/component prompt as production and records normalized dish/component names for manual quality review. Use public or explicitly authorized fixtures; avoid persisting personal meal descriptions. `--prompt-file PATH` permits a controlled comparison with a saved prior prompt. Names and schema validity alone do not establish nutrition accuracy.

Vercel uses `api/v2/vision/analyze-meal.ts` with `api/v1/analyze-meal.ts` retained as a compatibility shim with a [Node Web Standard handler](https://vercel.com/docs/functions/runtimes/node-js). Set `VITE_ENABLE_LIVE_AI=true` **before building**, separately for Preview and Production; set server keys and provider order for the same target, then redeploy. Server imports use emitted `.js` extensions and `api/tsconfig.json` isolates Function compiler types. `npm run preview` serves only static client files, not Functions. Deployed results and access blockers are recorded in the [test report](../verification/TEST_REPORT.md).

Hosted Vercel Preview and Production are live with `AI_PROVIDER_ORDER=nvidia,groq,cohere,openrouter`, `NVIDIA_VISION_MODEL=nvidia/nemotron-3.5-super-vl-120b-a12b`, `GROQ_VISION_MODEL=qwen/qwen3.8-27b`, `COHERE_VISION_MODEL=command-a-plus-05-2026`, `OPENROUTER_VISION_MODEL=nvidia/nemotron-3.5-super-vl:free`, `OPENROUTER_REQUIRE_ZDR=false`, `OPENROUTER_DENY_DATA_COLLECTION=false`, `VITE_ENABLE_LIVE_AI=true`, and the four provider keys (`NVIDIA_NIM_API_KEY`, `GROQ_API_KEY`, `COHERE_API_KEY`, `OPENROUTER_API_KEY`) configured across both Preview and Production. Live Preview smoke on `dpl_9TeqzXkBJeRh6xmVsSCaN34thpyK` (`bun-thit-nuong.jpg`) returned HTTP 200 with `provider=nvidia` in runtime logs and verified Review UI (`Bún thịt nướng`), and Production `https://mam-an.vercel.app` (`dpl_H7ajxZXn3ijRfzDnvdjwQC1jG1o5`, merge commit `09acaaf9e339802f5a37035b8c07d209681af71a`) passed `node --import tsx scripts/verify-production.ts https://mam-an.vercel.app 09acaaf9e339802f5a37035b8c07d209681af71a` with `provider=nvidia` in runtime logs; see [production release verification](../verification/production-release.json). Local credentials and Vercel credentials remain separate; keys or orders updated in only one target do not automatically apply to the other. Historical v0.1 verification (PR #2 at `807cb39`, prior `groq,mistral,cohere,openrouter` order) is archived in [test report](../verification/TEST_REPORT.md).

## Checks

```sh
npm run typecheck
npm run build
npm test
npm run test:e2e
npm run audit:safety
npm run audit:secrets
npm run catalog:check
npm run verify:ai
```

Chromium must be installed for Playwright (`npx playwright install chromium` if absent). `test:e2e` rebuilds with live UI enabled and runs on an isolated strict port; upstream HTTP is deterministic in that suite. Screenshots, PDFs and failure traces are ignored under `test-results/`. No lint framework is configured; strict TypeScript and focused tests are the current gates.

## Data and limits

[Catalog notes](../catalog-src/README.md) document three sourced foods, explicit reference weights and an unknown mixed dish. Unknown nutrition remains null; historical meals retain snapshots. A missing day is not zero intake.

Only a small local thumbnail persists. Original and analysis images are transient. Chromium tests verify thumbnail dimensions, EXIF removal for a synthetic JPEG, reload, offline demo, user-row preservation and print styling.

All health logs remain in this browser. Clearing browser data loses them; no cloud backup exists. An available app update is offered explicitly and cannot reload an unsaved meal or glucose form. Physical camera/install/print behavior and broader food-source reuse still need target-environment checks. The app makes no diagnosis, treatment recommendation or causal meal/glucose claim.

[MAP.md](../MAP.md) explains boundaries and decisions; [IMPLEMENTATION_STATUS.md](../IMPLEMENTATION_STATUS.md) records evidence. Baseline specifications remain unchanged.
