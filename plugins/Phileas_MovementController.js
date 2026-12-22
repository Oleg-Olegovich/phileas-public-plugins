//=============================================================================
// Phileas_MovementController.js
//=============================================================================
// [Update History]
// 2024.May.30 Ver1.0.0 First Release
// 2024.May.30 Ver1.0.1 Fixed switch parameters
// 2024.August.07 Ver1.0.2 Diagonal movement compatibility
// 2026.December.13 Ver1.0.3 Invert only the player movement direction
// 2026.December.22 Ver1.0.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.4 Controls the movement of the player and events
 * @author Phileas
 *
 * @param playerMovementSwitch
 * @text Player movement switch
 * @type switch
 * @default 0
 * @desc If this switch is on, the player will not move.
 * 
 * @param eventsMovementSwitch
 * @text Events movement switch
 * @type switch
 * @default 0
 * @desc If this switch is on, events will not move.
 *
 * @param saveState
 * @text Save command state
 * @type boolean
 * @default true
 * @desc If true, the movement state will be restored when the save is loaded. Relevant if you use plugin commands.
 *
 *
 * @command disallowPlayerMovement
 * @text Disallow player movement
 * @desc Disables player movement.
 *
 * @command allowPlayerMovement
 * @text Allow player movement
 * @desc Enables player movement.
 * 
 * @command disallowEventsMovement
 * @text Disallow events movement
 * @desc Disables events movement.
 *
 * @command allowEventsMovement
 * @text Allow events movement
 * @desc Enables events movement.
 * 
 * @command switchInversion
 * @text Switch the inversion
 * @desc Enables or disables player movement inversion.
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
 * 
 * @help
 * Controls player movement and events.
 * Plugin commands:
 * - Disallow player movement - blocks player movement through input.
 * - Allow player movement - removes the blockage of player movement.
 * - Disallow events movement - blocks the movement of events on the map.
 * - Allow events movement - removes the blocking of the movement of events.
 * - Switch the inversion - inverts the player's movement through input.
 *
 * You can control the movement through the switches that are set in the plugin parameters,
 * or through the plug-in commands. Whichever is more convenient for you.
 *
 * Usage example: A mini-game that uses arrows or a pointer, during which
 * the player character must not move.
 * For the player, movement is blocked only through input.
 * Even with the switch on, you can specify a route through the event command.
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
 * @plugindesc v1.0.4 Контроль движения игрока и событий
 * @author Phileas
 *
 * @param playerMovementSwitch
 * @text Переключатель движения игрока
 * @type switch
 * @default 0
 * @desc Если переключатель включён, игрок не будет двигаться.
 * 
 * @param eventsMovementSwitch
 * @text Переключатель движения событий
 * @type switch
 * @default 0
 * @desc Если переключатель включён, события не будут двигаться.
 *
 * @param saveState
 * @text Сохранить состояние команды
 * @type boolean
 * @default true
 * @desc Если true, состояние движения будет восстаналиваться при загрузке сохранения. Актуально, если вы используете команды плагина.
 * 
 * 
 * @command disallowPlayerMovement
 * @text Запретить движение игрока
 * @desc Выключает движение игрока.
 *
 * @command allowPlayerMovement
 * @text Разрешить движение игрока
 * @desc Включает движение игрока.
 * 
 * @command disallowEventsMovement
 * @text Запретить движение событий
 * @desc Выключает движение событий.
 *
 * @command allowEventsMovement
 * @text Разрешить движение событий
 * @desc Включает движение событий.
 * 
 * @command switchInversion
 * @text Переключить инверсию
 * @desc Включает или выключает инверсию движения игрока.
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
 * 
 * @help
 * Контролирует движение игрока и событий.
 * Команды плагина:
 * - Запретить движение игрока - блокирует движение игрока через ввод.
 * - Разрешить движение игрока - снимает блокировку движения игрока.
 * - Запретить движение событий - блокирует движение событий на карте.
 * - Разрешить движение событий - снимает блокировку движения событий.
 * - Переключить инверсию - инвертирует движение игрока через ввод.
 * 
 * Вы можете управлять движением через переключатели, которые задаются
 * в параметрах плагина, или через команды плагина. Как вам удобнее.
 * 
 * Пример использования: мини-игра, в которой используются стрелки или указатель,
 * во время которой персонаж игрока не должен двигаться.
 * Для игрока движение блокируется только через ввод.
 * Даже при включённом переключателе вы можете указать маршрут через команду события.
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
    var parameters = PluginManager.parameters("Phileas_MovementController");
    var playerMovementSwitch = parameters["playerMovementSwitch"] || 0;
    var eventsMovementSwitch = parameters["eventsMovementSwitch"] || 0;
    var saveState = parameters["saveState"] == "true";
    var stopPlayer = false;
    var stopEvents = false;
    var horizontalInversion = false;
    var verticalInversion = false;
    
    PluginManager.registerCommand("Phileas_MovementController", "disallowPlayerMovement", disallowPlayerMovement);
    PluginManager.registerCommand("Phileas_MovementController", "allowPlayerMovement", allowPlayerMovement);
    PluginManager.registerCommand("Phileas_MovementController", "disallowEventsMovement", disallowEventsMovement);
    PluginManager.registerCommand("Phileas_MovementController", "allowEventsMovement", allowEventsMovement);
    PluginManager.registerCommand("Phileas_MovementController", "switchInversion", switchInversion);

    function disallowPlayerMovement() {
        stopPlayer = true;
    }

    function allowPlayerMovement() {
        stopPlayer = false;
    }

    function disallowEventsMovement() {
        stopEvents = true;
    }

    function allowEventsMovement() {
        stopEvents = false;
    }

    function switchInversion(params) {
        horizontalInversion = params["horizontalInversion"] == "true";
        verticalInversion = params["verticalInversion"] == "true";
    }

    const horizontalDirections = [0, 3, 2, 1, 6, 5, 4, 9, 8, 7];
    const verticalDirections = [0, 7, 8, 9, 4, 5, 6, 1, 2, 3];

