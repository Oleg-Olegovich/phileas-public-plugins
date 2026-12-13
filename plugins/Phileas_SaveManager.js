//=============================================================================
// Phileas_SaveManager.js
//=============================================================================
// [Update History]
// 2025.December.1 Ver1.0.0 First Release
// 2026.February.14 Ver1.1.0 Added save&load to file

/*:
 * @target MZ
 * @plugindesc v1.1.0 Extends save control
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
 * Boosty: https://boosty.to/phileas
 * RPG Maker Web: https://forums.rpgmakerweb.com/index.php?members/phileas.176075/
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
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
 * @plugindesc v1.1.0 Расширяет управление сохранениями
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
 * Boosty: https://boosty.to/phileas
 * RPG Maker Web: https://forums.rpgmakerweb.com/index.php?members/phileas.176075/
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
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
        this.onBeforeSave();

        const contents = DataManager.makeSaveContents();
        const savefileId = DataManager.saveManagerTryGetSavefileId(file);
        const info = Number.isFinite(savefileId) ? DataManager.makeSavefileInfo() : null;
        await Promise.all([
            StorageManager.saveObject(file, contents),
            globalThis.GlobalDataManager?.saveData()
        ]);
        if (info) {
            DataManager._globalInfo[savefileId] = info;
            DataManager.saveGlobalInfo();
        }
        return 0;
    };

    Game_System.prototype.loadGame = async function(file) {
        await globalThis.GlobalDataManager?.saveData();
        await DataManager.executeSaveManagerLoad(file);
        DataManager.onSaveManagerLoadSuccess();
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
        const file = params["file"];
        $gameSystem.saveGame(file).catch(error => {
            console.error("Save Manager could not save the game:", error);
            SoundManager.playBuzzer();
        });
    }

    function loadByCommand(params) {
        const file = params["file"];
        $gameSystem.loadGame(file).catch(error => {
            console.error("Save Manager could not load the game:", error);
            SoundManager.playBuzzer();
        });
    }


//-----------------------------------------------------------------------------
// Main

    function setDefaultSettings() {
        $defaultSettings = {
            autosave: $dataSystem.optAutosave
        };
    }

    DataManager.saveManagerTryGetSavefileId = function(saveName) {
        if (!saveName.startsWith("file")) {
            return null;
        }

        const id = saveName.substring(4);

        if (!isFinite(id)) {
            return null;
        }

        return Number(id);
    };

    DataManager.executeSaveManagerLoad = function(saveName) {
        return StorageManager.loadObject(saveName).then(contents => {
            this.createGameObjects();
            this.extractSaveContents(contents);
            this.correctDataErrors();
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
