import { CartItem, Product } from "@/app/types/ecodohmi";

const FIRST_ORDER_KEY = "ecodohmi_has_completed_order_v1";
const CART_ITEMS_KEY = "ecodohmi_cart_items_v1";

export function hasCompletedFirstOrder(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(FIRST_ORDER_KEY) === "1";
  } catch {
    return false;
  }
}

export function markFirstOrderCompleted(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(FIRST_ORDER_KEY, "1");
  } catch {
    // ignore storage limits
  }
}

export function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_ITEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeStoredCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage limits
  }
}

export function toCartItem(product: Product, quantity = 1): CartItem {
  return {
    productId: product.id,
    sellerId: product.sellerId,
    sellerName: product.sellerName,
    sellerZoneId: product.sellerZoneId ?? null,
    sellerAddress: product.sellerAddress ?? "",
    sellerPersonalQrUrl: product.sellerPersonalQrUrl ?? "",
    name: product.name,
    priceBs: product.priceBs,
    imageUrl: product.imageUrl,
    quantity,
  };
}
