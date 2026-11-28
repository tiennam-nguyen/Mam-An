import { describe, expect, it } from 'vitest';
import {
  CANONICAL_DISH_REGISTRY,
  CANONICAL_DISH_REGISTRY_VERSION,
  type CanonicalDish,
} from '../src/domain/meal/canonicalDishRegistry';
import {
  createCanonicalDishResolver,
  normalizeCanonicalDishKey,
  resolveCanonicalDish,
  validateCanonicalDishRegistry,
} from '../src/domain/meal/canonicalDishResolver';
import {
  LOW_PROVIDER_CONFIDENCE_THRESHOLD,
  applyAnalysisResult,
} from '../src/application/usecases/applyAnalysisResult';
import { correctMealEntries } from '../src/application/usecases/correctMealEntries';
import { catalog, draft } from './fixtures/helpers';

describe('canonical dish registry and resolver', () => {
  it('validates the shipped versioned canonical registry without collisions', () => {
    expect(CANONICAL_DISH_REGISTRY_VERSION).toBe('v1');
    expect(() =>
      validateCanonicalDishRegistry(CANONICAL_DISH_REGISTRY),
    ).not.toThrow();
  });

  it('matches Bún thịt nướng and curated equivalent phrasings to one canonical dish', () => {
    const exact = resolveCanonicalDish('Bún thịt nướng');
    const withWith = resolveCanonicalDish('bún với thịt nướng');
    const withPork = resolveCanonicalDish('Bún thịt heo nướng');

    expect(exact).toEqual({
      state: 'MATCHED',
      id: 'bun-thit-nuong',
      displayName: 'Bún thịt nướng',
    });
    expect(withWith).toEqual(exact);
    expect(withPork).toEqual(exact);
  });

  it('normalizes case, Unicode NFD/NFC, extra whitespace, and punctuation while preserving Vietnamese diacritics', () => {
    const nfd = '  BÚN   thịt   NƯỚNG! '.normalize('NFD');
    const punctuated = 'Bún-thịt, nướng (tô)';

    expect(normalizeCanonicalDishKey(nfd)).toBe('bún thịt nướng');
    expect(resolveCanonicalDish(nfd)).toEqual({
      state: 'MATCHED',
      id: 'bun-thit-nuong',
      displayName: 'Bún thịt nướng',
    });
    expect(resolveCanonicalDish('  tô   bún   thịt   nướng. ')).toEqual({
      state: 'MATCHED',
      id: 'bun-thit-nuong',
      displayName: 'Bún thịt nướng',
    });
    // Without Vietnamese diacritics must NOT fuzzy-match
    expect(resolveCanonicalDish('bun thit nuong').state).toBe('UNMATCHED');
    // Uncurated extra phrasing with parenthetical must NOT fuzzy-match
    expect(resolveCanonicalDish(punctuated).state).toBe('UNMATCHED');
  });

  it('never maps Bún gà to Bún thịt nướng', () => {
    const chickenNoodle = resolveCanonicalDish('Bún gà');
    expect(chickenNoodle).toEqual({
      state: 'UNMATCHED',
      displayName: 'Bún gà',
    });
  });

  it('keeps unknown dishes open-world and preserves the raw label', () => {
    const unknown = resolveCanonicalDish('  Bún riêu cua ốc đặc biệt  ');
    expect(unknown).toEqual({
      state: 'UNMATCHED',
      displayName: 'Bún riêu cua ốc đặc biệt',
    });
  });

  it('detects duplicate canonical IDs and duplicate aliases across entries', () => {
    const duplicateAliasRegistry: CanonicalDish[] = [
      { id: 'dish-a', displayName: 'Bún thịt nướng', aliases: ['bún nướng'] },
      { id: 'dish-b', displayName: 'Bún chả', aliases: ['  BÚN   NƯỚNG '] },
    ];
    expect(() =>
      validateCanonicalDishRegistry(duplicateAliasRegistry),
    ).toThrow(/collision|duplicate/i);

    const duplicateIdRegistry: CanonicalDish[] = [
      { id: 'same-id', displayName: 'Bún thịt nướng', aliases: [] },
      { id: 'same-id', displayName: 'Bún chả', aliases: [] },
    ];
    expect(() => validateCanonicalDishRegistry(duplicateIdRegistry)).toThrow(
      /duplicate/i,
    );

    expect(() =>
      createCanonicalDishResolver(duplicateAliasRegistry),
    ).toThrow();
  });
});

