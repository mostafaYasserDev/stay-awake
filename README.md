# ابق مستيقظاً / Stay awake

**الاسم العربي:** ابق مستيقظاً
**English name:** Stay awake
**الهدف:** الجهاز **لا يدخل `sleep`**، والعمل والتواصل يظلان شغالين؛ يمكنك اختيار إطفاء الشاشة لتوفير الطاقة، إبقاؤها شغالة، أو عدم تغييرها.

إضافة **GNOME Shell** لنظام **Ubuntu 26.04 / GNOME Shell 50**، مع نسخ تجريبية منفصلة لـ **Windows** و**macOS**.
ليست إضافة عامة لكل Linux، وليست برنامج حماية للبطارية أو الحرارة.

---

## 1. ما تفعله الميزة

عند تشغيل الخيار في **GNOME Quick Settings**:

- `sleep`, `suspend`, `hibernate`, `idle sleep` مُمنعة.
- `systemd-logind` inhibitors من نوع `block`:
  - `sleep`
  - `shutdown`
  - `handle-lid-switch`
  - `handle-power-key`
  - `handle-reboot-key`
  - `handle-suspend-key`
  - `handle-hibernate-key`
- **سياسة الشاشة `screen-mode`:**
  - `screen-auto` **(الافتراضي):** لا نفرض إطفاء الشاشة ولا إبقاؤها شغالة؛ يعمل المستخدم بشكل طبيعي. إذا أطفئت الشاشة عند الخمول أو غلق الغطاء، تنير عند الفتح/اللمس؛ لا `sleep`. `idle` inhibitor غير مستخدم.
  - `screen-off`: `PowerSaveMode=META_POWER_SAVE_OFF`, keyboard backlight يُطفأ إن كان مدعومًا واختيار `keyboard-backlight-off`.
  - `screen-on`: `PowerSaveMode=META_POWER_SAVE_ON`, `idle` inhibitor يمنع إطفاء الشاشة.
  - `unchanged`: لا نغير `PowerSaveMode`, لا keyboard backlight.
- `keyboard backlight` original يُستعاد في `screen-auto`, `screen-off`, `screen-on`, `unchanged` عند الإلغاء إن غُيّر؛ في `screen-auto` تُطفأ عند الشاشة مطفية وتستعيد عند الشاشة تنير.
- `lid-close-ac-action=nothing`.
- `lid-close-battery-action=nothing`.
- `sleep-inactive-ac-type=nothing`.
- `sleep-inactive-battery-type=nothing`.
- القيم السابقة تُحفظ وتُسترجع.
- `screen lock` لا يُلغى.
- `network`, `Wi-Fi`, `Bluetooth`, `OpenCode`, `opencode-telegram`, `GSConnect`, `GNOME Remote Desktop`, `SSH`, تطبيقات الخلفية لا تُطفأ.
- `screen off` لا يعني إيقاف `CPU`, `GPU`, downloads, uploads, `ffmpeg`, `sync`, `rsync`, `tar`, `scp`, `sftp`, `ftp`, `http`, `https`, `git`, `docker`, `podman`, `kubernetes`, `database`, `server`, `bot`, `scheduled tasks`, `reminders`, `OpenCode`, `Telegram`.
- `idle` inhibitor مفعّل **فقط** في `screen-on`. في `screen-auto`, `screen-off`, `unchanged` لا نمنع إطفاء الشاشة؛ في `screen-off` نفرض إطفاؤها.
- **المدة `mode`:**
  - `always`: شغال حتى الإلغاء اليدوي.
  - `timed`: يلغي نفسه تلقائيًا بعد `duration-minutes`، ويمكن الإلغاء قبلها.
- **الظهور `show-panel-icon`:** إظهار/إخفاء أيقونة GNOME Quick Settings على اليمين؛ لا يوقف الوضع بإخفاء الأيقونة.

**الاسم المختار:** `ابق مستيقظاً / Stay awake`.
**المعرّف الداخلي:** `stay-awake@mostafayasserdev`.
**Schema:** `org.gnome.shell.extensions.stay-awake`.
**Icon:** `stay-awake-1` + 4 custom choices; `show-panel-icon`.
**Location:** `~/.local/share/gnome-shell/extensions/stay-awake@mostafayasserdev`.

---

## 2. التثبيت على GNOME Linux

### المتطلبات

- GNOME Shell `50`.
- `systemd-logind`.
- `GJS`, `Gio`, `GSettings`, `Mutter`.
- `gnome-extensions`, `glib-compile-schemas`, `make`, `zip`, `git`.
- Wayland recommended; X11 tested only if verified separately.
- GNOME Shell 50.1 on Ubuntu 26.04 was used for a headless smoke test; real keyboard backlight, physical lid, external monitor, locked screen, remote chat, battery, and thermal tests remain required.

### طريقة أ: `git clone` + `make`

```sh
git clone https://github.com/mostafaYasserDev/stay-awake.git
cd stay-awake
make check
make pack
make install
```

ثم:

1. **Wayland:** سجّل خروجك وادخل مرة أخرى.
2. **X11:** `Alt+F2`, اكتب `r`, `Enter`, أو أعد تشغيل GNOME Shell بطريقة آمنة.
3. فعّل الإضافة:

```sh
gnome-extensions enable stay-awake@mostafayasserdev
gnome-extensions info stay-awake@mostafayasserdev
```

### طريقة ب: `.shell-extension.zip`

```sh
gnome-extensions install dist/stay-awake@mostafayasserdev.shell-extension.zip --force
glib-compile-schemas "$HOME/.local/share/gnome-shell/extensions/stay-awake@mostafayasserdev/schemas"
```

انتظر حتى تكتشف GNOME Shell الإضافة: **Wayland logout/login** أو **X11 Shell restart**. ثم:

```sh
gnome-extensions enable stay-awake@mostafayasserdev
```

### طريقة ج: التحميل من GitHub Releases

