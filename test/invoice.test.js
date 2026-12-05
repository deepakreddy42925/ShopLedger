const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const item = (hsn, price, qty = 1) => ({ hsn, price, qty });
const cases = [
  { name: 'mixed 5% and 12% slabs', items: [item('0713', 100), item('0405', 200)], coupon: '', total: 329, gst: 29, discount: 0 },
  { name: 'SAVE10 applied before GST', items: [item('1006', 640), item('1512', 190, 2)], coupon: 'SAVE10', total: 963.9, gst: 45.9, discount: 102 },
  { name: 'SAVE10 capped at ₹150', items: [item('1508', 1120, 2)], coupon: 'SAVE10', total: 2194.5, gst: 104.5, discount: 150 },
  { name: '18% with no coupon', items: [item('0902', 250, 2)], coupon: '', total: 590, gst: 90, discount: 0 },
];

for (const example of cases) {
  test('Invoice matches checkout: ' + example.name, () => {
    const checkout = pricing.computeTotals(example.items, example.coupon);
    assert.equal(checkout.total, example.total);
    const figures = invoice.computeInvoiceFigures(example);
    assert.equal(figures.total, checkout.total);
    assert.equal(figures.discount, example.discount);
    assert.equal(figures.tax, example.gst);
    assert.equal(figures.subtotal, checkout.subtotal);
    assert.equal(figures.cgst + figures.sgst, checkout.tax);
    assert.deepEqual(
      figures.rows.map(row => [row.gstPercent, row.lineTax]),
      checkout.lines.map(line => [line.gstPercent, line.tax]),
    );
  });
}
