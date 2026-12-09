'use strict';

import GLib from 'gi://GLib';

export const LANGUAGES = ['system', 'ar', 'en'];
export const FONT_FAMILIES = [
    'system',
    'IBM Plex Sans Arabic',
    'Noto Sans Arabic',
    'Noto Naskh Arabic',
    'Cairo',
    'Amiri',
];
export const ICON_CHOICES = [
    'stay-awake-1',
    'stay-awake-2',
    'stay-awake-3',
    'stay-awake-4',
    'stay-awake-5',
];

const ar = {
    'app.name': 'ابق مستيقظاً',
    'app.english_name': 'Stay awake',
    'app.subtitle.screen-auto': 'الشاشة عادية · لا نوم · تطفئ عند الإغلاق/الخمول',
    'app.subtitle.screen-off': 'الشاشة مطفية · العمل يظل شغال',
    'app.subtitle.screen-on': 'الشاشة شغالة · لا نوم',
    'app.subtitle.unchanged': 'الشاشة بدون تغيير · لا نوم',
    'app.subtitle.inactive': 'اختر سياسة الشاشة · لا نوم',
    'app.subtitle.timed': 'مؤقت',
    'app.subtitle.remaining': 'متبقي',
    'app.subtitle.always': 'دائم',

    'prefs.title': 'ابق مستيقظاً / Stay awake',
    'prefs.icon': 'display-brightness-symbolic',

    'panel.title': 'الظهور في الشريط',
    'panel.desc': 'الخيار يظهر في GNOME Quick Settings على الجانب الأيمن. إخفاء الأيقونة لا يؤثر على الوضع.',
    'panel.show_icon': 'إظهار أيقونة في الشريط',
    'panel.show_icon.desc': 'إظهار/إخفاء أيقونة الحالة على اليمين.',
    'panel.language': 'لغة الإضافة',
    'panel.language.desc': 'الافتراضي يتبع لغة الجهاز. يمكن التبديل بين العربية والإنجليزية بسهولة.',
    'panel.language.system': 'تبع الجهاز / System',
    'panel.language.ar': 'العربية',
    'panel.language.en': 'English',

    'font.title': 'الخط والقراءة',
    'font.desc': 'خط واضح للعربية والإنجليزية. العربية تُعرض RTL. إن لم يكن الخط مثبتًا، يستخدم GNOME بديلًا.',
    'font.family': 'خط الواجهة',
    'font.family.system': 'خط النظام',
    'font.family.ibm': 'IBM Plex Sans Arabic',
    'font.family.noto': 'Noto Sans Arabic',
    'font.family.naskh': 'Noto Naskh Arabic',
    'font.family.cairo': 'Cairo',
    'font.family.amiri': 'Amiri',
    'font.size': 'حجم الخط',
    'font.size.desc': 'يطبّق على الخيار والإعدادات قدر الإمكان.',
    'font.install': 'لتثبيت IBM Plex Sans Arabic على Ubuntu راجع التعليمات. الخط المطلوب متاح في هذا الجهاز.',

    'icon.title': 'أيقونة الخيار',
    'icon.desc': 'اختر واحدة من 5 أيقونات. الأيقونة على الشريط والخيار داخل Quick Settings تتغير معًا.',
    'icon.choice': 'شكل الأيقونة',
    'icon.choice.1': 'شاشة + سكون',
    'icon.choice.2': 'شاشة + قهوة',
    'icon.choice.3': 'حاسوب + طاقة',
    'icon.choice.4': 'شاشة + مؤقت',
    'icon.choice.5': 'غطاء + حماية',
    'icon.preview': 'معاينة',

    'duration.title': 'متى يطفئ الوضع؟',
    'duration.desc': '`always` تبقى شغالة حتى الإلغاء. `timed` تطفئ نفسها بعد المدة. الإلغاء اليدوي متاح في أي وقت.',
    'duration.mode': 'نمط المدة',
    'duration.always': 'دائم · Always',
    'duration.timed': 'مؤقت · Timed',
    'duration.minutes': 'المدة بالدقائق',
    'duration.minutes.desc': 'يستخدم في النمط المؤقت؛ من 1 دقيقة إلى 7 أيام.',
    'duration.quick': 'اختصارات سريعة',
    'duration.quick.desc': 'اختيار 3 أو 6 أو 9 أو 12 ساعة بضغطة. `Disable` يعني دائم حتى الإلغاء.',
    'duration.disable': 'Disable',
    'duration.3h': '3 ساعات',
    'duration.6h': '6 ساعات',
    'duration.9h': '9 ساعات',
    'duration.12h': '12 ساعة',
    'duration.3h.en': '3 hours',
    'duration.6h.en': '6 hours',
    'duration.9h.en': '9 hours',
    'duration.12h.en': '12 hours',
    'duration.disable.en': 'Until cancelled',

    'screen.title': 'الشاشة',
    'screen.desc': 'الوضع العادي يسمح بالعمل، ويطفئ الشاشة عند الخمول أو غلق الغطاء، وتنير مرة أخرى عند الفتح. في كل الحالات الجهاز لا يدخل `sleep`.',
    'screen.mode': 'سياسة الشاشة',
    'screen.auto': 'عادي · الشاشة تطفئ عند الخمول/الإغلاق',
    'screen.auto.desc': 'لا نفرض إطفاء الشاشة ولا إبقاؤها شغالة؛ لا نوم. إذا طُفئت، تنير عند الفتح أو اللمس، والعمل يستمر.',
    'screen.off': 'إطفاء الشاشة دائمًا',
    'screen.on': 'الشاشة تظل شغالة',
    'screen.unchanged': 'عدم تغيير الشاشة',
    'screen.off.desc': 'إطفاء الشاشة، لا نوم، keyboard backlight إن كان متاحًا.',
    'screen.on.desc': 'الشاشة لا تطفئ، لا `idle`، لا `sleep`.',
    'screen.unchanged.desc': 'لا نغيّر الشاشة؛ لا نوم.',
    'screen.keyboard': 'إطفاء إضاءة لوحة المفاتيح',
    'screen.keyboard.desc': 'عند `screen-auto` / `screen-off`: حفظ السطوع، إطفاءها عند الشاشة مطفية، واسترجاعه عند الشاشة تنير/الإلغاء.',

    'power.title': 'منع النوم والإغلاق',
    'power.inhibit-shutdown': 'منع الإغلاق وإعادة التشغيل',
    'power.inhibit-shutdown.desc': 'منع طلبات الإغلاق/إعادة التشغيل العادية؛ لا يمنع `force`, انتهاء البطارية، أو الحماية الحرارية.',
    'power.inhibit-lid': 'منع تأثير غلق الغطاء',
    'power.inhibit-lid.desc': 'منع `suspend/shutdown` عند غلق الغطاء واسترجاع الإعدادات الأصلية.',
    'power.inhibit-power-keys': 'منع أزرار الطاقة والنوم',
    'power.inhibit-power-keys.desc': 'منع `power`, `reboot`, `suspend`, `hibernate`.',

    'instructions.title': 'تعليمات واضحة',
    'instructions.enable': 'التشغيل: افتح Quick Settings على اليمين واضغط `ابق مستيقظاً`.',
    'instructions.screen-auto': '`screen-auto`: اعمل بشكل طبيعي؛ الشاشة تطفئ عند الخمول أو غلق الغطاء، وتنير عند الفتح؛ لا نوم.',
    'instructions.screen-off': '`screen-off`: الشاشة مطفية دائمًا، لكن التنزيلات والعمل والمساعد يستمرون.',
    'instructions.screen-on': '`screen-on`: الشاشة لا تطفئ والجهاز لا يدخل `sleep`.',
    'instructions.timed': '`timed`: اختر 3 أو 6 أو 9 أو 12 ساعة أو أي مدة؛ يتوقف تلقائيًا. `Disable` يعني حتى الإلغاء.',
    'instructions.lock': 'إغلاق الشاشة (`lock`) وإغلاق الغطاء (`lid closed`) لا يوقفان الجهاز.',
    'instructions.bag': 'عند وضع اللابتوب في الحقيبة بالشاشة مطفية، سيب تهوية واشحنه إذا كان العمل طويلًا.',
    'instructions.cancel': 'الإلغاء: اضغط الزر مرة ثانية أو اختر `Disable`; `gsettings set org.gnome.shell.extensions.stay-awake enabled false`.',
    'instructions.restore': 'الاسترجاع: الشاشة، السطوع، `GSettings`, `PowerSaveMode`, `lid`, `idle`, `sleep`, `shutdown`, keyboard و`originals` تعود.',
    'instructions.remote': 'للاستمرار في التواصل، اجعل `opencode-telegram`, `OpenCode`, `network`, `Wi-Fi` شغالين؛ الشاشة المطفية لا توقفها.',
    'instructions.safety': 'لا يمكن منع `force shutdown`, `battery`, `thermal`, `power loss`, `kernel/firmware/hardware`.',

    'safety.title': 'سلامة',
    'safety.body': 'إطفاء الشاشة يوفر طاقة لكن العمل يستهلك طاقة. لا تدفن الجهاز في شنطة مغلقة.',
    'attribution.title': 'صنعها المعلم رشدان',
    'attribution.body': 'بإشراف م. مصطفى ياسر. التواصل: https://t.me/almoaledrashdan_bot?start=feedback\nالقناة: https://t.me/mostafaYasserDev',
};

