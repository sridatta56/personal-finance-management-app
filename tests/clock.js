// The test data is written around this date, so both Node and the page are held to it.
const NOW = '2026-12-26T12:00:00', Real = Date;
global.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(NOW) } static now() { return +new Real(NOW) } };
module.exports = NOW;
