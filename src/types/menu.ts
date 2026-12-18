export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface ProductVariantDTO {
  id: string;
  variantName: string;
  price: number; // integer paise
  available: boolean;
  displayOrder: number;
}

export interface ProductOptionDTO {
  id: string;
  name: string;
  additionalPrice: number; // integer paise
  applicableVariant: string | null;
  available: boolean;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  image: string;
  displayOrder: number;
  productCount?: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  basePrice: number; // integer paise
  requiresVariant: boolean;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  available: boolean;
  displayOrder: number;
  variants: ProductVariantDTO[];
  options: ProductOptionDTO[];
}

export interface CartItemOption {
  id: string;
  name: string;
  additionalPrice: number; // integer paise
}

export interface CartItem {
  /** Deterministic key combining productId + selectedVariant + sorted optionIds */
  lineKey: string;
  productId: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  image: string;
  quantity: number;
  selectedVariantId: string | null;
  selectedVariantName: string | null;
  /** Base or selected variant price in paise */
  baseUnitPrice: number;
  selectedOptions: CartItemOption[];
  /** baseUnitPrice + sum(selectedOptions.additionalPrice) in paise */
  unitPrice: number;
}

export interface OrderItemReceipt {
  id: string;
  productName: string;
  quantity: number;
  selectedVariant: string | null;
  unitPrice: number;
  extraOptions: CartItemOption[];
  totalPrice: number;
}

export interface PublicOrderReceipt {
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemReceipt[];
}
