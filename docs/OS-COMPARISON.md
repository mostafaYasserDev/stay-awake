# فروقات أنظمة التشغيل

هذا المستند يوضح ما تم تنفيذه فعليًا في هذه النسخة، وما هو تجريبي، وما لا يمكن ضمانه في كل نظام.
الهدف المشترك: **الشاشة مطفية، العمل يظل شغالًا، لا `sleep`، والإلغاء يسترجع الحالة.**
القيود المشتركة: **لا يمكن منع نفاد البطارية، الإغلاق القسري، الحماية الحرارية، أو فشل العتاد.**
السلامة في الشنطة تحتاج شاحن إن لزم، تهوية، وعدم تدفئة الجهاز داخل قماش مغلق.

---

## 1. Linux + GNOME Shell

### ما تم تنفيذه

- إضافة `QuickToggle` في `Main.panel.statusArea.quickSettings`.
- `SystemIndicator`.
- `UUID = stay-awake@mostafayasserdev`.
- `schema = org.gnome.shell.extensions.stay-awake`.
- `systemd-logind` inhibitors من نوع `block`:
  - `sleep`
  - `shutdown`
  - `handle-lid-switch`
  - `handle-power-key`
  - `handle-reboot-key`
  - `handle-suspend-key`
  - `handle-hibernate-key`
- `screen-off` `PowerSaveMode=META_POWER_SAVE_OFF = 3`.
- `screen-on` `PowerSaveMode=META_POWER_SAVE_ON = 0`.
- `screen-auto`, `unchanged` لا نغير `PowerSaveMode`.
- `keyboard` `org.gnome.SettingsDaemon.Power.Keyboard.Brightness=0`, مع حفظ واسترجاع السطوع.
- حفظ واسترجاع:
  - `sleep-inactive-ac-type`
  - `sleep-inactive-battery-type`
  - `lid-close-ac-action`
  - `lid-close-battery-action`
- ضبط قيم `sleep-inactive-*-type=nothing`.
- ضبط `lid-close-ac-action=nothing`.
- ضبط `lid-close-battery-action=nothing`.
- `screen-mode`:
  - `screen-auto` **الافتراضي**: عمل طبيعي؛ الشاشة تطفئ عند الخمول/غلق الغطاء وتنير عند الفتح؛ لا نوم.
  - `screen-off` `PowerSaveMode=OFF`, keyboard backlight إن كان مفعّلًا.
  - `screen-on` `PowerSaveMode=ON`, `idle`.
  - `unchanged`.
- `mode=always` / `mode=timed`, `duration-minutes`, `show-panel-icon`.
- `language=system` / `ar` / `en`, Arabic RTL.
- `font-family`, `font-size`, `icon-choice`.
- `screen-off` / `screen-on` إعادة تطبيق `PowerSaveMode`; `screen-auto` لا يفرض شاشة لكنه يزامن keyboard backlight.
- `screen lock` لا يُعطل؛ الشاشة يمكن أن تكون مطفية والجلسة مقفولة.
- `idle` inhibitor مفعّل فقط في `screen-on`; في `screen-auto`, `screen-off`, `unchanged` لا نمنع إطفاء الشاشة.
- `recovery` في `~/.cache/stay-awake/recovery.json`.
- `original state` يُستعاد عند `disable`, `cancel`, `timeout` الداخلي إن وُجد، فشل التفعيل، `Extension.disable`.
- `PowerSaveMode` يستعيد القيمة السابقة، وليس يفترض `ON=0`.
- `keyboard` يستعيد القيمة السابقة إن كانت متاحة.
- `GNOME` preferences:
  - `screen-mode`
  - `mode`
  - `duration-minutes`
  - `show-panel-icon`
  - `keyboard-backlight-off`
  - `inhibit-shutdown`
  - `inhibit-lid`
  - `inhibit-power-keys`

### `screen` و`PowerSaveMode`

