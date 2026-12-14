//=============================================================================
// Phileas_PlayerMovementInversion.js
//=============================================================================
// [Update History]
// 2023.August.11 Ver1.0.0 First Release
// 2023.August.12 Ver1.1.0 Added save state parameter
// 2023.August.13 Ver1.1.1 The inversion state is reset when a new game starts
// 2026.December.13 Ver1.1.2 Invert the player direction without changing shared input

/*:
 * @target MZ
 * @plugindesc v1.1.2 Inverts the player's movement control
 * @author Phileas
 *
 * @param saveState
 * @text Save state
 * @type boolean
 * @default true
 * @desc If true, the inversion state will be restored when the save is loaded.
 *
 * @command switchInversion
 * @text Switch the inversion
 * @desc Enables or disables movement inversion.
 *
 * @arg horizontalInversion
 * @text Horizontal inversion
 * @type boolean
 * @desc If this is on, the movement will be inverted horizontally.
 * @default false
 *
 * @arg verticalInversion
 * @text Vertical inversion
 * @type boolean
 * @desc If this is on, the movement will be inverted vertically.
 * @default false
 * 
 * @help
 * The plugin provides a single command - switchInversion.
 * You can use it to enable and disable horizontal and vertical inversions.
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
 * @plugindesc v1.1.2 Инверсирует управление движением игрока
 * @author Phileas
 *
 * @param saveState
 * @text Сохранять состояние
 * @type boolean
 * @default true
 * @desc Если true, состояние инверсии будет восстаналиваться при загрузке сохранения.
 *
 * @command switchInversion
 * @text Переключить инверсию
 * @desc Включает или выключает инверсию.
 *
 * @arg horizontalInversion
 * @text Horizontal inversion
 * @type boolean
 * @desc Если этот параметр включён, перемещение будет перевёрнуто по горизонтали.
 * @default false
 *
 * @arg verticalInversion
 * @text Vertical inversion
 * @type boolean
 * @desc Если этот параметр включен, перемещение будет перевернуто по вертикали.
 * @default false
 * 
 * @help
 * Плагин предоставляет единственную команду - switchInversion.
 * С помощью неё вы можете включить и выключить горизонтальную и вертикальную инверсии.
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
    var parameters = PluginManager.parameters("Phileas_PlayerMovementInversion");
    var saveState = parameters["saveState"] == "true";
    var horizontalInversion = false;
    var verticalInversion = false;
    
    PluginManager.registerCommand("Phileas_PlayerMovementInversion", "switchInversion", switchInversion);

    function switchInversion(params) {
        horizontalInversion = params["horizontalInversion"] == "true";
        verticalInversion = params["verticalInversion"] == "true";
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_getInputDirection = Game_Player.prototype.getInputDirection;
    Game_Player.prototype.getInputDirection = function() {
        const direction = Origin_getInputDirection.call(this);
        if (horizontalInversion && (direction === 4 || direction === 6)) {
            return 10 - direction;
        }
        if (verticalInversion && (direction === 2 || direction === 8)) {
            return 10 - direction;
        }
        return direction;
    };
    
    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        if (saveState) {
            contents.phileasHorizontalInversion = horizontalInversion;
            contents.phileasVerticalInversion = verticalInversion;
        }
        
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        horizontalInversion = saveState && (contents.phileasHorizontalInversion ?? false);
        verticalInversion = saveState && (contents.phileasVerticalInversion ?? false);
    };
    
    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        horizontalInversion = false;
        verticalInversion = false;
    };
}());
