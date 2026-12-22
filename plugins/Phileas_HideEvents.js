//=============================================================================
// Phileas_HideEvents.js
//=============================================================================
// [Update History]
// 2025.December.1 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Hide event sprites and reset visibility on New Game
// 2026.December.22 Ver1.0.2 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.2 Hide&show events
 * @author Phileas
 *
 * @command hideAllEventSprites
 * @text Hide All Events
 *
 * @command showAllEventSprites
 * @text Show All Events
 *
 * 
 * @help
 * 
 * The plugin hides and displays event graphics using commands.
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
 * @plugindesc v1.0.2 Скрытие/отображение событий
 * @author Phileas
 *
 * @command hideAllEventSprites
 * @text Скрыть все события
 *
 * @command showAllEventSprites
 * @text Показать все события
 * 
 * 
 * @help
 * 
 * Плагин скрывает и отображает графику событий с помощью команд.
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

    let $eventSpritesVisible = true;


//-----------------------------------------------------------------------------
// Commands
    
    PluginManager.registerCommand("Phileas_HideEvents", "hideAllEventSprites", hideAllEventSpritesByCommand);
    PluginManager.registerCommand("Phileas_HideEvents", "showAllEventSprites", showAllEventSpritesByCommand);

    function hideAllEventSpritesByCommand() {
        $eventSpritesVisible = false;
    }

    function showAllEventSpritesByCommand() {
        $eventSpritesVisible = true;
    }


//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_Sprite_Character_updateVisibility = Sprite_Character.prototype.updateVisibility;
    Sprite_Character.prototype.updateVisibility = function() {
        Origin_Sprite_Character_updateVisibility.call(this);
        if (!$eventSpritesVisible && this._character instanceof Game_Event) {
            this.visible = false;
        }
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        showAllEventSpritesByCommand();
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasEventSpritesVisible = $eventSpritesVisible;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        $eventSpritesVisible = contents.phileasEventSpritesVisible === undefined
            ? true
            : contents.phileasEventSpritesVisible;
    };

}());
