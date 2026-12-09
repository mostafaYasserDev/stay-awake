'use strict';

import Clutter from 'gi://Clutter';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {QuickToggle, SystemIndicator} from 'resource:///org/gnome/shell/ui/quickSettings.js';
import {tr, currentLanguage, fontFamily, fontSize, iconChoice} from './i18n.js';

const UUID = 'stay-awake@mostafayasserdev';
const SETTINGS_SCHEMA = 'org.gnome.shell.extensions.stay-awake';
const POWER_SCHEMA = 'org.gnome.settings-daemon.plugins.power';
const DISPLAY_BUS = 'org.gnome.Mutter.DisplayConfig';
const DISPLAY_PATH = '/org/gnome/Mutter/DisplayConfig';
const DISPLAY_IFACE = 'org.gnome.Mutter.DisplayConfig';
const POWER_BUS = 'org.gnome.SettingsDaemon.Power';
const POWER_PATH = '/org/gnome/SettingsDaemon/Power';
const KEYBOARD_IFACE = 'org.gnome.SettingsDaemon.Power.Keyboard';
const LOGIN1_BUS = 'org.freedesktop.login1';
const LOGIN1_PATH = '/org/freedesktop/login1';
const LOGIN1_IFACE = 'org.freedesktop.login1.Manager';
const PROPERTIES_IFACE = 'org.freedesktop.DBus.Properties';

const SCREEN_OFF = 3; // MetaPowerSave.META_POWER_SAVE_OFF
const SCREEN_ON = 0; // MetaPowerSave.META_POWER_SAVE_ON
const POWER_ALWAYS_ON_KEYS = [
    'sleep-inactive-ac-type',
    'sleep-inactive-battery-type',
];
const LID_CLOSE_KEYS = [
    'lid-close-ac-action',
    'lid-close-battery-action',
];
const ORIGINAL_VALUE = 'nothing';

const WHO = 'ابق مستيقظاً / Stay awake';
const WHY = 'Keep-running mode with selected screen policy enabled';

function errorMessage(error) {
    return error?.message ?? String(error);
}

function formatRemaining(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = value => String(value).padStart(2, '0');

    if (hours > 0)
        return `${hours}:${pad(minutes)}:${pad(seconds)}`;

    return `${minutes}:${pad(seconds)}`;
}

function normalizeScreenMode(value) {
    if (value === 'screen-auto' || value === 'screen-off' || value === 'screen-on' || value === 'unchanged')
        return value;

    return 'screen-auto';
}

function logError(context, error) {
    console.error(`[${UUID}] ${context}: ${errorMessage(error)}`, error?.stack ?? '');
}

function recoveryDirectory() {
    return GLib.build_filenamev([GLib.get_user_cache_dir(), 'stay-awake']);
}

function recoveryPath() {
    return GLib.build_filenamev([recoveryDirectory(), 'recovery.json']);
}

function writeRecovery(snapshot) {
    try {
        GLib.mkdir_with_parents(recoveryDirectory(), 0o700);
        GLib.file_set_contents(recoveryPath(), JSON.stringify(snapshot, null, 2));
    } catch (error) {
        logError('Cannot write recovery snapshot', error);
    }
}

function readRecovery() {
    try {
        const [ok, contents] = GLib.file_get_contents(recoveryPath());
        if (!ok)
            return null;

        const text = new TextDecoder().decode(contents);
        const snapshot = JSON.parse(text);
        if (!snapshot || typeof snapshot !== 'object')
            return null;

        return snapshot;
    } catch (_error) {
        return null;
    }
}

function clearRecovery() {
    try {
        Gio.File.new_for_path(recoveryPath()).delete(null);
    } catch (_error) {
        // Recovery file may not exist.
    }
}

function sessionCall(destination, path, iface, method, parameters = null, replyType = null) {
    return new Promise((resolve, reject) => {
        Gio.DBus.session.call(
            destination,
            path,
            iface,
            method,
            parameters,
            replyType,
            Gio.DBusCallFlags.NONE,
            -1,
            null,
            (connection, asyncResult) => {
                try {
                    resolve(connection.call_finish(asyncResult));
                } catch (error) {
                    reject(error);
                }
            });
    });
}