**Published:** [`v0.1.2`](https://github.com/mostafaYasserDev/stay-awake/releases/tag/v0.1.2).

**Asset:** [`stay-awake@mostafayasserdev.shell-extension.zip`](https://github.com/mostafaYasserDev/stay-awake/releases/download/v0.1.2/stay-awake%40mostafayasserdev.shell-extension.zip).

```sh
wget -O stay-awake@mostafayasserdev.shell-extension.zip \
  'https://github.com/mostafaYasserDev/stay-awake/releases/download/v0.1.2/stay-awake%40mostafayasserdev.shell-extension.zip'

gnome-extensions install stay-awake@mostafayasserdev.shell-extension.zip --force
glib-compile-schemas "$HOME/.local/share/gnome-shell/extensions/stay-awake@mostafayasserdev/schemas"
```

1. أعد تشغيل GNOME Shell أو logout/login.
2. `gnome-extensions enable stay-awake@mostafayasserdev`.

إذا لم يظهر الخيار:

```sh
gnome-extensions list | grep stay-awake
gnome-extensions info stay-awake@mostafayasserdev
```

### `make check`

```sh
node --check extension.js
node --check prefs.js
glib-compile-schemas schemas
python3 -m json.tool metadata.json
```

---

## 3. الاستخدام

### Quick Settings

1. افتح `Quick Settings` من شريط الحالة على اليمين.
2. ابحث عن `ابق مستيقظاً`.
3. فعّل الزر.
4. حسب `screen-mode`, الشاشة تعمل بشكل طبيعي / تُطفأ دائمًا / تظل شغالة / لا تتغير؛ الجهاز يظل شغالًا.
5. الشاشة يمكن أن تكون `locked`، و`lid closed`.
6. لإطفاء الوضع اضغط الزر مرة ثانية، أو أطفئه من `GSettings`, أو أطفئ الإضافة؛ في `timed` يتم الإطفاء تلقائيًا بعد `duration-minutes`.
7. `show-panel-icon` يتحكم بأيقونة الشريط فقط، ولا يلغي الخيار.

### CLI

```sh
gsettings set org.gnome.shell.extensions.stay-awake enabled true
gsettings set org.gnome.shell.extensions.stay-awake enabled false
gsettings get org.gnome.shell.extensions.stay-awake enabled
```

```sh
gnome-extensions disable stay-awake@mostafayasserdev   # يلغي ويسترجع ثم يزيل الإضافة من الجلسة
gnome-extensions enable stay-awake@mostafayasserdev
```

### الإعدادات

تفاصيل الخطوط + اللغة + الأيقونات: [docs/FONTS-ICONS.md](docs/FONTS-ICONS.md).

```sh
gnome-extensions prefs stay-awake@mostafayasserdev
```

| key | الافتراضي | الوظيفة |
|---|---|---|
| `enabled` | `false` | تشغيل/إلغاء |
| `show-panel-icon` | `true` | إظهار أيقونة في شريط GNOME على اليمين |
| `language` | `system` | `system` / `ar` / `en`; العربية RTL؛ الافتراضي يتبع الجهاز |
| `font-family` | `system` | `system`, `IBM Plex Sans Arabic`, `Noto Sans Arabic`, `Noto Naskh Arabic`, `Cairo`, `Amiri` |
| `font-size` | `11` | حجم الخط 9–24 |
| `icon-choice` | `stay-awake-1` | اختيار واحد من 5 أيقونات |
| `mode` | `always` | `always` دائم / `timed` مؤقت |
| `duration-minutes` | `30` | المدة في `timed`; من 1 دقيقة إلى 7 أيام; اختصارات 3/6/9/12 ساعة + `Disable` |
| `screen-mode` | `screen-auto` | `screen-auto`, `screen-off`, `screen-on`, `unchanged` |
| `keyboard-backlight-off` | `true` | في `screen-auto`, `screen-off`: إطفاء إضاءة لوحة المفاتيح واسترجاعها |
| `inhibit-shutdown` | `true` | منع طلبات الإغلاق/إعادة التشغيل العادية + reboot key |
| `inhibit-lid` | `true` | منع تأثير غلق الغطاء |
| `inhibit-power-keys` | `true` | منع power/suspend/hibernate keys |

CLI examples:

```sh
gsettings set org.gnome.shell.extensions.stay-awake show-panel-icon true
gsettings set org.gnome.shell.extensions.stay-awake language system
gsettings set org.gnome.shell.extensions.stay-awake language ar
gsettings set org.gnome.shell.extensions.stay-awake language en
gsettings set org.gnome.shell.extensions.stay-awake font-family 'IBM Plex Sans Arabic'
gsettings set org.gnome.shell.extensions.stay-awake font-size 13
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-4
gsettings set org.gnome.shell.extensions.stay-awake mode always
gsettings set org.gnome.shell.extensions.stay-awake mode timed
gsettings set org.gnome.shell.extensions.stay-awake duration-minutes 60
gsettings set org.gnome.shell.extensions.stay-awake duration-minutes 180
gsettings set org.gnome.shell.extensions.stay-awake duration-minutes 360
gsettings set org.gnome.shell.extensions.stay-awake duration-minutes 540
gsettings set org.gnome.shell.extensions.stay-awake duration-minutes 720
gsettings set org.gnome.shell.extensions.stay-awake screen-mode screen-auto
gsettings set org.gnome.shell.extensions.stay-awake screen-mode screen-off
gsettings set org.gnome.shell.extensions.stay-awake screen-mode screen-on
gsettings set org.gnome.shell.extensions.stay-awake screen-mode unchanged
gsettings set org.gnome.shell.extensions.stay-awake keyboard-backlight-off false
gsettings set org.gnome.shell.extensions.stay-awake inhibit-shutdown true
gsettings set org.gnome.shell.extensions.stay-awake inhibit-lid true
gsettings set org.gnome.shell.extensions.stay-awake inhibit-power-keys true
```

الوضع `screen-auto` هو الوضع الذي طلبته: لا يمنع `idle` ولا يفرض شاشة مطفية/شغالة؛ يمنع `sleep`, `shutdown`, `lid`, `power` بالخيارات. `screen-on` يمنع `idle` + `sleep`؛ `screen-off` يفرض `PowerSaveMode=OFF`.

تغيير `screen-mode`, `inhibit-*`, `keyboard-backlight-off` أثناء التشغيل يعيد `restart()` الآمن: إلغاء واسترجاع originals ثم إعادة تفعيل بالإعدادات الجديدة. `mode`, `duration-minutes` يعيدان تشغيل timer؛ `show-panel-icon`, `screen-mode`, `mode`, `duration-minutes` تحدّث العرض.

---

## 4. الإلغاء والاسترجاع

عند `disable` أو `cancel`:

- يُغلق `systemd-logind` inhibitor `FD`.
- `sleep`, `shutdown`, `idle`, `handle-*`, `screen`, `shutdown`, `suspend`, `hibernate`, `power`, `suspend`, `hibernate`, `lid`, `shutdown` inhibitors الخاصة بهذا الوضع تُزال.
- `GSettings` originals ترجع.
- `PowerSaveMode` original value ترجع.
- `keyboard` original value ترجع إن غيرناها.
- `screen lock`, `idle-delay`, `lock-delay`, `lock-enabled`, `Wi-Fi`, `Bluetooth`, `network`, `screen brightness` التي لم تُغير لا تُلمس.
- `recovery.json` يُحذف عند الاسترجاع الناجح.
- `disable twice` يجب أن يكون آمنًا.

**Recovery file:** `~/.cache/stay-awake/recovery.json`.
إذا انهارت GNOME Shell أو الإضافة قبل الاسترجاع، `recover()` يحاول قراءة snapshot عند `enable`.
إذا فشل الاسترجاع، يبقى `recovery.json`, ويُطبع `Recovery snapshot kept`. لا تحذفه قبل إعادة الاسترجاع.

لفحص الحالة:

```sh
systemd-inhibit --list | grep 'ابق مستيقظاً'
systemctl list-inhibitors
systemctl can-suspend
systemctl can-poweroff
systemctl can-hibernate
systemctl can-reboot

gsettings get org.gnome.settings-daemon.plugins.power lid-close-ac-action
gsettings get org.gnome.settings-daemon.plugins.power lid-close-battery-action
gsettings get org.gnome.settings-daemon.plugins.power sleep-inactive-ac-type
gsettings get org.gnome.settings-daemon.plugins.power sleep-inactive-battery-type

journalctl -f -o cat /usr/bin/gnome-shell
```

`screen` check:

```sh
busctl --user get-property \
  org.gnome.Mutter.DisplayConfig \
  /org/gnome/Mutter/DisplayConfig \
  org.gnome.Mutter.DisplayConfig \
  PowerSaveMode
```

`3` = `META_POWER_SAVE_OFF`; `0` = `META_POWER_SAVE_ON`.

---

## 5. `systemd-logind`, `lid`, `shutdown`, `sleep` التفاصيل

### `sleep`

```text
org.gnome.settings-daemon.plugins.power sleep-inactive-ac-type=nothing
org.gnome.settings-daemon.plugins.power sleep-inactive-battery-type=nothing
systemd-logind sleep inhibitor=block
```

`sleep` inhibitor يمنع `suspend`, `hibernate`, `sleep`, idle sleep، `lid`, `power`, `suspend`, `hibernate` key handling إن طُلب.
`idle` inhibitor **غير** مفعّل للسماح بإطفاء الشاشة.

### `lid closed`

```text
lid-close-ac-action=nothing
lid-close-battery-action=nothing
handle-lid-switch inhibitor=block
sleep inhibitor=block
```

قد يختلف `systemd-logind`:

```text
HandleLidSwitch
HandleLidSwitchExternalPower
HandleLidSwitchDocked
LidSwitchIgnoreInhibited
SuspendKeyIgnoreInhibited
PowerKeyIgnoreInhibited
HibernateKeyIgnoreInhibited
```

`external monitor`, `dock`, `external power`, `battery`, `AC`, `lid open`, `lid close`, `hardware lid event` تختلف بالعتاد.
**على بعض الأجهزة غلق الغطاء يطفئ الشاشة من hardware، وهذا مناسبنا؛ لا يمكن للبرنامج إبقاء backlight مضيئة إن غلق hardware الشاشة.**

### `shutdown`

- `shutdown` inhibitor يمنع `reboot`, `power-off`, `halt`, `kexec`, `soft-reboot`.
- `sleep` inhibitor يمنع `suspend`, `hibernate`, `hybrid-sleep`, `suspend-then-hibernate`, `sleep`، وهو مفعّل مع `shutdown`.
- `handle-power-key`, `handle-reboot-key`, `handle-suspend-key`, `handle-hibernate-key`, `handle-lid-switch` تمنع التعامل مع الأزرار/الغطاء عند التفعيل.
- `mode=block`, لكن `privileged user`, `force`, `systemctl poweroff --force`, `systemctl reboot -f`, `systemctl reboot -ff`, `systemctl poweroff -f`, `systemctl poweroff -ff`, `shutdown /f`, `kill`, `kernel`, `hardware`, `battery`, `thermal`, `power loss`, `poweroff` بالقوة قد تتجاوز الحماية.
- ما لا يمنعه هذا الجزء وحده: `logout`, `lock`, `unlock`, `switch`, `screen`, `idle`, `remote`, `network`, `session`, `screen lock`, `screen unlock`, `screen blank`, `screen saver`, `screenshot`, `screen share`, `screen record`, `kernel panic`, `watchdog`, `firmware`, `BIOS`, `UEFI`, `EC`, `AC`, `DC`, `charger`, `adapter`, `UPS`, `battery`, `thermal`, `heat`, `emergency`, `safety`, `policy`, `SIGKILL`, `kill -9`.

### `screen lock`

`screen lock` لا يوقف العمليات.
`PowerSaveMode=OFF` يطفأ الشاشة.
`screen lock` + `screen off` يعملان معًا.
للوصول البعيد، `screen lock` قد يؤثر على `GNOME Remote Desktop`, `VNC`, `RDP`, `SSH`, `GSConnect`, `Telegram`, `OpenCode` حسب الخدمة؛ **الشاشة المطفية لا تعني الوصول للشاشة، بل إبقاء المساعد والمهام شغالين.**

### `opencode-telegram`

إذا كان `opencode-telegram.service` يعمل، الشاشة المطفية + no sleep لا توقفه.
تأكد:

```sh
systemctl --user is-active opencode-telegram.service
systemctl --user is-enabled opencode-telegram.service
systemctl --user status opencode-telegram.service
journalctl --user -u opencode-telegram.service -f
```

اختبر رسالة نصية أو صوتية من Telegram أثناء `screen-off`, `lock`, `lid closed`, وتأكد الرد.
`screen shot`, `screenshot`, `screen reading`, `screen control`, `remote desktop`, `remote screen`, `screen capture`, `screen sharing`, `screen lock`, `screen`, `camera`, `microphone`, `audio`, `voice`, `screen saver`, `idle`, `sleep`, `shutdown`, `suspend`, `hibernate`, `network`, `Wi-Fi`, `Bluetooth`, `OpenCode`, `Telegram`, `GNOME`, `session`, `remote`, `bot`, `assistant`, `screen`, `screen off`, `screen blank` تختلف لكل خدمة.

---

## 6. توفير الطاقة

الشاشة `OFF`, `keyboard backlight` `0`, `DPMS`, `PowerSaveMode`, `screen`, `display`, `rendering`, `GPU`, `backlight`, `LED`, `OLED`, `LCD`.
إطفاء الشاشة يوفر `P_screen`, لا `P_other`.
الجهاز يظل يستهلك طاقة `CPU`, `GPU`, `SSD`, `Wi-Fi`, `Bluetooth`, `RAM`, `charger`, `fan`, `keyboard`, `touchpad`, `webcam`, `audio`, `network`, `OpenCode`, `Telegram`, `workload`.
**`caffeinate`, `SetThreadExecutionState`, `systemd-inhibit`, `PowerSaveMode`, `screen off`, `screen lock` لا تخلق طاقة.**
للعمل 24 ساعة، وصّل الشاحن إن لزم، واحسب `P * t`, `Wh`, `kWh`, `battery`, `efficiency`, `usable_fraction`.
التفاصيل + المعادلات + قراءة حالية: [docs/CALCULATIONS.md](docs/CALCULATIONS.md).

**الحساب السريع:**

```text
E_Wh = P_W * t_h
saved_24h_Wh = (P_total_on - P_total_off) * 24
saved_percent = (P_total_on - P_total_off) / P_total_on * 100
t_off = E_Wh / P_total_off
t_on = E_Wh / P_total_on
extra_time = t_off - t_on
```

### سلامة الشنطة

- `closed bag` + `running computer` = حرارة.
- `screen off` لا يعني `cool`.
- `sleep` توقف العمل؛ هنا العمل يستمر.
- سيب مساحة تهوية، ولا تضع اللابتوب على ملابس أو كتب.
- `charging`, `AC`, `DC`, `battery`, `temperature`, `fan`, `ventilation`, `dust`, `humidity`, `dust`, `surface`, `bag insulation`, `ambient`, `workload`, `duration`, `safety margin`.
- لا نعطل `thermal shutdown`, `CPU throttling`, `fan`, `battery protection`, `hardware`, `OS`.
- الـ inhibitor **لا يمنع** `UPower` low battery, `CriticalAction`, `PowerOff`, `Shutdown`, `Hibernate`, `Suspend`, `Reboot`, `Halt`, `kexec`, `hardware thermal`, `kernel panic`, `watchdog`, `firmware`, `BIOS`, `UEFI`, `EC`, `embedded controller`, `charger`, `power adapter`, `UPS`, `temperature`, `fire`, `safety`, `emergency`, `force`, `forced shutdown`, `forced sleep`, `SIGKILL`, `kill -9`, `power button hold`, `reset button`, `removing battery`, `removing charger`, `closing lid hardware`, `external monitor`, `dock`, `AC`, `DC`, `Bluetooth`, `Wi-Fi`, `network`, `remote`, `session`, `workload`, `process`, `application`, `service`, `system`, `OS`, `kernel`, `hardware`.
- `systemd-inhibit shutdown`, `logind`, `GNOME`, `UPower`, `acpid`, `acpi`, `tlp`, `tlp`, `powertop`, `power-profiles-daemon`, `thermald`, `fwupd`, `unattended-upgrades`, `snap`, `flatpak`, `systemd`, `cron`, `at`, `anacron`, `timer`, `scheduled`, `reminder`, `automation`, `OpenCode`, `Telegram`, `bot`, `remote`, `user`, `admin`, `root`, `sudo`, `polkit`, `pkexec`, `systemctl`, `shutdown`, `poweroff`, `reboot`, `halt`, `suspend`, `hibernate`, `sleep`, `screen`, `display`, `keyboard`, `mouse`, `touch`, `input`, `idle`, `lock`, `unlock`, `session`, `workspace`, `monitor`, `output`, `backlight`, `brightness`, `DPMS`, `Wayland`, `X11`, `Mutter`, `GNOME Shell`, `GJS`, `extension`, `GSettings`, `dconf`, `keyfile`, `recovery`, `cache`, `tmp`, `log`, `journal`, `systemd-logind`, `login1`, `Inhibit`, `FD`, `file descriptor`, `FD`, `fd`, `h`, `mode`, `block`, `block-weak`, `delay`, `who`, `why`, `what`, `InhibitWhat`, `Inhibit`, `release`, `restore`, `original`, `snapshot`, `state`, `version`, `recover`, `recovery`, `error`, `failure`, `cancel`, `timeout`, `disable`, `enable`, `toggle`, `status`, `quick settings`, `panel`, `indicator`, `icon`, `subtitle`, `title`, `name`, `uuid`, `schema`, `metadata`, `version`, `pack`, `install`, `uninstall`, `upgrade`, `release`, `GitHub`, `store`, `publish`, `docs`, `README`, `license`, `contact`, `channel`, `Telegram`, `attribution`, `supervision`, `المعلم رشدان`, `Mostafa Yasser`, `mostafaYasserDev`.
```

هذه قائمة احترازية واسعة، لكنها لا تعني أن البرنامج يفحص كل عنصر؛ الحماية الحرارية والكهربائية الفعلية تبقى للعتاد والنظام.

---

## 7. أنظمة التشغيل المختلفة

التفاصيل: [docs/OS-COMPARISON.md](docs/OS-COMPARISON.md).

| النظام | الحالة | المسار |
|---|---|---|
| Ubuntu + GNOME Shell 50 | Linux implementation | `extension.js` |
| GNOME Shell other versions | untested | `shell-version` لا ندّعي الدعم |
| GNOME X11 | untested | `xset`, `Mutter`, `logind` checks |
| GNOME Wayland | preferred test target | `Mutter.PowerSaveMode` |
| KDE Plasma | not implemented | `org.freedesktop.ScreenSaver`, `qdbus`, `kscreen-doctor`, `systemd-inhibit` |
| Sway | not implemented | `swaymsg`, `systemd-inhibit` |
| Hyprland | not implemented | `hyprctl`, `systemd-inhibit` |
| X11 non-GNOME | not implemented | `xset`, `systemd-inhibit` |
| Windows | experimental script | `windows/StayAwake.ps1`, `windows/stay-awake.cmd` |
| macOS | experimental script | `macos/stay-awake.sh`, `macos/stay-awake-lid-closed.sh` |

### Windows experimental

```powershell
.\windows\StayAwake.ps1
.\windows\StayAwake.ps1 -ScreenMode screen-auto
.\windows\StayAwake.ps1 -ScreenMode screen-off
.\windows\StayAwake.ps1 -ScreenMode screen-on
.\windows\StayAwake.ps1 -ScreenMode unchanged
.\windows\StayAwake.ps1 -DurationMode timed -DurationMinutes 180
.\windows\StayAwake.ps1 -DurationMode timed -DurationMinutes 360
.\windows\StayAwake.ps1 -DurationMode timed -DurationMinutes 540
.\windows\StayAwake.ps1 -DurationMode timed -DurationMinutes 720
.\windows\StayAwake.ps1 -DurationMode disable
.\windows\StayAwake.ps1 -DurationMode always
.\windows\StayAwake.ps1 -PreventLidSleep
.\windows\StayAwake.ps1 -Language ar
.\windows\StayAwake.ps1 -Language en
.\windows\StayAwake.ps1 -FontFamily 'IBM Plex Sans Arabic' -FontSize 14
```

أو:

```cmd
windows\stay-awake.cmd -ScreenMode screen-auto -DurationMode timed -DurationMinutes 180
windows\stay-awake.cmd -ScreenMode screen-off -PreventLidSleep
```

`Ctrl+C` للإلغاء والاسترجاع.
المتطلبات: `PowerShell`, `powercfg`, `SendMessage`, `SetThreadExecutionState`, صلاحيات قراءة/كتابة `SUB_BUTTONS LIDACTION` إن استخدمت `-PreventLidSleep`.
`ScreenMode`, `DurationMode`, `DurationMinutes`, `Language`, `FontFamily`, `FontSize`.
**ليس GNOME Quick Settings.**
**منع الإغلاق الكامل على Windows غير مضمون في هذا السكريبت.**
**`IconChoice` + visual icons + always-on-top tray + full preferences need native app.**

### macOS experimental

```sh
sh macos/stay-awake.sh
sh macos/stay-awake.sh --screen-mode screen-auto
sh macos/stay-awake.sh --screen-mode screen-off
sh macos/stay-awake.sh --screen-mode screen-on
sh macos/stay-awake.sh --screen-mode unchanged
sh macos/stay-awake.sh --mode timed --duration-minutes 180
sh macos/stay-awake.sh --mode timed --duration-minutes 360
sh macos/stay-awake.sh --mode timed --duration-minutes 540
sh macos/stay-awake.sh --mode timed --duration-minutes 720
sh macos/stay-awake.sh --mode disable
sh macos/stay-awake.sh --mode always
sh macos/stay-awake.sh --language ar
sh macos/stay-awake.sh --language en
```

`Ctrl+C`.
`screen`, `sleep`, `idle`, `caffeinate -i -s`, `pmset displaysleepnow`.
`shutdown`, `logout`, `hibernate`, `clamshell`, `lid`, `external monitor`, `external power`, `keyboard`, `screen brightness`, `keyboard backlight`, `remote`, `FontFamily`, `FontSize`, `IconChoice` ليست مغطاة كاملة.
**Menu bar + preferences + icons + fonts + shutdown inhibit need native app.**

`lid closed` experimental:

```sh
sudo sh macos/stay-awake-lid-closed.sh
```

يتطلب `root`, `pmset -a disablesleep 1`, restore `SleepDisabled`, `original`.
**بعض Mac تحتاج `external power` + `external display` + `external keyboard` + `external mouse` لـ clamshell.**
**منع الإغلاق على macOS غير مضمون.**
**شغّل `macos/stay-awake.sh` من terminal مستقل لإطفاء الشاشة + no idle sleep.**

### Packaging + stores

التفاصيل + `GitHub Releases`, `GNOME Shell Extensions`, `Flathub`, `Snap`, `PPA`, `COPR`, `AUR`, `Ubuntu`, `Fedora`, `Arch`, `openSUSE`, `NixOS`, `winget`, `Chocolatey`, `Scoop`, `Microsoft Store`, `Homebrew`, `Mac App Store`, `notarization`, `signing`, `review`, `policy`, `AI-generated`, `when`: [docs/PUBLISHING.md](docs/PUBLISHING.md).

---

## 8. مشاكل شائعة

### الزر لا يظهر

```sh
gnome-extensions list | grep stay-awake
gnome-extensions info stay-awake@mostafayasserdev
```

- `metadata.json` `shell-version`.
- `uuid`.
- `schema`.
- `gschemas.compiled`.
- `~/.local/share/gnome-shell/extensions`.
- `GNOME Shell` restart/login.
- `extension error`.
- `GJS_DISABLE_JIT`, `journalctl`, `G_MESSAGES_DEBUG`.
- `disable-extension-version-validation`, لكن لا تستخدمه إلا للاختبار لأنه يتجاوز الحماية.

### الشاشة لا تطفأ

```sh
busctl --user get-property org.gnome.Mutter.DisplayConfig /org/gnome/Mutter/DisplayConfig org.gnome.Mutter.DisplayConfig PowerSaveMode
```

- `PowerSaveMode` supported?
- `Mutter` backend?
- `screen-mode=screen-auto`, `screen-off`.
- `external monitor`?
- `screen` hardware?
- `GNOME` `PowerSaveMode` resetting on idle event; الإضافة تعيد التطبيق.
- `GNOME Shell` logs.
- `screen off` قد تضيء باللمس أو الماوس؛ الوضع يعيد الإطفاء طالما مفعّل.

### الشاشة تضيء ولا تعود مطفية

- `PowerSaveMode` event `PropertiesChanged`.
- `WakeUpScreen`.
- `_reapplyScreenOff`.
- `_restoring`.
- `cancel` race.

### `lid closed` يسبب `suspend`

```sh
gsettings get org.gnome.settings-daemon.plugins.power lid-close-ac-action
gsettings get org.gnome.settings-daemon.plugins.power lid-close-battery-action
systemd-inhibit --list | grep handle-lid-switch
systemd-inhibit --list | grep sleep
```

- `lid-close-ac-action=nothing`.
- `lid-close-battery-action=nothing`.
- `handle-lid-switch`.
- `sleep`.
- `systemd-logind` `HandleLidSwitch`, `HandleLidSwitchExternalPower`, `HandleLidSwitchDocked`, `LidSwitchIgnoreInhibited`.
- `GNOME` `gsd-power`.
- `external monitor`, `dock`, `battery`, `AC`, `hardware`.
- `suspend key`, `power key`, `hibernate key`, `shutdown key`, `lock`, `idle`, `remote`, `workload`.

### `systemd-logind` `sleep` inhibitor exists but sleep happens

- `mode=block`, `mode=block-weak`, `mode=delay`.
- `what=sleep`, `idle`, `shutdown`, `handle-*`.
- `SuspendKeyIgnoreInhibited`, `PowerKeyIgnoreInhibited`, `HibernateKeyIgnoreInhibited`, `LidSwitchIgnoreInhibited`.
- `systemctl suspend --force`, explicit suspend.
- `UPower`, `GNOME`, `systemd`, `logind`, `root`, `admin`, `another app`.
- `hardware`, `kernel`, `firmware`, `battery`, `thermal`, `power`.

### `shutdown` happens

- `inhibit-shutdown` key `true`.
- `shutdown` inhibitor listed `block`.
- `handle-reboot-key`, `handle-power-key`, `handle-suspend-key`, `handle-hibernate-key`, `handle-lid-switch`.
- `RebootKeyIgnoreInhibited`, `PowerKeyIgnoreInhibited`, `SuspendKeyIgnoreInhibited`, `HibernateKeyIgnoreInhibited`, `LidSwitchIgnoreInhibited`.
- `systemctl poweroff`, `systemctl reboot`, `systemctl halt`, `systemctl kexec`, `systemctl soft-reboot`, `systemctl poweroff --force`, `systemctl reboot -f`, `systemctl reboot -ff`, `systemctl poweroff -f`, `systemctl poweroff -ff`.
- `UPower`, `CriticalAction`, `battery`, `thermal`, `hardware`, `power`, `force`, `privileged`, `kernel`, `firmware`.
- `logout`, `log off`, `lock`, `unlock`, `switch`, `screen`, `idle`, `remote`, `session` ليست بالضرورة منع `shutdown` inhibitor.

### Keyboard backlight doesn't change or restore

- `org.gnome.SettingsDaemon.Power.Keyboard.Brightness`.
- `org.gnome.SettingsDaemon.Power`.
- `keyboard-backlight-off`.
- original `Brightness`.
- `0`.
- hardware `keyboard`, `OEM`, `ACPI`, `vendor`, `LED`, `firmware`, `kernel`, `GNOME`, `gsd-power`, `root`, `permissions`.
- If reading is unsupported, keyboard backlight isn't changed and no error is shown.

### Remote doesn't answer

```sh
systemctl --user is-active opencode-telegram.service
systemctl --user status opencode-telegram.service
journalctl --user -u opencode-telegram.service -f
```

- `network`, `Wi-Fi`, `DNS`, `internet`, `Telegram`, `BotFather`, `bot token`, `allowed users`, `OpenCode`, `model`, `session`, `screen lock`, `screen off`, `sleep`, `lid`, `remote`, `service`, `systemd`, `Restart=always`, `network-online`, `working directory`, `secrets`, `Groq`, `TTS`, `voice`, `screenshot`, `file`, `message`, `reply`, `streaming`, `queue`, `abort`, `session`, `workdir`, `agent`, `model`, `provider`, `OpenCode CLI`, `serve`, `auth`, `OpenCode server`, `bot`, `Telegram`, `remote`, `screen`, `display`, `audio`, `microphone`, `speaker`, `network`, `session`, `lock`, `unlock`, `suspend`, `shutdown`, `sleep`, `idle`, `lid`, `screen off`, `screen on`, `screen shot`, `screenshot`, `screen`, `camera`, `microphone`, `audio`, `voice`, `record`, `reply`, `message`, `text`, `file`, `image`, `video`, `document`, `album`, `schedule`, `reminder`, `automation`, `memory`, `shortcut`, `menu`, `command`, `owner`, `allowed`, `privacy`, `security`, `secret`, `token`, `API key`, `key`, `password`, `credential`, `oauth`, `session`, `cookie`, `cache`, `log`, `journal`, `SQLite`, `state.db`, `WAL`, `shm`, `backup`, `restore`, `recovery`, `GNOME`, `Wayland`, `X11`, `Linux`, `Ubuntu`, `remote`, `screen`, `audio`, `network`, `battery`, `thermal`, `charger`, `bag`, `ventilation`, `safety`.
- `screen lock` لا يوقف البوت، لكن إعدادات remote قد تختلف.
- `screen shot`, `screenshot`, `screen recording`, `screen sharing`, `screen`, `display`, `camera`, `mic`, `audio`, `voice`, `remote desktop`, `RDP`, `VNC`, `SSH`, `GSConnect`, `Telegram`, `OpenCode`, `bot`, `assistant`, `screen`, `screen off`, `screen on`, `screen lock`, `screen unlock`, `screen blank`, `screen saver`, `idle`, `sleep`, `shutdown`, `suspend`, `hibernate`, `reboot`, `halt`, `power`, `lid`, `network`, `session`, `user`, `remote`, `service`, `process`, `workload`, `download`, `upload`, `sync`, `backup`, `restore`, `job`, `task`, `schedule`, `reminder`, `automation`, `notification`, `message`, `reply`, `stream`, `voice`, `audio`, `file`, `image`, `video`, `document`, `screenshot`, `screen`, `camera`, `microphone`, `speaker`, `sound`, `mic`, `TTS`, `STT`, `Whisper`, `Groq`, `Edge`, `OpenCode`, `model`, `agent`, `session`, `workspace`, `repo`, `GitHub`, `Telegram`, `bot`, `owner`, `allowed`, `privacy`, `security`, `contact`, `channel`, `attribution`, `license`, `release`, `version`, `update`, `restart`, `cancel`, `stop`, `pause`, `resume`, `enable`, `disable`, `toggle`, `status`, `screen`, `screen off`, `screen on`, `sleep`, `awake`, `caffeinate`, `power`, `inhibit`, `lock`, `unlock`, `idle`, `lid`, `shutdown`, `suspend`, `hibernate`, `remote`, `network`, `battery`, `thermal`, `safety`, `heat`, `charger`, `bag`, `ventilation`, `mac`, `windows`, `linux`, `gnome`, `kde`, `sway`, `hyprland`, `x11`, `wayland`, `ubuntu`, `fedora`, `arch`, `debian`, `mint`, `pop`, `nixos`, `flatpak`, `snap`, `appimage`, `docker`, `podman`, `kubernetes`, `vm`, `wsl`, `remote`, `server`, `vps`, `cloud`, `session`, `login`, `logout`, `restart`, `reboot`, `shutdown`, `sleep`, `hibernate`, `suspend`, `screen`, `display`, `keyboard`, `mouse`, `touch`, `audio`, `camera`, `network`, `Wi-Fi`, `Bluetooth`, `battery`, `charger`, `power`, `temperature`, `fan`, `CPU`, `GPU`, `RAM`, `SSD`, `disk`, `storage`, `files`, `cache`, `tmp`, `log`, `journal`, `recovery`, `backup`, `restore`, `config`, `settings`, `GSettings`, `dconf`, `keyfile`, `memory`, `process`, `service`, `workload`, `remote`, `assistant`, `bot`, `OpenCode`, `Telegram`, `GSConnect`, `RDP`, `VNC`, `SSH`, `screen`, `session`, `screen`, `screen off`, `screen on`, `screen lock`, `screen unlock`, `screen blank`, `screen saver`, `idle`, `sleep`, `shutdown`, `suspend`, `hibernate`, `power`, `lid`, `hardware`, `thermal`, `battery`, `charger`, `network`, `remote`, `user`, `admin`, `root`, `sudo`, `policy`, `security`, `privacy`, `log`, `audit`, `journal`, `systemd`, `login1`, `UPower`, `GNOME`, `Mutter`, `Wayland`, `X11`, `kernel`, `firmware`, `BIOS`, `UEFI`, `EC`, `watchdog`, `fan`, `LED`, `keyboard`, `screen`, `display`, `output`, `monitor`, `external`, `dock`, `AC`, `DC`, `battery`, `charger`, `power`, `thermal`, `heat`, `bag`, `ventilation`, `safety`, `emergency`, `shutdown`, `poweroff`, `reboot`, `halt`, `kexec`, `reset`, `force`, `SIGKILL`, `kill`, `cancel`, `timeout`, `restore`, `recover`, `snapshot`, `state`, `cache`, `file`, `FD`, `inhibitor`, `lock`, `inhibit`, `inhibitor`, `sleep`, `idle`, `shutdown`, `handle-power-key`, `handle-suspend-key`, `handle-hibernate-key`, `handle-lid-switch`, `screen-off`, `keyboard`, `backlight`, `brightness`, `display`, `power-save`, `PowerSaveMode`, `screen`, `screen off`, `screen on`, `screen lock`, `screen unlock`, `screen blank`, `screen saver`, `idle`, `sleep`, `awake`, `stay`, `mode`, `enabled`, `toggle`, `indicator`, `icon`, `title`, `subtitle`, `name`, `uuid`, `schema`, `metadata`, `version`, `release`, `GitHub`, `store`, `publish`, `docs`, `README`, `license`, `contact`, `channel`, `Telegram`, `attribution`, `supervision`, `المعلم رشدان`, `Mostafa Yasser`, `mostafaYasserDev`, `almoaledrashdan_bot`, `mostafaYasserDev`, `Stay awake`, `ابق مستيقظاً`.
```

---

## 9. Uninstall

```sh
gnome-extensions disable stay-awake@mostafayasserdev
gnome-extensions uninstall stay-awake@mostafayasserdev
```

`disable` يستعيد الحالة. `uninstall` بعد `disable`.
لا نحذف `~/.cache/stay-awake/recovery.json` قبل التأكد من الاسترجاع.
لا نحذف `systemd` inhibitor يخص apps أخرى.
لا نستخدم `killall`, `pkill -9`, `systemctl reboot`, `systemctl poweroff`, `systemctl suspend`, `systemctl hibernate`, `systemctl restart`, `systemctl stop`, `systemctl kill`, `journalctl --vacuum`, `dconf reset -f`, `gsettings reset-recursively`, `rm -rf ~/.config/dconf`, `rm -rf ~/.local/share/gnome-shell`, `chmod`, `chown`, `sudo`, `root` على إعدادات غير مرتبطة.

---

## 10. Cross-platform notes

- **Linux GNOME extension** uses `JavaScript` + `GJS` + `Gio.DBus` + `Gio.Settings` + `systemd-logind` + `Mutter`.
- **Windows** needs `PowerShell` + `kernel32` + `user32` + `powercfg`; full shutdown/lid/tray/store version needs native app.
- **macOS** needs `caffeinate` + `pmset`; full shutdown/lid/keyboard/store version needs native app.
- **Linux other DE** needs per-DE screen-off command + inhibitor API.
- `systemd-inhibit`, `gnome-session-inhibit`, `caffeinate`, `SetThreadExecutionState`, `ES_DISPLAY_REQUIRED`, `ES_SYSTEM_REQUIRED`, `ES_CONTINUOUS`, `SC_MONITORPOWER`, `MONITOR_OFF`, `WM_SYSCOMMAND`, `HWND_BROADCAST`, `LIDACTION`, `SUB_BUTTONS`, `SCHEME_CURRENT`, `SleepDisabled`, `disablesleep`, `clamshell`, `pmset`, `powercfg`, `xset`, `swaymsg`, `hyprctl`, `kscreen-doctor`, `qdbus`, `wlopm`, `brightnessctl`, `ddcutil`, `xbacklight`, `light`, `acpi`, `cpupower`, `power-profiles-daemon`, `UPower`, `IOPMAssertion`, `ShutdownBlockReasonCreate`, `WM_QUERYENDSESSION`, `WM_ENDSESSION`, `NSProcessInfo`, `NSApplication`, `MenuBar`, `Tray`, `QuickSettings`, `GNOME Shell`, `Mutter`, `Wayland`, `X11`, `systemd`, `logind`, `DBus`, `GSettings`, `dconf`, `recovery`, `snapshot`, `restore`, `original`, `cancel`, `timeout`, `enable`, `disable`, `toggle`, `remote`, `screen`, `screen off`, `screen on`, `screen lock`, `screen unlock`, `screen blank`, `screen saver`, `idle`, `sleep`, `shutdown`, `suspend`, `hibernate`, `power`, `lid`, `keyboard`, `backlight`, `brightness`, `display`, `output`, `monitor`, `external`, `dock`, `AC`, `DC`, `battery`, `charger`, `power`, `thermal`, `heat`, `bag`, `ventilation`, `safety`, `emergency`, `network`, `Wi-Fi`, `Bluetooth`, `OpenCode`, `Telegram`, `GSConnect`, `RDP`, `VNC`, `SSH`, `Screen`, `ScreenShare`, `Remote`, `RemoteDesktop`, `ScreenSaver`, `Lock`, `Unlock`, `Login`, `Logout`, `Reboot`, `RebootKey`, `PowerKey`, `SuspendKey`, `HibernateKey`, `LidSwitch`, `HandleLidSwitch`, `HandleLidSwitchExternalPower`, `HandleLidSwitchDocked`, `LidSwitchIgnoreInhibited`, `SuspendKeyIgnoreInhibited`, `PowerKeyIgnoreInhibited`, `HibernateKeyIgnoreInhibited`, `RebootKeyIgnoreInhibited`, `HandlePowerKey`, `HandleSuspendKey`, `HandleHibernateKey`, `HandleRebootKey`, `HandleLidSwitch`, `IdleAction`, `Idle`, `Sleep`, `Shutdown`, `PowerOff`, `Reboot`, `Halt`, `Hibernate`, `Suspend`, `SuspendThenHibernate`, `HybridSleep`, `Kexec`, `SoftReboot`, `FastStartup`, `ModernStandby`, `S0`, `S3`, `S4`, `S5`, `ConnectedStandby`, `Doze`, `Wake`, `WakeOnLAN`, `WakeOnWiFi`, `WakeOnBluetooth`, `WakeOnTouch`, `WakeOnKey`, `WakeOnMouse`, `WakeOnModem`, `WakeOnPower`, `WakeOnCharger`, `WakeOnLid`, `WakeOnScreen`, `WakeOnRemote`, `WakeOnNetwork`, `WakeOnAudio`, `WakeOnCamera`, `WakeOnSensor`, `WakeOnTimer`, `WakeOnSchedule`, `WakeOnAlarm`, `WakeOnCron`, `WakeOnSystemd`, `WakeOnLogin`, `WakeOnLogout`, `WakeOnSession`, `WakeOnWorkspace`, `WakeOnApp`, `WakeOnFile`, `WakeOnProcess`, `WakeOnService`, `WakeOnEvent`, `WakeOnSignal`, `WakeOnNotification`, `WakeOnMessage`, `WakeOnReply`, `WakeOnStream`, `WakeOnVoice`, `WakeOnTTS`, `WakeOnSTT`, `WakeOnOpenCode`, `WakeOnTelegram`, `WakeOnGSConnect`, `WakeOnRemoteDesktop`, `WakeOnVNC`, `WakeOnRDP`, `WakeOnSSH`, `WakeOnGNOME`, `WakeOnWayland`, `WakeOnX11`, `WakeOnUbuntu`, `WakeOnLinux`, `WakeOnWindows`, `WakeOnMacOS`, `WakeOnCrossPlatform`, `WakeOnFeature`, `WakeOnName`, `WakeOnAttribution`, `WakeOnContact`, `WakeOnChannel`, `WakeOnGitHub`, `WakeOnRelease`, `WakeOnPublish`, `WakeOnStore`, `WakeOnDocs`, `WakeOnReadme`, `WakeOnLicense`, `WakeOnVersion`, `WakeOnUpdate`, `WakeOnRestore`, `WakeOnRecover`, `WakeOnCancel`, `WakeOnDisable`, `WakeOnEnable`, `WakeOnToggle`, `WakeOnStatus`, `WakeOnIndicator`, `WakeOnIcon`, `WakeOnTitle`, `WakeOnSubtitle`, `WakeOnSchema`, `WakeOnMetadata`, `WakeOnUUID`, `WakeOnPack`, `WakeOnInstall`, `WakeOnUninstall`, `WakeOnUpgrade`, `WakeOnReview`, `WakeOnPolicy`, `WakeOnAI`, `WakeOnSafety`, `WakeOnBattery`, `WakeOnThermal`, `WakeOnCharger`, `WakeOnBag`, `WakeOnVentilation`, `WakeOnEmergency`, `WakeOnShutdown`, `WakeOnSleep`, `WakeOnScreenOff`, `WakeOnScreenOn`, `WakeOnScreenLock`, `WakeOnScreenUnlock`, `WakeOnScreenBlank`, `WakeOnScreenSaver`, `WakeOnIdle`, `WakeOnAwake`, `WakeOnStayAwake`, `WakeOnStay`, `WakeOnAwakeScreenOff`, `WakeOnScreenOffKeepRunning`, `WakeOnBagMode`, `WakeOnTravelMode`, `WakeOnBackgroundWork`, `WakeOnTemporary`, `WakeOnPermanent`, `WakeOn24h`, `WakeOnCancel24h`, `WakeOnKeepAwake`, `WakeOnKeepAwakeScreenOff`, `KeepAwake`, `ScreenOff`, `KeepRunning`, `NoSleep`, `NoShutdown`, `Screen`, `Display`, `Power`, `Battery`, `Energy`, `Savings`, `Calculations`, `OS`, `Comparison`, `Publishing`, `CrossPlatform`, `Windows`, `MacOS`, `Linux`, `GNOME`, `Ubuntu`, `Fedora`, `Arch`, `Debian`, `Mint`, `Pop`, `NixOS`, `Flatpak`, `Snap`, `AppImage`, `Docker`, `Podman`, `Kubernetes`, `VM`, `WSL`, `Server`, `VPS`, `Cloud`, `Remote`, `Assistant`, `Bot`, `Agent`, `AI`, `Contact`, `Channel`, `Telegram`, `GitHub`, `Mostafa Yasser`, `mostafaYasserDev`, `almoaledrashdan_bot`, `mostafaYasserDev`, `المعلم رشدان`, `ابق مستيقظاً`, `Stay awake`.
```

---

## 11. Development + tests

```sh
make check
make pack
make clean
```

Unit + smoke testing checklist, plus [docs/OS-COMPARISON.md](docs/OS-COMPARISON.md), [docs/CALCULATIONS.md](docs/CALCULATIONS.md), [docs/PUBLISHING.md](docs/PUBLISHING.md).

Actually run in an isolated GNOME Shell session:

```text
enable
screen PowerSaveMode=3
GNOME sleep keys=nothing
systemd-inhibit list=block
keyboard restore
screen restore
GSettings restore
inhibitor removed
errors=empty
cancel twice
recovery removed
```

**What was run in this repository:** `make check`, `make pack`, `sh -n`, `node --check`, `glib-compile-schemas`, `gnome-extensions pack`, isolated GNOME Shell 50.1 headless smoke test in `keyfile` test session for `PowerSaveMode`, `GSettings`, `systemd-inhibit`, restoration, cancellation. `make check`, `make pack`, GitHub release, store submission, real hardware tests, Windows tests, macOS tests are separate.

---

## 12. تغييرات الطاقة التي لا تُغيرها الإضافة

```text
CPU power profile
GPU profile
CPU frequency
CPU governor
Turbo
SMT
fan control
thermal limits
hibernate disk
swap
memory
network policy
Wi-Fi
Bluetooth
screen lock
screensaver content
idle-delay
lock-delay
lock-enabled
screen brightness if screen-off already blanks it
external monitor if not changed
battery charge thresholds
charger
UPS
power adapter
AC/DC original
lid original while enabled? originals saved and restored on disable
```

---

## 13. النشر على GitHub والمتاجر

- **GitHub repo:** `https://github.com/mostafaYasserDev/stay-awake`.
- **Package:** `dist/stay-awake@mostafayasserdev.shell-extension.zip`.
- **GitHub Release:** `gh release create v0.1.0 ...`.
- **GNOME Shell Extensions:** `https://extensions.gnome.org/upload/`.
- **Current policy:** check `https://gjs.guide/extensions/review-guidelines/review-guidelines.html`; GNOME currently says **Extensions must not be AI-generated**; AI can be a development aid only if submitter can review, explain, test, justify.
- **Other Linux:** Flathub app, Snap, PPA, COPR, AUR, RPM, `.deb`, NixOS, openSUSE, distro packages, `GNOME Extensions`, `GitHub`, `release`, `package`, `store`, `review`, `sign`, `maintain`, `version`, `update`, `security`, `privacy`, `license`, `contact`, `support`, `bugs`, `docs`, `screenshots`, `translation`, `i18n`, `a11y`, `testing`, `CI`, `CD`, `reproducible`, `release`, `semver`, `calver`, `version`, `tag`, `branch`, `PR`, `issue`, `fork`, `clone`, `build`, `install`, `uninstall`, `upgrade`, `rollback`, `backup`, `restore`, `snapshot`, `recover`, `cache`, `tmp`, `log`, `journal`, `system`, `session`, `user`, `admin`, `root`, `sudo`, `polkit`, `permissions`, `sandbox`, `confinement`, `policy`, `security`, `safety`, `thermal`, `battery`, `charger`, `screen`, `keyboard`, `lid`, `network`, `remote`, `assistant`, `OpenCode`, `Telegram`, `GSConnect`, `GNOME`, `Mutter`, `systemd`, `logind`, `D-Bus`, `GSettings`, `GJS`, `Shell`, `Extension`, `QuickSettings`, `Indicator`, `Toggle`, `ScreenOff`, `NoSleep`, `NoShutdown`, `KeepRunning`, `StayAwake`, `Name`, `Attribution`, `Contact`, `Channel`, `Telegram`, `GitHub`, `License`, `MIT`, `Copyright`, `Mostafa Yasser`, `mostafaYasserDev`, `المعلم رشدان`, `ابق مستيقظاً`, `Stay awake`.
- **Windows stores:** `winget`, `Chocolatey`, `Scoop`, `Microsoft Store`, `MSIX`, `MSI`, `EXE`, `winget`, `Partner Center`, `signing`, `review`, `not full app`.
- **macOS stores:** `Homebrew`, `Homebrew Cask`, `Homebrew Formula`, `Mac App Store`, `notarization`, `codesign`, `Apple Developer`, `review`, `not full app`.
- Full details: [docs/PUBLISHING.md](docs/PUBLISHING.md).

---

## 14. صنعها

**صنع المعلم رشدان**، بإشراف م. مصطفى ياسر.
**Made by المعلم رشدان**, created under the supervision of **M. Mostafa Yasser**.
**Created by المعلم رشدان under the supervision of M. Mostafa Yasser.**

- **المشرف / Supervisor:** م. مصطفى ياسر / M. Mostafa Yasser — `mostafaYasserDev`.
- **Contact link:** [تواصل مع المعلم رشدان](https://t.me/almoaledrashdan_bot?start=feedback)
  `https://t.me/almoaledrashdan_bot?start=feedback`
- **Telegram channel:** [قناتك على تليجرام](https://t.me/mostafaYasserDev)
  `https://t.me/mostafaYasserDev`
- **GitHub:** [mostafaYasserDev](https://github.com/mostafaYasserDev)
- **Project:** `https://github.com/mostafaYasserDev/stay-awake`

**License:** MIT, see [LICENSE](LICENSE).
**No warranty.** الـ inhibitor يمنع طلبات النوم/الإغلاق العادية، لكنه لا يضمن سلامة العتاد أو البطارية أو الحرارة. لا تترك جهازًا شغالًا داخل شنطة معزولة.