| القيمة | المعنى |
|---|---|
| `META_POWER_SAVE_UNSUPPORTED=-1` | الشاشة لا تدعم |
| `META_POWER_SAVE_ON=0` | شغالة |
| `META_POWER_SAVE_STANDBY=1` | `standby` |
| `META_POWER_SAVE_SUSPEND=2` | `suspend` |
| `META_POWER_SAVE_OFF=3` | مطفية |

### الإعدادات الأصلية الشائعة

قد تكون القيم الأصلية `suspend`, `shutdown`, `hibernate`, `nothing`, `blank`, `logout`, `interactive`.
نحفظ القيمة ونسترجعها دون افتراض أنها `suspend`.

### `lid closed`

- `lid-close-ac-action=nothing`.
- `lid-close-battery-action=nothing`.
- `handle-lid-switch` inhibitor.
- `sleep` inhibitor.
- `HandleLidSwitch`, `HandleLidSwitchExternalPower`, `HandleLidSwitchDocked`, `LidSwitchIgnoreInhibited`, `HandleLidSwitchExternalPower=""`, `HandleLidSwitchDocked`, `HandleLidSwitch` في `systemd-logind` تحتاج اختبار حقيقي.
- `external monitor`, `dock`, `battery`, `AC`, `lid close`, `lid open`, `suspend key`, `power key`, `hibernate key`, `shutdown key` تحتاج اختبار على العتاد.
- `LidSwitchIgnoreInhibited`, `SuspendKeyIgnoreInhibited`, `PowerKeyIgnoreInhibited`, `HibernateKeyIgnoreInhibited` إن وجدت في `/etc/systemd/logind.conf` أو `/etc/systemd/logind.conf.d` لا نعدلها افتراضيًا.

### `shutdown`

- `shutdown` inhibitor يمنع طلبات الإغلاق العادية ما دام الوضع مفعّلًا.
- `systemctl poweroff` بدون `force` قد يُمنع.
- `systemctl poweroff --force`, `systemctl reboot -f`, `systemctl reboot -ff`, `systemctl poweroff -f`, `systemctl poweroff -ff`, `reboot -f`, `systemctl reboot --force`, `systemctl reboot --no-wall`, `kill`, `kill -9`, `systemctl kill`, `halt`, `reboot(2)`, `kexec`, `watchdog`, `kernel panic` قد تتجاوز حماية الـ inhibitor.
- `UPower` `CriticalAction`, `PowerOff`, `HybridSleep`, `Hibernate`, `Suspend`, `Shutdown`, `Ignore` تختلف حسب التوزيعة والعتاد؛ انخفاض البطارية قد يفرض الإغلاق.
- `shutdown` inhibitor لا يمنع `logout`, `reboot`, `hibernate`, `suspend`, أو `halt` إلا إذا كان inhibitor `sleep`/`shutdown` يغطي الحالة وتم اختبارها.
- `handle-reboot-key` **مدعوم** في `systemd-inhibit --what` وفي GNOME Shell 50.1، والإضافة تفعّله عند `inhibit-shutdown`.
- `shutdown` inhibitor يمنع `reboot`, `power-off`, `halt`, `kexec`, `soft-reboot`؛ `sleep` inhibitor يمنع `suspend`, `hibernate`, `hybrid-sleep`, `suspend-then-hibernate`.
- `RebootKeyIgnoreInhibited`, `PowerKeyIgnoreInhibited`, `SuspendKeyIgnoreInhibited`, `HibernateKeyIgnoreInhibited`, `LidSwitchIgnoreInhibited` إن وجدت في `systemd-logind` تؤثر على المسارات المنخفضة وتختلف بالتوزيعة.
- `handle-reboot-key`, `handle-power-key`, `handle-suspend-key`, `handle-hibernate-key`, `handle-lid-switch`, `shutdown`, `sleep`, `idle`, `Reboot`, `PowerOff`, `Halt`, `KExec`, `SoftReboot`, `Suspend`, `Hibernate`, `SuspendThenHibernate`, `HybridSleep`, `Sleep`, `Idle`.
- `shutdown` inhibitor لا يمنع أمر `shutdown` إذا اختار المستخدم `force`.