describe('applyAnalysisResult canonicalization and uncertainty preservation', () => {
  const analyzingDraft = () => ({
    ...draft(),
    analysisState: 'ANALYZING' as const,
    entries: [],
    items: [],
  });

  it('maps different equivalent provider wordings to the exact same MealEntry.displayName', () => {
    const first = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-1',
        candidates: [
          {
            rawName: 'Bún thịt nướng',
            suggestedPortionMultiplier: 1,
            suggestedPortionLabel: null,
            providerConfidence: 0.85,
          },
        ],
      },
      catalog,
    );
    const second = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-2',
        candidates: [
          {
            rawName: 'bún với thịt nướng',
            suggestedPortionMultiplier: 1,
            suggestedPortionLabel: null,
            providerConfidence: 0.85,
          },
        ],
      },
      catalog,
    );

    expect(first.entries[0]?.displayName).toBe('Bún thịt nướng');
    expect(second.entries[0]?.displayName).toBe('Bún thịt nướng');
    expect(first.entries[0]?.displayName).toBe(second.entries[0]?.displayName);
    expect(second.entries[0]?.components[0]?.displayName).toBe(
      'Bún thịt nướng',
    );
    expect(second.entries[0]?.components[0]?.nutritionState).toBe('UNKNOWN');
    expect(second.entries[0]?.components[0]?.source).toBe('AI');
    expect(second.entries[0]?.components[0]?.matchState).toBe('UNMATCHED');
    expect(second.analysisState).toBe('REVIEW_REQUIRED');
    expect(second.totalCarbEstimate).toBeNull();
  });

  it('keeps unknown dishes open-world and forces review on low provider confidence even for catalog matches', () => {
    expect(LOW_PROVIDER_CONFIDENCE_THRESHOLD).toBeGreaterThan(0);

    const lowConfidenceKnown = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-low',
        candidates: [
          {
            rawName: 'Cơm trắng',
            suggestedPortionMultiplier: 1,
            suggestedPortionLabel: null,
            providerConfidence: 0.35,
          },
        ],
      },
      catalog,
    );

    expect(lowConfidenceKnown.entries[0]?.displayName).toBe('Cơm trắng');
    expect(lowConfidenceKnown.entries[0]?.components[0]?.matchState).toBe(
      'AMBIGUOUS',
    );
    expect(lowConfidenceKnown.entries[0]?.components[0]?.source).toBe('AI');
    expect(lowConfidenceKnown.analysisState).toBe('REVIEW_REQUIRED');

    const chickenNoodle = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-chicken',
        candidates: [
          {
            rawName: 'Bún gà',
            suggestedPortionMultiplier: null,
            suggestedPortionLabel: null,
            providerConfidence: 0.4,
          },
        ],
      },
      catalog,
    );

    expect(chickenNoodle.entries[0]?.displayName).toBe('Bún gà');
    expect(chickenNoodle.entries[0]?.components[0]?.matchState).toBe(
      'UNMATCHED',
    );
    expect(chickenNoodle.entries[0]?.components[0]?.nutritionState).toBe(
      'UNKNOWN',
    );
    expect(chickenNoodle.analysisState).toBe('REVIEW_REQUIRED');
  });

  it('preserves canonical dish display name when matching a dish template via alias', () => {
    const result = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-template',
        candidates: [
          {
            rawName: 'Tô phở bò',
            suggestedPortionMultiplier: 1,
            suggestedPortionLabel: null,
            providerConfidence: 0.9,
          },
        ],
      },
      catalog,
    );

    expect(result.entries[0]?.dishTemplateId).toBe('pho');
    expect(result.entries[0]?.displayName).toBe('Phở bò');
    expect(result.analysisState).toBe('REVIEW_REQUIRED');
  });

  it('keeps canonicalized and unmatched AI entries editable by the user without global alias mutation', () => {
    const analyzed = applyAnalysisResult(
      analyzingDraft(),
      {
        requestId: 'req-edit',
        candidates: [
          {
            rawName: 'Bún gà',
            suggestedPortionMultiplier: 1,
            suggestedPortionLabel: null,
            providerConfidence: 0.4,
          },
        ],
      },
      catalog,
    );

    const edited = correctMealEntries(
      analyzed,
      [
        {
          ...analyzed.entries[0]!,
          displayName: 'Bún thịt nướng nhà làm',
          userCorrected: true,
          components: analyzed.entries[0]!.components.map((c) => ({
            ...c,
            displayName: 'Bún thịt nướng nhà làm',
            userCorrected: true,
          })),
        },
      ],
      catalog,
    );

    expect(edited.entries[0]?.displayName).toBe('Bún thịt nướng nhà làm');
    expect(edited.analysisState).toBe('REVIEW_READY');
    // User edit must NOT turn "Bún gà" into a global canonical alias
    expect(resolveCanonicalDish('Bún gà').state).toBe('UNMATCHED');
  });

  it('aligns rice-plate template aliases with canonical Cơm phần without merging Phở bò into Phở', () => {
    expect(resolveCanonicalDish('cơm đĩa')).toEqual({
      state: 'MATCHED',
      id: 'com-phan',
      displayName: 'Cơm phần',
    });
    expect(resolveCanonicalDish('Phở bò')).toEqual({
      state: 'MATCHED',
      id: 'pho-bo',
      displayName: 'Phở bò',
    });
    expect(resolveCanonicalDish('Phở gà').state).toBe('UNMATCHED');
  });
});
