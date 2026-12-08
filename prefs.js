'use strict';

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

function addSwitch(group, settings, key, title, subtitle) {
    const row = new Adw.SwitchRow({
        title,
        subtitle,
    });

    settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
    group.add(row);
}

export default class StayAwakePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        const page = new Adw.PreferencesPage({
            title: 'ابق مستيقظاً',
            iconName: 'display-brightness-symbolic',
        });
        window.add(page);

        const behavior = new Adw.PreferencesGroup({
            title: 'السلوك',
            description: 'إطفاء الشاشة ومنع النوم، مع استرجاع الإعدادات عند الإلغاء.',
        });
        page.add(behavior);

        addSwitch(
            behavior,
            settings,
            'screen-off',
            'إطفاء الشاشة',
            'ضبط شاشة Mutter على الإطفاء وإبقائها مطفية أثناء التفعيل.');
        addSwitch(
            behavior,
            settings,
            'keyboard-backlight-off',
            'إطفاء إضاءة لوحة المفاتيح',
            'حفظ السطوع الحالي، ضبطه صفرًا، واسترجاعه عند الإلغاء.');
        addSwitch(
            behavior,
            settings,
            'inhibit-shutdown',
            'منع الإغلاق وإعادة التشغيل',
            'منع طلبات الإغلاق/إعادة التشغيل العادية؛ لا يمنع `force`, انتهاء البطارية، أو الحماية الحرارية.');
        addSwitch(
            behavior,
            settings,
            'inhibit-lid',
            'منع تأثير غلق الغطاء',
            'منع `suspend/shutdown` عند غلق الغطاء واسترجاع الإعدادات الأصلية.');
        addSwitch(
            behavior,
            settings,
            'inhibit-power-keys',
            'منع أزرار الطاقة والنوم',
            'منع `power`, `suspend`, و`hibernate`.');

        const about = new Adw.PreferencesGroup({title: 'عن الميزة'});
        page.add(about);

        const attribution = new Adw.ActionRow({
            title: 'صنعها المعلم رشدان',
            subtitle: 'بإشرافك أنت؛ التواصل: https://t.me/almoaledrashdan_bot?start=feedback\nالقناة: https://t.me/mostafaYasserDev',
        });
        about.add(attribution);
    }
}
