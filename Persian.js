// Solar Hijri civil dates. The Borkowski break-year method determines Nowruz;
// UTC is used only for civil-day arithmetic, never to interpret local today.
var months = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']
var weekdays = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه']
function digits(value) { return String(value).replace(/[0-9]/g, function(d) { return '۰۱۲۳۴۵۶۷۸۹'[Number(d)] }) }
function civil(y, m, d) {
  var date = new Date(0)
  date.setUTCFullYear(y, m, d)
  date.setUTCHours(0,0,0,0)
  return date
}
function start(year) {
  var breaks = [-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178]
  if (year < -61 || year >= 3178) throw new Error('Persian calendar year out of range')
  var gy = year + 621, leapJ = -14, jp = breaks[0], jump = 0
  for (var i = 1; i < breaks.length; i++) {
    var jm = breaks[i]
    jump = jm - jp
    if (year < jm) break
    leapJ += Math.floor(jump / 33) * 8 + Math.floor((jump % 33) / 4)
    jp = jm
  }
  var n = year - jp
  leapJ += Math.floor(n / 33) * 8 + Math.floor((n % 33 + 3) / 4)
  if (jump % 33 === 4 && jump - n === 4) leapJ++
  var leapG = Math.floor(gy / 4) - Math.floor((Math.floor(gy / 100) + 1) * 3 / 4) - 150
  return civil(gy, 2, 20 + leapJ - leapG)
}
function fromGregorian(y, m, d) {
  var date = civil(y,m,d), year = y - 621
  if (date < start(year)) year--
  var offset = Math.round((date - start(year)) / 86400000)
  var month = offset < 186 ? Math.floor(offset / 31) : 6 + Math.floor((offset - 186) / 30)
  var day = offset < 186 ? offset % 31 + 1 : (offset - 186) % 30 + 1
  return { year:year, month:month, day:day }
}
function local(date) { return fromGregorian(date.getFullYear(),date.getMonth(),date.getDate()) }
function toGregorian(y,m,d) {
  return new Date(start(y).getTime() + ((m < 6 ? m * 31 : 186 + (m - 6) * 30) + d - 1) * 86400000)
}
function key(date) { return date.getUTCFullYear() + '-' + ('0'+(date.getUTCMonth()+1)).slice(-2) + '-' + ('0'+date.getUTCDate()).slice(-2) }
function grid(year,month,todayKey) {
  var first = toGregorian(year,month,1)
  var leading = (first.getUTCDay() + 1) % 7
  var cursor = new Date(first.getTime() - leading * 86400000), weeks = []
  for (var w=0; w<6; w++) {
    var days = []
    for (var d=0; d<7; d++) {
      var p = fromGregorian(cursor.getUTCFullYear(),cursor.getUTCMonth(),cursor.getUTCDate())
      var k = key(cursor)
      days.push({key:k, year:p.year, month:p.month, day:p.day, weekday:cursor.getUTCDay(), inMonth:p.year===year && p.month===month, weekend:cursor.getUTCDay()===5, today:k===todayKey})
      cursor = new Date(cursor.getTime()+86400000)
    }
    weeks.push({week:w+1,days:days})
  }
  return weeks
}
function step(year,month,delta) {
  var total = year*12+month+delta
  return {year:Math.floor(total/12),month:((total%12)+12)%12}
}
function progress(date) {
  var p=local(date), first=start(p.year), next=start(p.year+1)
  return (civil(date.getFullYear(),date.getMonth(),date.getDate())-first)/(next-first)
}
if (typeof module !== 'undefined') module.exports = {digits:digits,start:start,fromGregorian:fromGregorian,toGregorian:toGregorian,grid:grid,step:step,progress:progress}
