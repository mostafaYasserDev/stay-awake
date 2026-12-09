# النشر على GitHub ومتاجر الإضافات والأنظمة

هذا المستند **خارطة نشر**، وليس ادعاء أن الإضافة مرفوعة أو معتمدة في كل متجر.
ما تم فعله هنا: **repo عام على GitHub + commit + push + بناء `.shell-extension.zip` + README + نسخ تجريبية Windows/macOS + docs.**
ما لم يتم: **نشر على `extensions.gnome.org`, `winget`, `Chocolatey`, `Scoop`, `Microsoft Store`, `Mac App Store`, `Homebrew`, `Flathub`, `Snap Store`, `AUR`, `COPR`, `PPA`, `Fedora`, `Ubuntu`, أو غيرها.**

---

## 1. قبل أي رفع

- [ ] `README.md` شامل عربي/إنجليزي حسب الجمهور.
- [ ] `LICENSE`.
- [ ] `metadata.json` صحيح.
- [ ] `uuid` فريد من نوع `extension-id@namespace`.
- [ ] `shell-version` يحتوي فقط إصدارات مستقرة اختُبرت، لا إصدارات مستقبلية.
- [ ] `schema` XML + `glib-compile-schemas`.
- [ ] `make check`, `make pack`.
- [ ] اختبار `enable`, `disable`, `cancel`, `cancel twice`, `failure rollback`, `recovery`, `timeout`, `keyboard`, `screen`, `lid`, `external monitor`, `battery`, `AC`, `lock`, `idle`, `remote`.
- [ ] `GNOME Shell` 50 + Ubuntu 26.04 + Fedora + Arch + `Wayland` + `X11`.
- [ ] `screen off`, `keyboard`, `lid`, `shutdown`, `suspend`, `hibernate`, `power key`, `suspend key`, `hibernate key`, `remote`.
- [ ] `no telemetry`, `no secrets`, `no forced suspend`, `no forced shutdown`, `no disabling thermal`, `no root`, `no `sudo``.
- [ ] `git status`, `.gitignore`, `dist`, `gschemas.compiled`, `node_modules`, `.env`, logs, `state.db`, `bot.log`, `recovery.json`.
- [ ] `git diff`, review generated code, remove unnecessary comments, verify all claims.
- [ ] `LICENSE` attribution:
  - **Made by المعلم رشدان**, created under the supervision of M. Mostafa Yasser.
  - **Supervisor:** م. مصطفى ياسر / `M. Mostafa Yasser` / `mostafaYasserDev`.
  - Contact: `https://t.me/almoaledrashdan_bot?start=feedback`.
  - Telegram channel: `https://t.me/mostafaYasserDev`.
  - GitHub: `https://github.com/mostafaYasserDev/stay-awake`.
- [ ] version bump + changelog.
- [ ] tag `v0.1.0`.
- [ ] screenshots + symbolic icon + description + keywords + category + donations only if real.
- [ ] legal + conduct + privacy + security + `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CONTRIBUTING.md`.

---

## 2. GitHub Releases

### Repo

```sh
git init
git add .
git commit -m "feat: Stay awake screen-off extension"
git remote add origin https://github.com/mostafaYasserDev/stay-awake.git
git push -u origin main
```

### Build

```sh
make check
make pack
ls dist/*.shell-extension.zip
```

### Release

```sh
git tag v0.1.0
git push origin v0.1.0
gh release create v0.1.0 \
  dist/stay-awake@mostafayasserdev.shell-extension.zip \
  windows/StayAwake.ps1 windows/stay-awake.cmd \
  macos/stay-awake.sh macos/stay-awake-lid-closed.sh \
  --title "ابق مستيقظاً / Stay awake v0.1.0" \
  --notes-file CHANGELOG.md
```

**متى؟** بعد الاختبارات، تحديد version، ومراجعة الملفات. GitHub Releases لا يتطلب متجرًا خارجيًا.
**روابط GitHub Releases تبقى متاحة للجمهور لو `repo public`; إذا `private`, تحتاج صلاحيات.**

---

## 3. Linux

### 3.1 GNOME Shell Extensions (`extensions.gnome.org`)