async function getProperty(destination, path, iface, propertyName) {
    const result = await sessionCall(
        destination,
        path,
        PROPERTIES_IFACE,
        'Get',
        new GLib.Variant('(ss)', [iface, propertyName]),
        new GLib.VariantType('(v)'));

    const [value] = result.deep_unpack();
    return value.deep_unpack();
}

async function setProperty(destination, path, iface, propertyName, value) {
    await sessionCall(
        destination,
        path,
        PROPERTIES_IFACE,
        'Set',
        new GLib.Variant('(ssv)', [iface, propertyName, value]),
        null);
}

async function getPowerSaveMode() {
    const mode = await getProperty(DISPLAY_BUS, DISPLAY_PATH, DISPLAY_IFACE, 'PowerSaveMode');
    return Number(mode);
}

async function setPowerSaveMode(mode) {
    await setProperty(
        DISPLAY_BUS,
        DISPLAY_PATH,
        DISPLAY_IFACE,
        'PowerSaveMode',
        new GLib.Variant('i', Number(mode)));
}

async function getKeyboardBrightness() {
    try {
        const brightness = await getProperty(POWER_BUS, POWER_PATH, KEYBOARD_IFACE, 'Brightness');
        const value = Number(brightness);
        return Number.isFinite(value) ? value : null;
    } catch (_error) {
        // Keyboard backlight control is optional and not available on every machine/session.
        return null;
    }
}

async function setKeyboardBrightness(brightness) {
    await setProperty(
        POWER_BUS,
        POWER_PATH,
        KEYBOARD_IFACE,
        'Brightness',
        new GLib.Variant('i', Number(brightness)));
}

async function acquireInhibitor(what) {
    return new Promise((resolve, reject) => {
        const inputFdList = new Gio.UnixFDList();

        Gio.DBus.system.call_with_unix_fd_list(
            LOGIN1_BUS,
            LOGIN1_PATH,
            LOGIN1_IFACE,
            'Inhibit',
            new GLib.Variant('(ssss)', [what, WHO, WHY, 'block']),
            new GLib.VariantType('(h)'),
            Gio.DBusCallFlags.NONE,
            -1,
            inputFdList,
            null,
            (connection, asyncResult) => {
                try {
                    const [result, outputFdList] = connection.call_with_unix_fd_list_finish(asyncResult);
                    const [fdIndex] = result.deep_unpack();
                    const fds = outputFdList.steal_fds();
                    const inhibitorFd = fds[fdIndex];

                    for (let i = 0; i < fds.length; i++) {
                        if (i !== fdIndex && fds[i] >= 0) {
                            try {
                                GLib.close(fds[i]);
                            } catch (_error) {
                                // Extra descriptors are harmless.
                            }
                        }
                    }

                    if (inhibitorFd === undefined || inhibitorFd < 0)
                        throw new Error('systemd-logind returned no inhibitor descriptor');

                    resolve(inhibitorFd);
                } catch (error) {
                    reject(error);
                }
            });
    });
}

function releaseInhibitor(fd) {
    if (fd === null || fd === undefined || fd < 0)
        return;

    try {
        GLib.close(fd);
    } catch (error) {
        logError('Cannot release inhibitor descriptor', error);
    }
}

function inhibitorWhat(settings) {
    const what = ['sleep'];

    if (normalizeScreenMode(settings.get_string('screen-mode')) === 'screen-on')
        what.push('idle');

    if (settings.get_boolean('inhibit-shutdown')) {
        what.push('shutdown');
        what.push('handle-reboot-key');
    }

    if (settings.get_boolean('inhibit-lid'))
        what.push('handle-lid-switch');

    if (settings.get_boolean('inhibit-power-keys')) {
        what.push('handle-power-key');
        what.push('handle-suspend-key');
        what.push('handle-hibernate-key');
    }

    return what.join(':');
}

