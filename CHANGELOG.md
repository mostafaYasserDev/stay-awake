# Changelog

## 0.1.1

- `QuickSettings` panel icon always available + `show-panel-icon`.
- `mode=always` + `mode=timed`, `duration-minutes`, countdown.
- `screen-mode=screen-off` + `screen-on` + `unchanged`.
- `screen-on` `idle` + `sleep`, `screen-off` `PowerSaveMode=OFF`, `unchanged`.
- keyboard backlight only for `screen-off`.
- `inhibit-shutdown`, `inhibit-lid`, `inhibit-power-keys`, `handle-reboot-key`.
- Live `restart` for changed active settings; timed restart.
- Safe `restore` + `recover`.
- Tests `screen-off`, `screen-on`, `unchanged`, `timed`, timed auto-expiry, live `screen-mode`.

## 0.1.0

- إضافة `QuickToggle` باسم `ابق مستيقظاً / Stay awake`.
- `screen off`, `no sleep`, `no shutdown`, `no lid suspend`, `no power/suspend/hibernate/reboot keys`, `keyboard backlight` saving/restoring.
- `systemd-logind` `block` inhibitors.
- `Mutter.PowerSaveMode=OFF`.
- مؤقت originals snapshot + restore + recovery.
- `GNOME Shell` preferences.
- `README`, `OS`, `calculations`, `publishing`.
- `Windows` experimental `PowerShell`.
- `macOS` experimental `caffeinate` + `pmset`, optional `clamshell`.
- `MIT`.
