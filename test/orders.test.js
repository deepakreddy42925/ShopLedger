const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

test('order history sorts across months and years and includes both filter boundaries', () => {
  const db = { orders: [
    { id: 1, date: '28/12/2021' },
    { id: 2, date: '01/01/2022' },
    { id: 3, date: '2022-01-31' },
    { id: 4, date: '15/03/2022' },
  ] };
  assert.deepEqual(orders.list(db).map(order => order.id), [4, 3, 2, 1]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '31/01/2022' }).map(order => order.id), [3, 2]);
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
});

test('a string settlement is added numerically to the existing balance', () => {
  const customer = { id: 1, openingBalance: 450, totalBilled: 1982.01, totalSettled: 1200 };
  const db = { customers: [customer], nextSettlementId: 1 };
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(result.settlement.amount, 500);
  assert.equal(customer.totalSettled, 1700);
  assert.equal(customer.balance, 732.01);
});

test('invalid settlement amounts leave the ledger intact', () => {
  const db = { customers: [{ id: 1 }], nextSettlementId: 1 };
  for (const amount of ['abc', 'Infinity', '0', -1, true, []]) {
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
  }
  assert.deepEqual(db, { customers: [{ id: 1 }], nextSettlementId: 1 });
});