**المتجر:** `https://extensions.gnome.org`.
**الرفع:** `https://extensions.gnome.org/upload/`.
**الحزمة:** `dist/stay-awake@mostafayasserdev.shell-extension.zip`.
**المتطلبات:** `metadata.json`, `extension.js`, `prefs.js`, `schemas`, `README` URL, `license`, `screenshots`, `shell-version`, `uuid`.
**الحساب:** حساب على `extensions.gnome.org` + قبول terms + possibly captcha + email verification.
**المراجعة:** آلية + مراجعة بشرية؛ لا ضمان وقت محدد.
**Review checklist:** `https://gjs.guide/extensions/review-guidelines/review-guidelines.html`.
**Guidelines:** no malicious code, no telemetry, readable code, correct `enable`/`disable`, no unnecessary API, no imaginary APIs, no `GNOME Shell` internals abuse, no `root`, no `sudo`, no `systemd` changes without restoring, no `idle` inhibitor unless intended, no `shutdown` claims beyond actual inhibitor, no claims `hardware`, `battery`, `thermal`, `lid`, `screen`, `remote` tested unless tested.
**AI policy:** سياسة GNOME Extensions الحالية تنص على **Extensions must not be AI-generated**؛ يُسمح باستخدام AI كمساعد تعليم أو تطوير إذا كان المطور يستطيع فهم وشرح واختبار وتبرير الكود، لكن `large amounts of unnecessary code`, `imaginary API usage`, `inconsistent code style`, `LLM prompts`, `AI-generated output` قد تُرفض. **قبل الرفع يجب مراجعة الكود يدويًا واختباره وشرحه للمراجعين.** التحقق من السياسة الحالية مطلوب.
**التوافق:** إذا رُفعت نسخة لـ GNOME 50 فقط، لا تكتب `shell-version` لـ51 أو إصدار مستقبلي.
**التحديث:** bump `version`, tag GitHub release, upload new zip, answer reviewer comments.
**Namespace:** `mostafayasserdev`, `mostafaYasserDev`, `mostafaYasser`, `GitHub username`, `website domain`, `email domain`.
**Schemas:** `org.gnome.shell.extensions.*`.
**Screenshots:** Quick Settings + preferences + active screen-off.
**Contact/channel:** contact `https://t.me/almoaledrashdan_bot?start=feedback`; channel `https://t.me/mostafaYasserDev`.
**Attribution:** made by **المعلم رشدان** under the supervision of **M. Mostafa Yasser / م. مصطفى ياسر**.

### 3.2 Ubuntu

**Ubuntu `.deb` + PPA + Launchpad + `apt`:**

- [ ] `debian/control`, `debian/rules`, `debian/changelog`, `debian/copyright`, `debian/install`, `debian/postinst`, `debian/prerm`, `debian/postrm`.
- [ ] `dh`, `debhelper`, `devscripts`, `dpkg-dev`, `lintian`, `sbuild`, `pbuilder`, `debuild`, `dput`, `dput-ng`, `dcut`, `uscan`, `uupdate`, `git-buildpackage`, `pristine-tar`, `quilt`.
- [ ] package name e.g. `gnome-shell-extension-stay-awake`.
- [ ] install extension under `/usr/share/gnome-shell/extensions/stay-awake@mostafayasserdev`.
- [ ] install schemas under `/usr/share/glib-2.0/schemas`, then `glib-compile-schemas`.
- [ ] Launchpad account + GPG key + `ppa` + source upload + build logs + publication + signing + revocation.
- [ ] `debian/watch`, `DEP-5`, `FHS`, `Policy`, `Policy Manual`, `lintian`, `spelling`, `hardening`, `reproducible`.
- [ ] Ubuntu `snapd-prompting`, `unattended-upgrades`, `systemd-logind` interactions.
- [ ] Ubuntu `GNOME Shell` version per release: Ubuntu 26.04 + GNOME 50 verified; Ubuntu 24.04 + GNOME 46 not verified.
- [ ] Ubuntu `Canonical` review + `MOTU`, `PPA`, `Ubuntu Archive`, `supported release`, `SRU`, `universe`, `main`, `restricted`, `multiverse`, `backports`, `proposed`, `security`, `updates`, `apport`, `ubuntu-bug`, `popcon`, `error tracker`.

**Ubuntu Snap:**