async function restoreSavedState(snapshot) {
    const errors = [];
    if (!snapshot)
        return errors;

    const originalPowerSettings = snapshot.originalPowerSettings ?? {};
    const powerSettings = new Gio.Settings({schema_id: POWER_SCHEMA});
    const changedPowerKeys = Array.isArray(snapshot.changedPowerKeys)
        ? snapshot.changedPowerKeys
        : Object.keys(originalPowerSettings);

    for (const key of changedPowerKeys) {
        const originalValue = originalPowerSettings[key];
        if (typeof originalValue !== 'string')
            continue;

        try {
            powerSettings.set_string(key, originalValue);
        } catch (error) {
            errors.push(`${key}: ${errorMessage(error)}`);
        }
    }

    const savedScreenMode = snapshot.screenMode ?? (snapshot.screenOff ? 'screen-off' : 'unchanged');
    if (savedScreenMode !== 'unchanged' && typeof snapshot.powerSaveMode === 'number') {
        try {
            await setPowerSaveMode(snapshot.powerSaveMode);
        } catch (error) {
            errors.push(`PowerSaveMode: ${errorMessage(error)}`);
        }
    }

    if (snapshot.keyboardBacklightOff && typeof snapshot.keyboardBrightness === 'number') {
        try {
            await setKeyboardBrightness(snapshot.keyboardBrightness);
        } catch (error) {
            errors.push(`Keyboard.Brightness: ${errorMessage(error)}`);
        }
    }

    try {
        Gio.Settings.sync();
    } catch (_error) {
        // Best effort.
    }

    return errors;
}

class StayAwakeManager {
    constructor(settings, onStateChanged = null) {
        this._settings = settings;
        this._onStateChanged = onStateChanged;
        this._active = false;
        this._busy = false;
        this._cancelRequested = false;
        this._restoring = false;
        this._inhibitorFd = null;
        this._snapshot = null;
        this._screenModeDuringActive = 'unchanged';
        this._keyboardDimmed = false;
        this._powerSaveChangedId = null;
        this._wakeUpScreenId = null;
        this._timeoutId = null;
        this._subtitleTimerId = null;
        this._expiresAt = null;
    }

    get active() {
        return this._active;
    }

    get busy() {
        return this._busy;
    }

    get expiresAt() {
        return this._expiresAt;
    }

    _notifyStateChanged() {
        if (this._onStateChanged)
            this._onStateChanged(this._active);
    }

    _syncSubtitle() {
        this._notifyStateChanged();
    }

    _stopDurationTimer() {
        if (this._timeoutId !== null) {
            GLib.source_remove(this._timeoutId);
            this._timeoutId = null;
        }

        if (this._subtitleTimerId !== null) {
            GLib.source_remove(this._subtitleTimerId);
            this._subtitleTimerId = null;
        }

        this._expiresAt = null;
    }

    restartDuration() {
        if (this._active)
            this._startDurationTimer();
    }

    async restart() {
        if (!this._active)
            return;

        await this.disable();
        await this.enable();
    }

    _startDurationTimer() {
        this._stopDurationTimer();

        let mode = 'always';
        let durationMinutes = 30;
        try {
            mode = this._settings.get_string('mode');
            durationMinutes = this._settings.get_int('duration-minutes');
        } catch (_error) {
            // Optional on older schemas; always mode remains.
        }

        if (mode !== 'timed') {
            this._syncSubtitle();
            return;
        }

        const safeMinutes = Math.max(1, Math.min(10080, Number(durationMinutes) || 30));
        const durationSeconds = Math.round(safeMinutes * 60);
        this._expiresAt = Date.now() + durationSeconds * 1000;

        this._timeoutId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, durationSeconds, () => {
            this._timeoutId = null;
            this._expiresAt = null;
            void this.disable().catch(error => logError('Timed disable failed', error));
            return GLib.SOURCE_REMOVE;
        });

