import {
  CANONICAL_DISH_REGISTRY,
  type CanonicalDish,
} from './canonicalDishRegistry';

export type CanonicalDishMatch =
  | { readonly state: 'MATCHED'; readonly id: string; readonly displayName: string }
  | { readonly state: 'UNMATCHED'; readonly displayName: string };

/**
 * Normalizes Unicode, Vietnamese case, punctuation, and whitespace while
 * keeping Vietnamese diacritics intact to avoid cross-dish collisions.
 */
export function normalizeCanonicalDishKey(rawName: string): string {
  return rawName
    .normalize('NFC')
    .toLocaleLowerCase('vi')
    .replace(
      /[\u2010-\u2015\u2018\u2019\u201C\u201D.,;:!?()[\]{}"'/\\·•\-]+/g,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Validates that canonical dish IDs, display names, and aliases are unique
 * after normalization.
 */
export function validateCanonicalDishRegistry(
  entries: readonly CanonicalDish[],
): void {
  const seenIds = new Set<string>();
  const seenKeys = new Map<string, string>();

  for (const entry of entries) {
    const id = entry.id.trim();
    if (!id) throw new Error('Canonical dish entry must have a non-empty id');
    if (seenIds.has(id)) {
      throw new Error(`Duplicate canonical dish id "${id}"`);
    }
    seenIds.add(id);

    const displayKey = normalizeCanonicalDishKey(entry.displayName);
    if (!displayKey) {
      throw new Error(`Canonical dish "${id}" must have a valid displayName`);
    }

    const keys = [displayKey, ...entry.aliases.map(normalizeCanonicalDishKey)];
    for (const key of keys) {
      if (!key) {
        throw new Error(`Canonical dish "${id}" contains an empty alias`);
      }
      const existingId = seenKeys.get(key);
      if (existingId !== undefined) {
        throw new Error(
          `Duplicate canonical dish alias collision for "${key}" between "${existingId}" and "${id}"`,
        );
      }
      seenKeys.set(key, id);
    }
  }
}

/** Builds a deterministic, exact-alias canonical dish resolver. */
export function createCanonicalDishResolver(
  entries: readonly CanonicalDish[] = CANONICAL_DISH_REGISTRY,
): (rawName: string) => CanonicalDishMatch {
  validateCanonicalDishRegistry(entries);

  const lookup = new Map<string, CanonicalDish>();
  for (const entry of entries) {
    lookup.set(normalizeCanonicalDishKey(entry.displayName), entry);
    for (const alias of entry.aliases) {
      lookup.set(normalizeCanonicalDishKey(alias), entry);
    }
  }

  return (rawName: string): CanonicalDishMatch => {
    const trimmed = rawName.normalize('NFC').trim();
    const key = normalizeCanonicalDishKey(rawName);
    const matched = key ? lookup.get(key) : undefined;
    if (matched) {
      return {
        state: 'MATCHED',
        id: matched.id,
        displayName: matched.displayName,
      };
    }
    return {
      state: 'UNMATCHED',
      displayName: trimmed || rawName,
    };
  };
}

export const resolveCanonicalDish =
  createCanonicalDishResolver(CANONICAL_DISH_REGISTRY);