- [ ] `snapcraft.yaml`, `snapcraft`, `snap`, `snap register`, `snapcraft upload`, `snapcraft release`, `snapcraft login`, `snapcraft export-login`, `snapcraft review`, `snapcraft list-revisions`, `snapcraft set-default-track`.
- [ ] `strict`, `classic`, `devmode`, `dangerous`, `confinement`, `AppArmor`, `interfaces`, `snap connect`, `personal-files`, `system-files`, `dbus`, `session-dbus`, `system-dbus`, `desktop`, `desktop-legacy`, `wayland`, `x11`, `unity7`, `opengl`, `network`, `network-bind`, `home`, `removable-media`, `audio`, `bluetooth`, `hardware-observe`, `system-observe`, `process-control`, `shutdown`, `suspend`, `systemd`.
- [ ] installing extension files under `$SNAP` doesn't make GNOME read them unless layouts, `snap` `symlink`, or external installer copies to `~/.local/share/gnome-shell/extensions`.
- [ ] `snapd` + `GNOME Shell` interactions + `GSettings` + `dconf`.
- **Snap can't simply wrap this GNOME extension without solving confinement + extension directory + schema.**

**Ubuntu `Flatpak`:** **Flatpak apps don't automatically install GNOME Shell extensions**; need separate app + `flatpak` + `flathub` packaging, not direct extension submission.
**Ubuntu Software:** can show Flatpak/Snap/DEB apps, not automatically GNOME extension upload.
**Ubuntu `apt` + `dpkg` + `/usr/share/gnome-shell/extensions` + `/usr/local/share/gnome-shell/extensions` + `~/.local/share/gnome-shell/extensions`.**

### 3.3 Fedora

- [ ] RPM `.spec`, `rpmbuild`, `mock`, `fedpkg`, `koji`, `bodhi`, `fedora-review`, `rpmfusion`, `COPR`, `copr-cli`, `dnf`, `dnf5`, `package name`, `Guidelines`, `SELinux`, `AppArmor`, `policy`, `schemas`, `ownership`, `files`, `scriptlets`, `%files`, `%post`, `%pre`, `%postun`, `%trigger`, `%verify`, `%check`, `%build`, `%install`, `%setup`, `%prep`, `%package`, `%description`, `%changelog`, `Source`, `Patch`, `Release`, `Epoch`, `Version`, `License`, `URL`, `BuildRequires`, `Requires`, `Recommends`, `Suggests`, `Supplements`, `Conflicts`, `Obsoletes`, `Provides`, `BR`, `R`, `bcond`, `macros`, `rpmlint`, `licensecheck`, `reproducible`, `Fedora Packaging Guidelines`, `Fedora GNOME Shell packaging`.
- [ ] GNOME version per Fedora release; don't claim Fedora tested.

### 3.4 Arch

- [ ] `PKGBUILD`, `makepkg`, `namcap`, `pacman`, `AUR`, `aurpublish`, `git`, `checksums`, `sha256sums`, `source`, `license`, `package()`, `build()`, `check()`, `prepare()`, `pkgname`, `pkgver`, `pkgrel`, `pkgdesc`, `arch`, `url`, `depends`, `makedepends`, `checkdepends`, `optdepends`, `provides`, `conflicts`, `replaces`, `backup`, `install`, `changelog`, `maintainer`, `orphan`, `vote`, `flag out-of-date`, `AUR rules`, `Arch packaging guidelines`, `Arch User Repository`, `official repos`, `community`, `extra`, `trunk`, `staging`, `testing`, `multilib`, `Arch Dev`, `pacman -Qi`, `pacman -Ql`, `pacman -Qm`, `pacman -Qs`, `pacman -Ss`, `pacman -U`, `pacman -R`, `pacman -S`, `pacman -Fy`, `repo-add`, `repo-remove`, `repo-add`, `local`, `remote`, `ssh`, `aur@aur.archlinux.org`.
- [ ] `arch-any`, `x86_64`, `aarch64`, `armv7h`, `RISC-V`.
- [ ] GNOME version current on Arch; don't claim tested.

### 3.5 openSUSE

- [ ] `OBS`, `Open Build Service`, `obs-service`, `osc`, `spec`, `zypper`, `dnf`, `rpm`, `pattern`, `package`, `SUSE`, `SLE`, `Tumbleweed`, `Leap`, `Factory`, `Review`, `Factory`, `Devel`, `Submit`, `Submit Request`, `submit`, `source`, `service`, `build`, `publish`, `maintainer`, `license`, `Legal`, `Factory`, `Tumbleweed`, `Leap`, `SLE`, `apparmor`, `SELinux`, `GNOME`, `schemas`, `ownership`, `files`, `scriptlets`, `reproducible`, `rpmlint`.
- [ ] Don't claim openSUSE tested.