const en = {
    'app.name': 'Stay awake',
    'app.english_name': 'Stay awake',
    'app.subtitle.screen-auto': 'Screen normal · no sleep · off when idle/lid closed',
    'app.subtitle.screen-off': 'Screen off · work keeps running',
    'app.subtitle.screen-on': 'Screen on · no sleep',
    'app.subtitle.unchanged': 'Screen unchanged · no sleep',
    'app.subtitle.inactive': 'Choose screen policy · no sleep',
    'app.subtitle.timed': 'Timed',
    'app.subtitle.remaining': 'Remaining',
    'app.subtitle.always': 'Always',

    'prefs.title': 'Stay awake / ابق مستيقظاً',
    'prefs.icon': 'display-brightness-symbolic',

    'panel.title': 'Panel placement',
    'panel.desc': 'The toggle is in GNOME Quick Settings on the right. Hiding the icon does not disable the mode.',
    'panel.show_icon': 'Show panel icon',
    'panel.show_icon.desc': 'Show or hide the status icon on the right.',
    'panel.language': 'Extension language',
    'panel.language.desc': 'Default follows the device. Switch easily between Arabic and English.',
    'panel.language.system': 'System / تبع الجهاز',
    'panel.language.ar': 'Arabic',
    'panel.language.en': 'English',

    'font.title': 'Font and reading',
    'font.desc': 'Clear Arabic and English. Arabic uses RTL. If a font is not installed, GNOME uses a fallback.',
    'font.family': 'Interface font',
    'font.family.system': 'System font',
    'font.family.ibm': 'IBM Plex Sans Arabic',
    'font.family.noto': 'Noto Sans Arabic',
    'font.family.naskh': 'Noto Naskh Arabic',
    'font.family.cairo': 'Cairo',
    'font.family.amiri': 'Amiri',
    'font.size': 'Font size',
    'font.size.desc': 'Applied to the toggle and preferences where possible.',
    'font.install': 'For IBM Plex Sans Arabic installation, see the guide. The requested font is available on this device.',

    'icon.title': 'Toggle icon',
    'icon.desc': 'Choose one of 5 icons. Panel and Quick Settings icons change together.',
    'icon.choice': 'Icon style',
    'icon.choice.1': 'Screen + calm',
    'icon.choice.2': 'Screen + coffee',
    'icon.choice.3': 'Computer + power',
    'icon.choice.4': 'Screen + timer',
    'icon.choice.5': 'Lid + protection',
    'icon.preview': 'Preview',

    'duration.title': 'When should it stop?',
    'duration.desc': '`always` stays on until cancelled. `timed` disables after a duration. Manual cancellation is always available.',
    'duration.mode': 'Duration mode',
    'duration.always': 'Always',
    'duration.timed': 'Timed',
    'duration.minutes': 'Duration in minutes',
    'duration.minutes.desc': 'Used in timed mode; 1 minute to 7 days.',
    'duration.quick': 'Quick presets',
    'duration.quick.desc': 'Choose 3, 6, 9, or 12 hours. `Disable` means always until cancelled.',
    'duration.disable': 'Disable',
    'duration.3h': '3 hours',
    'duration.6h': '6 hours',
    'duration.9h': '9 hours',
    'duration.12h': '12 hours',
    'duration.3h.en': '3 hours',
    'duration.6h.en': '6 hours',
    'duration.9h.en': '9 hours',
    'duration.12h.en': '12 hours',
    'duration.disable.en': 'Until cancelled',

    'screen.title': 'Screen',
    'screen.desc': 'Normal work; screen can turn off when idle or lid-closed, and lights when reopened. In every case, no sleep.',
    'screen.mode': 'Screen policy',
    'screen.auto': 'Normal · off when idle/lid closed',
    'screen.auto.desc': 'Do not force screen on/off; no sleep. If screen turns off, it lights on reopen/wake; work continues.',
    'screen.off': 'Screen always off',
    'screen.on': 'Screen stays on',
    'screen.unchanged': 'Do not change screen',
    'screen.off.desc': 'Screen off, no sleep, keyboard backlight if available.',
    'screen.on.desc': 'Screen stays on; no idle; no sleep.',
    'screen.unchanged.desc': 'Leave screen unchanged; no sleep.',
    'screen.keyboard': 'Turn keyboard backlight off when screen is off',
    'screen.keyboard.desc': 'For `screen-auto` / `screen-off`: save brightness, set it to zero while screen is off, restore it when screen lights or mode is disabled.',

    'power.title': 'Prevent sleep and shutdown',
    'power.inhibit-shutdown': 'Block shutdown and reboot',
    'power.inhibit-shutdown.desc': 'Block normal shutdown/reboot requests; not `force`, battery depletion, or thermal protection.',
    'power.inhibit-lid': 'Block lid-close effects',
    'power.inhibit-lid.desc': 'Prevent lid-close suspend/shutdown and restore originals.',
    'power.inhibit-power-keys': 'Block power and sleep keys',
    'power.inhibit-power-keys.desc': 'Block power, reboot, suspend, hibernate.',

    'instructions.title': 'Clear instructions',
    'instructions.enable': 'Enable: open Quick Settings on the right and press `Stay awake`.',
    'instructions.screen-auto': '`screen-auto`: work normally; screen can turn off when idle or lid-closed, and lights when reopened; no sleep.',
    'instructions.screen-off': '`screen-off`: screen stays off; downloads, work, and assistant keep running.',
    'instructions.screen-on': '`screen-on`: screen stays on; no sleep.',
    'instructions.timed': '`timed`: choose 3, 6, 9, 12 hours or any duration; it stops automatically. `Disable` means until cancelled.',
    'instructions.lock': 'Screen `lock` and `lid closed` do not stop the computer.',
    'instructions.bag': 'In a bag with screen off, allow ventilation and charge it if work is long.',
    'instructions.cancel': 'Cancel: press the toggle again or choose `Disable`; `gsettings set org.gnome.shell.extensions.stay-awake enabled false`.',
    'instructions.restore': 'Restore: screen, brightness, GSettings, PowerSaveMode, lid, idle, sleep, shutdown, keyboard, originals.',
    'instructions.remote': 'To keep talking, keep `opencode-telegram`, `OpenCode`, `network`, `Wi-Fi` running; screen-off does not stop them.',
    'instructions.safety': 'Cannot prevent `force shutdown`, `battery`, `thermal`, `power loss`, `kernel/firmware/hardware`.',

    'safety.title': 'Safety',
    'safety.body': 'Screen-off saves power, but work still consumes power. Do not bury a running laptop in a closed bag.',
    'attribution.title': 'Made by المعلم رشدان',
    'attribution.body': 'Created under the supervision of M. Mostafa Yasser. Contact: https://t.me/almoaledrashdan_bot?start=feedback\nChannel: https://t.me/mostafaYasserDev',
};

