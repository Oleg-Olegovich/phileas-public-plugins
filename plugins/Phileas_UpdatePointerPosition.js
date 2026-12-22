//=============================================================================
// Phileas_UpdatePointerPosition.js
//=============================================================================

// ??? Ver1.0.0 First Release
// 2024.December.31 Ver1.1.0
// 2025.January.01 Ver1.1.1
// 2025.February.27 Ver1.1.2 Fixed disabling
// 2025.June.10 Ver1.2.0 Fixed compatibility with the web environment
// 2026.December.13 Ver1.2.1 Reset the tracker to its configured default on New Game
// 2026.December.22 Ver1.2.2 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.2.2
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
 * @command switchPlugin
 * @text Switch plugin
 * @arg isEnabled
 * @type boolean
 * @default true
 * 
 * @help
 * The plugin provides one command - switchPlugin. 
 * It allows you to enable or disable the plugin.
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
 * @plugindesc  v1.2.2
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
 * @command switchPlugin
 * @text Переключить плагин
 * @arg isEnabled
 * @type boolean
 * @default true
 * 
 * @help
 * Плагин предоставляет одну команду - switchPlugin.
 * Она позволяет включить или выключить плагин.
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
    var parameters = PluginManager.parameters("Phileas_UpdatePointerPosition");
    const isEnabledDefault = parameters["isEnabledDefault"] === "true";
    let isEnabled = isEnabledDefault;
    var xVariable = Number(parameters["xVariable"] || 0);
    var yVariable = Number(parameters["yVariable"] || 0);
    var updateSwitch = Number(parameters["updateSwitch"] || 0);
    
    PluginManager.registerCommand("Phileas_UpdatePointerPosition", "switchPlugin", switchPluginByCommand);

    function removeMouseMove() {
        document.removeEventListener("mousemove", handleMouseUpdateEvent);
        document.removeEventListener("mouseover", handleMouseUpdateEvent);
        document.removeEventListener("touchstart", handleMouseUpdateEvent);
        document.removeEventListener("touchmove", handleMouseUpdateEvent);
    }

    function setMouseMove() {
        const pf = { passive: false };
        document.addEventListener("mousemove", handleMouseUpdateEvent);
        document.addEventListener("mouseover", handleMouseUpdateEvent);
        document.addEventListener("touchstart", handleMouseUpdateEvent, pf);
        document.addEventListener("touchmove", handleMouseUpdateEvent, pf);
    }
    
    if (isEnabled) {
        setMouseMove();
    }
    
    function switchPlugin(newValue) {
        if (newValue == isEnabled) {
            return;
        }
        
        isEnabled = newValue;
        if (isEnabled) {
            setMouseMove();
            return;
        }
        
        removeMouseMove();
    }

    function switchPluginByCommand(params) {
        switchPlugin(params["isEnabled"] == "true");
    }
    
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
        if (event.changedTouches) {
            event = event.changedTouches[0];
        }

        let x = Graphics.pageToCanvasX(event.pageX);
        let y = Graphics.pageToCanvasY(event.pageY);
        updateVariables(x, y);
    }

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        switchPlugin(isEnabledDefault);
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasUpdatePointerPositionIsEnabled = isEnabled;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        switchPlugin(contents.phileasUpdatePointerPositionIsEnabled ?? isEnabledDefault);
    };
})();
