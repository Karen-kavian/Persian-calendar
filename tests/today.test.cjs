const test = require('node:test');
const assert = require('node:assert/strict');
const Persian = require('../Persian.js');

test('The Nowruz grid marks one local day and puts Fridays last', () => {
  const weeks = Persian.grid(1405, 0, '2026-03-21');
  const today = weeks.flatMap(w => w.days).filter(d => d.today);
  assert.equal(today.length, 1);
  assert.equal(today[0].day, 1);
  assert.equal(today[0].weekday, 6);
  assert.equal(today[0].inMonth, true);
  for (const {days} of weeks) {
    assert.equal(days[6].weekday, 5);
    assert.deepEqual(days.map(d => d.weekend), [false,false,false,false,false,false,true]);
  }
  assert.equal(Persian.progress(new Date(2026, 2, 21, 0, 1)), 0);
  assert.deepEqual(Persian.step(1405, 0, -1), {year: 1404, month: 11});
});
