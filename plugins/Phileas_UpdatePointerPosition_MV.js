//=============================================================================
// Phileas_UpdatePointerPosition_MV.js
//=============================================================================

// ??? Ver1.0.0 First Release
// 2024.December.31 Ver1.1.0
// 2025.January.01 Ver1.1.1
// 2025.February.27 Ver1.1.2 Fixed disabling
// 2026.December.14 Ver1.1.3 Clarify MIT distribution terms and make the credits request optional
// 2026.December.22 Ver1.1.4 Update support and catalog links in the plugin help

/*:
 * @target MV
 * @plugindesc v1.1.4
 * @author Phileas
 *
 * @param isEnabledDefault
 * @text Is enabled by default?
 * @type boolean
 * @default false
 *
 * @param xVariable
 * @text X variable
 * @type variable
 * @default 0
 *
 * @param yVariable
 * @text Y variable
 * @type variable
 * @default 0
 *
 * @param updateSwitch
 * @text Update switch
 * @type switch
 * @default 0
 * @desc The switch will turn on when the coordinates are updated
 * 
 * @help
 * The plugin provides one command - switchPlugin. 
 * It allows you to enable or disable the plugin.
 * This command has one argument - IsEnabled (the value is "true" or "false").
 * Use the command like this:
 * Phileas_UpdatePointerPosition_SwitchPlugin true
 * Phileas_UpdatePointerPosition_SwitchPlugin false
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
 * @plugindesc v1.1.4
 * @author Phileas
 *
 * @param isEnabledDefault
 * @text Включён по умолчанию?
 * @type boolean
 * @default false
 *
 * @param xVariable
 * @text Переменная X
 * @type variable
 * @default 0
 *
 * @param yVariable
 * @text Переменная Y
 * @type variable
 * @default 0
 *
 * @param updateSwitch
 * @text Переключатель обновления
 * @type switch
 * @default 0
 * @desc Переключатель будет включаться при обновлении координат
 * 
 * @help
 * Плагин предоставляет одну команду - switchPlugin.
 * Она позволяет включить или выключить плагин.
 * У этой команды один аргумент - isEnabled (значение "true" или "false").
 * Использовать команду так:
 * Phileas_UpdatePointerPosition_SwitchPlugin true
 * Phileas_UpdatePointerPosition_SwitchPlugin false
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

(() => {
    var parameters = PluginManager.parameters("Phileas_UpdatePointerPosition_MV");
    var isEnabled = parameters["isEnabledDefault"] == "true";
    var xVariable = Number(parameters["xVariable"] || 0);
    var yVariable = Number(parameters["yVariable"] || 0);
    var updateSwitch = Number(parameters["updateSwitch"] || 0);
    
    if (isEnabled) {
        document.addEventListener("mousemove", handleMouseUpdateEvent);
        document.addEventListener("mouseover", handleMouseUpdateEvent);
    }
    
    function switchPlugin(newValue) {
        if (newValue == isEnabled) {
            return;
        }
        
        isEnabled = !isEnabled;
        if (isEnabled) {
            document.addEventListener("mousemove", handleMouseUpdateEvent);
            document.addEventListener("mouseover", handleMouseUpdateEvent);
            return;
        }
        
        document.removeEventListener("mousemove", handleMouseUpdateEvent);
        document.removeEventListener("mouseover", handleMouseUpdateEvent);
    }
    
    const Origin_Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        Origin_Game_Interpreter_pluginCommand.call(this, command, args);

        if (command === "Phileas_UpdatePointerPosition_SwitchPlugin") {
            switchPlugin(args[0] == "true");
        }
    };

    function updateVariables(x, y) {
        if ($gameVariables === null) {
            //console.log("gameVariables is null!");
            return;
        }
        
        if (xVariable > 0) {
            $gameVariables.setValue(xVariable, x);
        }
        
        if (yVariable > 0) {
            $gameVariables.setValue(yVariable, y);
        }
        
        if (updateSwitch > 0) {
            $gameSwitches.setValue(updateSwitch, true);
        }
    }
    
    function handleMouseUpdateEvent(event) {
        let x = Graphics.pageToCanvasX(event.pageX);
        let y = Graphics.pageToCanvasY(event.pageY);
        updateVariables(x, y);
    }

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasUpdatePointerPositionIsEnabled = isEnabled;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        switchPlugin(contents.phileasUpdatePointerPositionIsEnabled || (parameters["isEnabledDefault"] == "true"));
    };
})();
