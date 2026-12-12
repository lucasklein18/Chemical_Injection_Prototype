import type { ChemicalProduct } from '../types';

export interface ProductValidationResult {
  valid: boolean;
  errors: string[];
}

/** BR-004, BR-005 */
export function validateWellProducts(
  productIds: string[],
  products: ChemicalProduct[],
): ProductValidationResult {
  const errors: string[] = [];
  const unique = [...new Set(productIds)];

  if (unique.length > 3) {
    errors.push(
      'Business rule: a well must not receive more than 3 chemical products.',
    );
  }

  const codes = unique.map((id) => {
    const p = products.find((x) => x.id === id);
    return p?.code ?? p?.name ?? id;
  });
  const hasA = codes.includes('A') || codes.some((c) => String(c).includes('Product A'));
  const hasC = codes.includes('C') || codes.some((c) => String(c).includes('Product C'));

  const names = unique.map((id) => products.find((p) => p.id === id)?.name ?? id);
  const hasAName = names.includes('Product A') || hasA;
  const hasCName = names.includes('Product C') || hasC;

  if (hasAName && hasCName) {
    errors.push(
      'Business rule: Product A and Product C cannot be applied to the same well.',
    );
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Preview whether linking a tank (with its product) to a well would violate rules,
 * given the well's other already-associated tanks.
 */
export function previewAssociationProducts(
  wellAssociatedTankIds: string[],
  addingTankProductId: string | undefined,
  removingTankId: string | undefined,
  tanks: { id: string; productId: string }[],
  products: ChemicalProduct[],
): ProductValidationResult & { productIds: string[] } {
  let tankIds = [...wellAssociatedTankIds];
  if (removingTankId) {
    tankIds = tankIds.filter((id) => id !== removingTankId);
  }
  const productIds = [
    ...new Set(
      tankIds
        .map((id) => tanks.find((t) => t.id === id)?.productId)
        .filter((id): id is string => Boolean(id))
        .concat(addingTankProductId ? [addingTankProductId] : []),
    ),
  ];
  return { productIds, ...validateWellProducts(productIds, products) };
}
