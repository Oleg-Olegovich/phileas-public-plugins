//=============================================================================
// Phileas_PlayerImmobilizer_MV.js
//=============================================================================
// [Update History]
// 2023.June.21 Ver1.0.0 First Release
// 2023.August.13 Ver1.2.0 Added save state parameter. The movement state is reset when a new game starts.
// 2026.December.14 Ver1.2.1 Clarify MIT distribution terms and make the credits request optional
// 2026.December.22 Ver1.2.2 Update support and catalog links in the plugin help

/*:
 * @target MV
 * @plugindesc v1.2.2 Prohibit the player's movement
 * @author Phileas
 *
 * @param Movement switch
 * @text Movement switch
 * @type switch
 * @default 0
 * @desc If this switch is on, the player will not move.
 *
 * 
 * @help
 * Allows you to prohibit the player's movement. 
 * Usage example: A mini-game that uses arrows or a pointer, during which the player character should not move.
 *
 * You can control the movement through the switch that is set in the plugin parameters.
 *
 * The plugin only blocks movement through input. Even with the switch on, you can specify a route via the events command.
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
 * @plugindesc v1.2.2 Блокирует движение персонажа игрока
 * @author Phileas
 *
 * @param Movement switch
 * @text Переключатель движения
 * @type switch
 * @default 0
 * @desc Если переключатель включён, игрок не будет двигаться.
 *
 * 
 * @help
 * Позволяет запретить движение персонажа игрока.
 * Пример использования: мини-игра, в которой используются стрелки или указатель, во время которой персонаж игрока не должен двигаться.
 *
 * Вы можете управлять движением через переключатель, который задаётся в параметрах плагина.
 *
 * Плагин блокирует только движение через ввод. Даже при включённом переключателе вы можете указать маршрут через команду события.
 *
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
    var parameters = PluginManager.parameters("Phileas_PlayerImmobilizer_MV");
    var movementSwitch = parameters["Movement switch"] || 0;

//-----------------------------------------------------------------------------
// MODIFIED CODE
    const Origin_move = Game_Player.prototype.moveByInput;
    Game_Player.prototype.moveByInput = function() {
        if (movementSwitch > 0 && $gameSwitches.value(movementSwitch) == true) {
            return;
        }
        
        Origin_move.call(this);
    };
}());