### `idle`, `lock`, `screen`

- `idle-delay` لا نغيره.
- `lock-enabled` لا نغيره.
- `lock-delay` لا نغيره.
- `idle-activation-enabled` مهمل في GNOME الحديث؛ لا نعتمد عليه.
- `ScreenSaver active` أو `PowerSaveMode=OFF` لا يشترط إلغاء القفل.
- `org.gnome.ScreenSaver.SetActive` و`Lock` موجودان، لكن المسار المستخدم هو `PowerSaveMode=OFF`.
- `screensaver` المزخرفة أثقل من `OFF`؛ لا نشغلها.

### `remote`

- `opencode-telegram.service` مؤثر؛ هذا المشروع لا يطفئه.
- `OpenCode`, `network`, `Wi-Fi`, `Bluetooth`, `GSConnect`, `GNOME Remote Desktop`, `SSH`, `VNC`, `RDP`, `SMB`, `Samba`, `Syncthing`, `Tailscale`, `WireGuard`, `ZeroTier`, `Telegram`, `Discord`, `Slack`, `SSH server` لا تُوقف.
- `sleep` inhibitor يمنع السبات، لكنه لا يضمن استجابة remote إذا كان `network`, `Wi-Fi`, `session`, `screen lock policy`, `remote-desktop policy`, `bot`, أو `OpenCode` لديه مشكلة.
- `screen lock` لا يوقف المهام، لكن `GNOME Remote Desktop` قد يحتاج unlock للوصول للشاشة؛ هدفنا التحدث مع المساعد، لا بث الشاشة.
- `opencode-telegram` يحتاج `systemd --user`, `network-online`, `OpenCode`, `Telegram`, `Wi-Fi`, `DNS`, `bot token`, `allowed users`, `session`.

### توزيعات Linux الأخرى

المشروع **ليس** إضافة عامة لكل Linux.
`GNOME Shell` فقط، والشاشة المطفية تختلف بالـ `backend`؛ `Wayland` أفضل للاختبار.
`X11`, `Wayland`, `Xorg`, `Mutter`, `GNOME Shell`, `GJS`, `Gio`, `GSettings`, `systemd-logind`, `elogind`, `OpenRC`, `runit`, `s6`, `SysV`, `Wayland` تختلف.
`systemd-inhibit` ليس متاحًا في كل توزيعة؛ عند `elogind` قد يوجد `elogind-inhibit`.
`systemd-inhibit` + `xset dpms force off` لـ X11 لا يكفي وحده في كل GNOME؛ نستخدم `Mutter`.
`Sway` `swaymsg output * dpms off`, `Hyprland` `hyprctl dispatch dpms off`, `KDE` `org.freedesktop.ScreenSaver`, `qdbus`, `kscreen-doctor`, `xrandr`، وغيرها يحتاج نسخة منفصلة.
توزيعات `Ubuntu`, `Fedora`, `Arch`, `Debian`, `Mint`, `Pop!_OS`, `openSUSE`, `NixOS`, `Flatpak`, `Snap`, `AppImage`, `Flatpak sandbox`, `Snap confinement`, `SELinux`, `AppArmor`, `polkit`, `sudo`, `doas`, `root`, `Wayland`, `X11` قد تضيف فروقات.

**الأوامر البديلة في بيئات أخرى (خطة، غير منفذة في هذا repo):**

```sh
systemd-inhibit --what=sleep:shutdown --mode=block sleep infinity
xset dpms force off
swaymsg 'output * dpms off'
hyprctl dispatch dpms off
```

الاسترجاع يختلف: `xset dpms force on`, `swaymsg output * dpms on`, `hyprctl dispatch dpms on`, `qdbus`, `kscreen-doctor`, `powerprofilesctl`, `gsettings`.
لا تشغل هذه الأوامر دون نسخة مناسبة وbackup.

---

## 2. Windows

### ما تم تنفيذه

