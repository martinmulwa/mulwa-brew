/**
 * Mulwa Brews — Tab & Order Helpers
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import { ALL_DRINKS, type DrinkId } from './teas';

export interface CartItem {
  readonly teaId: DrinkId;
  readonly quantity: number;
}

export type PaymentMethod = 'mpesa' | 'card' | 'cash';

export interface OrderRecord {
  readonly id: string;
  readonly createdAt: string;
  readonly customerName: string;
  readonly tableOrPhone: string;
  readonly paymentMethod: PaymentMethod;
  readonly itemCount: number;
  readonly totalCents: number;
}

const STORAGE_KEY = 'mulwa-brews-cart-v2';
const ORDERS_STORAGE_KEY = 'mulwa-brews-orders-v1';

export function addItemToCart(items: readonly CartItem[], teaId: DrinkId): CartItem[] {
  const existing = items.find((item) => item.teaId === teaId);
  if (existing) {
    return items.map((item) =>
      item.teaId === teaId ? { ...item, quantity: item.quantity + 1 } : item
    );
  }
  return [...items, { teaId, quantity: 1 }];
}

export function updateCartQuantity(
  items: readonly CartItem[],
  teaId: DrinkId,
  delta: number
): CartItem[] {
  return items
    .map((item) =>
      item.teaId === teaId ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(items: readonly CartItem[], teaId: DrinkId): CartItem[] {
  return items.filter((item) => item.teaId !== teaId);
}

export function getCartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotalCents(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => {
    const drink = ALL_DRINKS.find((entry) => entry.id === item.teaId);
    return sum + (drink ? drink.priceCents * item.quantity : 0);
  }, 0);
}

export function formatCartAccessibleLabel(count: number): string {
  if (count <= 0) return 'My cart';
  if (count === 1) return 'My cart, 1 drink';
  return `My cart, ${count} drinks`;
}

export function createOrderRecord(
  items: readonly CartItem[],
  customerName: string,
  tableOrPhone: string,
  paymentMethod: PaymentMethod
): OrderRecord {
  const shortNum = Math.floor(1000 + Math.random() * 8999);
  return {
    id: `MB-${shortNum}`,
    createdAt: new Date().toISOString(),
    customerName: customerName.trim(),
    tableOrPhone: tableOrPhone.trim(),
    paymentMethod,
    itemCount: getCartCount(items),
    totalCents: getCartSubtotalCents(items),
  };
}

export function loadCartFromStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set<string>(ALL_DRINKS.map((d) => d.id));
    return parsed
      .filter(
        (entry): entry is CartItem =>
          Boolean(entry) &&
          typeof entry.teaId === 'string' &&
          validIds.has(entry.teaId) &&
          typeof entry.quantity === 'number' &&
          Number.isFinite(entry.quantity) &&
          entry.quantity > 0
      )
      .map((entry) => ({
        teaId: entry.teaId,
        quantity: Math.floor(entry.quantity),
      }));
  } catch {
    return [];
  }
}

export function saveCartToStorage(items: readonly CartItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage restrictions.
  }
}

export function loadOrdersFromStorage(): OrderRecord[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function saveOrderToStorage(order: OrderRecord): OrderRecord[] {
  const next = [order, ...loadOrdersFromStorage()].slice(0, 10);
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage restrictions.
  }
  return next;
}
