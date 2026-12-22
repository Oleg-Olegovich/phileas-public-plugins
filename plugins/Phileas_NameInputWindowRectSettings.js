//=============================================================================
// Phileas_NameInputWindowRectSettings.js
//=============================================================================
// [Update History]
// 2023.August.9 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Keep the window aliases local and translate the coordinate labels
// 2026.December.22 Ver1.0.2 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.2 Allows you to set custom name input window sizes and coordinates.
 * @author Phileas
 *
 * @param nameWindowWidth
 * @text Name window width (top window)
 * @type number
 * @default 0
 *
 * @param nameWindowHeight
 * @text Name window height (top window)
 * @type number
 * @default 0
 *
 * @param inputWindowWidth
 * @text Input window width (bottom window)
 * @type number
 * @default 0
 *
 * @param inputWindowHeight
 * @text Input window height (bottom window)
 * @type number
 * @default 0
 *
 * @param windowX
 * @text X coordinate
 * @desc X coordinate of the upper-left corner of the window.
 * @type number
 * @default 0
 *
 * @param windowY
 * @text Y coordinate
 * @desc Y coordinate of the upper-left corner of the window.
 * @type number
 * @default 0
 *
 * 
 * @help
 * [Summary]
 * If the value of the parameter is less than 1, then the default value is set.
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
 * @plugindesc v1.0.2 Позволяет задать пользовательские размеры и координаты окна ввода имени.
 * @author Phileas
 *
 * @param nameWindowWidth
 * @text Ширина окна имени (верхнее окно)
 * @type number
 * @default 0
 *
 * @param nameWindowHeight
 * @text Высота окна имени (верхнее окно)
 * @type number
 * @default 0
 *
 * @param inputWindowWidth
 * @text Ширина окна ввода (нижнее окно)
 * @type number
 * @default 0
 *
 * @param inputWindowHeight
 * @text Высота окна ввода (нижнее окно)
 * @type number
 * @default 0
 *
 * @param windowX
 * @text Координата X
 * @desc X-координата верхнего левого угла окна
 * @type number
 * @default 0
 *
 * @param windowY
 * @text Координата Y
 * @desc Y-координата верхнего левого угла окна
 * @type number
 * @default 0
 *
 * 
 * @help
 * [Summary]
 * Если значение параметра меньше 1, устанавливается стандартное значение.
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

//--------DATA:
    var parameters = PluginManager.parameters("Phileas_NameInputWindowRectSettings");
    var nameWindowWidth = Number(parameters["nameWindowWidth"] || 0);
    var nameWindowHeight = Number(parameters["nameWindowHeight"] || 0);
    var inputWindowWidth = Number(parameters["inputWindowWidth"] || 0);
    var inputWindowHeight = Number(parameters["inputWindowHeight"] || 0);
    var windowX = Number(parameters["windowX"] || 0);
    var windowY = Number(parameters["windowY"] || 0);

//-----------------------------------------------------------------------------
// MODIFIED CODE

    function calculateSize(defaultValue, plaginValue) {
        if (plaginValue < 1) {
            return defaultValue;
        }
        
        return plaginValue;
    }

    const Origin_editWindowRect = Scene_Name.prototype.editWindowRect;
    Scene_Name.prototype.editWindowRect = function() {
        var rect = Origin_editWindowRect.call(this);
        rect.width = calculateSize(rect.width, nameWindowWidth);
        rect.height = calculateSize(rect.height, nameWindowHeight);
        rect.x = calculateSize(rect.x, windowX);
        rect.y = calculateSize(rect.y, windowY);
        return rect;
    };

    const Origin_inputWindowRect = Scene_Name.prototype.inputWindowRect;
    Scene_Name.prototype.inputWindowRect = function() {
        var rect = Origin_inputWindowRect.call(this);
        rect.width = calculateSize(rect.width, inputWindowWidth);
        rect.height = calculateSize(rect.height, inputWindowHeight);
        rect.x = calculateSize(rect.x, windowX);
        rect.y = windowY < 1 ? rect.y : windowY + this._editWindow.height + 8;
        return rect;
    };
}());