`windows/StayAwake.ps1` + `windows/stay-awake.cmd`, **experimental، غير مختبر على Windows.**

- `SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED)`.
- `ScreenMode=screen-auto` **الافتراضي**; `screen-off`, `screen-on`, `unchanged`.
- `ES_DISPLAY_REQUIRED` فقط في `screen-on`; في `screen-auto` الشاشة تطفئ/تنير عاديًا، وفي `screen-off` تُطفأ.
- `SendMessage(HWND_BROADCAST, WM_SYSCOMMAND, SC_MONITORPOWER, 2)` فقط `screen-off`؛ `screen-auto` لا يفرض.
- `PowerSaveMode` في GNOME لا ينطبق؛ المسار `SC_MONITORPOWER`.
- `DurationMode=always` / `timed` / `disable`; `DurationMinutes`; quick 3/6/9/12h + Disable.
- `Ctrl+C` يشغّل `finally`.
- `SetThreadExecutionState(ES_CONTINUOUS)` عند الإلغاء.
- `screen off` تُعاد كل 5 ثوانٍ في `screen-off`.
- `Language=system` / `ar` / `en`, Arabic output + English output; Console RTL depends Windows terminal.
- `FontFamily`, `FontSize`, `SetCurrentConsoleFontEx`, `GetCurrentConsoleFontEx`, `IBM Plex Sans Arabic`, restore console font.
- `IconChoice` + native tray icons not in PowerShell script.
- `-PreventLidSleep` اختياري:
  - يقرأ `SUB_BUTTONS LIDACTION` `AC/DC`.
  - يضبط `LIDACTION=0`.
  - يحفظ القيم الأصلية.
  - يسترجعها عند `finally`.
  - `powercfg /query`, `powercfg /setacvalueindex`, `powercfg /setdcvalueindex`, `powercfg /setactive`.
- `keyboard backlight` ليست API عامة في Windows؛ تحتاج دعم `OEM`, `vendor`, `WMI`, `RGB`, `Lenovo Vantage`, `Dell`, `HP`, `Asus`, `Razer`, `Logitech`, إلخ.
- `screen brightness` قد تعمل `WmiMonitorBrightnessMethods` على شاشات داخلية، لكن `SC_MONITORPOWER` أكثر أمانًا.
- `hybrid sleep`, `Fast Startup`, `Modern Standby`, `S0 low power idle`, `S3`, `S4`, `S5`, `Connected Standby`, `Doze`, `Sleep`, `Hibernate`, `Shutdown`, `Reboot`, `Logoff`, `Lock`, `Switch user`, `Remote Desktop`, `RDP`, `SSH`, `OpenSSH`, `WinRM`, `Telegram`, `OpenCode` تختلف.
- `SetThreadExecutionState(ES_SYSTEM_REQUIRED)` يمنع idle sleep، ولا يمنع `shutdown`, `logoff`, `hibernate`, `modern standby` في كل الحالات.
- `ES_AWAYMODE_REQUIRED` **غير** مستخدم؛ قد يبقي النظام يستجيب لكنه ليس إطفاء شاشة + no-sleep فقط.
- `ES_DISPLAY_REQUIRED` مستخدم فقط في `screen-on`; في `screen-auto`, `screen-off`, `unchanged` الشاشة لا تُجبر بـ `ES_DISPLAY_REQUIRED`.
- `ShutdownBlockReasonCreate`, `ShutdownBlockReasonDestroy`, `WM_QUERYENDSESSION`, `WM_ENDSESSION`, `SetConsoleCtrlHandler`, `CTRL_SHUTDOWN_EVENT`, `CTRL_LOGOFF_EVENT`, `CTRL_CLOSE_EVENT`, `CTRL_C_EVENT`, `CTRL_BREAK_EVENT`, `BlockInput`, `ExitWindowsEx`, `InitiateShutdown`, `shutdown.exe /a`, `shutdown.exe /s`, `shutdown.exe /r`, `shutdown.exe /f`, `systemctl`, `ShutdownBlockReason` لم تُضَف.
- **منع الإغلاق الكامل على Windows يحتاج تطبيق tray/WinForms أو WinUI يرد على `WM_QUERYENDSESSION` بإرجاع `FALSE`, ويُظهر `ShutdownBlockReasonCreate`, ولا يمكن لسكريبت PowerShell بسيط ضمانه.**
- المستخدم لا يمكنه منع `shutdown /f`, hardware reset, power loss, `kernel`, `BSOD`, `force shutdown`, thermal, battery critical إلا بحلول منفصلة.

