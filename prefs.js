'use strict';

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';
import {
    tr,
    currentLanguage,
    fontFamily,
    fontSize,
    iconChoice,
    FONT_FAMILIES,
    ICON_CHOICES,
} from './i18n.js';

function cssFontFamily(value) {
    return `"${String(value).replace(/(["\\])/g, '\\$1')}"`;
}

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

    const changedId = row.connect('notify::selected', () => {
        const option = options[row.selected];
        if (option)
            settings.set_string(key, option.value);
    });

    const settingsChangedId = settings.connect(`changed::${key}`, syncFromSettings);

    row.connect('destroy', () => {
        row.disconnect(changedId);
        settings.disconnect(settingsChangedId);
    });

    group.add(row);
    return row;
}

function addSpin(group, settings, key, title, subtitle, lower, upper, stepIncrement = 1) {
    const spin = new Adw.SpinRow({
        title,
        subtitle,
        adjustment: new Gtk.Adjustment({
            lower,
            upper,
            stepIncrement,
            pageIncrement: stepIncrement * 10,
            value: settings.get_int(key),
        }),
        numeric: true,
    });

    settings.bind(key, spin, 'value', Gio.SettingsBindFlags.DEFAULT);
    group.add(spin);
    return spin;
}

function addIconChooser(group, settings, title, subtitle, iconDirectory) {
    const row = new Adw.ActionRow({title, subtitle});
    const box = new Gtk.Box({
        orientation: Gtk.Orientation.HORIZONTAL,
        spacing: 6,
        halign: Gtk.Align.CENTER,
    });

    let firstButton = null;
    for (const choice of ICON_CHOICES) {
        const button = new Gtk.ToggleButton();
        const image = Gtk.Image.new_from_file(GLibIconPath(iconDirectory, `${choice}.svg`));
        image.set_size_request(32, 32);
        button.set_child(image);
        button.set_tooltip_text(tr(`icon.choice.${ICON_CHOICES.indexOf(choice) + 1}`, settings));
        button.active = iconChoice(settings) === choice;

        if (firstButton)
            button.set_group(firstButton);
        else
            firstButton = button;

        button.connect('toggled', () => {
            if (button.active)
                settings.set_string('icon-choice', choice);
        });

        box.append(button);
    }

    row.add_suffix(box);
    row.activatable = false;
    group.add(row);
    return row;
}

function GLibIconPath(directory, name) {
    // Keep path construction simple and portable on Linux; GTK accepts `/`.
    if (!directory)
        return name;

    return directory.endsWith('/') ? `${directory}${name}` : `${directory}/${name}`;
}

function instructionRow(group, title) {
    const row = new Adw.ActionRow({title});
    row.activatable = false;
    group.add(row);
    return row;
}

