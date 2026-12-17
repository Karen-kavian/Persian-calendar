# Attribution

`BarWidget.qml`, `Panel.qml`, and `Model.js` derive from the Omarchy clock plugin installed at `shell/plugins/panels/clock/`. Original copyright and license are retained in LICENSE.

Upstream: https://github.com/basecamp/omarchy
Upstream license: https://github.com/basecamp/omarchy/blob/master/LICENSE

`Persian.js` adds Solar Hijri civil-day calculations using the Borkowski break-year method. Its implementation and the Persian calendar interface were authored for this plugin. Date conversion is checked against Node.js Intl in `tests/calendar.test.cjs`.

This plugin uses Omarchy's shared QML components at runtime; those components and Quickshell are not bundled in this archive.
