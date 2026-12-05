const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

test('checkout accepts the final sellable unit and preserves wholesale holds', () => {
  for (const reserved of [0, 3]) {
    const product = { id: 1, stock: reserved + 1, reserved };
    const items = [{ id: 1, qty: 1 }];
    assert.equal(inventory.check([product], items).ok, true);
    inventory.reserve([product], items);
    assert.equal(product.stock, reserved);
    assert.equal(inventory.check([product], items).ok, false);
  }
});

test('repeated lines cannot collectively exceed sellable stock', () => {
  const products = [{ id: 1, stock: 4, reserved: 1 }];
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }, { id: '1', qty: 2 }]).ok, false);
});

test('cancelling restores physical stock once and leaves reservations intact', () => {
  const product = { id: 1, stock: 4, reserved: 1 };
  const order = { id: 1007, status: 'pending', items: [{ id: 1, qty: 2 }] };
  const db = { products: [product], orders: [order] };
  assert.equal(orders.cancel(db, 1007).ok, true);
  assert.equal(product.stock, 6);
  assert.equal(product.reserved, 1);
  assert.equal(orders.cancel(db, 1007).ok, false);
  assert.equal(product.stock, 6);
});