        this._subtitleTimerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 1, () => {
            this._syncSubtitle();
            return GLib.SOURCE_CONTINUE;
        });

        this._syncSubtitle();
    }

    _setState(active) {
        this._active = active;

        try {
            this._settings.set_boolean('enabled', active);
        } catch (error) {
            logError('Cannot update extension state', error);
        }

        this._notifyStateChanged();
    }

    _connectPowerSaveEvents() {
        if (this._screenModeDuringActive === 'unchanged')
            return;

        this._powerSaveChangedId = Gio.DBus.session.signal_subscribe(
            DISPLAY_BUS,
            PROPERTIES_IFACE,
            'PropertiesChanged',
            DISPLAY_PATH,
            DISPLAY_IFACE,
            Gio.DBusSignalFlags.NONE,
            () => {
                void this._reapplyScreenPolicy();
            });

        this._wakeUpScreenId = Gio.DBus.session.signal_subscribe(
            'org.gnome.ScreenSaver',
            'org.gnome.ScreenSaver',
            'WakeUpScreen',
            '/org/gnome/ScreenSaver',
            null,
            Gio.DBusSignalFlags.NONE,
            () => {
                void this._reapplyScreenPolicy();
            });
    }

    _disconnectPowerSaveEvents() {
        if (this._powerSaveChangedId !== null) {
            Gio.DBus.session.signal_unsubscribe(this._powerSaveChangedId);
            this._powerSaveChangedId = null;
        }

        if (this._wakeUpScreenId !== null) {
            Gio.DBus.session.signal_unsubscribe(this._wakeUpScreenId);
            this._wakeUpScreenId = null;
        }
    }

    async _syncKeyboardBacklightWithScreen() {
        if (!this._active || this._restoring || this._screenModeDuringActive !== 'screen-auto')
            return;

        const snapshot = this._snapshot;
        if (!snapshot?.keyboardBacklightOff || typeof snapshot.keyboardBrightness !== 'number')
            return;

        if (await getPowerSaveMode() === SCREEN_ON) {
            if (this._keyboardDimmed) {
                this._keyboardDimmed = false;
                await setKeyboardBrightness(snapshot.keyboardBrightness);
            }
        } else if (!this._keyboardDimmed) {
            this._keyboardDimmed = true;
            await setKeyboardBrightness(0);
        }
    }

    async _reapplyScreenPolicy() {
        if (!this._active || this._restoring || this._screenModeDuringActive === 'unchanged')
            return;

        if (this._screenModeDuringActive === 'screen-auto') {
            try {
                await this._syncKeyboardBacklightWithScreen();
            } catch (error) {
                logError('Cannot sync keyboard backlight with screen', error);
            }

            return;
        }

        let desiredMode;
        if (this._screenModeDuringActive === 'screen-off')
            desiredMode = SCREEN_OFF;
        else if (this._screenModeDuringActive === 'screen-on')
            desiredMode = SCREEN_ON;
        else
            return;

        try {
            if (await getPowerSaveMode() === desiredMode)
                return;

            // Disable may have restored the original output while awaiting.
            if (!this._active || this._restoring || this._screenModeDuringActive === 'unchanged')
                return;

            await setPowerSaveMode(desiredMode);
        } catch (error) {
            logError('Cannot reapply screen policy', error);
        }
    }

    async _readSnapshot() {
        const originalPowerSettings = {};
        const changedPowerKeys = [];
        const powerSettings = new Gio.Settings({schema_id: POWER_SCHEMA});
        const keysToDisable = [...POWER_ALWAYS_ON_KEYS];

        if (this._settings.get_boolean('inhibit-lid'))
            keysToDisable.push(...LID_CLOSE_KEYS);

        for (const key of keysToDisable) {
            originalPowerSettings[key] = powerSettings.get_string(key);
            changedPowerKeys.push(key);
        }

        let screenModeSetting = 'screen-auto';
        try {
            screenModeSetting = this._settings.get_string('screen-mode');
        } catch (_error) {
            // Fall back to normal screen + no sleep.
        }

        const screenMode = normalizeScreenMode(screenModeSetting);
        let keyboardBacklightOff = screenMode === 'screen-off' || screenMode === 'screen-auto';
        try {
            keyboardBacklightOff = keyboardBacklightOff && this._settings.get_boolean('keyboard-backlight-off');
        } catch (_error) {
            keyboardBacklightOff = false;
        }

        let powerSaveMode = null;
        let keyboardBrightness = null;

        if (screenMode !== 'unchanged')
            powerSaveMode = await getPowerSaveMode();

        if (keyboardBacklightOff)
            keyboardBrightness = await getKeyboardBrightness();

        return {
            version: 2,
            createdAt: new Date().toISOString(),
            originalPowerSettings,
            changedPowerKeys,
            powerSaveMode,
            keyboardBrightness,
            screenMode,
            keyboardBacklightOff: keyboardBacklightOff && keyboardBrightness !== null,
        };
    }

    async enable() {
        if (this._active || this._busy)
            return;

        this._busy = true;
        this._cancelRequested = false;
        let snapshot = null;

        try {
            snapshot = await this._readSnapshot();
            this._snapshot = snapshot;
            writeRecovery(snapshot);

            this._inhibitorFd = await acquireInhibitor(inhibitorWhat(this._settings));

            const powerSettings = new Gio.Settings({schema_id: POWER_SCHEMA});
            for (const key of snapshot.changedPowerKeys)
                powerSettings.set_string(key, ORIGINAL_VALUE);

            Gio.Settings.sync();

            this._keyboardDimmed = false;

            if (snapshot.screenMode === 'screen-auto') {
                this._screenModeDuringActive = 'screen-auto';
                await this._syncKeyboardBacklightWithScreen();
            } else if (snapshot.screenMode === 'screen-off') {
                this._screenModeDuringActive = 'screen-off';
                await setPowerSaveMode(SCREEN_OFF);

                if (snapshot.keyboardBacklightOff && snapshot.keyboardBrightness !== null)
                    await setKeyboardBrightness(0);

                this._keyboardDimmed = snapshot.keyboardBacklightOff && snapshot.keyboardBrightness !== null;
            } else if (snapshot.screenMode === 'screen-on') {
                this._screenModeDuringActive = 'screen-on';
                await setPowerSaveMode(SCREEN_ON);
            } else {
                this._screenModeDuringActive = 'unchanged';
            }

            this._connectPowerSaveEvents();
            this._setState(true);
            this._startDurationTimer();
        } catch (error) {
            logError('Cannot enable', error);
            await this._restoreAfterFailure(snapshot);
            throw error;
        } finally {
            this._busy = false;
        }

        if (snapshot && this._cancelRequested && this._active) {
            this._cancelRequested = false;
            await this.disable();
        }
    }

    async _restoreAfterFailure(snapshot) {
        try {
            const errors = await restoreSavedState(snapshot);
            if (errors.length === 0)
                clearRecovery();
        } catch (restoreError) {
            logError('Rollback failed', restoreError);
        }

        releaseInhibitor(this._inhibitorFd);
        this._inhibitorFd = null;
        this._disconnectPowerSaveEvents();
        this._stopDurationTimer();
        this._screenModeDuringActive = 'unchanged';
        this._keyboardDimmed = false;
        this._snapshot = null;
        this._setState(false);
    }

    async disable() {
        if (this._busy) {
            this._cancelRequested = true;
            return;
        }

        this._busy = true;
        this._stopDurationTimer();
        const snapshot = this._snapshot ?? readRecovery();
        let restoreOk = true;

        try {
            this._restoring = true;
            this._disconnectPowerSaveEvents();

            if (snapshot) {
                const errors = await restoreSavedState(snapshot);
                if (errors.length > 0) {
                    restoreOk = false;
                    for (const restoreError of errors)
                        console.error(`[${UUID}] Restore error: ${restoreError}`);

                    writeRecovery(snapshot);
                } else {
                    clearRecovery();
                }
            } else {
                clearRecovery();
            }
        } catch (error) {
            restoreOk = false;
            logError('Cannot disable cleanly', error);
            if (snapshot)
                writeRecovery(snapshot);
        } finally {
            this._restoring = false;
            releaseInhibitor(this._inhibitorFd);
            this._inhibitorFd = null;
            this._snapshot = null;
            this._screenModeDuringActive = 'unchanged';
            this._keyboardDimmed = false;
            this._setState(false);
            this._busy = false;
            this._cancelRequested = false;
        }

        if (!restoreOk)
            console.error(`[${UUID}] Recovery snapshot kept at ${recoveryPath()}`);
    }

    async recover() {
        const snapshot = readRecovery();
        if (!snapshot)
            return;

        try {
            this._restoring = true;
            const errors = await restoreSavedState(snapshot);
            if (errors.length === 0) {
                clearRecovery();
            } else {
                for (const restoreError of errors)
                    console.error(`[${UUID}] Recovery error: ${restoreError}`);
            }
        } catch (error) {
            logError('Recovery failed', error);
        } finally {
            this._restoring = false;
        }
    }

    async setEnabled(enabled) {
        if (enabled === this._active) {
            if (this._onStateChanged)
                this._onStateChanged(this._active);
            return;
        }

        if (this._busy) {
            if (!enabled)
                await this.disable();
            else if (this._onStateChanged)
                this._onStateChanged(this._active);

            return;
        }

        if (enabled)
            await this.enable();
        else
            await this.disable();
    }

    async toggle() {
        await this.setEnabled(!this._active);
    }

    async shutdown() {
        await this.disable();
    }
}

