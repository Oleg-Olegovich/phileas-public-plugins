//=============================================================================
// Phileas_SaveManager.js
//=============================================================================
// [Update History]
// 2025.December.1 Ver1.0.0 First Release
// 2026.February.14 Ver1.1.0 Added save&load to file
// 2026.December.13 Ver1.1.1 Validate saved game objects before restoring the game
// 2026.December.14 Ver1.1.2 Preserve the save slot and running game when a Global Data write fails
// 2026.December.14 Ver1.1.3 Capture numbered and named saves at the same time as Global Data
// 2026.December.17 Ver1.1.4 Queue numbered plugin saves with stock saves to keep the catalog consistent when a write fails
// 2026.December.20 Ver1.1.5 Reject unsafe saves during pending input and prevent saving or loading from battle
// 2026.December.22 Ver1.1.6 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.1.6 Extends save control
 * @author Phileas
 *
 * @command enableAutosave
 * @text Enable Autosave
 *
 * @command disableAutosave
 * @text Disable Autosave
 *
 * @command restoreDefaultSettings
 * @text Restore Default Settings
 *
 * @command restoreDefaultAutosaveState
 * @text Restore Default Autosave State
 *
 * @command save
 * @text Save The Game To A File
 * @arg file
 * @text File (without extension)
 * @default file0
 * @desc file0 is an auto-save file.
 *
 * @command load
 * @text Load The Game From A File
 * @arg file
 * @text File (without extension)
 * @default file0
 * @desc file0 is an auto-save file.
 *
 * 
 * @help
 * 
 * This plugin extends save control.
 * You can use plugin commands or scripts.
 * Saving and loading are unavailable during battle. During dialogue, saving
 * requires Open Menu Plus to preserve the message and any pending choice.
 * 
 * The plugin settings are saved to a save file
 * and restored when the game is loaded from this file.
 * 
 * I will gradually add new functionality.
 * You can write to me if your project
 * needs a feature that hasn't been implemented yet.
 * 
 * 
 * Command:
 *     Enable Autosave
 * Script:
 *     $gameSystem.enableAutosave();
 * Description:
 *     Enables autosave.
 * 
 * Command:
 *     Disable Autosave
 * Script:
 *     $gameSystem.disableAutosave();
 * Description:
 *     Disables autosave.
 * 
 * Command:
 *     Restore default settings
 * Script:
 *     $gameSystem.restoreDefaultSettings();
 * Description:
 *     All plugin settings are restored
 *     to their default values.
 * 
 * Command:
 *     Restore Default Autosave State
 * Script:
 *     $gameSystem.restoreDefaultAutosaveState();
 * Description:
 *     The autosave state is restored to
 *     the value specified in the Database.
 * 
 * Command:
 *     Save The Game To A File
 * Script:
 *     $gameSystem.saveGame(file);
 * Arguments:
 *     file - string, the filename without extension.
 *            Example: file0
 * Description:
 *     The game is saved to the specified file.
 *     file0 is an auto-save file.
 * 
 * Command:
 *     Load The Game From A File
 * Script:
 *     $gameSystem.loadGame(file);
 * Arguments:
 *     file - string, the filename without extension.
 *            Example: file0
 * Description:
 *     The game is loaded from the specified file.
 *     file0 is an auto-save file.
 * 
 *-----------------------------------------------------------------------------
 * 
 * You can always write to the author if you need other features or even plugins.
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
 *
 * If you find this plugin useful, please consider supporting Phileas on Boosty.
 * https://boosty.to/phileas
 *
 * English plugin catalog on GitHub
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/docs/eng.md
 *
 * [License]
 * Released under the MIT License. You may use, modify, and distribute
 * this plugin in commercial and non-commercial projects.
 * When distributing a copy or a substantial portion of the plugin, retain
 * the copyright notice and the license text.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * If you use this plugin in a game, please mention Phileas in the credits.
 */
 
