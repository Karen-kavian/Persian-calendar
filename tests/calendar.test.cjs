const assert = require('node:assert/strict');
const p = require('../Persian.js');
const intl = new Intl.DateTimeFormat('en-u-ca-persian', {year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
let count=0;
for (let t=Date.UTC(1900,0,1);t<Date.UTC(2101,0,1);t+=86400000) {
 const d=new Date(t), got=p.fromGregorian(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());
 const expected=Object.fromEntries(intl.formatToParts(d).filter(x=>['year','month','day'].includes(x.type)).map(x=>[x.type,Number(x.value)]));
 assert.deepEqual(got,{year:expected.year,month:expected.month-1,day:expected.day},d.toISOString());
 assert.equal(p.toGregorian(got.year,got.month,got.day).getTime(),t);
 count++;
}
assert.equal(p.digits(1405),'۱۴۰۵');
assert.deepEqual(p.step(1403,11,1),{year:1404,month:0});
for(let y=1390;y<1420;y++) for(let m=0;m<12;m++) {
 const g=p.grid(y,m,'2026-11-04'), days=g.flatMap(w=>w.days);
 assert.equal(days.length,42); assert.equal(days[0].weekday,6);
 const first=p.toGregorian(y,m,1), next=m===11?p.start(y+1):p.toGregorian(y,m+1,1);
 assert.equal(days.filter(d=>d.inMonth).length,(next-first)/86400000);
 for(let i=1;i<days.length;i++) assert.equal(new Date(days[i].key)-new Date(days[i-1].key),86400000);
}
console.log(`PASS: ${count} civil dates matched Intl Persian, round trips, 360 month grids, leap years and year navigation`);
