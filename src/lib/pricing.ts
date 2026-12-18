import { CartItemOption } from "@/types/menu";

export interface OrderItemRequest {
  productId: string;
  quantity: number;
  variantId?: string | null;
  optionIds?: string[];
}

export interface PricedOrderLine {
  productId: string;
  productName: string;
  quantity: number;
  selectedVariant: string | null;
  unitPrice: number; // paise
  extraOptions: CartItemOption[];
  totalPrice: number; // paise
}

export class OrderValidationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "OrderValidationError";
    this.statusCode = statusCode;
  }
}

export interface PriceableProduct {
  id: string;
  name: string;
  basePrice: number;
  requiresVariant: boolean;
  available: boolean;
  variants: {
    id: string;
    variantName: string;
    price: number;
    available: boolean;
  }[];
  options: {
    id: string;
    name: string;
    additionalPrice: number;
    applicableVariant: string | null;
    available: boolean;
  }[];
}

/**
 * Pure server-side pricing & configuration verification helper against DB product records.
 */
export function resolvePricedOrderLines(
  items: OrderItemRequest[],
  productsById: Map<string, PriceableProduct>
): { lines: PricedOrderLine[]; totalAmount: number } {
  if (!items || items.length === 0) {
    throw new OrderValidationError("Order must contain at least one item.");
  }

  let totalAmount = 0;
  const lines: PricedOrderLine[] = [];

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
      throw new OrderValidationError(
        "Item quantity must be an integer between 1 and 50."
      );
    }

    const product = productsById.get(item.productId);
    if (!product) {
      throw new OrderValidationError(
        `Product "${item.productId}" was not found.`,
        404
      );
    }

    if (!product.available) {
      throw new OrderValidationError(
        `"${product.name}" is currently unavailable.`,
        409
      );
    }

    let baseUnitPrice = product.basePrice;
    let selectedVariantName: string | null = null;

    if (product.requiresVariant || product.variants.length > 0) {
      if (!item.variantId) {
        if (product.requiresVariant) {
          throw new OrderValidationError(
            `Please select a size for "${product.name}".`
          );
        }
      } else {
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant) {
          throw new OrderValidationError(
            `Invalid size selected for "${product.name}".`
          );
        }
        if (!variant.available) {
          throw new OrderValidationError(
            `Size "${variant.variantName}" for "${product.name}" is currently unavailable.`,
            409
          );
        }
        baseUnitPrice = variant.price;
        selectedVariantName = variant.variantName;
      }
    } else if (item.variantId) {
      throw new OrderValidationError(
        `"${product.name}" does not support size variants.`
      );
    }

    const uniqueOptionIds = Array.from(new Set(item.optionIds ?? []));
    const resolvedOptions: CartItemOption[] = [];
    let optionsTotal = 0;

    for (const optionId of uniqueOptionIds) {
      const option = product.options.find((o) => o.id === optionId);
      if (!option) {
        throw new OrderValidationError(
          `Invalid customization option selected for "${product.name}".`
        );
      }
      if (!option.available) {
        throw new OrderValidationError(
          `Option "${option.name}" for "${product.name}" is currently unavailable.`,
          409
        );
      }
      if (
        option.applicableVariant !== null &&
        option.applicableVariant !== selectedVariantName
      ) {
        throw new OrderValidationError(
          `Option "${option.name}" is only applicable to ${option.applicableVariant} "${product.name}".`
        );
      }

      optionsTotal += option.additionalPrice;
      resolvedOptions.push({
        id: option.id,
        name: option.name,
        additionalPrice: option.additionalPrice,
      });
    }

    const unitPrice = baseUnitPrice + optionsTotal;
    const totalPrice = unitPrice * item.quantity;
    totalAmount += totalPrice;

    lines.push({
      productId: product.id,
      productName: product.name,
      quantity: item.quantity,
      selectedVariant: selectedVariantName,
      unitPrice,
      extraOptions: resolvedOptions,
      totalPrice,
    });
  }

  return { lines, totalAmount };
}