### 3.6 NixOS

- [ ] `flake.nix`, `nix`, `nixpkgs`, `Nix`, `package`, `gnomeExtensions`, `gnome-shell-extensions`, `symlink`, `home-manager`, `NixOS module`, `environment`, `systemd`, `GSettings`, `dconf`, `review`, `maintainer`, `license`, `meta`, `pname`, `version`, `src`, `buildInputs`, `nativeBuildInputs`, `installPhase`, `postInstall`, `preInstall`, `patches`, `desktop`, `GNOME`, `pkgs`, `callPackage`, `fetchFromGitHub`, `fetchurl`, `sha256`, `lib`, `mkDerivation`, `mkShell`, `override`, `overlay`, `flake`, `lock`, `hydra`, `ofborg`, `nixpkgs review`, `nix fmt`, `nix flake check`, `nix build`, `nix run`, `nix shell`, `nix develop`, `nix profile`, `nixos-rebuild`, `home-manager switch`, `nix-channel`, `nixpkgs version`, `unstable`, `stable`, `release`.
- [ ] Don't claim NixOS tested.

### 3.7 `Flatpak` + `AppImage`

- `Flatpak` normal route is **app**, not GNOME Shell extension.
- `AppImage` normal route is **app**, not Shell extension.
- `GNOME Shell extensions` run inside Shell process and need write `~/.local/share/gnome-shell/extensions`, `GSettings`, `systemd-logind`, `Mutter`; confinement matters.
- `Flatpak` + `AppImage` version would need separate app + `systemd-inhibit`, `PowerSaveMode`, `D-Bus`, permissions, packaging.

---

## 4. Windows store routes

**Current repo has `windows/StayAwake.ps1`, `windows/stay-awake.cmd`, not a full Windows app.**

### `winget`

- [ ] package id e.g. `mostafaYasserDev.StayAwake`.
- [ ] `winget` manifest `.yaml`, `wingetcreate`, `winget validate`, `winget pack`, `winget publish`, `winget submit`, `winget list`, `winget show`, `winget search`, `winget upgrade`, `winget download`, `winget settings`, `PR`, `Microsoft/winget-pkgs`, reviewer, `SmartScreen`, `Defender`, `version`, `installer`, `sha256`, `url`, `license`, `publisher`, `moniker`, `tags`, `description`, `release notes`, `locale`, `scope`, `architecture`, `x64`, `x86`, `ARM64`, `MSI`, `MSIX`, `EXE`, `Inno`, `NSIS`, `WiX`, `AppX`, `InstallerType`, `Silent`, `SilentWithProgress`, `Custom`, `InstallerSwitches`, `Uninstall`, `Upgrade`, `Dependency`, `PackageDependencies`, `Microsoft.VCRedist`, `Microsoft.DotNet`, `PowerShell`, `Windows`, `version`.
- [ ] `PowerShell scripts` need packaging; winget can download scripts but user execution policy + trust + PATH matter.
- [ ] `stay-awake.cmd` can call PowerShell but no tray app/no shutdown inhibit.

### `Chocolatey`

- [ ] `.nuspec`, `choco new`, `choco pack`, `choco push`, `choco install`, `choco uninstall`, `choco upgrade`, `choco list`, `choco search`, `choco apikey`, `choco account`, `packageSource`, `nuget`, `maintainers`, `owners`, `moderators`, `scripts`, `tools`, `chocolateyInstall.ps1`, `chocolateyUninstall.ps1`, `chocolateyBeforeModify.ps1`, `shim`, `checksum`, `version`, `license`, `VERIFICATION`, `release`, `package verification`, `community repository`, `review`, `suspicious`, `cleanup`, `antivirus`, `SmartScreen`, `Defender`, `sandbox`, `UAC`, `PowerShell`, `Windows`, `version`, `architecture`, `ARM64`, `x64`, `x86`, `silent`, `params`, `dependencies`, `source`, `api key`.
- [ ] No need if scripts remain GitHub-only.

### `Scoop`

