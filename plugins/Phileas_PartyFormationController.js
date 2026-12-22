//=============================================================================
// Phileas_PartyFormationController.js
//=============================================================================
// [Update History]
// 2024.April.13 Ver1.0.0 First Release
// 2024.August.21 Ver1.0.1 Fixed typo
// 2026.December.14 Ver1.0.2 Keep locked positions scoped to party formation and saved games
// 2026.December.22 Ver1.0.3 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.3 Managing the swap of actors
 * @author Phileas
 *
 * @param enableSwitch
 * @text Enable switch
 * @type switch
 * @default 0
 * @desc If this switch is on, the plugin settings are applied.
 * 
 * @param saveState
 * @text Save command state
 * @type boolean
 * @default true
 * @desc Restores the controller's on/off state when loading a save. Applies to the Enable and Disable commands.
 * 
 * @param defaultLock
 * @text Locked positions by default
 * @type number[]
 * @default []
 * @desc The numbers of the actors in the party that cannot be moved to another position.
 * 
 * @command enablePartyFormationController
 * @text Enable
 * @desc Enables the application of settings
 * 
 * @command disablePartyFormationController
 * @text Disable
 * @desc Disables the application of settings
 * 
 * @command setLockedPositions
 * @text Lock
 * @desc Locks the specified positions
 * @arg lockedPositions
 * @text Locked positions
 * @type number[]
 * @default []
 * @desc The numbers of the actors in the party that cannot be moved to another position.
 *
 * 
 * @help
 * The plugin allows to lock the heroes in the party so that they cannot be moved to another position.
 * 
 * You can control the application of settings using the switch that is set in the plug-in parameters,
 * or through the plug-in command. Whichever is more convenient for you.
 * The settings will be applied if at least one of them is enabled.
 * The plugin is disabled by default.
 * 
 * The default locked positions are set in the parameters.
 * You can also dynamically control the plugin using the following commands:
 * - Enable - enables the application of settings
 * - Disable - disables the application of settings
 * - Lock - locks the specified positions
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
 * @plugindesc v1.0.3 Управление перестановкой героев
 * @author Phileas
 *
 * @param enableSwitch
 * @text Переключатель включения
 * @type switch
 * @default 0
 * @desc Если переключатель включён, настройки плагина применяются.
 *
 * @param saveState
 * @text Сохранить состояние команды
 * @type boolean
 * @default true
 * @desc Восстанавливает состояние команд "Включить" и "Выключить" при загрузке сохранения.
 * 
 * @param defaultLock
 * @text Заблокированные позиции по умолчанию
 * @type number[]
 * @default []
 * @desc Номера героев в партии, которых нельзя переставить в другое место.
 * 
 * @command enablePartyFormationController
 * @text Включить
 * @desc Включает применение настроек
 * 
 * @command disablePartyFormationController
 * @text Выключить
 * @desc Выключает применение настроек
 * 
 * @command setLockedPositions
 * @text Заблокировать
 * @desc Блокирует указанные позиции
 * @arg lockedPositions
 * @text Заблокированные позиции
 * @type number[]
 * @default []
 * @desc Номера героев в партии, которых нельзя переставить в другое место.
 * 
 * 
 * @help
 * Плагин позволяет заблокировать героев в партии, чтобы их нельзя было переставить в другое место.
 * 
 * Вы можете управлять применением настроек с помощью переключателя, который задаётся в параметрах плагина, или через команду плагина.
 * Как вам удобнее. Настройки будут применяться, если включено хотя бы что-то одно.
 * По умолчанию плагин выключен.
 *
 * В параметрах задаются заблокированные места по умолчанию.
 * Также вы можете динамически управлять плагином с помощью команд:
 * - Включить - включает применение настроек
 * - Выключить - выключает применение настроек
 * - Заблокировать - блокирует указанные места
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

(function() {

//-----------------------------------------------------------------------------
// MY CODE

    var parameters = PluginManager.parameters("Phileas_PartyFormationController");
    var enableSwitch = parameters["enableSwitch"] || 0;
    var saveState = parameters["saveState"] == "true";
    const defaultLockedPositions = JSON.parse(parameters["defaultLock"] || "[]").map(Number);
    var lockedPositions = defaultLockedPositions.slice();
    var enable = false;

    PluginManager.registerCommand("Phileas_PartyFormationController", "enablePartyFormationController", enablePartyFormationController);
    PluginManager.registerCommand("Phileas_PartyFormationController", "disablePartyFormationController", disablePartyFormationController);
    PluginManager.registerCommand("Phileas_PartyFormationController", "setLockedPositions", setLockedPositions);

    function enablePartyFormationController() {
        enable = true;
    }

    function disablePartyFormationController() {
        enable = false;
    }

    function setLockedPositions(params) {
        lockedPositions = JSON.parse(params["lockedPositions"]).map(element => parseInt(element, 10));
    }
    
//-----------------------------------------------------------------------------
// MODIFIED CODE
    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        enable = false;
        lockedPositions = defaultLockedPositions.slice();
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        if (saveState) {
            contents.phileasEnablePartyFormationController = enable;
            contents.phileasPartyFormationLockedPositions = lockedPositions.slice();
        }
            
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        enable = saveState && contents.phileasEnablePartyFormationController === true;
        const savedPositions = contents.phileasPartyFormationLockedPositions;
        lockedPositions = saveState && Array.isArray(savedPositions)
            ? savedPositions.slice()
            : defaultLockedPositions.slice();
    };
    
    const Origin_isCurrentItemEnabled= Window_MenuStatus.prototype.isCurrentItemEnabled;
    Window_MenuStatus.prototype.isCurrentItemEnabled = function() {
        if (this._formationMode && (enable || enableSwitch > 0 && $gameSwitches.value(enableSwitch) == true)
            && lockedPositions.includes(this.index() + 1) === true) {
            
            return false;
        }
    
        return Origin_isCurrentItemEnabled.call(this);
    };
}());
