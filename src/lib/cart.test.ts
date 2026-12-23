import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addItemToCart,
  formatCartAccessibleLabel,
  getCartCount,
  getCartSubtotalCents,
  removeCartItem,
  updateCartQuantity,
} from './cart.ts';

describe('cart helpers', () => {
  it('adds items and increments duplicates without mutating input', () => {
    const empty: ReturnType<typeof addItemToCart> = [];
    const one = addItemToCart(empty, 'hibiscus');
    assert.equal(empty.length, 0);
    assert.deepEqual(one, [{ teaId: 'hibiscus', quantity: 1 }]);

    const two = addItemToCart(one, 'hibiscus');
    assert.deepEqual(two, [{ teaId: 'hibiscus', quantity: 2 }]);

    const mixed = addItemToCart(two, 'ginger');
    assert.equal(getCartCount(mixed), 3);
    assert.equal(getCartSubtotalCents(mixed), 85000 * 2 + 90000);
  });

  it('updates quantities and removes entries at zero', () => {
    const cart = [
      { teaId: 'hibiscus' as const, quantity: 2 },
      { teaId: 'blue-pea' as const, quantity: 1 },
    ];
    const dec = updateCartQuantity(cart, 'blue-pea', -1);
    assert.deepEqual(dec, [{ teaId: 'hibiscus', quantity: 2 }]);

    const inc = updateCartQuantity(dec, 'hibiscus', 1);
    assert.deepEqual(inc, [{ teaId: 'hibiscus', quantity: 3 }]);

    const cleared = removeCartItem(inc, 'hibiscus');
    assert.deepEqual(cleared, []);
  });

  it('formats accessible cart labels accurately', () => {
    assert.equal(formatCartAccessibleLabel(0), 'My cart');
    assert.equal(formatCartAccessibleLabel(1), 'My cart, 1 drink');
    assert.equal(formatCartAccessibleLabel(4), 'My cart, 4 drinks');
  });
});