export function systemLanguage() {
    let names = [];
    try {
        names = GLib.get_language_names();
    } catch (_error) {
        names = [];
    }

    const environment = [
        GLib.getenv('LANGUAGE'),
        GLib.getenv('LC_ALL'),
        GLib.getenv('LC_MESSAGES'),
        GLib.getenv('LANG'),
    ].filter(Boolean).join(':');

    const candidates = [...names, ...environment.split(':')];
    for (const candidate of candidates) {
        const value = String(candidate).trim().toLowerCase();
        if (!value || value === 'c' || value === 'c.utf-8' || value === 'posix')
            continue;

        if (value.startsWith('ar'))
            return 'ar';

        if (value.startsWith('en'))
            return 'en';
    }

    return 'en';
}

export function currentLanguage(settings = null) {
    let selected = 'system';
    try {
        selected = settings?.get_string('language') ?? 'system';
    } catch (_error) {
        selected = 'system';
    }

    if (selected === 'ar' || selected === 'en')
        return selected;

    return systemLanguage();
}

export function isArabic(settings = null) {
    return currentLanguage(settings) === 'ar';
}

export function tr(key, languageOrSettings = null) {
    let language = 'system';
    if (typeof languageOrSettings === 'string')
        language = languageOrSettings;
    else
        language = currentLanguage(languageOrSettings);

    const table = language === 'ar' ? ar : en;
    return table[key] ?? en[key] ?? key;
}

export function fontFamily(settings = null) {
    try {
        const family = settings?.get_string('font-family') ?? 'system';
        return FONT_FAMILIES.includes(family) ? family : 'system';
    } catch (_error) {
        return 'system';
    }
}

export function fontSize(settings = null) {
    try {
        const size = settings?.get_int('font-size') ?? 11;
        return Math.max(9, Math.min(24, Number(size) || 11));
    } catch (_error) {
        return 11;
    }
}

export function iconChoice(settings = null) {
    try {
        const choice = settings?.get_string('icon-choice') ?? ICON_CHOICES[0];
        return ICON_CHOICES.includes(choice) ? choice : ICON_CHOICES[0];
    } catch (_error) {
        return ICON_CHOICES[0];
    }
}
