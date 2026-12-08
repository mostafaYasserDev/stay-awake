'use strict';

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

function addSwitch(group, settings, key, title, subtitle) {
    const row = new Adw.SwitchRow({
        title,
        subtitle,
    });

    settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
    group.add(row);
    return row;
}

function addCombo(group, settings, key, title, subtitle, options) {
    const model = new Gtk.StringList();
    for (const option of options)
        model.append(option.label);

    const row = new Adw.ComboRow({
        title,
        subtitle,
        model,
    });

    const syncFromSettings = () => {
        const value = settings.get_string(key);
        const index = options.findIndex(option => option.value === value);
        row.selected = index >= 0 ? index : 0;
    };

    syncFromSettings();

    row.connect('notify::selected', () => {
        const option = options[row.selected];
        if (option)
            settings.set_string(key, option.value);
    });

    settings.connect(`changed::${key}`, syncFromSettings);
    group.add(row);
    return row;
}

export default class StayAwakePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'ابق مستيقظاً',
            iconName: 'display-brightness-symbolic',
        });
        window.add(page);

        const panel = new Adw.PreferencesGroup({
            title: 'الظهور في الشريط',
            description: 'الخيار يظهر في GNOME Quick Settings على الجانب الأيمن، ويمكن إخفاء أيقونته دون إيقاف الوضع.',
        });
        page.add(panel);

        addSwitch(
            panel,
            settings,
            'show-panel-icon',
            'إظهار أيقونة في الشريط',
            'إظهار/إخفاء الأيقونة في الشريط العلوي، وخيار التشغيل يبقى في Quick Settings.');

        const duration = new Adw.PreferencesGroup({
            title: 'متى يطفئ الوضع؟',
            description: '`always` تبقى شغالة حتى الإلغاء؛ `timed` تطفئ نفسها بعد المدة. الإلغاء اليدوي متاح في أي وقت.',
        });
        page.add(duration);

        addCombo(
            duration,
            settings,
            'mode',
            'نمط المدة',
            'دائم أو مؤقت لمدة محددة.',
            [
                {value: 'always', label: 'دائم · Always'},
                {value: 'timed', label: 'مؤقت · Timed'},
            ]);

        const spin = new Adw.SpinRow({
            title: 'المدة بالدقائق',
            subtitle: 'يستخدم في النمط المؤقت؛ من 1 دقيقة إلى 7 أيام.',
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 10080,
                stepIncrement: 1,
                pageIncrement: 10,
                value: settings.get_int('duration-minutes'),
            }),
            numeric: true,
        });
        settings.bind('duration-minutes', spin, 'value', Gio.SettingsBindFlags.DEFAULT);
        duration.add(spin);

        const screen = new Adw.PreferencesGroup({
            title: 'الشاشة',
            description: 'اختر إطفاء الشاشة، إبقاؤها شغالة، أو عدم تغيير حالتها.',
        });
        page.add(screen);

        addCombo(
            screen,
            settings,
            'screen-mode',
            'سياسة الشاشة',
            'screen-off / screen-on / unchanged',
            [
                {value: 'screen-off', label: 'إطفاء الشاشة'},
                {value: 'screen-on', label: 'الشاشة تظل شغالة'},
                {value: 'unchanged', label: 'عدم تغيير الشاشة'},
            ]);

        addSwitch(
            screen,
            settings,
            'keyboard-backlight-off',
            'إطفاء إضاءة لوحة المفاتيح',
            'عند `screen-off`: حفظ السطوع، ضبطه صفرًا، واسترجاعه عند الإلغاء.');

        const power = new Adw.PreferencesGroup({title: 'منع النوم والإغلاق'});
        page.add(power);

        addSwitch(
            power,
            settings,
            'inhibit-shutdown',
            'منع الإغلاق وإعادة التشغيل',
            'منع طلبات الإغلاق/إعادة التشغيل العادية؛ لا يمنع `force`, انتهاء البطارية، أو الحماية الحرارية.');
        addSwitch(
            power,
            settings,
            'inhibit-lid',
            'منع تأثير غلق الغطاء',
            'منع `suspend/shutdown` عند غلق الغطاء واسترجاع الإعدادات الأصلية.');
        addSwitch(
            power,
            settings,
            'inhibit-power-keys',
            'منع أزرار الطاقة والنوم',
            'منع `power`, `reboot`, `suspend`, `hibernate`.');

        const safety = new Adw.PreferencesGroup({title: 'سلامة'});
        page.add(safety);

        const safetyRow = new Adw.ActionRow({
            title: 'إطفاء الشاشة يوفر طاقة، لكنه لا يوقف العمل',
            subtitle: 'للشنطة: شاحن إن لزم + تهوية + عدم تدفئة الجهاز. لا يمنع hardware/battery/thermal/force.',
        });
        safety.add(safetyRow);

        const attribution = new Adw.ActionRow({
            title: 'صنعها المعلم رشدان',
            subtitle: 'بإشرافك أنت؛ التواصل: https://t.me/almoaledrashdan_bot?start=feedback\nالقناة: https://t.me/mostafaYasserDev',
        });
        safety.add(attribution);
    }
}