function cssFontFamily(value) {
    return `"${String(value).replace(/(["\\])/g, '\\$1')}"`;
}

const StayAwakeToggle = GObject.registerClass(
class StayAwakeToggle extends QuickToggle {
    _init() {
        super._init({
            title: tr('app.name', 'system'),
            iconName: 'stay-awake-1',
            toggleMode: true,
        });

        try {
            this.subtitle = tr('app.subtitle.inactive', 'system');
        } catch (_error) {
            // Subtitle is optional.
        }
    }
});

const StayAwakeIndicator = GObject.registerClass(
class StayAwakeIndicator extends SystemIndicator {
    _init(iconDirectory = '') {
        super._init();

        this._iconDirectory = iconDirectory;

        this._indicator = this._addIndicator();
        this._indicator.icon_name = 'stay-awake-1';
        this._indicator.visible = true;

        this._toggle = new StayAwakeToggle();
        this.quickSettingsItems.push(this._toggle);
    }

    sync(active, subtitle = null, panelIconVisible = true) {
        this._toggle.set_checked(active);
        this._indicator.visible = panelIconVisible;

        if (subtitle !== null)
            this._toggle.subtitle = subtitle;
    }

    applyTheme(settings = null) {
        const language = currentLanguage(settings);
        const direction = language === 'ar' ? Clutter.TextDirection.RTL : Clutter.TextDirection.LTR;
        const title = tr('app.name', language);

        this._toggle.title = title;
        this._toggle.set_text_direction(direction);
        this._toggle._title?.set_text_direction(direction);
        this._toggle._subtitle?.set_text_direction(direction);
        this._toggle._title?.set_x_align(Clutter.ActorAlign.START);
        this._toggle._subtitle?.set_x_align(Clutter.ActorAlign.START);

        let style = `font-size: ${fontSize(settings)}px;`;
        const family = fontFamily(settings);
        if (family !== 'system')
            style += ` font-family: ${cssFontFamily(family)};`;

        this._toggle.style = style;
        if (this._toggle._title)
            this._toggle._title.style = style;
        if (this._toggle._subtitle)
            this._toggle._subtitle.style = style;

        const choice = iconChoice(settings);
        let customIconSet = false;

        if (this._iconDirectory) {
            const iconPath = GLib.build_filenamev([this._iconDirectory, `${choice}.svg`]);
            const iconFile = Gio.File.new_for_path(iconPath);

            if (iconFile.query_exists(null)) {
                const icon = Gio.FileIcon.new(iconFile);
                this._toggle.gicon = icon;
                this._toggle.iconName = choice;
                this._indicator.gicon = icon;
                this._indicator.icon_name = choice;
                customIconSet = true;
            }
        }

        if (!customIconSet) {
            this._toggle.gicon = null;
            this._toggle.iconName = choice;
            this._indicator.gicon = null;
            this._indicator.icon_name = choice;
        }
    }

    destroy() {
        super.destroy();
    }
});