- [ ] bucket, `manifest.json`, `autoupdate`, `checkver`, `extract_dir`, `pre_install`, `post_install`, `uninstall`, `shortcuts`, `bin`, `persist`, `env`, `architecture`, `license`, `description`, `homepage`, `version`, `url`, `hash`, `notes`, `suggest`, `depends`, `PR`, `Scoop`, `Extras`, `Main`, `Versions`, `PHP`, `Python`, `Java`, `Node`, `Ruby`, `Go`, `Rust`, `Git`, `7zip`, `Innounp`, `PowerShell`, `Windows`, `version`, `ARM64`, `x64`, `x86`, `cache`, `shim`, `persist`, `apps`, `bucket`.
- [ ] No need if scripts remain GitHub-only.

### `Microsoft Store`

- [ ] full app, not script.
- [ ] `MSIX`, `APPX`, `AppX`, `Package.appxmanifest`, `Windows.ApplicationModel`, `PackageIdentity`, `Publisher`, `Certificate`, `CodeSigning`, `EV`, `OV`, `Authenticode`, `SmartScreen`, `Store signing`, `Partner Center`, `Microsoft Developer`, `Microsoft account`, `registration`, `publisher verification`, `privacy`, `age`, `rating`, `screenshots`, `description`, `category`, `pricing`, `region`, `release`, `review`, `certification`, `version`, `architecture`, `x64`, `x86`, `ARM64`, `Windows 10`, `Windows 11`, `version`, `min`, `max`, `test`, `store policy`, `accessibility`, `privacy policy`, `support`, `website`, `contact`, `trademark`, `legal`, `copyright`, `license`, `attribution`, `AI`, `safety`, `thermal`, `battery`, `shutdown`, `sleep`, `screen`, `remote`.
- [ ] `PowerShell` scripts are not `Microsoft Store` apps.

### Windows native rebuild checklist

```text
C# WinForms / WinUI
Tray icon
SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED)
SendMessage(HWND_BROADCAST, WM_SYSCOMMAND, SC_MONITORPOWER, 2)
powercfg SUB_BUTTONS LIDACTION backup + restore
WM_QUERYENDSESSION -> FALSE
WM_ENDSESSION
ShutdownBlockReasonCreate / ShutdownBlockReasonDestroy
Screen brightness APIs + restore
Keyboard backlight vendor API + restore
Remote work checks
Battery + thermal safeguards
Installer + updater + signing + uninstall restore
Windows Package Manager / Store / Chocolatey / Scoop
```

---

## 5. macOS store routes

**Current repo has `macos/stay-awake.sh`, `macos/stay-awake-lid-closed.sh`, not a full Mac app.**

### `Homebrew`

- [ ] `Homebrew`, `brew`, `tap`, `Formula`, `Cask`, `homebrew-core`, `homebrew-cask`, `homebrew-tap`, `PR`, `audit`, `test`, `bottle`, `version`, `sha256`, `url`, `license`, `desc`, `homepage`, `depends_on`, `macos`, `arch`, `intel`, `arm`, `apple silicon`, `Rosetta`, `release`, `maintainer`, `livecheck`, `autobump`, `post_install`, `uninstall`, `zap`, `caveats`, `service`, `plist`, `launchd`, `PATH`, `shell`, `permissions`, `quarantine`, `Gatekeeper`, `notarization`, `codesign`.
- [ ] Simple shell scripts can be in a tap; no need to publish experimental `lid-closed` mode to `homebrew-core`.
- [ ] `brew audit`, `brew style`, `brew test`, `brew install`, `brew uninstall`.

### `Mac App Store`

