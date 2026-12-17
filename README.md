# Persian Calendar for Omarchy

[فارسی](README.fa.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)

![Persian Calendar for Omarchy, showing 26 Azar in the clock popup](docs/cover.png)

Click the clock in your Omarchy bar to see the Solar Hijri calendar. Switch back to Gregorian when you need it. The clock remembers the last view you used.

In the Persian view, the week starts on Saturday at the right edge of the grid. Fridays are marked as weekends, and month names, weekdays and numbers appear in Persian. The popup follows your shell theme and calculates dates locally.

## Install or update

This community plugin extends the built-in `omarchy.clock` on **Quickshell-based Omarchy**. It needs the Omarchy plugin manager and `jq`. If another clock clone is active, disable it first.

Download the source ZIP and extract it, or clone this repository. Open a terminal in the project folder inside an unlocked Omarchy session. Review the code before enabling it, as plugins run inside your desktop shell.

```bash
bash install.sh --check
bash install.sh
```

The first command checks compatibility without changing files. The second backs up the previous installation and shell settings, enables `karen.clock` and restarts the Omarchy shell. Run it without sudo. For updates, repeat both commands from a fresh copy. If you installed through the Omarchy Git plugin manager, use that manager for updates and removal.

## Using the calendar

Click **نمایش تقویم شمسی** to see the Persian calendar or **نمایش تقویم میلادی** to return to Gregorian. The switch changes the calendar popup. The bar label keeps its own date format.

| Solar Hijri | Gregorian |
| :---: | :---: |
| [![Solar Hijri month, Saturday first](docs/solar.png)](docs/solar.png) | [![Gregorian month with week numbers](docs/gregorian.png)](docs/gregorian.png) |

| Action | Key |
| --- | --- |
| Browse months | ← / → |
| Browse years | ↑ / ↓ |
| Return to today | T or Enter |
| Change the start of the week in Gregorian view | W |
| Close the popup | Esc |

Switching from the current month keeps today in view. For other months, the 15th determines which month opens in the other calendar.

## Restore the original clock

To disable the plugin and leave its files in place, run `omarchy plugin disable karen.clock`. To remove a script-based installation, run this from the extracted source folder.

```bash
bash install.sh --remove
```

Backups are kept in `~/.config/omarchy/persian-calendar-backups/`. If you still see the previous clock after a change, run `omarchy restart shell`.

## Development

[Persian.js](Persian.js) handles civil dates and month grids. [Panel.qml](Panel.qml) renders the popup, and [BarWidget.qml](BarWidget.qml) connects it to the bar.

```bash
node --test tests/*.test.cjs
python3 tests/install.test.py
```

The calendar test compares all 73,414 days from 1900 through 2100 with Node’s Persian `Intl` calendar, checks the reverse conversions and verifies 360 monthly grids. Dates outside that range have not been verified. The installer test uses a temporary home and simulated desktop commands.

Based on the [Omarchy](https://github.com/basecamp/omarchy) clock. See [attribution](NOTICE.md).