function renderPage(settings, iconDirectory) {
    const language = currentLanguage(settings);
    const t = key => tr(key, language);

    const page = new Adw.PreferencesPage({
        title: t('prefs.title'),
        iconName: 'stay-awake-1',
    });

    const panel = new Adw.PreferencesGroup({
        title: t('panel.title'),
        description: t('panel.desc'),
    });
    page.add(panel);

    addSwitch(
        panel,
        settings,
        'show-panel-icon',
        t('panel.show_icon'),
        t('panel.show_icon.desc'));

    addCombo(
        panel,
        settings,
        'language',
        t('panel.language'),
        t('panel.language.desc'),
        [
            {value: 'system', label: t('panel.language.system')},
            {value: 'ar', label: t('panel.language.ar')},
            {value: 'en', label: t('panel.language.en')},
        ]);

    const font = new Adw.PreferencesGroup({
        title: t('font.title'),
        description: t('font.desc'),
    });
    page.add(font);

    const fontValue = fontFamily(settings);
    const fontOptions = [
        {value: 'system', label: t('font.family.system')},
        {value: 'IBM Plex Sans Arabic', label: t('font.family.ibm')},
        {value: 'Noto Sans Arabic', label: t('font.family.noto')},
        {value: 'Noto Naskh Arabic', label: t('font.family.naskh')},
        {value: 'Cairo', label: t('font.family.cairo')},
        {value: 'Amiri', label: t('font.family.amiri')},
    ];

    // Keep schema and code lists in sync.
    for (const family of FONT_FAMILIES) {
        if (!fontOptions.some(option => option.value === family))
            fontOptions.push({value: family, label: family});
    }

    if (!fontOptions.some(option => option.value === fontValue))
        fontOptions.push({value: fontValue, label: fontValue});

    addCombo(
        font,
        settings,
        'font-family',
        t('font.family'),
        t('font.size.desc'),
        fontOptions);

    addSpin(
        font,
        settings,
        'font-size',
        t('font.size'),
        t('font.size.desc'),
        9,
        24);

    const instructionsForFont = new Adw.ActionRow({
        title: t('font.install'),
    });
    instructionsForFont.activatable = false;
    font.add(instructionsForFont);

    const icon = new Adw.PreferencesGroup({
        title: t('icon.title'),
        description: t('icon.desc'),
    });
    page.add(icon);
    addIconChooser(icon, settings, t('icon.choice'), t('icon.preview'), iconDirectory);

    const duration = new Adw.PreferencesGroup({
        title: t('duration.title'),
        description: t('duration.desc'),
    });
    page.add(duration);

    addCombo(
        duration,
        settings,
        'mode',
        t('duration.mode'),
        '',
        [
            {value: 'always', label: t('duration.always')},
            {value: 'timed', label: t('duration.timed')},
        ]);

    addSpin(
        duration,
        settings,
        'duration-minutes',
        t('duration.minutes'),
        t('duration.minutes.desc'),
        1,
        10080);

    const quick = new Adw.PreferencesGroup({
        title: t('duration.quick'),
        description: t('duration.quick.desc'),
    });
    page.add(quick);

    const presets = [
        {label: t('duration.disable'), mode: 'always', minutes: null},
        {label: t('duration.3h'), mode: 'timed', minutes: 180},
        {label: t('duration.6h'), mode: 'timed', minutes: 360},
        {label: t('duration.9h'), mode: 'timed', minutes: 540},
        {label: t('duration.12h'), mode: 'timed', minutes: 720},
    ];

    const presetRow = new Adw.ActionRow({
        title: t('duration.quick'),
        subtitle: t('duration.quick.desc'),
    });
    presetRow.activatable = false;

    const presetBox = new Gtk.Box({
        orientation: Gtk.Orientation.HORIZONTAL,
        spacing: 6,
        halign: Gtk.Align.CENTER,
    });

    for (const preset of presets) {
        const button = new Gtk.Button({label: preset.label});
        button.connect('clicked', () => {
            settings.set_string('mode', preset.mode);
            if (preset.minutes !== null)
                settings.set_int('duration-minutes', preset.minutes);
        });
        presetBox.append(button);
    }

    presetRow.add_suffix(presetBox);
    quick.add(presetRow);

    const screen = new Adw.PreferencesGroup({
        title: t('screen.title'),
        description: t('screen.desc'),
    });
    page.add(screen);

    addCombo(
        screen,
        settings,
        'screen-mode',
        t('screen.mode'),
        '',
        [
            {value: 'screen-auto', label: t('screen.auto')},
            {value: 'screen-off', label: t('screen.off')},
            {value: 'screen-on', label: t('screen.on')},
            {value: 'unchanged', label: t('screen.unchanged')},
        ]);

    instructionRow(screen, t('screen.auto.desc'));
    instructionRow(screen, t('screen.off.desc'));
    instructionRow(screen, t('screen.on.desc'));
    instructionRow(screen, t('screen.unchanged.desc'));

    addSwitch(
        screen,
        settings,
        'keyboard-backlight-off',
        t('screen.keyboard'),
        t('screen.keyboard.desc'));

    const power = new Adw.PreferencesGroup({title: t('power.title')});
    page.add(power);

    addSwitch(power, settings, 'inhibit-shutdown', t('power.inhibit-shutdown'), t('power.inhibit-shutdown.desc'));
    addSwitch(power, settings, 'inhibit-lid', t('power.inhibit-lid'), t('power.inhibit-lid.desc'));
    addSwitch(power, settings, 'inhibit-power-keys', t('power.inhibit-power-keys'), t('power.inhibit-power-keys.desc'));

    const instructions = new Adw.PreferencesGroup({title: t('instructions.title')});
    page.add(instructions);

    for (const key of [
        'instructions.enable',
        'instructions.screen-auto',
        'instructions.screen-off',
        'instructions.screen-on',
        'instructions.timed',
        'instructions.lock',
        'instructions.bag',
        'instructions.cancel',
        'instructions.restore',
        'instructions.remote',
        'instructions.safety',
    ])
        instructionRow(instructions, t(key));

    const safety = new Adw.PreferencesGroup({title: t('safety.title')});
    page.add(safety);

    instructionRow(safety, t('safety.body'));

    const attribution = new Adw.ActionRow({
        title: t('attribution.title'),
        subtitle: t('attribution.body'),
    });
    attribution.activatable = false;
    safety.add(attribution);

    return page;
}

export default class StayAwakePreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        let extensionPath = '';
        try {
            extensionPath = this.dir?.get_path?.() ?? this.path ?? '';
        } catch (_error) {
            extensionPath = this.path ?? '';
        }

        const iconDirectory = extensionPath ? `${extensionPath}/icons` : '';

        let currentPage = null;
        let disposed = false;

        const applyDirectionAndFont = () => {
            if (disposed)
                return;

            const language = currentLanguage(settings);
            window.set_direction(language === 'ar' ? Gtk.TextDirection.RTL : Gtk.TextDirection.LTR);

            let style = `font-size: ${fontSize(settings)}px;`;
            const family = fontFamily(settings);
            if (family !== 'system')
                style += ` font-family: ${cssFontFamily(family)};`;

            window.style = style;
        };

        const rebuild = () => {
            if (disposed)
                return;

            if (currentPage) {
                window.remove(currentPage);
                currentPage.destroy();
                currentPage = null;
            }

            currentPage = renderPage(settings, iconDirectory);
            window.add(currentPage);
            applyDirectionAndFont();
        };

        const rebuildId = settings.connect('changed::language', rebuild);
        const directionIds = [];
        for (const key of ['font-family', 'font-size', 'language'])
            directionIds.push(settings.connect(`changed::${key}`, applyDirectionAndFont));

        window.connect('destroy', () => {
            disposed = true;
            settings.disconnect(rebuildId);
            for (const id of directionIds)
                settings.disconnect(id);
        });

        rebuild();
    }
}