/*:ru
 * @target MZ
 * @plugindesc v1.1.6 Расширяет управление сохранениями
 * @author Phileas
 *
 * @command enableAutosave
 * @text Включить автосохранение
 *
 * @command disableAutosave
 * @text Отключить автосохранение
 *
 * @command restoreDefaultSettings
 * @text Восстановить настройки по умолчанию
 *
 * @command restoreDefaultAutosaveState
 * @text Восстановить состояние автосохранения по умолчанию
 *
 * @command save
 * @text Сохранить игру в файл
 * @arg file
 * @text Файл (без расширения)
 * @default file0
 * @desc file0 - файл автосохранения
 *
 * @command load
 * @text Загрузить игру из файла
 * @arg file
 * @text Файл (без расширения)
 * @default file0
 * @desc file0 - файл автосохранения
 * 
 * 
 * @help
 * 
 * Плагин расширяет управление сохранениями.
 * Вы можете использовать команды плагина или скрипты.
 * Во время боя сохранение и загрузка недоступны. Для сохранения во время
 * диалога требуется Open Menu Plus, который восстанавливает сообщение и выбор.
 * 
 * Настройки плагина сохраняются в файл сохранения
 * и восстанавливаются при загрузке игры из этого файла.
 * 
 * Я буду постепенно добавлять новый функционал.
 * Вы можете написать мне, если для вашего проекта
 * потребуется фича, которая ещё не реализована.
 * 
 * 
 * Команда:
 *     Включить автосохранение
 * Скрипт:
 *     $gameSystem.enableAutosave();
 * Описание:
 *     Включает автосохранение.
 * 
 * Команда:
 *     Отключить автосохранение
 * Скрипт:
 *     $gameSystem.disableAutosave();
 * Описание:
 *     Отключает автосохранение.
 * 
 * Команда:
 *     Восстановить настройки по умолчанию
 * Скрипт:
 *     $gameSystem.restoreDefaultSettings();
 * Описание:
 *     Все настройки плагина восстанавливаются
 *     до значений по умолчанию.
 * 
 * Команда:
 *     Восстановить состояние автосохранения по умолчанию
 * Скрипт:
 *     $gameSystem.restoreDefaultAutosaveState();
 * Описание:
 *     Состояние автосохранения восстанавливается до
 *     значения, которое указано в Базе Данных.
 * 
 * Команда:
 *     Сохранить игру в файл
 * Скрипт:
 *     $gameSystem.saveGame(file);
 * Аргументы:
 *     file - строка, название файла без расширения.
 *            Пример: file0
 * Описание:
 *     Игра сохраняется в указанный файл.
 *     file0 - файл автосохранения.
 * 
 * Команда:
 *     Загрузить игру из файла
 * Скрипт:
 *     $gameSystem.loadGame(file);
 * Аргументы:
 *     file - строка, название файла без расширения.
 *            Пример: file0
 * Описание:
 *     Игра загружается из указанного файла.
 *     file0 - файл автосохранения.
 * 
 *-----------------------------------------------------------------------------
 *
 * Вы всегда можете написать автору, если вам нужны другие функции или даже плагины.
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
 *
 * Если плагин вам пригодился, пожалуйста, рассмотрите возможность
 * поддержать работу Phileas на Boosty.
 * https://boosty.to/phileas
 *
 * Русскоязычный каталог плагинов на GitHub
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/docs/rus.md
 *
 * [License]
 * Плагин распространяется по лицензии MIT. Его можно использовать
 * в коммерческих и некоммерческих проектах, изменять и распространять.
 * При распространении копии плагина или его существенной части
 * сохраняйте уведомление об авторских правах и текст лицензии.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * Если вы используете плагин в игре, пожалуйста, укажите Phileas в титрах.
 */

 "use strict";

 (function() {

//-----------------------------------------------------------------------------
// MY CODE

//-----------------------------------------------------------------------------
// Data

    let $defaultSettings = null;
    let $settings = null;
    if (DataManager.phileasCatalogWrite === undefined) {
        DataManager.phileasCatalogWrite = null;
        const saveObject = StorageManager.saveObject;
        StorageManager.saveObject = function(name, object) {
            const pending = saveObject.call(this, name, object);
            if (name === "global") {
                DataManager.phileasCatalogWrite = pending;
                pending.catch(error => console.error("Could not write the save catalog:", error));
            }
            return pending;
        };
    }

    const waiting = new WeakSet();

    if (!DataManager.phileasQueueSaveOperation) {
        let queue = Promise.resolve();
        DataManager.phileasQueueSaveOperation = function(operation) {
            const files = globalThis.Phileas_FileManager;
            if (files?.queueSaveOperation) return files.queueSaveOperation(operation);
            const pending = queue.then(operation);
            queue = pending.catch(() => {});
            return pending;
        };
    }

    // This plugin also runs without File Manager.
    DataManager.phileasWriteNumberedSlot ??= async function(savefileId, write) {
        const globalInfo = this._globalInfo;
        if (!Array.isArray(globalInfo)) {
            throw new Error("Wait for the game to finish starting before writing a save.");
        }

        const saveName = this.makeSavename(savefileId);
        const previousInfo = globalInfo.slice();
        const previousZip = StorageManager.isLocalMode() && !StorageManager.localFileExists(saveName)
            ? null
            : await StorageManager.loadZip(saveName);
        try {
            return await write(saveName, globalInfo);
        } catch (error) {
            if (Object.prototype.hasOwnProperty.call(previousInfo, savefileId)) {
                globalInfo[savefileId] = previousInfo[savefileId];
            } else {
                delete globalInfo[savefileId];
            }
            globalInfo.length = previousInfo.length;

            const restoreSave = () => previousZip == null
                ? StorageManager.remove(saveName)
                : StorageManager.saveZip(saveName, previousZip);
            for (const restore of [restoreSave, () => StorageManager.saveObject("global", previousInfo)]) {
                try {
                    await restore();
                } catch (restoreError) {
                    console.error("Could not roll back the save:", restoreError);
                }
            }
            throw error;
        }
    };

    if (!DataManager.phileasQueuesNumberedSaves) {
        DataManager.phileasQueuesNumberedSaves = true;
        const saveGame = DataManager.saveGame;
        DataManager.saveGame = function(savefileId, beforeSave) {
            if (globalThis.Phileas_FileManager?.queueSaveOperation || globalThis.GlobalDataManager?.saveSlot) {
                return saveGame.call(this, savefileId, beforeSave);
            }

            const system = $gameSystem;
            return this.phileasQueueSaveOperation(() => {
                if (system !== $gameSystem) throw new Error("The active game changed before the slot could be saved.");
                return this.phileasWriteNumberedSlot(savefileId, async () => {
                    if (system !== $gameSystem) throw new Error("The active game changed before the slot could be saved.");
                    beforeSave?.();
                    this.phileasCatalogWrite = null;
                    const result = await saveGame.call(this, savefileId);
                    await this.phileasCatalogWrite;
                    return result;
                });
            });
        };
    }

    function assertSaveName(name) {
        if (typeof name !== "string" || !name || /[.\s]$|[<>:"/\\|?*\x00-\x1f]/.test(name)
            || /^(?:global|config|phileas_global|seenMsgCash)$/i.test(name)
            || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
            || /^file(?:0|[1-9]\d*)$/i.test(name) && !name.startsWith("file")) {
            throw new Error("Invalid or reserved save file name: " + name);
        }
    }

    function isBattleActive() {
        return $gameParty?.inBattle() || SceneManager._scene instanceof Scene_Battle ||
            SceneManager.isNextScene(Scene_Battle);
    }

    function canSaveMessageState() {
        if (!$gameMessage.isBusy()) return true;
        if (!$gameTemp.getChoicesInterpreter) return false;
        return !$gameMessage.isChoice() || !!$gameTemp.getChoicesInterpreter();
    }

    function rememberGlobalData() {
        return globalThis.GlobalDataManager?.saveData();
    }


//-----------------------------------------------------------------------------
// API

    Game_System.prototype.enableAutosave = function() {
        $settings.autosave = true;
    };

    Game_System.prototype.disableAutosave = function() {
        $settings.autosave = false;
    };

    Game_System.prototype.restoreDefaultSettings = function() {
        $settings = {
            autosave: $defaultSettings.autosave
        };
    };

    Game_System.prototype.restoreDefaultAutosaveState = function() {
        $settings.autosave = $defaultSettings.autosave;
    };

    Game_System.prototype.saveGame = async function(file) {
        assertSaveName(file);
        const canSave = () => this === $gameSystem && !isBattleActive() && canSaveMessageState();
        if (!canSave()) return false;

        const slot = DataManager.saveManagerTryGetSavefileId(file);
        const globals = globalThis.GlobalDataManager;
        const files = globalThis.Phileas_FileManager;
        const beforeSave = () => {
            if (!canSave()) throw new Error("The current game state cannot be saved.");
            this.onBeforeSave();
        };
        if (slot !== null) {
            if (files?.queueSaveOperation && (!files.supportsSavePreparation || (globals && !globals.saveSlot))) {
                beforeSave();
                return DataManager.saveGame(slot);
            }
            return DataManager.saveGame(slot, beforeSave);
        }

        return DataManager.phileasQueueSaveOperation(async () => {
            if (!canSave()) return false;
            this.onBeforeSave();
            if (globals?.saveSlot) return globals.saveSlot(file);
            const contents = DataManager.makeSaveContents();
            const snapshot = globals ? JsonEx.makeDeepCopy(contents) : contents;
            if (globals) await rememberGlobalData();
            if (this !== $gameSystem) return false;
            await StorageManager.saveObject(file, snapshot);
            return 0;
        });
    };

    Game_System.prototype.loadGame = async function(file) {
        return DataManager.executeSaveManagerLoad(file, this);
    };


//-----------------------------------------------------------------------------
// Commands
    
    PluginManager.registerCommand("Phileas_SaveManager", "enableAutosave", enableAutosaveByCommand);
    PluginManager.registerCommand("Phileas_SaveManager", "disableAutosave", disableAutosaveByCommand);
    PluginManager.registerCommand("Phileas_SaveManager", "restoreDefaultSettings", restoreDefaultSettingsByCommand);
    PluginManager.registerCommand("Phileas_SaveManager", "restoreDefaultAutosaveState", restoreDefaultAutosaveStateByCommand);
    PluginManager.registerCommand("Phileas_SaveManager", "save", saveByCommand);
    PluginManager.registerCommand("Phileas_SaveManager", "load", loadByCommand);

    function enableAutosaveByCommand() {
        $gameSystem.enableAutosave();
    }

    function disableAutosaveByCommand() {
        $gameSystem.disableAutosave();
    }

    function restoreDefaultSettingsByCommand() {
        $gameSystem.restoreDefaultSettings();
    }

    function restoreDefaultAutosaveStateByCommand() {
        $gameSystem.restoreDefaultAutosaveState();
    }

    function saveByCommand(params) {
        waitForOperation(this, $gameSystem.saveGame(params["file"]));
    }

    function loadByCommand(params) {
        waitForOperation(this, $gameSystem.loadGame(params["file"]));
    }

    function waitForOperation(interpreter, operation) {
        if (interpreter?.setWaitMode) {
            waiting.add(interpreter);
            interpreter.setWaitMode("phileasSaveManager");
        }
        operation.then(result => {
            if (result === false) SoundManager.playBuzzer();
        }).catch(error => {
            console.error("Save Manager operation failed:", error);
            SoundManager.playBuzzer();
        }).finally(() => {
            if (interpreter?.setWaitMode) waiting.delete(interpreter);
        });
    }

    const Origin_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === "phileasSaveManager") {
            if (waiting.has(this)) return true;
            this._waitMode = "";
        }
        return Origin_updateWaitMode.call(this);
    };


//-----------------------------------------------------------------------------
// Main

    function setDefaultSettings() {
        $defaultSettings = {
            autosave: $dataSystem.optAutosave
        };
    }

    DataManager.saveManagerTryGetSavefileId = function(saveName) {
        const match = /^file(0|[1-9]\d*)$/.exec(saveName);
        const id = match ? Number(match[1]) : NaN;
        return id < this.maxSavefiles() ? id : null;
    };

    DataManager.phileasValidateSaveContents ??= function(contents) {
        const types = {
            system: Game_System, screen: Game_Screen, timer: Game_Timer, switches: Game_Switches,
            variables: Game_Variables, selfSwitches: Game_SelfSwitches, actors: Game_Actors,
            party: Game_Party, map: Game_Map, player: Game_Player
        };
        if (!Object.entries(types).every(([key, type]) => contents?.[key] instanceof type)) {
            throw new Error("The file does not contain a complete RPG Maker MZ save.");
        }

        const { actors, party, map, player, screen, switches, variables, selfSwitches } = contents;
        if (!Array.isArray(actors._data) || !actors._data.every(actor => actor == null || actor instanceof Game_Actor) ||
            !Array.isArray(party._actors) || !Array.isArray(map._events) ||
            !map._events.every(event => event == null || event instanceof Game_Event) ||
            !Array.isArray(map._commonEvents) || !Array.isArray(map._vehicles) ||
            !(map._interpreter instanceof Game_Interpreter) ||
            !(player._followers instanceof Game_Followers) || !Array.isArray(player._followers._data) ||
            !Array.isArray(screen._pictures) || !Array.isArray(switches._data) || !Array.isArray(variables._data) ||
            !selfSwitches._data || typeof selfSwitches._data !== "object") {
            throw new Error("The file does not contain a complete RPG Maker MZ save.");
        }

        if (Array.isArray($dataMapInfos)) {
            const currentMapId = map.mapId();
            const transferMapId = player.isTransferring() ? player.newMapId() : null;
            if ((currentMapId !== 0 || transferMapId === null) && !$dataMapInfos[currentMapId] ||
                transferMapId !== null && !$dataMapInfos[transferMapId]) {
                throw new Error("The save refers to a map that does not exist in this game.");
            }
        }
    };

    DataManager.phileasRestoreSaveContents ??= function(contents) {
        this.phileasValidateSaveContents(contents);
        const previous = this.makeSaveContents();
        const temporaryObjects = [$gameTemp, $gameMessage, $gameTroop];
        try {
            this.createGameObjects();
            this.extractSaveContents(contents);
            this.correctDataErrors();
        } catch (error) {
            [$gameTemp, $gameMessage, $gameTroop] = temporaryObjects;
            // Keep the live objects even if another plugin's extract hook throws.
            ({
                system: $gameSystem, screen: $gameScreen, timer: $gameTimer, switches: $gameSwitches,
                variables: $gameVariables, selfSwitches: $gameSelfSwitches, actors: $gameActors,
                party: $gameParty, map: $gameMap, player: $gamePlayer
            } = previous);
            try {
                this.extractSaveContents(previous);
            } catch (restoreError) {
                console.error("Could not restore all plugin state after a failed load:", restoreError);
            }
            throw error;
        }
    };

    DataManager.executeSaveManagerLoad = async function(saveName, system) {
        const activeSystem = $gameSystem;
        const canLoad = () => activeSystem === $gameSystem &&
            (!system || system === activeSystem) && !isBattleActive();
        if (!canLoad()) return false;

        assertSaveName(saveName);
        return this.phileasQueueSaveOperation(async () => {
            if (!canLoad()) return false;
            const contents = await StorageManager.loadObject(saveName);
            if (!canLoad()) return false;
            await rememberGlobalData();
            if (!canLoad()) return false;
            this.phileasRestoreSaveContents(contents);
            if (system) this.onSaveManagerLoadSuccess();
            return 0;
        });
    };

    DataManager.onSaveManagerLoadSuccess = function() {
        SoundManager.playLoad();
        const scene = SceneManager._scene;
        scene.fadeOutAll();
        DataManager.saveManagerReloadMapIfUpdated();
        SceneManager.goto(Scene_Map);
        $gameSystem.onAfterLoad();        
    };

    DataManager.saveManagerReloadMapIfUpdated = function() {
        if ($gameSystem.versionId() !== $dataSystem.versionId) {
            const mapId = $gameMap.mapId();
            const x = $gamePlayer.x;
            const y = $gamePlayer.y;
            const d = $gamePlayer.direction();
            $gamePlayer.reserveTransfer(mapId, x, y, d, 0);
            $gamePlayer.requestMapReload();
        }
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() {
        Origin_Game_System_initialize.call(this);
        setDefaultSettings();
        this.restoreDefaultSettings();
    };

    Game_System.prototype.isAutosaveEnabled = function() {
        return $settings.autosave;
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasSaveManagerSettings = $settings;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        $settings = contents.phileasSaveManagerSettings;

        if (!$settings && $gameSystem) {
            $gameSystem.restoreDefaultSettings();
        }
    };

}());