### إعدادات ونشر Windows

- `winget`, `Windows Package Manager`, `wingetcreate`, `MSIX`, `APPX`, `MSI`, `Inno Setup`, `WiX`, `Chocolatey`, `choco pack`, `choco push`, `Scoop`, `Scoop bucket`, `Microsoft Store`, `Partner Center`, `Microsoft Store Developer`, `Microsoft account`, `app signing`, `EV certificate`, `OV certificate`, `Authenticode`, `SmartScreen`, `Defender`, `AppLocker`, `Group Policy`, `UAC`, `PowerShell ExecutionPolicy`, `RemoteSigned`, `Unrestricted`, `Set-ExecutionPolicy`, `Turn on script execution`, `PSScriptAnalyzer`, `Pester`, `PowerShell 7`, `Windows PowerShell 5.1`, `Windows 10`, `Windows 11`, `ARM64`, `x64`, `x86`.
- `Startup` folder `shell:startup`, `RashdanBot` style `.vbs`, `.cmd`, `.bat`, `scheduled task`, `schtasks`, `Task Scheduler`, `Run at logon`, `Run whether user is logged on or not`, `SYSTEM`, `service`, `session 0`, `nssm`, `winsw`, `firewall`, `network profile`, `Wi-Fi`, `Ethernet`, `Bluetooth`, `Bluetooth LE`.
- **لا يمكن رفع سكريبت PowerShell على GNOME Extensions Store.**
- إن أردنا تطبيق Windows كاملًا، الخطوة التالية **C# WinForms/WinUI + tray + `SetThreadExecutionState` + `SendMessage` + `powercfg` + `WM_QUERYENDSESSION` + `ShutdownBlockReasonCreate` + installer + signing + store packaging.**

---

## 3. macOS

### ما تم تنفيذه

`macos/stay-awake.sh`, **experimental، غير مختبر على macOS.**