export default class StayAwakeExtension extends Extension {
    _sync(active) {
        if (!this._indicator)
            return;

        const settings = this._settings;
        const screenMode = settings?.get_string('screen-mode') ?? 'screen-auto';
        let screenText = tr('app.subtitle.unchanged', settings);

        if (screenMode === 'screen-auto')
            screenText = tr('app.subtitle.screen-auto', settings);
        else if (screenMode === 'screen-off')
            screenText = tr('app.subtitle.screen-off', settings);
        else if (screenMode === 'screen-on')
            screenText = tr('app.subtitle.screen-on', settings);

        let subtitle;
        if (active) {
            subtitle = screenText;

            if (settings?.get_string('mode') === 'timed' && this._manager?.expiresAt) {
                const remaining = Math.max(0, this._manager.expiresAt - Date.now());
                subtitle = `${tr('app.subtitle.remaining', settings)} ${formatRemaining(remaining)} · ${screenText}`;
            }
        } else {
            const mode = settings?.get_string('mode') ?? 'always';
            const minutes = settings?.get_int('duration-minutes') ?? 30;
            subtitle = mode === 'timed'
                ? `${tr('app.subtitle.timed', settings)} ${minutes} · ${screenText}`
                : `${tr('app.subtitle.always', settings)} · ${screenText}`;
        }

        const panelIconVisible = settings?.get_boolean('show-panel-icon') ?? true;
        this._indicator.sync(active, subtitle, panelIconVisible);
        this._indicator.applyTheme(settings);
    }

