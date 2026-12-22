//=============================================================================
// Phileas_PartyFormationController_MV.js
//=============================================================================
// [Update History]
// 2024.April.13 Ver1.0.0 First Release
// 2024.August.21 Ver1.0.1 Fixed typo
// 2026.December.14 Ver1.0.2 Restore the formation controller flag from a save
// 2026.December.14 Ver1.0.3 Clarify MIT distribution terms and make the credits request optional
// 2026.December.22 Ver1.0.4 Update support and catalog links in the plugin help

/*:
 * @target MV
 * @plugindesc v1.0.4 Managing the swap of actors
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
 * @desc Restores the controller's on/off state when loading a save. Applies to the enable and disable commands.
 * 
 * @param defaultLock
 * @text Locked positions by default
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
 * - EnablePartyFormationController - enables the application of settings
 * - DisablePartyFormationController - disables the application of settings
 * - LockPartyFormation x y - locks positions x and y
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
 * @target MV
 * @plugindesc v1.0.4 Управление перестановкой героев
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
 * @desc Восстанавливает состояние команд включения и выключения при загрузке сохранения.
 * 
 * @param defaultLock
 * @text Заблокированные позиции по умолчанию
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
 * - EnablePartyFormationController - включает применение настроек
 * - DisablePartyFormationController - выключает применение настроек
 * - LockPartyFormation x y - блокирует места x и y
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

    var parameters = PluginManager.parameters("Phileas_PartyFormationController_MV");
    var enableSwitch = parameters["enableSwitch"] || 0;
    var saveState = parameters["saveState"] == "true";
    var lockedPositions = JSON.parse(parameters["defaultLock"]).map(element => parseInt(element, 10));
    var enable = false;

//-----------------------------------------------------------------------------
// MODIFIED CODE
    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        enable = false;
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        if (saveState) {
            contents.phileasEnablePartyFormationController = enable;
        }
        
        return contents;
    };

    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        if (saveState) {
            enable = contents.phileasEnablePartyFormationController || false;
        }
    };

    const Origin_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        Origin_pluginCommand.call(this, command, args);

        if (command === "EnablePartyFormationController") { 
            enable = true; 
        }

        if (command === "DisablePartyFormationController") { 
            enable = false; 
        }

        if (command === "LockPartyFormation") { 
            lockedPositions = args.map(element => parseInt(element, 10));
        }
    };

    const Origin_isCurrentItemEnabled= Window_MenuStatus.prototype.isCurrentItemEnabled;
    Window_MenuStatus.prototype.isCurrentItemEnabled = function() {
        if ((enable || enableSwitch > 0 && $gameSwitches.value(enableSwitch) == true)
            && lockedPositions.includes(this.index() + 1) === true) {

            SoundManager.playBuzzer();
            return false;
        }

        return Origin_isCurrentItemEnabled.call(this);
    };
}());