//-----------------------------------------------------------------------------
// MODIFIED CODE
    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        stopPlayer = false;
        stopEvents = false;
        horizontalInversion = false;
        verticalInversion = false;
    };
    
    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        if (saveState) {
            contents.phileasStopPlayer = stopPlayer;
            contents.phileasStopEvents = stopEvents;
            contents.phileasHorizontalInversion = horizontalInversion;
            contents.phileasVerticalInversion = verticalInversion;
        }
        
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        stopPlayer = saveState && (contents.phileasStopPlayer ?? false);
        stopEvents = saveState && (contents.phileasStopEvents ?? false);
        horizontalInversion = saveState && (contents.phileasHorizontalInversion ?? false);
        verticalInversion = saveState && (contents.phileasVerticalInversion ?? false);
    };

    const Origin_getInputDirection = Game_Player.prototype.getInputDirection;
    Game_Player.prototype.getInputDirection = function() {
        let direction = Origin_getInputDirection.call(this);
        if (horizontalInversion) direction = horizontalDirections[direction] ?? direction;
        if (verticalInversion) direction = verticalDirections[direction] ?? direction;
        return direction;
    };

    const Origin_moveByInput = Game_Player.prototype.moveByInput;
    Game_Player.prototype.moveByInput = function() {
        if (stopPlayer || playerMovementSwitch > 0 && $gameSwitches.value(playerMovementSwitch) == true) {
            return;
        }

        Origin_moveByInput.call(this);
    };

    const Origin_updateSelfMovement = Game_Event.prototype.updateSelfMovement;
    Game_Event.prototype.updateSelfMovement = function() {
        if (stopEvents || eventsMovementSwitch > 0 && $gameSwitches.value(eventsMovementSwitch) == true) {
            return;
        }

        Origin_updateSelfMovement.call(this);
    };
}());
