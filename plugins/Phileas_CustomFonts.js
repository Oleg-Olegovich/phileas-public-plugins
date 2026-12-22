//=============================================================================
// Phileas_CustomFonts.js
//=============================================================================
// [Update History]
// 2024.April.21 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Handle empty font settings and supply defaults for font entries
// 2026.December.22 Ver1.0.2 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.2 Assigns custom fonts to custom font families
 * @author Phileas
 *
 * @param fonts
 * @text Fonts
 * @type struct<FontStruct>[]
 * 
 * @help
 * The feature is useful if you use plugins that work with fonts. For example, a library plugin or a questlog.
 * Usually, these plugins do not load a custom font unless it is installed on the player's system.
 * 
 * For example, you have a paper.woff font and you want to use it in the library plugin.
 * You can add a font to Phileas_CustomFonts, specify "paper.woff" in the "File" field, specify "BookFont" in the "Family" field.
 * After that, use "BookFont" in the settings of the desired plugin.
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
 
/*~struct~FontStruct:
 * @param Filename
 * @text Filename
 * @default mplus-2p-bold-sub.woff
 *
 * @param Family
 * @text Family
 * @default MyFont
 */

/*:ru
 * @target MZ
 * @plugindesc v1.0.2 Назначает кастомные шрифты кастомным семействам шрифтов
 * @author Phileas
 *
 * @param fonts
 * @text Шрифты
 * @type struct<FontStruct>[]
 * 
 * @help
 * Функция полезна, если вы используете плагины, которые работают со шрифтами. Например, плагин библиотеки или квестлога.
 * Как правило, эти плагины не загружают кастомный шрифт, если он не установлен в системе игрока.
 * 
 * К примеру, у вас шрифт paper.woff и вы хотите его использовать в плагине библиотеки.
 * Вы можете добавить шрифт в Phileas_CustomFonts, в поле "Файл" укажите "paper.woff", в поле "Семейство" укажите "BookFont".
 * После этого используйте "BookFont" в настройках нужного плагина.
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
 
/*~struct~FontStruct:ru
 * @param Filename
 * @text Файл
 * @default mplus-2p-bold-sub.woff
 *
 * @param Family
 * @text Семейство
 * @default MyFont
 */

(function() {
    var parameters = PluginManager.parameters("Phileas_CustomFonts");
    var fonts = JSON.parse(parameters["fonts"] || "[]");
    for (let i = 0; i < fonts.length; ++i) {
        fonts[i] = JSON.parse(fonts[i]);
        const filename = fonts[i].Filename?.trim();
        const family = fonts[i].Family?.trim();
        if (filename && family) FontManager.load(family, filename);
    }
}());
