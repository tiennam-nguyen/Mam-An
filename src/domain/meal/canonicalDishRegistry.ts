export const CANONICAL_DISH_REGISTRY_VERSION = 'v1';

export type CanonicalDish = {
  readonly id: string;
  readonly displayName: string;
  readonly aliases: readonly string[];
};

/**
 * Small, versioned registry stabilizing common Vietnamese demo dishes.
 * Kept intentionally narrow so open-world recognition remains preserved for
 * dishes outside this curated list.
 */
export const CANONICAL_DISH_REGISTRY: readonly CanonicalDish[] = [
  {
    id: 'bun-thit-nuong',
    displayName: 'Bún thịt nướng',
    aliases: [
      'bún với thịt nướng',
      'bún thịt heo nướng',
      'bún thịt lợn nướng',
      'tô bún thịt nướng',
      'bát bún thịt nướng',
    ],
  },
  {
    id: 'pho-bo',
    displayName: 'Phở bò',
    aliases: ['phở thịt bò', 'tô phở bò', 'bát phở bò'],
  },
  {
    id: 'pho',
    displayName: 'Phở',
    aliases: ['tô phở', 'bát phở'],
  },
  {
    id: 'com-phan',
    displayName: 'Cơm phần',
    aliases: ['cơm đĩa', 'đĩa cơm phần', 'suất cơm phần', 'cơm suất'],
  },
  {
    id: 'com-tam',
    displayName: 'Cơm tấm',
    aliases: ['đĩa cơm tấm', 'dĩa cơm tấm', 'cơm tấm sài gòn'],
  },
  {
    id: 'canh-rau',
    displayName: 'Canh rau',
    aliases: ['bát canh rau', 'tô canh rau', 'canh rau xanh', 'canh rau nấu'],
  },
  {
    id: 'com-trang',
    displayName: 'Cơm trắng',
    aliases: ['cơm', 'cơm gạo tẻ', 'bát cơm trắng', 'chén cơm trắng'],
  },
  {
    id: 'bun-cha',
    displayName: 'Bún chả',
    aliases: ['bún chả hà nội', 'suất bún chả'],
  },
  {
    id: 'bun-bo-hue',
    displayName: 'Bún bò Huế',
    aliases: ['tô bún bò huế', 'bát bún bò huế'],
  },
  {
    id: 'banh-mi',
    displayName: 'Bánh mì',
    aliases: ['ổ bánh mì', 'bánh mì việt nam'],
  },
] as const;