    async enable() {
        this._settings = this.getSettings();

        let extensionPath = '';
        try {
            extensionPath = this.dir?.get_path?.() ?? this.path ?? '';
        } catch (_error) {
            extensionPath = this.path ?? '';
        }

        const iconDirectory = extensionPath ? GLib.build_filenamev([extensionPath, 'icons']) : '';
        this._indicator = new StayAwakeIndicator(iconDirectory);
        Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);

        this._manager = new StayAwakeManager(this._settings, active => {
            this._sync(active);
        });

        this._toggleClickedId = this._indicator._toggle.connect('clicked', () => {
            void this._manager.toggle().catch(error => logError('Toggle failed', error));
        });

        this._settingsChangedId = this._settings.connect('changed::enabled', () => {
            if (this._manager.busy)
                return;

            void this._manager.setEnabled(this._settings.get_boolean('enabled'))
                .catch(error => logError('Settings change failed', error));
        });

        this._additionalSettingChangedIds = [];
        for (const key of [
            'show-panel-icon',
            'language',
            'font-family',
            'font-size',
            'icon-choice',
            'mode',
            'duration-minutes',
            'screen-mode',
            'inhibit-shutdown',
            'inhibit-lid',
            'inhibit-power-keys',
            'keyboard-backlight-off',
        ]) {
            this._additionalSettingChangedIds.push(this._settings.connect(`changed::${key}`, () => {
                this._sync(this._manager?.active ?? false);

                if (!this._manager?.active)
                    return;

                if (key === 'mode') {
                    this._manager.restartDuration();
                } else if (key === 'duration-minutes' && this._settings.get_string('mode') === 'timed') {
                    this._manager.restartDuration();
                } else if (
                    key === 'screen-mode' ||
                    key === 'inhibit-shutdown' ||
                    key === 'inhibit-lid' ||
                    key === 'inhibit-power-keys' ||
                    key === 'keyboard-backlight-off'
                ) {
                    void this._manager.restart().catch(error => logError('Restart failed', error));
                }
            }));
        }

        await this._manager.recover();

        if (this._settings.get_boolean('enabled'))
            await this._manager.setEnabled(true);
        else
            this._sync(false);
    }

    async disable() {
        if (this._settingsChangedId !== null && this._settingsChangedId !== undefined && this._settings) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }

        if (this._additionalSettingChangedIds && this._settings) {
            for (const id of this._additionalSettingChangedIds)
                this._settings.disconnect(id);

            this._additionalSettingChangedIds = [];
        }

        if (this._toggleClickedId !== null && this._toggleClickedId !== undefined && this._indicator) {
            this._indicator._toggle.disconnect(this._toggleClickedId);
            this._toggleClickedId = null;
        }

        if (this._manager)
            await this._manager.disable();

        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }

        this._manager = null;
        this._settings = null;
    }
}
