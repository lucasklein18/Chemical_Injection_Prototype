import type { ChemicalProduct, Tank, Well } from '../types';
import { validateWellProducts } from './validation';

/** Recompute well product set from associated tanks (one product per tank). */
export function productsFromTanks(
  well: Well,
  tanks: Tank[],
): string[] {
  const ids = well.associatedTankIds
    .map((tankId) => tanks.find((t) => t.id === tankId)?.productId)
    .filter((id): id is string => Boolean(id));
  return [...new Set(ids)];
}

export function validateWellAgainstTanks(
  well: Well,
  tanks: Tank[],
  products: ChemicalProduct[],
) {
  const productIds = productsFromTanks(well, tanks);
  return {
    productIds,
    ...validateWellProducts(productIds, products),
  };
}

export function getProductById(
  products: ChemicalProduct[],
  id: string,
): ChemicalProduct | undefined {
  return products.find((p) => p.id === id);
}
