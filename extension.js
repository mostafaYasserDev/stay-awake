'use strict';

import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import {QuickToggle, SystemIndicator} from 'resource:///org/gnome/shell/ui/quickSettings.js';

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
const WHY = 'Screen-off keep-running mode enabled';

function errorMessage(error) {
    return error?.message ?? String(error);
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

    if (snapshot.screenOff && typeof snapshot.powerSaveMode === 'number') {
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
        this._screenOffDuringActive = false;
        this._powerSaveChangedId = null;
        this._wakeUpScreenId = null;
    }

    get active() {
        return this._active;
    }

    get busy() {
        return this._busy;
    }

    _setState(active) {
        this._active = active;

        try {
            this._settings.set_boolean('enabled', active);
        } catch (error) {
            logError('Cannot update extension state', error);
        }

        if (this._onStateChanged)
            this._onStateChanged(active);
    }

    _connectPowerSaveEvents() {
        if (!this._screenOffDuringActive)
            return;

        this._powerSaveChangedId = Gio.DBus.session.signal_subscribe(
            DISPLAY_BUS,
            PROPERTIES_IFACE,
            'PropertiesChanged',
            DISPLAY_PATH,
            DISPLAY_IFACE,
            Gio.DBusSignalFlags.NONE,
            () => {
                void this._reapplyScreenOff();
            });

        this._wakeUpScreenId = Gio.DBus.session.signal_subscribe(
            'org.gnome.ScreenSaver',
            'org.gnome.ScreenSaver',
            'WakeUpScreen',
            '/org/gnome/ScreenSaver',
            null,
            Gio.DBusSignalFlags.NONE,
            () => {
                void this._reapplyScreenOff();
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

    async _reapplyScreenOff() {
        if (!this._active || this._restoring || !this._screenOffDuringActive)
            return;

        try {
            if (await getPowerSaveMode() === SCREEN_OFF)
                return;

            // Disable may have restored the original output while awaiting.
            if (!this._active || this._restoring || !this._screenOffDuringActive)
                return;

            await setPowerSaveMode(SCREEN_OFF);
        } catch (error) {
            logError('Cannot reapply screen-off', error);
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

        const screenOff = this._settings.get_boolean('screen-off');
        const keyboardBacklightOff = this._settings.get_boolean('keyboard-backlight-off');
        let powerSaveMode = null;
        let keyboardBrightness = null;

        if (screenOff)
            powerSaveMode = await getPowerSaveMode();

        if (keyboardBacklightOff)
            keyboardBrightness = await getKeyboardBrightness();

        return {
            version: 1,
            createdAt: new Date().toISOString(),
            originalPowerSettings,
            changedPowerKeys,
            powerSaveMode,
            keyboardBrightness,
            screenOff,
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

            if (snapshot.screenOff) {
                this._screenOffDuringActive = true;
                await setPowerSaveMode(SCREEN_OFF);
            }

            if (snapshot.keyboardBacklightOff && snapshot.keyboardBrightness !== null)
                await setKeyboardBrightness(0);

            this._connectPowerSaveEvents();
            this._setState(true);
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
        this._screenOffDuringActive = false;
        this._snapshot = null;
        this._setState(false);
    }

    async disable() {
        if (this._busy) {
            this._cancelRequested = true;
            return;
        }

        this._busy = true;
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
            this._screenOffDuringActive = false;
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

const StayAwakeToggle = GObject.registerClass(
class StayAwakeToggle extends QuickToggle {
    _init() {
        super._init({
            title: 'ابق مستيقظاً',
            iconName: 'display-brightness-symbolic',
            toggleMode: true,
        });

        try {
            this.subtitle = 'الشاشة مطفية · العمل يظل شغال';
        } catch (_error) {
            // Subtitle is optional on older GNOME Shell versions.
        }
    }
});

const StayAwakeIndicator = GObject.registerClass(
class StayAwakeIndicator extends SystemIndicator {
    _init() {
        super._init();

        this._indicator = this._addIndicator();
        this._indicator.icon_name = 'display-brightness-symbolic';
        this._indicator.visible = false;

        this._toggle = new StayAwakeToggle();
        this.quickSettingsItems.push(this._toggle);
    }

    sync(active) {
        this._toggle.set_checked(active);
        this._indicator.visible = active;
    }

    destroy() {
        for (const item of this.quickSettingsItems)
            item.destroy();

        this.quickSettingsItems.length = 0;
        super.destroy();
    }
});

export default class StayAwakeExtension extends Extension {
    async enable() {
        this._settings = this.getSettings();
        this._indicator = new StayAwakeIndicator();
        Main.panel.statusArea.quickSettings.addExternalIndicator(this._indicator);

        this._manager = new StayAwakeManager(this._settings, active => {
            if (this._indicator)
                this._indicator.sync(active);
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

        await this._manager.recover();

        if (this._settings.get_boolean('enabled'))
            await this._manager.setEnabled(true);
        else
            this._indicator.sync(false);
    }

    async disable() {
        if (this._settingsChangedId !== null && this._settingsChangedId !== undefined && this._settings) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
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
