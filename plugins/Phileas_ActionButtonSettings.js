//=============================================================================
// Phileas_ActionButtonSettings.js
//=============================================================================
// [Update History]
// 2024.August.17 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Restore the default fast-forward mode for new games and old saves
// 2026.December.14 Ver1.0.2 Document compatibility with Options Manager and Skipping Messages in either plugin order
// 2026.December.22 Ver1.0.3 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.3 Customization of action (OK) button features
 * @author Phileas
 *
 * @command disableFastForward
 * @text Disable fast forward
 *
 * @command enableFastForward
 * @text Enable fast forward
 * 
 * @command enableOnlyMessagesFastForward
 * @text Enable fast forward for messages only
 * 
 * 
 * @help
 * 
 * The current version of the plugin controls the game acceleration
 * function when pressing the action key (OK, Enter, space bar, Z, LMB).
 * 
 * You can disable this feature, enable it, or enable fast forward for messages only
 * (at the same time, characters on the map, animations, etc. will not speed up).
 * 
 * Use the plugin commands!
 * 
 * The plugin is compatible with Phileas' Skipping Messages 1.4.4 or later:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_SkippingMessages.js
 * Options Manager 1.5.12 or later is compatible in either plugin order:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_OptionsManager.js
 * 
 * You can always write to the author if you need other features or even plugins.
 * Patreon: https://www.patreon.com/treeverse_games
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
 * @plugindesc v1.0.3 Кастомизация функций кнопки действия (OK)
 * @author Phileas
 *
 * @command disableFastForward
 * @text Отключить ускорение
 *
 * @command enableFastForward
 * @text Включить ускорение
 * 
 * @command enableOnlyMessagesFastForward
 * @text Включить ускорение только для сообщений
 * 
 * 
 * @help
 * 
 * Текущая версия плагина управляет функцией ускорения игры
 * при зажатии клавиши действия (OK, Enter, пробел, Z, ЛКМ).
 * 
 * Вы можете отключить эту функции, включить её или включить
 * только для быстрой промотки сообщений (при этом персонажи на карте,
 * анимации и прочее ускоряться не будет).
 * 
 * Используйте команды плагина!
 * 
 * Плагин совместим с Phileas' Skipping Messages версии 1.4.4 и новее:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_SkippingMessages.js
 * Options Manager версии 1.5.12 и новее можно подключать в любом порядке:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_OptionsManager.js
 *
 * Вы всегда можете написать автору, если вам нужны другие функции или даже плагины.
 * Patreon: https://www.patreon.com/treeverse_games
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

(function() {

//-----------------------------------------------------------------------------
// MY CODE:

//-----------------------------------------------------------------------------
// Data
    
    PluginManager.registerCommand("Phileas_ActionButtonSettings", "enableFastForward", enableFastForward);
    PluginManager.registerCommand("Phileas_ActionButtonSettings", "disableFastForward", disableFastForward);
    PluginManager.registerCommand("Phileas_ActionButtonSettings", "enableOnlyMessagesFastForward", enableOnlyMessagesFastForward);

    // 0 - default (enabled), 1 - disabled, 2 - enabled for messages only.
    var fastForwardMode = 0;

//-----------------------------------------------------------------------------
// Main

    function enableFastForward() {
        fastForwardMode = 0;
    }

    function disableFastForward() {
        fastForwardMode = 1;
    }

    function enableOnlyMessagesFastForward() {
        fastForwardMode = 2;
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasFastForwardMode = fastForwardMode;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        fastForwardMode = contents.phileasFastForwardMode ?? 0;
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        enableFastForward();
    };

    const Origin_Scene_Map_isFastWorward = Scene_Map.prototype.isFastForward;
    Scene_Map.prototype.isFastForward = function() {
        if (fastForwardMode != 0) {
            return false;
        }

        return Origin_Scene_Map_isFastWorward.call(this);
    };

    const Origin_Window_ScrollText_isFastWorward = Window_ScrollText.prototype.isFastForward;
    Window_ScrollText.prototype.isFastForward = function() {
        if (fastForwardMode == 1) {
            return false;
        }

        return Origin_Window_ScrollText_isFastWorward.call(this);
    };

    const Origin_Window_BattleLog_isFastWorward = Window_BattleLog.prototype.isFastForward;
    Window_BattleLog.prototype.isFastForward = function() {
        if (fastForwardMode == 1) {
            return false;
        }

        return Origin_Window_BattleLog_isFastWorward.call(this);
    };

    const Origin_Window_Message_updateShowFast = Window_Message.prototype.updateShowFast;
    Window_Message.prototype.updateShowFast = function() {
        if (fastForwardMode != 1) {
            Origin_Window_Message_updateShowFast.call(this);
        }
    };
}());