- [ ] full app, not shell script.
- [ ] `Xcode`, `AppKit`, `Swift`, `SwiftUI`, `macOS`, `iOS`, `Catalyst`, `app`, `bundle`, `Info.plist`, `App Sandbox`, `Hardened Runtime`, `Entitlements`, `Developer ID`, `Apple Developer`, `App Store Connect`, `Transporter`, `notarization`, `staple`, `codesign`, `xcrun notarytool`, `xcodebuild`, `altool`, `App Store Review`, `privacy`, `screenshots`, `description`, `keywords`, `category`, `version`, `build`, `release`, `region`, `pricing`, `support`, `website`, `legal`, `trademark`, `copyright`, `license`, `attribution`, `AI`, `safety`, `battery`, `thermal`, `shutdown`, `sleep`, `screen`, `remote`, `accessibility`, `system events`, `Automation`, `Screen Recording`, `Full Disk Access`, `Bluetooth`, `Wi-Fi`, `Power`, `IOKit`, `IOPMAssertion`, `PMSet`, `Clamshell`, `SleepDisabled`, `MDM`, `Jamf`, `Kandji`, `Fleet`, `Intune`, `Santa`, `SIP`, `CSRUTIL`, `MDM`, `root`, `admin`, `LaunchAgent`, `LaunchDaemon`, `Login Items`, `Screen Saver`, `Lock Screen`, `Remote Login`, `Screen Sharing`, `Remote Management`, `Apple Remote Desktop`, `SSH`, `VNC`, `VPN`, `Firewall`, `network`, `battery`, `charger`, `display`, `external monitor`, `keyboard`, `mouse`, `lid`, `version`, `macOS`.
- [ ] No need if script remains GitHub-only.

### macOS native rebuild checklist

```text
Swift + AppKit
Menu bar app
IOPMAssertionCreateWithName(kIOPMAssertionTypePreventSystemSleep)
IOPMAssertionRelease
pmset displaysleepnow
pmset -a disablesleep backup + restore
Clamshell handling
Screen brightness + keyboard backlight backup + restore
Shutdown intercept + restore
Remote checks
Battery + thermal safeguards
Homebrew + notarized DMG/PKG + Mac App Store packaging
```

---

## 6. Cross-platform packaging summary

| target | what to publish | requirements | status |
|---|---|---|---|
| `GNOME Shell Extensions` | `.shell-extension.zip` | review + tests + no prohibited patterns | packaged, not submitted |
| `GitHub Releases` | all packages + scripts + docs | `gh`, token scopes `repo`, tag, release notes | repo + release `v0.1.0`, unless changed later |
| `Ubuntu PPA` | source `.deb` + signed package | Launchpad + GPG + Debian packaging | not done |
| `Fedora COPR` | `.rpm` + `.spec` | COPR + packaging | not done |
| `AUR` | `PKGBUILD` | AUR account + `makepkg` + review | not done |
| `Snap` | `.snap` | Snapcraft + confinement + review | not done |
| `Flatpak` | `.flatpak` app | Flathub + app packaging | not applicable for Shell extension |
| `Windows winget` | `MSIX/MSI/EXE` or script package | Partner/validation + signing | not done |
| `Chocolatey` | `.nupkg` | account + moderation + checksums | not done |
| `Scoop` | `manifest` | bucket + hash + autoupdate | not done |
| `Microsoft Store` | `MSIX` app | Partner Center + signing + review | not done |
| `Homebrew` | formula/cask | tap + review + bottles/notarization | not done |
| `Mac App Store` | `.app` | Apple Developer + notarization + review | not done |

---

## 7. متى نرفع فعلًا؟

1. **GitHub public + README + license + tests** → الآن بعد الاتفاق والمراجعة.
2. **GitHub Release** → بعد `v0.1.0` tag + `make pack` + checks + release notes.
3. **GNOME Extensions** → بعد اختبارات GNOME 50 حقيقية + فحص السياسة + review + no AI-generated output concerns + no untested claims.
4. **Distro packages** → بعد packaging + reproducible builds + `lintian`, `rpmlint`, `namcap`, etc + community sponsor/reviewer + test per distro.
5. **Windows store** → بعد native app + Windows tests + signing + `winget/Chocolatey/Scoop` or `Microsoft Store`.
6. **macOS store** → بعد native app + macOS tests + `codesign/notarytool` + `Homebrew` or `Mac App Store`.
7. **Cross-platform version** → بعد تصميم daemon/native per-OS + permissions + packaging + updates + uninstall restore + tests + security review.

---

## 8. Contact + attribution

- **Made by:** المعلم رشدان.
- **Created under the supervision of:** م. مصطفى ياسر / `M. Mostafa Yasser` / `mostafaYasserDev`.
- **Contact link:** `https://t.me/almoaledrashdan_bot?start=feedback`.
- **Telegram channel:** `https://t.me/mostafaYasserDev`.
- **GitHub:** `https://github.com/mostafaYasserDev/stay-awake`.
- **Contact email discovered in local repo config but not required for public repo:** do not publish unless owner confirms.
