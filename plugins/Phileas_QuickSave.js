//=============================================================================
// Phileas_QuickSave.js
//=============================================================================
// [Update History]
// 2025.November.11 Ver1.0.0 First Release
// 2025.November.21 Ver1.1.0 Added regular save and load buttons
// 2025.November.30 Ver1.1.1 Fixed multiple menu openings
// 2026.December.13 Ver1.1.2 Protect the running game when quick or numbered loading fails
// 2026.December.14 Ver1.1.3 Wait for Global Data before replacing a named quick save or loading a game
// 2026.December.14 Ver1.1.4 Capture numbered and named quick saves at the same time as Global Data
// 2026.December.17 Ver1.1.5 Queue numbered quick saves with standard saves and require message state support to save during dialogue
// 2026.December.20 Ver1.1.6 Guard regular saves during pending input and block quick loading during battle
// 2026.December.22 Ver1.1.7 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.1.7 Quick save&load
 * @author Phileas
 * 
 * 
 * @param saveFile
 * @text Quick Save File Name
 * @desc file0 shares the autosave slot. The Load menu displays it when autosave is enabled.
 * @default file0
 * 
 * 
 * @param quickSaveButton
 * @text Quick Save Button
 * 
 * @param quickSaveButtonFile
 * @parent quickSaveButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param quickSaveButtonFilePressed
 * @parent quickSaveButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param quickSaveButtonX
 * @parent quickSaveButton
 * @text The X coordinate
 * @type number
 * @default 672
 * 
 * @param quickSaveButtonY
 * @parent quickSaveButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param quickLoadButton
 * @text Quick Load Button
 * 
 * @param quickLoadButtonFile
 * @parent quickLoadButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param quickLoadButtonFilePressed
 * @parent quickLoadButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param quickLoadButtonX
 * @parent quickLoadButton
 * @text The X coordinate
 * @type number
 * @default 720
 * 
 * @param quickLoadButtonY
 * @parent quickLoadButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param regularSaveButton
 * @text Regular Save Button
 * 
 * @param regularSaveButtonFile
 * @parent regularSaveButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param regularSaveButtonFilePressed
 * @parent regularSaveButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param regularSaveButtonX
 * @parent regularSaveButton
 * @text The X coordinate
 * @type number
 * @default 576
 * 
 * @param regularSaveButtonY
 * @parent regularSaveButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param regularLoadButton
 * @text Regular Load Button
 * 
 * @param regularLoadButtonFile
 * @parent regularLoadButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param regularLoadButtonFilePressed
 * @parent regularLoadButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param regularLoadButtonX
 * @parent regularLoadButton
 * @text The X coordinate
 * @type number
 * @default 624
 * 
 * @param regularLoadButtonY
 * @parent regularLoadButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param hotkeys
 * @text Hot Keys
 * 
 * @param quickSaveHotKeyNumber
 * @parent hotkeys
 * @text Quick Save
 * @desc Numeric key code. If 0, the hotkey will not work. 117 is F6
 * @type number
 * @default 117
 * 
 * @param quickLoadHotKeyNumber
 * @parent hotkeys
 * @text Quick Load
 * @type number
 * @default 118
 * @desc Numeric key code. If 0, the hotkey will not work. 118 is F7
 * 
 * @param regularSaveHotKeyNumber
 * @parent hotkeys
 * @text Regular Save
 * @desc Numeric key code. If 0, the hotkey will not work
 * @type number
 * @default 0
 * 
 * @param regularLoadHotKeyNumber
 * @parent hotkeys
 * @text Regular Load
 * @type number
 * @default 0
 * @desc Numeric key code. If 0, the hotkey will not work
 * 
 * 
 * @help
 * 
 * The plugin adds the ability to quickly save and load.
 * Using the parameters, you can configure:
 * 1) Save file
 *    Default value is "file0". If auto-save is enabled, this file is displayed
 *    in the save menu, but it is overwritten when transfer to the map.
 *    If you want quick save to be displayed in the save menu,
 *    you can also use another number, for example: "file1"
 *    You can use a different name, for example: "quickSave"
 *    Then the save will not be displayed in the save menu, but it can be
 *    loaded using the quick load option.
 * 2) Quick save and load buttons
 *    To display the buttons, specify the pictures from the "img/system" folder for them.
 * 3) Keyboard shortcuts for quick save and load
 *    Specify the numeric codes of the keyboard keys to be used
 *    for quick saving and loading. For example: 117 and 118 (these are F6 and F7).
 *    Saving with the buttons or hotkeys is available on the map when saving is enabled.
 *    Finish the current message or choice before quick saving unless Open Menu Plus
 *    is handling the message state.
 *    The regular Save button and hotkey follow the same rule during messages.
 *    Quick loading is unavailable during battle.
 * 4) Similarly, you can configure the buttons and keys for regular saving and loading.
 *    These open the standard file selection screen from the map.
 *    Load shortcuts are suspended while the Simple Input Window is active.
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
 * @plugindesc v1.1.7 Быстрое сохранение и загрузка
 * @author Phileas
 * 
 * 
 * @param saveFile
 * @text Название файла быстрого сохранения
 * @desc file0 используется и для автосохранения. Он отображается в меню загрузки, если автосохранение включено.
 * @default file0
 * 
 * @param quickSaveButton
 * @text Кнопка быстрого сохранения
 * 
 * @param quickSaveButtonFile
 * @parent quickSaveButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param quickSaveButtonFilePressed
 * @parent quickSaveButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param quickSaveButtonX
 * @parent quickSaveButton
 * @text Координата X
 * @type number
 * @default 672
 * 
 * @param quickSaveButtonY
 * @parent quickSaveButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param quickLoadButton
 * @text Кнопка быстрой загрузки
 * 
 * @param quickLoadButtonFile
 * @parent quickLoadButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param quickLoadButtonFilePressed
 * @parent quickLoadButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param quickLoadButtonX
 * @parent quickLoadButton
 * @text Координата X
 * @type number
 * @default 720
 * 
 * @param quickLoadButtonY
 * @parent quickLoadButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param regularSaveButton
 * @text Кнопка обычного сохранения
 * 
 * @param regularSaveButtonFile
 * @parent regularSaveButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param regularSaveButtonFilePressed
 * @parent regularSaveButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param regularSaveButtonX
 * @parent regularSaveButton
 * @text Координата X
 * @type number
 * @default 576
 * 
 * @param regularSaveButtonY
 * @parent regularSaveButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param regularLoadButton
 * @text Кнопка обычной загрузки
 * 
 * @param regularLoadButtonFile
 * @parent regularLoadButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param regularLoadButtonFilePressed
 * @parent regularLoadButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param regularLoadButtonX
 * @parent regularLoadButton
 * @text Координата X
 * @type number
 * @default 624
 * 
 * @param regularLoadButtonY
 * @parent regularLoadButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param hotkeys
 * @text Горячие клавиши
 * 
 * @param quickSaveHotKeyNumber
 * @parent hotkeys
 * @text Быстрое сохранение
 * @type number
 * @default 117
 * @desc Числовой код клавиши. Если 0, то горячая клавиша не будет работать. 117 - это F6
 * 
 * @param quickLoadHotKeyNumber
 * @parent hotkeys
 * @text Быстрая загрузка
 * @type number
 * @default 118
 * @desc Числовой код клавиши. Если 0, то горячая клавиша не будет работать. 118 - это F7
 * 
 * @param regularSaveHotKeyNumber
 * @parent hotkeys
 * @text Обычное сохранение
 * @desc Числовой код клавиши. Если 0, то горячая клавиша не будет работать
 * @type number
 * @default 0
 * 
 * @param regularLoadHotKeyNumber
 * @parent hotkeys
 * @text Обычная загрузка
 * @type number
 * @default 0
 * @desc Числовой код клавиши. Если 0, то горячая клавиша не будет работать
 * 
 * 
 * @help
 * 
 * Плагин добавляет возможность быстрого сохранения и загрузки.
 * С помощью параметров вы можете настроить:
 * 1) Файл сохранения
 *    По умолчанию - "file0". Если включены автосохранения, то этот файл отображается
 *    в меню сохранений, но перезаписывается при переходе на карту. Если вы хотите,
 *    чтобы быстрое сохранение отображалось в меню сохранений, то можете использовать
 *    также другой номер, например: "file1"
 *    Вы можете использовать другое название, например: "quickSave"
 *    Тогда сохранение не будет отображаться в меню сохранений, но его можно будет
 *    загрузить с помощью опции быстрой загрузки.
 * 2) Кнопки быстрого сохранения и загрузки
 *    Чтобы кнопки отображались, укажите для них картинки из папки "img/system".
 * 3) Горячие клавиши быстрого сохранения и загрузки
 *    Укажите числовые коды клавиш, которые будут использоваться
 *    для быстрого сохранения и загрузки. Например: 117 и 118 (это F6 и F7).
 *    Кнопки и клавиши сохранения работают на карте, когда сохранение разрешено.
 *    Завершите диалог или выбор перед быстрым сохранением. Во время диалога
 *    быстрое сохранение доступно, если Open Menu Plus сохраняет состояние окна.
 *    Это правило действует и для обычного сохранения с карты.
 *    Быстрая загрузка недоступна во время боя.
 * 4) Аналогично можно настроить кнопки и клавиши обычного сохранения и загрузки.
 *    Они открывают стандартное окно выбора файла с карты.
 *    Горячие клавиши загрузки отключены на время ввода в Simple Input Window.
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

    const $parameters = PluginManager.parameters("Phileas_QuickSave");
    const $saveFileName = $parameters["saveFile"] || "file0";
 
    const $quickSaveButton = {
        file: $parameters["quickSaveButtonFile"],
        filePressed: $parameters["quickSaveButtonFilePressed"],
        x: Number($parameters["quickSaveButtonX"] || 0),
        y: Number($parameters["quickSaveButtonY"] || 0)
    };
    const $quickLoadButton = {
        file: $parameters["quickLoadButtonFile"],
        filePressed: $parameters["quickLoadButtonFilePressed"],
        x: Number($parameters["quickLoadButtonX"] || 0),
        y: Number($parameters["quickLoadButtonY"] || 0)
    };
 
    const $regularSaveButton = {
        file: $parameters["regularSaveButtonFile"],
        filePressed: $parameters["regularSaveButtonFilePressed"],
        x: Number($parameters["regularSaveButtonX"] || 0),
        y: Number($parameters["regularSaveButtonY"] || 0)
    };
 
    const $regularLoadButton = {
        file: $parameters["regularLoadButtonFile"],
        filePressed: $parameters["regularLoadButtonFilePressed"],
        x: Number($parameters["regularLoadButtonX"] || 0),
        y: Number($parameters["regularLoadButtonY"] || 0)
    };
 
    const $hotkeys = {
        quickSave: Number($parameters["quickSaveHotKeyNumber"] || 0),
        quickLoad: Number($parameters["quickLoadHotKeyNumber"] || 0),
        regularSave: Number($parameters["regularSaveHotKeyNumber"] || 0),
        regularLoad: Number($parameters["regularLoadHotKeyNumber"] || 0)
    };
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

    let quickSaveInProgress = null;
    let quickLoadInProgress = null;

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

    function canSaveMessageState() {
        if (!$gameMessage.isBusy()) return true;
        if (!$gameTemp.getChoicesInterpreter) return false;
        return !$gameMessage.isChoice() || !!$gameTemp.getChoicesInterpreter();
    }

    function isBattleActive() {
        return $gameParty?.inBattle() || SceneManager._scene instanceof Scene_Battle ||
            SceneManager.isNextScene(Scene_Battle);
    }

    function canSaveOnMap() {
        const scene = SceneManager._scene;
        return scene instanceof Scene_Map && scene.isActive() && !isBattleActive() &&
            $gameSystem.isSaveEnabled() && canSaveMessageState();
    }

    function assertSaveName(name) {
        if (/[.\s]$|[<>:"/\\|?*\x00-\x1f]/.test(name)
            || /^(?:global|config|phileas_global|seenMsgCash)$/i.test(name)
            || /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)
            || /^file(?:0|[1-9]\d*)$/i.test(name) && !name.startsWith("file")) {
            throw new Error("Invalid or reserved save file name: " + name);
        }
    }

    function rememberGlobalData() {
        return globalThis.GlobalDataManager?.saveData();
    }


