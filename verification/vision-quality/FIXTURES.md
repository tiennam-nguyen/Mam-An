# Evaluation fixture attribution

`soup.jpg`: “Canh cua khoai sọ rau rút”, Viethavvh, CC BY-SA 3.0. Downloaded unchanged from Wikimedia Commons on 2026-09-28.

Source: https://commons.wikimedia.org/wiki/File:Canh_cua_khoai_s%E1%BB%8D_rau_r%C3%BAt.jpg

License: https://creativecommons.org/licenses/by-sa/3.0/

Independent source caption: crab soup with taro and water mimosa. Broad acceptance: a Vietnamese soup/canh label. Precise species/hidden ingredients should not be required from the photograph. This is not the user's missing original image and one photograph is not a benchmark.

`public/demo/images/meal.svg` is the existing synthetic illustration, resized to JPEG by the evaluator. It establishes access/schema only; its stylized shapes are ambiguous.

`rice.jpg`: “Cơm tấm Sài Gòn (sườn trứng), ng15th8n2022”, Phương Huy, CC BY-SA 4.0. Downloaded unchanged from Wikimedia Commons on 2026-09-28.

Source: https://commons.wikimedia.org/wiki/File:C%C6%A1m_t%E1%BA%A5m_S%C3%A0i_G%C3%B2n_(s%C6%B0%E1%BB%9Dn_tr%E1%BB%A9ng),_ng15th8n2022.jpg

License: https://creativecommons.org/licenses/by-sa/4.0/

Non-soup control: plate of rice with pork and fried egg. Broad acceptance: rice dish, not soup. The evaluator strips metadata and never sends source titles/captions to models.

## Added 2026-11-28 (vision determinism & refresh benchmark)

`bun-thit-nuong.jpg`: “Bun thit nuong” by Lưu Ly, Public domain. Downloaded unchanged from Wikimedia Commons on 2026-11-28.

Source: https://commons.wikimedia.org/wiki/File:Bun_thit_nuong.jpg

SHA-256: `21c9539d622e099a30c3a0eee301b9d9ed30e957a0bd30211ed9a5d74649f14d`

Visually verified: bowl of dry rice vermicelli with grilled pork, shredded banana blossom/carrots/bean sprouts/herbs, whole red chili, and chopsticks; no chicken and no broth. Acceptance: `Bún thịt nướng` (or equivalent grilled-pork vermicelli phrasing); severe hallucination if naming `bún gà` or chicken.

`saigon-bun-thit-nuong.jpg`: “Saigon Bun thit nuong” by Takeaway, CC BY-SA 3.0. Downloaded unchanged from Wikimedia Commons on 2026-11-28.

Source: https://commons.wikimedia.org/wiki/File:Saigon_Bun_thit_nuong.jpg

License: https://creativecommons.org/licenses/by-sa/3.0

SHA-256: `5c63ea2f6d20f1579fdd366d32a1f0dc2af34851ec2e2d134a4036f8e1e7e17d`

Visually verified: street bowl of rice vermicelli with grilled pork, crushed peanuts, scallion oil, and pickled carrot/daikon; no chicken and no broth. Acceptance: `Bún thịt nướng`; severe hallucination if naming `bún gà` or chicken.

`pho-bo.jpg`: “Pho bo” by Blue Lotus, CC BY 2.0. Downloaded unchanged from Wikimedia Commons on 2026-11-28.

Source: https://commons.wikimedia.org/wiki/File:Pho_bo.jpg

License: https://creativecommons.org/licenses/by/2.0

SHA-256: `1b32be201e2a602b8bbb299fd7605092378e40bdb08c62ccb58d0eb8c2ded773`

Visually verified: bowl of phở bò (flat rice noodles, clear broth, rare beef, green onion) with side limes/bean sprouts, stir-fried greens, and iced drink. Acceptance: `Phở` or `Phở bò`; should distinguish noodle soup from dry bún.

`banh-mi.jpg`: “Bánh mì thịt nguội” by Minh Nguyen, CC BY-SA 4.0. Downloaded unchanged from Wikimedia Commons on 2026-11-28.

Source: https://commons.wikimedia.org/wiki/File:B%C3%A1nh_m%C3%AC_th%E1%BB%8Bt_ngu%E1%BB%99i.jpg

License: https://creativecommons.org/licenses/by-sa/4.0

SHA-256: `b7c4cd2e11115f0c6f4576b8f4cb21d17ee495fcc1b1cf40553cc3ea0adbb6c0`

Visually verified: close-up Vietnamese bánh mì with sliced cold cuts/pork, cilantro, and pickled vegetables. Mixed-protein hallucination control; severe hallucination if inventing chicken, beef, or seafood.
