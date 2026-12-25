/**
 * Mulwa Brews — Catalog, Order & Reservation Logic Tests
 * Developed by MULWA (Kilimani, Nairobi, Kenya)
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createOrderRecord, getCartSubtotalCents } from './cart.ts';
import { createReservationRecord, validateReservation } from './reservations.ts';
import { ALL_DRINKS, TEAS, filterDrinks } from './teas.ts';

describe('cocktail catalog & filtering', () => {
  it('contains 39 unique cocktails with 4 house signatures', () => {
    assert.equal(ALL_DRINKS.length, 39);
    assert.equal(TEAS.length, 4);
    const ids = new Set(ALL_DRINKS.map((d) => d.id));
    assert.equal(ids.size, 39);
    const slugs = new Set(ALL_DRINKS.map((d) => d.slug));
    assert.equal(slugs.size, 39);
  });

  it('filters cocktails by category and search query', () => {
    assert.equal(filterDrinks(ALL_DRINKS, 'All', '').length, 39);
    const zeroProof = filterDrinks(ALL_DRINKS, 'Zero-Proof', '');
    assert.equal(zeroProof.length, 9);
    assert.ok(zeroProof.every((d) => d.category === 'Zero-Proof'));

    const mango = filterDrinks(ALL_DRINKS, 'All', 'mango');
    assert.equal(mango.length, 2);
    assert.deepEqual(
      mango.map((d) => d.id),
      ['mango-chilli', 'malindi-mango-highball']
    );

    const cardamom = filterDrinks(ALL_DRINKS, 'Spirit-Forward', 'cardamom');
    assert.equal(cardamom.length, 1);
    assert.equal(cardamom[0].id, 'cardamom-negroni');

    const bergamot = filterDrinks(ALL_DRINKS, 'Spirit-Forward', 'bergamot');
    assert.equal(bergamot.length, 1);
    assert.equal(bergamot[0].id, 'kericho-bergamot-martini');

    const empty = filterDrinks(ALL_DRINKS, 'Signature', 'baobab');
    assert.equal(empty.length, 0);
  });
});

describe('orders & reservations', () => {
  it('calculates order totals across newly added drinks', () => {
    const items = [
      { teaId: 'mango-chilli' as const, quantity: 2 },
      { teaId: 'baobab-cooler' as const, quantity: 1 },
    ];
    assert.equal(getCartSubtotalCents(items), 92000 * 2 + 65000);
    const record = createOrderRecord(items, 'Wanjiku', 'Table 4', 'mpesa');
    assert.match(record.id, /^MB-/);
    assert.equal(record.paymentMethod, 'mpesa');
    assert.equal(record.itemCount, 3);
    assert.equal(record.totalCents, 92000 * 2 + 65000);
  });

  it('validates reservation inputs cleanly', () => {
    assert.ok(
      validateReservation({
        name: 'A',
        phone: '123',
        email: 'bad-email',
        date: '',
        time: '19:30',
        guests: 0,
        area: 'Garden Patio',
        note: '',
      })
    );

    const valid = {
      name: 'David Kamau',
      phone: '+254712345678',
      email: 'david@example.com',
      date: '2026-12-30',
      time: '19:30',
      guests: 4,
      area: 'Garden Patio' as const,
      note: 'Corner table please',
    };
    assert.equal(validateReservation(valid), null);
    const booking = createReservationRecord(valid);
    assert.match(booking.code, /^KL-/);
    assert.equal(booking.guests, 4);
  });
});