//-----------------------------------------------------------------------------
// Managers

    DataManager.tryGetSavefileId = function(saveName) {
        const match = /^file(0|[1-9]\d*)$/.exec(saveName);
        const id = match ? Number(match[1]) : NaN;
        return id < this.maxSavefiles() ? id : null;
    };

    DataManager.quickSave = function() {
        if (!canSaveOnMap() || quickLoadInProgress || quickSaveInProgress) {
            return quickSaveInProgress;
        }

        quickSaveInProgress = (async () => {
            assertSaveName($saveFileName);
            const slot = this.tryGetSavefileId($saveFileName);
            const system = $gameSystem;
            const globals = globalThis.GlobalDataManager;
            const files = globalThis.Phileas_FileManager;
            const beforeSave = () => {
                if (system !== $gameSystem || !canSaveOnMap()) {
                    throw new Error("Quick save is unavailable in the current game state.");
                }
                system.onBeforeSave();
            };

            if (slot !== null) {
                if (files?.queueSaveOperation && (!files.supportsSavePreparation || (globals && !globals.saveSlot))) {
                    beforeSave();
                    await this.saveGame(slot);
                } else {
                    await this.saveGame(slot, beforeSave);
                }
            } else {
                const saved = await this.phileasQueueSaveOperation(async () => {
                    beforeSave();
                    if (globals?.saveSlot) {
                        await globals.saveSlot($saveFileName);
                    } else {
                        const contents = this.makeSaveContents();
                        const snapshot = globals ? JsonEx.makeDeepCopy(contents) : contents;
                        if (globals) await rememberGlobalData();
                        if (system !== $gameSystem) return false;
                        await StorageManager.saveObject($saveFileName, snapshot);
                    }
                    return true;
                });
                if (!saved) return;
            }
            SoundManager.playSave();
            return 0;
        })().catch(error => {
            console.error("Quick save failed:", error);
            SoundManager.playBuzzer();
        }).finally(() => {
            quickSaveInProgress = null;
        });
        return quickSaveInProgress;
    };

    DataManager.quickLoad = function() {
        if (!quickLoadInProgress) {
            quickLoadInProgress = this.executeQuickLoad()
                .then(result => result === false ? SoundManager.playBuzzer() : this.onQuickLoadSuccess())
                .catch(error => this.onQuickLoadFailure(error))
                .finally(() => { quickLoadInProgress = null; });
        }
        return quickLoadInProgress;
    };

    DataManager.executeQuickLoad = async function() {
        const system = $gameSystem;
        const canLoad = () => system === $gameSystem && !isBattleActive();
        if (!canLoad()) return false;

        assertSaveName($saveFileName);
        if (quickSaveInProgress) await quickSaveInProgress;
        return this.phileasQueueSaveOperation(async () => {
            if (!canLoad()) return false;
            const contents = await StorageManager.loadObject($saveFileName);
            if (!canLoad()) return false;
            if (SceneManager._scene instanceof Scene_Map || SceneManager._stack?.includes(Scene_Map)) {
                await rememberGlobalData();
            }
            if (!canLoad()) return false;
            this.phileasRestoreSaveContents(contents);
            return 0;
        });
    };

    // Quick Save also works independently of Save Manager.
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

    if (!globalThis.Phileas_FileManager?.queueSaveOperation) {
        DataManager.loadGame = function(savefileId) {
            return this.phileasQueueSaveOperation(async () => {
                const contents = await StorageManager.loadObject(this.makeSavename(savefileId));
                this.phileasRestoreSaveContents(contents);
                return 0;
            });
        };
    }

    DataManager.onQuickLoadSuccess = function() {
        SoundManager.playLoad();
        const scene = SceneManager._scene;
        scene.fadeOutAll();
        DataManager.reloadMapIfUpdated();
        SceneManager.goto(Scene_Map);
        $gameSystem.onAfterLoad();        
    };

    DataManager.onQuickLoadFailure = function(error) {
        console.warn("Quick load failed:", error);
        SoundManager.playBuzzer();
    };

    DataManager.reloadMapIfUpdated = function() {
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
// Sprites

    function Sprite_PhilesMenuButton() {
        this.initialize(...arguments);
    }

    Sprite_PhilesMenuButton.prototype = Object.create(Sprite_Button.prototype);
    Sprite_PhilesMenuButton.prototype.constructor = Sprite_PhilesMenuButton;

    Sprite_PhilesMenuButton.prototype.initialize = function(file, filePressed) {
        Sprite_Clickable.prototype.initialize.call(this);

        this._defaultBitmap = ImageManager.loadSystem(file);
        this._pressedBitmap = filePressed ? ImageManager.loadSystem(filePressed) : this._defaultBitmap;
        this._clickHandler = null;

        this.updateFrame();
        this.updateOpacity();
    };

    Sprite_PhilesMenuButton.prototype.updateFrame = function() {
        this.bitmap = this.isPressed() ? this._pressedBitmap : this._defaultBitmap;
    };

    Sprite_PhilesMenuButton.prototype.checkBitmap = function() {
    };
    

//-----------------------------------------------------------------------------
// Scenes

    Scene_Map.prototype.createQuickSaveButton = function() {
        if (!$quickSaveButton.file) {
            return;
        }

        this._quickSaveButton = new Sprite_PhilesMenuButton($quickSaveButton.file, $quickSaveButton.filePressed);
        this._quickSaveButton.x = $quickSaveButton.x;
        this._quickSaveButton.y = $quickSaveButton.y;
        this._quickSaveButton.visible = false;
        this._quickSaveButton.setClickHandler(() => DataManager.quickSave());

        this.addWindow(this._quickSaveButton);
    };

    Scene_Map.prototype.createQuickLoadButton = function() {
        if (!$quickLoadButton.file) {
            return;
        }

        this._quickLoadButton = new Sprite_PhilesMenuButton($quickLoadButton.file, $quickLoadButton.filePressed);
        this._quickLoadButton.x = $quickLoadButton.x;
        this._quickLoadButton.y = $quickLoadButton.y;
        this._quickLoadButton.visible = false;
        this._quickLoadButton.setClickHandler(() => DataManager.quickLoad());

        this.addWindow(this._quickLoadButton);
    };

    Scene_Map.prototype.createRegularSaveButton = function() {
        if (!$regularSaveButton.file) {
            return;
        }

        this._regularSaveButton = new Sprite_PhilesMenuButton($regularSaveButton.file, $regularSaveButton.filePressed);
        this._regularSaveButton.x = $regularSaveButton.x;
        this._regularSaveButton.y = $regularSaveButton.y;
        this._regularSaveButton.visible = false;
        this._regularSaveButton.setClickHandler(() => {
            if (canSaveOnMap()) {
                SceneManager.push(Scene_Save);
            }
        });

        this.addWindow(this._regularSaveButton);
    };

    Scene_Map.prototype.createRegularLoadButton = function() {
        if (!$regularLoadButton.file) {
            return;
        }

        this._regularLoadButton = new Sprite_PhilesMenuButton($regularLoadButton.file, $regularLoadButton.filePressed);
        this._regularLoadButton.x = $regularLoadButton.x;
        this._regularLoadButton.y = $regularLoadButton.y;
        this._regularLoadButton.visible = false;
        this._regularLoadButton.setClickHandler(() => SceneManager.push(Scene_Load));

        this.addWindow(this._regularLoadButton);
    };

    Scene_Map.prototype.phileasQuickButtons = function() {
        return [this._quickSaveButton, this._quickLoadButton, this._regularSaveButton, this._regularLoadButton];
    };

    Scene_Map.prototype.updatePhileasQuickButtons = function(show) {
        const visible = show ?? (this._menuButton?.visible ??
            (this.isActive() && !$gameMessage.isBusy() && !SceneManager.isSceneChanging()));
        for (const button of this.phileasQuickButtons()) {
            if (button) button.visible = visible;
        }
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

    const SceneManager_onKeyDown = SceneManager.onKeyDown;
    SceneManager.onKeyDown = function(event) {
        SceneManager_onKeyDown.call(this, event);
        if (event.repeat || event.keyCode === 0) {
            return;
        }

        const scene = this._scene;
        if (typeof Scene_PhileasInput !== "undefined" && scene instanceof Scene_PhileasInput) {
            return;
        }

        switch (event.keyCode) {
            case $hotkeys.quickSave:
                DataManager.quickSave();
                break;
            case $hotkeys.quickLoad:
                DataManager.quickLoad();
                break;
            case $hotkeys.regularSave:
                if (canSaveOnMap()) {
                    SceneManager.push(Scene_Save);
                }

                break;
            case $hotkeys.regularLoad:
                if (scene instanceof Scene_Map && !this.isSceneChanging()) {
                    SceneManager.push(Scene_Load);
                }

                break;
        }
    };

    const Scene_Map_createButtons = Scene_Map.prototype.createButtons;
    Scene_Map.prototype.createButtons = function() {
        Scene_Map_createButtons.call(this);
        this.createQuickSaveButton();
        this.createQuickLoadButton();
        this.createRegularSaveButton();
        this.createRegularLoadButton();
    };

    const Scene_Map_updateMenuButton = Scene_Map.prototype.updateMenuButton;
    Scene_Map.prototype.updateMenuButton = function() {
        Scene_Map_updateMenuButton.call(this);
        this.updatePhileasQuickButtons();
    };

    const Scene_Map_hideMenuButton = Scene_Map.prototype.hideMenuButton;
    Scene_Map.prototype.hideMenuButton = function() {
        Scene_Map_hideMenuButton.call(this);
        this.updatePhileasQuickButtons(false);
    };

    const Origin_isAnyButtonPressed = Scene_Map.prototype.isAnyButtonPressed;
    Scene_Map.prototype.isAnyButtonPressed = function() {
        return Origin_isAnyButtonPressed.call(this) ||
            this.phileasQuickButtons().some(button => button?.visible && button.isPressed());
    };

    const Origin_Window_Message_isTriggered = Window_Message.prototype.isTriggered;
    Window_Message.prototype.isTriggered = function() {
        const scene = SceneManager._scene;

        if (scene instanceof Scene_Map) {
            const buttons = [
                scene._menuButton,
                scene._quickSaveButton,
                scene._quickLoadButton,
                scene._regularSaveButton,
                scene._regularLoadButton
            ];

            for (let i = 0; i < buttons.length; ++i) {
                if (buttons[i] && buttons[i]._hovered) {
                    return false;
                }
            }
        }

        return Origin_Window_Message_isTriggered.call(this);
    };

}());
