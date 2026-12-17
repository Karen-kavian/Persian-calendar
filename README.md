# Persian Calendar for Omarchy

[راهنمای فارسی](README.fa.md) · [MIT license](LICENSE)

Click the clock in your Omarchy bar to see today’s date in the Solar Hijri calendar. Switch to Gregorian to check a deadline or plan a meeting. The clock remembers your choice the next time you open it.

## Two calendars, one clock

The Persian view starts each week on Saturday at the right edge of the grid. Fridays are marked as weekends. Month names, weekdays and digits appear in Persian. The popup uses your Omarchy theme and calculates dates locally.

Use **نمایش تقویم شمسی** to open the Persian view and **نمایش تقویم میلادی** to return to Gregorian. Switching calendars keeps today visible in the current month. When browsing another month, the calendar uses its 15th day to find the corresponding month in the other system.

| Action | Key |
| --- | --- |
| Browse months | ← / → |
| Browse years | ↑ / ↓ |
| Return to today | T or Enter |
| Change the first weekday in Gregorian view | W |
| Close the calendar | Esc |

## Compatibility

This community plugin extends the built-in clock on **Quickshell-based Omarchy**. The popup and the bar label have independent date settings. No online calendar service is required.

## Date accuracy

All 73,414 days from 1900 through 2100 were checked against the Persian calendar in Node’s Intl API, including reverse conversions. Tests also cover 360 month grids, leap years and the transition to Nowruz.

Based on the [Omarchy clock](https://github.com/basecamp/omarchy) and distributed under the [MIT license](LICENSE).