- `caffeinate -i -s`.
- `caffeinate -i` يمنع idle system sleep.
- `caffeinate -s` يمنع system sleep على AC في macOS.
- `ScreenMode=screen-auto` **الافتراضي**; `screen-off`, `screen-on`, `unchanged`.
- `screen-auto` `caffeinate -i -s`, لا `-d`, لا `pmset displaysleepnow`; الشاشة تطفئ/تنير عاديًا.
- `screen-on` يضيف `caffeinate -d` لمنع display idle; `screen-off` `pmset displaysleepnow`; `unchanged` لا نغير.
- `caffeinate -d` **فقط** `screen-on`; `screen-auto`, `screen-off`, `unchanged` لا تمنع display idle.
- `pmset displaysleepnow` `screen-off`.
- `screen off` تُعاد كل 5 ثوانٍ في `screen-off`.
- `DurationMode=always` / `timed` / `disable`; `DurationMinutes`; quick 3/6/9/12h + Disable.
- `Language=system` / `ar` / `en`.
- `Ctrl+C` `trap`.
- `Ctrl+C` `trap`.
- `caffeinate` `PID` `kill`, `wait`.
- `caffeinate -t`, `caffeinate -w`, `caffeinate -m`, `caffeinate -u`, `caffeinate -a`, `caffeinate -A`, `caffeinate -I`, `caffeinate -S` ليست مستخدمة.
- `pmset` `displaysleep`, `sleep`, `disksleep`, `womp`, `networkoversleep`, `ttyskeepawake`, `hibernatemode`, `standby`, `autopoweroff`, `powernap`, `disablesleep`, `SleepDisabled`, `pmset -a`, `pmset -c`, `pmset -b`, `pmset -g`, `pmset -g assertions`, `pmset -g therm`, `pmset -g batt`, `pmset -g ps`, `pmset -g custom`.
- `ScreenSaver`, `screen saver`, `Lock`, `Require password`, `Login Window`, `screen lock`, `FileVault`, `Touch ID`, `Apple Watch`, `iCloud`, `Continuity`, `AirDrop`, `AirPlay`, `Bluetooth`, `Wi-Fi`, `Ethernet`, `Thunderbolt`, `USB-C`, `Find My`, `Remote Login`, `Remote Management`, `Screen Sharing`, `Apple Remote Desktop`, `SSH`, `Telegram`, `OpenCode`, `launchd`, `systemd`, `cron`, `launch agent`, `LaunchAgent`, `LaunchDaemon`, `com.rashdan.bot.plist`, `Startup`, `Login Items`, `autostart`.
- `sudo` + `pmset -a disablesleep 1`, `pmset -a disablesleep 0`, `SleepDisabled`, `clamshell`, `lid closed`, `closed-display`, `closed-lid`, `external monitor`, `external display`, `external keyboard`, `external mouse`, `AC power`, `charger`, `power adapter`, `battery`, `UPS`, `Thermal`, `Thermald`, `temperature`, `fan`, `CPU`, `GPU`, `Retina`, `MacBook`, `MacBook Air`, `MacBook Pro`, `Mac mini`, `iMac`, `Mac Studio`.
- **`caffeinate` alone does not prevent clamshell/lid-closed sleep.**
- `macos/stay-awake-lid-closed.sh` experimental:
  - `sudo`.
  - `pmset -a disablesleep 1`.
  - save `SleepDisabled`.
  - restore `SleepDisabled`.
  - `trap`.
  - requires root.
  - **Some Macs need external power + external display + external keyboard/mouse for clamshell mode; `disablesleep` doesn't replace hardware requirements.**
- `keyboard backlight` `MacBook` keyboard backlight controls vary; no common `pmset` restore API.
- **Shutdown inhibit** cannot be guaranteed with `caffeinate`; would need `NSProcessInfo`, `IOPMAssertion`, app-level `NSApplication`, `NSApplicationDelegate`, `applicationShouldTerminate`, `NSWorkspace`, `NSWorkspaceSessionDidResignActive`, `NSWorkspaceWillSleep`, `NSWorkspaceDidWake`, `NSWorkspaceWillPowerOff`, `NSNotification`, `NSApplicationTerminateReply`, `Cancel`, `Logout`, `PowerOff`, `root`, `pfctl`, `csrutil`, `SIP`, `MDM`, `Jamf`, `Kandji`, `Fleet`, `Intune`, `Santa`.**
- `systemd-inhibit`, `gnome-session-inhibit`, `xset`, `wlopm`, `brightnessctl`, `ddcutil`, `light`, `xbacklight` ليست حل macOS.
- `Apple Silicon`, `Intel`, `M1`, `M2`, `M3`, `M4`, `macOS Sequoia`, `macOS Sonoma`, `macOS Tahoe`, `Ventura`, `Sonoma`, `Sequoia`, `26`, `15`, `14`, `13`, `macOS 26`, `macOS 15`, `macOS 14`, `macOS 13`, `macOS 12`, `Monterey`, `Big Sur`, `Catalina`, `macOS version` يجب اختبارها.

### نشر macOS

