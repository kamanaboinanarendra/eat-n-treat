"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { CartItem, CartItemOption, ProductDTO } from "@/types/menu";

const CART_STORAGE_KEY = "eat-n-treat-cart-v1";
const EMPTY_CART: CartItem[] = [];

const cartListeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    cachedItems = parsed.filter(
      (item) =>
        item &&
        typeof item.lineKey === "string" &&
        typeof item.productId === "string" &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isInteger(item.unitPrice) &&
        item.unitPrice > 0
    );
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function writeCartToStorage(next: CartItem[]) {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedItems = next;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  } catch {
    // ignore quota errors
  }
  cartListeners.forEach((listener) => listener());
}

function subscribeCart(listener: () => void) {
  cartListeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeHydration = () => () => {};

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  totalQuantity: number;
  subtotalPaise: number;
  isCartOpen: boolean;
  isFullMenuOpen: boolean;
  isOrderChoiceOpen: boolean;
  lastAddedMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openFullMenu: () => void;
  closeFullMenu: () => void;
  openOrderChoice: () => void;
  closeOrderChoice: () => void;
  addItem: (params: {
    product: ProductDTO;
    quantity: number;
    variantId?: string | null;
    optionIds?: string[];
  }) => { ok: boolean; error?: string };
  updateQuantity: (lineKey: string, nextQuantity: number) => void;
  removeItem: (lineKey: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function buildCartLineKey(
  productId: string,
  variantId: string | null,
  optionIds: string[]
): string {
  const sortedOptions = [...optionIds].sort().join(",");
  return `${productId}__${variantId ?? "base"}__${sortedOptions}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    readCartFromStorage,
    () => EMPTY_CART
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFullMenuOpen, setIsFullMenuOpen] = useState(false);
  const [isOrderChoiceOpen, setIsOrderChoiceOpen] = useState(false);
  const [lastAddedMessage, setLastAddedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!lastAddedMessage) return;
    const timer = window.setTimeout(() => setLastAddedMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [lastAddedMessage]);

  const openCart = useCallback(() => {
    setIsFullMenuOpen(false);
    setIsOrderChoiceOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const openFullMenu = useCallback(() => {
    setIsCartOpen(false);
    setIsOrderChoiceOpen(false);
    setIsFullMenuOpen(true);
  }, []);

  const closeFullMenu = useCallback(() => setIsFullMenuOpen(false), []);

  const openOrderChoice = useCallback(() => {
    setIsCartOpen(false);
    setIsFullMenuOpen(false);
    setIsOrderChoiceOpen(true);
  }, []);

  const closeOrderChoice = useCallback(() => setIsOrderChoiceOpen(false), []);

  const addItem: CartContextValue["addItem"] = useCallback(
    ({ product, quantity, variantId = null, optionIds = [] }) => {
      if (!product.available) {
        return { ok: false, error: `${product.name} is currently unavailable.` };
      }

      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
        return { ok: false, error: "Quantity must be between 1 and 50." };
      }

      let baseUnitPrice = product.basePrice;
      let selectedVariantId: string | null = null;
      let selectedVariantName: string | null = null;

      if (product.requiresVariant || product.variants.length > 0) {
        if (!variantId) {
          return {
            ok: false,
            error: `Please select a size for ${product.name}.`,
          };
        }
        const matchedVariant = product.variants.find((v) => v.id === variantId);
        if (!matchedVariant || !matchedVariant.available) {
          return {
            ok: false,
            error: "Selected size is invalid or unavailable.",
          };
        }
        baseUnitPrice = matchedVariant.price;
        selectedVariantId = matchedVariant.id;
        selectedVariantName = matchedVariant.variantName;
      }

      const uniqueOptionIds = Array.from(new Set(optionIds));
      const selectedOptions: CartItemOption[] = [];

      for (const optId of uniqueOptionIds) {
        const opt = product.options.find((o) => o.id === optId);
        if (!opt || !opt.available) {
          return { ok: false, error: "Selected add-on is unavailable." };
        }
        if (
          opt.applicableVariant !== null &&
          opt.applicableVariant !== selectedVariantName
        ) {
          return {
            ok: false,
            error: `${opt.name} only applies to ${opt.applicableVariant}.`,
          };
        }
        selectedOptions.push({
          id: opt.id,
          name: opt.name,
          additionalPrice: opt.additionalPrice,
        });
      }

      const optionsSum = selectedOptions.reduce(
        (sum, opt) => sum + opt.additionalPrice,
        0
      );
      const unitPrice = baseUnitPrice + optionsSum;
      const lineKey = buildCartLineKey(
        product.id,
        selectedVariantId,
        selectedOptions.map((o) => o.id)
      );

      const prev = readCartFromStorage();
      const existingIndex = prev.findIndex((i) => i.lineKey === lineKey);
      let next: CartItem[];
      if (existingIndex >= 0) {
        next = [...prev];
        const updatedQty = Math.min(50, next[existingIndex].quantity + quantity);
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: updatedQty,
        };
      } else {
        next = [
          ...prev,
          {
            lineKey,
            productId: product.id,
            productSlug: product.slug,
            productName: product.name,
            categorySlug: product.category.slug,
            image: product.image,
            quantity,
            selectedVariantId,
            selectedVariantName,
            baseUnitPrice,
            selectedOptions,
            unitPrice,
          },
        ];
      }

      writeCartToStorage(next);

      const variantSuffix = selectedVariantName ? ` (${selectedVariantName})` : "";
      setLastAddedMessage(`Added ${quantity} × ${product.name}${variantSuffix}`);
      return { ok: true };
    },
    []
  );

  const updateQuantity = useCallback((lineKey: string, nextQuantity: number) => {
    const prev = readCartFromStorage();
    const next =
      !Number.isInteger(nextQuantity) || nextQuantity <= 0
        ? prev.filter((item) => item.lineKey !== lineKey)
        : prev.map((item) =>
            item.lineKey === lineKey
              ? { ...item, quantity: Math.min(50, nextQuantity) }
              : item
          );
    writeCartToStorage(next);
  }, []);

  const removeItem = useCallback((lineKey: string) => {
    const prev = readCartFromStorage();
    writeCartToStorage(prev.filter((item) => item.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    writeCartToStorage(EMPTY_CART);
  }, []);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalPaise = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      totalQuantity,
      subtotalPaise,
      isCartOpen,
      isFullMenuOpen,
      isOrderChoiceOpen,
      lastAddedMessage,
      openCart,
      closeCart,
      openFullMenu,
      closeFullMenu,
      openOrderChoice,
      closeOrderChoice,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isHydrated,
      totalQuantity,
      subtotalPaise,
      isCartOpen,
      isFullMenuOpen,
      isOrderChoiceOpen,
      lastAddedMessage,
      openCart,
      closeCart,
      openFullMenu,
      closeFullMenu,
      openOrderChoice,
      closeOrderChoice,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
