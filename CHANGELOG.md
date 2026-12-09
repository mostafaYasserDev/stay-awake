# Changelog

## 0.1.2

- **`screen-auto` corrected + default:** normal work; no forced screen-off/on; screen can blank when idle/lid closed and light when reopened; no sleep/shutdown; lid/power protection.
- `screen-off`, `screen-on`, `unchanged`, `screen-auto`.
- keyboard backlight sync + restore for `screen-auto`, `screen-off`.
- `screen-off` / `screen-on` optional forced policies.
- Bilingual Arabic/English; `language=system`; Arabic RTL; English LTR.
- `font-family`, `font-size`; recommended `IBM Plex Sans Arabic`.
- 5 custom icons + `icon-choice`.
- `show-panel-icon`.
- `mode=always`, `mode=timed`, `mode=disable`; `duration-minutes`; quick presets 3/6/9/12h; `Disable`.
- Clear instructions.
- Linux GNOME; Windows `ScreenMode`, `DurationMode`, `DurationMinutes`, `PreventLidSleep`, `Language`, `FontFamily`, `FontSize`, quick presets; macOS `screen-auto`, `screen-off`, `screen-on`, `unchanged`, `mode`, `duration`, `language`.
- Attribution `M. Mostafa Yasser / م. مصطفى ياسر`.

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