- `Homebrew`, `brew`, `Homebrew tap`, `Formula`, `Cask`, `brew create`, `brew audit`, `brew test`, `brew bottle`, `brew bump`, `brew tap`, `brew install`, `brew release`, `bottles`, `GitHub Releases`.
- `Mac App Store`, `Apple Developer`, `Developer ID`, `notarization`, `notarize`, `staple`, `codesign`, `xcrun notarytool`, `xcodebuild`, `xcode-select`, `App Sandbox`, `Hardened Runtime`, `entitlements`, `Info.plist`, `bundle`, `app`, `pkg`, `dmg`, `Installer`, `productbuild`, `altool`, `notarytool`, `Transporter`, `App Store Connect`, `review`, `pricing`, `region`, `screenshots`, `privacy`, `sandbox`, `com.apple.security`, `com.apple.security.network.client`, `com.apple.security.network.server`, `com.apple.security.files.user-selected`, `com.apple.security.files.downloads`, `com.apple.security.files.bookmarks`, `com.apple.security.automation`, `AppleEvents`, `Accessibility`, `Screen Recording`, `Full Disk Access`, `Remote Control`, `MDM`, `Jamf`, `Kandji`, `Fleet`, `Intune`, `Santa`.
- **لا يمكن رفع shell script على GNOME Extensions Store.**
- إن أردنا تطبيق macOS كاملًا، الخطوة التالية **Swift/AppKit + menu bar + `IOPMAssertion` + `pmset` + clamshell handling + notarization + store packaging.**

---

## 4. ما هو متاح وما هو غير متاح

| الميزة | GNOME Linux | Windows script | macOS script |
|---|---|---|---|
| زر في `Quick Settings` | نعم | لا | لا |
| زر في `system tray` / `menu bar` | `SystemIndicator` على GNOME | لا | لا |
| `screen off` | `Mutter PowerSaveMode=OFF` | `SC_MONITORPOWER` | `pmset displaysleepnow` |
| no idle sleep | `sleep` + GNOME `nothing` | `ES_SYSTEM_REQUIRED` | `caffeinate -i` |
| no sleep while screen off | نعم | `ES_SYSTEM_REQUIRED` | `caffeinate -i -s` على AC |
| no shutdown | `shutdown` inhibitor | غير كامل | غير مضمون |
| no lid sleep | GNOME + logind اختبار | `LIDACTION` experimental | `disablesleep` experimental |
| keyboard backlight off + restore | إن وجد | لا عام | لا عام |
| screen brightness off + restore | `PowerSaveMode`, optional `Backlight` | `SC_MONITORPOWER` | `displaysleepnow` |
| original settings restore | نعم | LIDACTION فقط | `SleepDisabled`, recovery limited |
| remote while screen off | conditional | conditional | conditional |
| battery protection | لا | لا | لا |
| thermal protection | لا | لا | لا |
| screen lock | unchanged | unchanged | unchanged |
| networking | unchanged | unchanged | unchanged |

---

## 5. `Windows` + `macOS` + `Linux` packaging summary

- **GitHub:** `.zip`, `.tar.gz`, `.shell-extension.zip`, `.ps1`, `.cmd`, `.sh`, `.exe`, `.msi`, `.dmg`, `.pkg`, `.deb`, `.rpm`, `.snap`, `.flatpak`, `AppImage`, `RELEASES`.
- **Linux:** GNOME Extensions, Flathub app, Snap, PPA, DNF/COPR, AUR, Flatpak, AppImage, `.deb`, `.rpm`, `distro` packages.
- **Windows:** `winget`, Chocolatey, Scoop, `Microsoft Store`, `MSIX`, `MSI`, `EXE`, `winget`, `Partner Center`, `Microsoft Store`, `AppX`, `MSIX`, `NSIS`, `Inno Setup`, `WiX`, `InstallShield`, `Advanced Installer`.
- **macOS:** Homebrew, Cask, Formula, `Mac App Store`, `App Store`, `notarized`, `DMG`, `PKG`, `ZIP`, `homebrew-cask`, `homebrew-core`, `tap`, `Apple Silicon`, `Intel`, `Universal`, `arm64`, `x86_64`, `x64`, `Rosetta`.
- **Cannot share a GNOME Shell extension across Windows/macOS.** Shared logic can live in a daemon, but native tray, power, lid, screen, permissions, packaging, signing, install, update, testing differ.
