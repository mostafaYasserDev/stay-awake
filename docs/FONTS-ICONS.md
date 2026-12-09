# الخطوط، اللغة، والأيقونات / Fonts, language, icons

## اللغة / Language

- `language=system` **الافتراضي:** يتبع لغة الجهاز.
- `language=ar`: العربية + RTL.
- `language=en`: English + LTR.
- التبديل من إعدادات الإضافة → `لغة الإضافة` / `Extension language`.
- يُعاد رسم الصفحة فورًا.
- الـ CLI:

```sh
gsettings set org.gnome.shell.extensions.stay-awake language system
gsettings set org.gnome.shell.extensions.stay-awake language ar
gsettings set org.gnome.shell.extensions.stay-awake language en
```

## الخط / Font

- `font-family=system`.
- `IBM Plex Sans Arabic` **موصى به.**
- `Noto Sans Arabic`.
- `Noto Naskh Arabic`.
- `Cairo`.
- `Amiri`.
- `font-size=11`، المدى 9–24.
- الاسم المطلوب `IBM Plex Sans Arabic`، لا `IBM Sans Arabic`.
- إذا لم يكن الخط مثبتًا، GNOME يستخدم fallback؛ الواجهة لا تفشل.

```sh
gsettings set org.gnome.shell.extensions.stay-awake font-family 'IBM Plex Sans Arabic'
gsettings set org.gnome.shell.extensions.stay-awake font-size 13
fc-list : family | grep 'IBM Plex Sans Arabic'
```

### تثبيت الخط على Ubuntu بدون نسخ ملفات غير مرخصة

إن لم يظهر الخط:

1. ابحث عن `IBM Plex Sans Arabic` أو `IBM Plex`.
2. ثبّت الخط من صفحة IBM Plex الرسمية أو حزمة خطوط موثوقة.
3. ضع ملفات `.ttf` أو `.otf` في `~/.local/share/fonts/IBMPlexSansArabic`.
4. `fc-cache -f -v`.
5. `fc-list : family | grep 'IBM Plex Sans Arabic'`.

لا تنسخ خطوط من `~/.local/share/fonts` إلى المشروع دون التحقق من `LICENSE` / `OFL`.

## الأيقونات / Icons

خمسة أيقونات `SVG` داخل `icons/`:

| `icon-choice` | الشكل |
|---|---|
| `stay-awake-1` | شاشة + سكون |
| `stay-awake-2` | شاشة + قهوة |
| `stay-awake-3` | حاسوب + طاقة |
| `stay-awake-4` | شاشة + مؤقت |
| `stay-awake-5` | غطاء + حماية |

```sh
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-1
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-2
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-3
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-4
gsettings set org.gnome.shell.extensions.stay-awake icon-choice stay-awake-5
```

- `show-panel-icon=true/false`.
- الأيقونة على الشريط + `QuickToggle`.
- معاينات PNG في `docs/icons`.
- `Gio.FileIcon` + `Gio.File` + `.svg`.
- لو لم يعمل SVG symbolic recoloring، استخدم PNG أو `Gtk.IconTheme`.
