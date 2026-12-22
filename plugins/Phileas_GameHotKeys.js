//=============================================================================
// Phileas_GameHotKeys.js
//=============================================================================
// [Update History]
// 2023.July.17 Ver1.0.0 First Release
// 2023.August.24 Ver1.0.1 Fixed gamepad
// 2024.January.19 Ver1.1.0 Added common event block
// 2024.January.21 Ver1.1.1 Added the disable command
// 2024.January.29 Ver1.1.2 Common events are set via the common events menu
// 2025.January.01 Ver1.2.0 Removed unused event listeners
// 2025.January.01 Ver1.2.1 Added cache cleanup when starting a new game
// 2025.August.13 Ver1.2.2 Fixed gamepad handling
// 2026.December.13 Ver1.2.3 Suspend game shortcuts while the text input scene is active
// 2026.December.22 Ver1.2.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.2.4 Assigns common events and switches to keyboard, gamepad, and mouse keys
 * @author Phileas
 *
 * @param Common events
 * @type struct<CommonEvents>[]
 * @default []
 *
 * @param Switches
 * @type struct<Switches>[]
 * @default []
 *
 *
 * @command setHotKeysState
 * @text Controller
 * @desc Enables or disables hot keys.
 *
 * @arg enableHotKeys
 * @text Enable
 * @type boolean
 * @desc If this option is on, hotkeys are active.
 * @default true
 *
 * @help
 * The plugin has 2 parameters: Common Events and Switches. They differ only in one field: in Common Events, the number of the common event is set, and in Switch - the switch. The other fields are shared:
 * - Device type - the device that you want to track clicks on.
 * - Key name - string identifier of the button.
 * - Key number - numeric identifier of the button.
 *
 * Since version 1.1.0, Common Events can block retriggering until they finish.
 *
 * The plugin provides one command:
 * - Controller - allows to enable and disable hotkeys.
 *
 * First, the plugin searches for the Key name in the standard dictionaries of the engine. If you haven't redefined them, then they look like this:
 * 
 * keyBoard:
 *     9: "tab", // tab
 *     13: "ok", // enter
 *     16: "shift", // shift
 *     17: "control", // control
 *     18: "control", // alt
 *     27: "escape", // escape
 *     32: "ok", // space
 *     33: "pageup", // pageup
 *     34: "pagedown", // pagedown
 *     37: "left", // left arrow
 *     38: "up", // up arrow
 *     39: "right", // right arrow
 *     40: "down", // down arrow
 *     45: "escape", // insert
 *     81: "pageup", // Q
 *     87: "pagedown", // W
 *     88: "escape", // X
 *     90: "ok", // Z
 *     96: "escape", // numpad 0
 *     98: "down", // numpad 2
 *     100: "left", // numpad 4
 *     102: "right", // numpad 6
 *     104: "up", // numpad 8
 *     120: "debug" // F9
 * gamepad:
 *     0: "ok", // A
 *     1: "cancel", // B
 *     2: "shift", // X
 *     3: "menu", // Y
 *     4: "pageup", // LB
 *     5: "pagedown", // RB
 *     12: "up", // D-pad up
 *     13: "down", // D-pad down
 *     14: "left", // D-pad left
 *     15: "right" // D-pad right
 * mouse:
 *     0: "left"
 *     1: "middle"
 *     2: "right"
 *
 * If the plugin has not found the Key name, then it takes the value of Key number.
 *
 * When the player presses a keyboard, gamepad, or mouse button, the plugin checks for an assigned common event or switch.
 * If a general event is assigned, it is executed. It is not recommended to specify a parallel or automatic event. If a switch is assigned, its value is reversed.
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

/*~struct~CommonEvents:
 * @param Device type
 * @type combo
 * @option Keyboard
 * @option Gamepad
 * @option Mouse
 * @default Keyboard
 *
 * @param Key number
 * @type number
 * @default 0
 *
 * @param Key name
 * @type name
 * @desc Special key name
 * @default name
 *
 * @param Common event
 * @desc The general event will be executed. It is not recommended to use parallel and automatic events here.
 * @type common_event
 * @default 1
 *
 * @param Block
 * @desc If true, the event can be retriggered only after it completes execution.
 * @type boolean
 * @default true
 */

/*~struct~Switches:
 * @param Device type
 * @type combo
 * @option Keyboard
 * @option Gamepad
 * @option Mouse
 * @default Keyboard
 *
 * @param Key number
 * @type number
 * @default 0
 *
 * @param Key name
 * @desc Special key name
 * @default name
 *
 * @param Switch
 * @desc The switch will change the value to the opposite.
 * @type switch
 */
 
/*:ru
 * @target MZ
 * @plugindesc v1.2.4 Назначает общие события и переключатели на клавиши клавиатуры, геймпада и мыши
 * @author Phileas
 *
 * @param Common events
 * @text Общие события
 * @type struct<CommonEvents>[]
 * @default []
 *
 * @param Switches
 * @text Переключатели
 * @type struct<Switches>[]
 * @default []
 *
 * @command setHotKeysState
 * @text Контроллер
 * @desc Включает и отключает горячие клавиши
 *
 * @arg enableHotKeys
 * @text Включить
 * @type boolean
 * @desc Если параметр включён, горячие клавиши активны.
 * @default true
 *
 * @help
 * Плагин имеет 2 параметра: Общие события и Переключатели. Они отличаются только одним полем: в Common Events задается номер общего события, а в Switch - переключатель. Остальные поля являются общими:
 * - Тип устройства - устройство, на котором вы хотите отслеживать клики.
 * - Имя клавиши - строковый идентификатор кнопки.
 * - Номер клавиши - числовой идентификатор кнопки.
 *
 * Начиная с версии 1.1.0, в Общих событиях можно включить блокировку. Если она включена, то повторно стриггерить событие можно будет только после того, как оно завершит выполнение.
 *
 * Плагин предоставляет одну команду:
 *  - Контроллер - позволяет включить и отключить горячие клавиши.
 *
 * Сначала плагин выполняет поиск названия ключа в стандартных словарях движка. Если вы не переопределили их, то они выглядят следующим образом:
 * 
 * клавиатура:
 *     9: "tab", // tab
 *     13: "ok", // enter
 *     16: "shift", // shift
 *     17: "control", // control
 *     18: "control", // alt
 *     27: "escape", // escape
 *     32: "ok", // space
 *     33: "pageup", // pageup
 *     34: "pagedown", // pagedown
 *     37: "left", // left arrow
 *     38: "up", // up arrow
 *     39: "right", // right arrow
 *     40: "down", // down arrow
 *     45: "escape", // insert
 *     81: "pageup", // Q
 *     87: "pagedown", // W
 *     88: "escape", // X
 *     90: "ok", // Z
 *     96: "escape", // numpad 0
 *     98: "down", // numpad 2
 *     100: "left", // numpad 4
 *     102: "right", // numpad 6
 *     104: "up", // numpad 8
 *     120: "debug" // F9
 * геймпад:
 *     0: "ok", // A
 *     1: "cancel", // B
 *     2: "shift", // X
 *     3: "menu", // Y
 *     4: "pageup", // LB
 *     5: "pagedown", // RB
 *     12: "up", // D-pad up
 *     13: "down", // D-pad down
 *     14: "left", // D-pad left
 *     15: "right" // D-pad right
 * мышь:
 *     0: "left"
 *     1: "middle"
 *     2: "right"
 *
 * Если плагин не нашел имя клавиши, то он принимает значение номера клавиши.
 *
 * Если во время игры была нажата клавиатура, геймпад или мышь, плагин проверяет, назначено ли клавише общее событие или переключатель.
 * Если назначено общее событие, оно выполняется. Не рекомендуется указывать параллельное или автоматическое событие. Если назначен переключатель, его значение меняется на обратное.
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

/*~struct~CommonEvents:ru
 * @param Device type
 * @text Тип устройства
 * @type combo
 * @option Keyboard
 * @option Gamepad
 * @option Mouse
 * @default Keyboard
 *
 * @param Key number
 * @text Номер клавиши
 * @type number
 * @default 0
 *
 * @param Key name
 * @text Имя клавиши
 * @type name
 * @desc Специальное имя клавиши
 * @default name
 *
 * @param Common event
 * @text Общее событие
 * @desc Будет выполнено общее событие. Здесь не рекомендуется использовать параллельные и автоматические события.
 * @type common_event
 * @default 1
 *
 * @param Block
 * @text Блокировка
 * @desc Если true, то повторно стриггерить событие можно будет только после того, как оно завершит выполнение.
 * @type boolean
 * @default true
 */

/*~struct~Switches:ru
 * @param Device type
 * @text Тип устройства
 * @type combo
 * @option Keyboard
 * @option Gamepad
 * @option Mouse
 * @default Keyboard
 *
 * @param Key number
 * @text Номер клавиши
 * @type number
 * @default 0
 *
 * @param Key name
 * @text Имя клавиши
 * @desc Специальное имя клавиши
 * @default name
 *
 * @param Switch
 * @text Переключатель
 * @desc Переключатель изменит значение на противоположное.
 * @type switch
 */

(function() {

//--------DATA:
    const phileasMouseKeyMap = {
        "left": 0,
        "middle": 1,
        "right": 2
    }

    var parameters = PluginManager.parameters("Phileas_GameHotKeys");
    var commonEventHotKeys = parsePluginParam(parameters["Common events"]);
    var switchHotKeys = parsePluginParam(parameters["Switches"]);
    var cehkKeyboard = {};
    var cehkGamepad = {};
    var cehkMouse = {};
    var shkKeyboard = {};
    var shkGamepad = {};
    var shkMouse = {};
    
    var disableHotKeys = false;

    PluginManager.registerCommand("Phileas_GameHotKeys", "setHotKeysState", setHotKeysStateByCommand);

//-----------------------------------------------------------------------------
// MY CODE
    function parsePluginParam(data) {
        let arr = JSON.parse(data || "[]");
        for (let i = 0; i < arr.length; ++i) {
            arr[i] = JSON.parse(arr[i]);
        }
        
        return arr;
    }
    
    function getKeyByValue(object, value) {
        return Object.keys(object).find(key => object[key] === value);
    }
    
    function setHotKeysDictionaries(array, keyboardDict, gamepadDict, mouseDict, value) {
        for (let i = 0; i < array.length; ++i) {
            let code = array[i]["Key number"];
            let name = array[i]["Key name"];
            if (array[i]["Device type"] == "Keyboard") {
                let nameCode = getKeyByValue(Input.keyMapper, name);
                keyboardDict[nameCode == undefined ? code : nameCode] = Number(array[i][value]);
            }
            else if (array[i]["Device type"] == "Gamepad") {
                let nameCode = getKeyByValue(Input.gamepadMapper, name);
                gamepadDict[nameCode == undefined ? code : nameCode] = Number(array[i][value]);
            }
            else if (array[i]["Device type"] == "Mouse") {
                let nameCode = phileasMouseKeyMap[name];
                mouseDict[nameCode == undefined ? code : nameCode] = Number(array[i][value]);
            }
        }
    }
    
    function setCommonEventHotKeysDictionaries() {
        cehkKeyboard = {};
        cehkGamepad = {};
        cehkMouse = {};
        setHotKeysDictionaries(commonEventHotKeys, cehkKeyboard, cehkGamepad, cehkMouse, "Common event");
        
        for (let i = 0; i < commonEventHotKeys.length; ++i) {
            if (commonEventHotKeys[i]["Block"] == "true") {
                let id = Number(commonEventHotKeys[i]["Common event"]);
                const list = $dataCommonEvents[id]?.list;
                if (list) {
                    list.phileasGameHotKeysBlock = true;
                    list.phileasEventId = id;
                }
            }
        }
    }
    
    function setSwitchHotKeysDictionaries() {
        shkKeyboard = {};
        shkGamepad = {};
        shkMouse = {};
        setHotKeysDictionaries(switchHotKeys, shkKeyboard, shkGamepad, shkMouse, "Switch");
    }
    
    function isCommonEventRunning(id, list) {
        const roots = [
            $gameMap?._interpreter, $gameTroop?._interpreter,
            ...($gameMap?.events() ?? []).map(event => event._interpreter),
            ...($gameMap?._commonEvents ?? []).map(event => event._interpreter)
        ];
        let source;
        for (const root of roots) {
            for (let interpreter = root; interpreter; interpreter = interpreter._childInterpreter) {
                if (!interpreter.isRunning()) continue;
                if (interpreter._phileasHotKeysEventId === id) return true;

                // Older saves lost the non-index properties on command arrays.
                if (interpreter._phileasHotKeysEventId === undefined &&
                    interpreter._list.length === list.length) {
                    source ??= JSON.stringify(list);
                    if (JSON.stringify(interpreter._list) === source) return true;
                }
            }
        }
        return false;
    }

    function triggerPhileasCommonEvent(id) {
        const list = $dataCommonEvents?.[id]?.list;
        if (!list || !$gameTemp) return;
        if (list.phileasGameHotKeysBlock &&
            ($gameTemp._commonEventQueue.includes(id) || isCommonEventRunning(id, list))) return;

        $gameTemp.reserveCommonEvent(id);
    }
    
    function triggerPhileasSwitch(id) {
        if (id != undefined && $gameSwitches) {
            let s = $gameSwitches.value(id);
            $gameSwitches.setValue(id, !s);
        }
    }
    
    function hotKeysSuppressed() {
        return disableHotKeys || (typeof Scene_PhileasInput !== "undefined" &&
            SceneManager._scene instanceof Scene_PhileasInput);
    }

    function triggerPhileasKeyboard(code) {
        if (hotKeysSuppressed()) {
            return;
        }
        
        triggerPhileasCommonEvent(cehkKeyboard[code]);
        triggerPhileasSwitch(shkKeyboard[code]);
    }
    
    function triggerPhileasGamepad(code) {
        if (hotKeysSuppressed()) {
            return;
        }
        
        triggerPhileasCommonEvent(cehkGamepad[code]);
        triggerPhileasSwitch(shkGamepad[code]);
    }
    
    function triggerPhileasMouse(code) {
        if (hotKeysSuppressed()) {
            return;
        }
        
        triggerPhileasCommonEvent(cehkMouse[code]);
        triggerPhileasSwitch(shkMouse[code]);
    }
    
    function phileasHotKeysKeyDownHandler(event) {
        if (!event.repeat) triggerPhileasKeyboard(event.keyCode);
    }
    
    function phileasHotKeysMouseDownHandler(event) {
        triggerPhileasMouse(event.button);
    }

    function setHotKeysState(newValue) {
        if (disableHotKeys === newValue) {
            return;
        }

        disableHotKeys = newValue;

        if (disableHotKeys) {
            document.removeEventListener("keydown", phileasHotKeysKeyDownHandler);
            document.removeEventListener("mousedown", phileasHotKeysMouseDownHandler);
        } else {
            document.addEventListener("keydown", phileasHotKeysKeyDownHandler);
            document.addEventListener("mousedown", phileasHotKeysMouseDownHandler);
        }
    }
    
    function setHotKeysStateByCommand(params) {
        setHotKeysState(params["enableHotKeys"] != "true");
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE
    
    const Origin_updateGamepadState = Input._updateGamepadState;
    Input._updateGamepadState = function(gamepad) {
        if (disableHotKeys == true) {
            Origin_updateGamepadState.call(this, gamepad);
            return;
        }

        const lastState = (this._gamepadStates[gamepad.index] || []).slice(0);
        Origin_updateGamepadState.call(this, gamepad);
        let state = this._gamepadStates[gamepad.index];

        for (let i = 0; i < state.length; ++i) {
            if (state[i] == true && lastState[i] != true) {
                triggerPhileasGamepad(i);
            }
        }
    };
    
    const Origin_setup = Game_Interpreter.prototype.setup;
    Game_Interpreter.prototype.setup = function(list, eventId) {
        Origin_setup.call(this, list, eventId);
        this._phileasHotKeysEventId = list?.phileasGameHotKeysBlock ? list.phileasEventId : 0;
    };
    
    const Origin_loaded = Scene_Boot.prototype.onDatabaseLoaded;
    Scene_Boot.prototype.onDatabaseLoaded = function() {
        Origin_loaded.call(this);
        
        setCommonEventHotKeysDictionaries();
        setSwitchHotKeysDictionaries();
        
        document.addEventListener("keydown", phileasHotKeysKeyDownHandler);
        document.addEventListener("mousedown", phileasHotKeysMouseDownHandler);
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        setHotKeysState(false);
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasDisableHotKeys = disableHotKeys;
        return contents;
    };
    
    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        setHotKeysState(contents.phileasDisableHotKeys ?? false);
    };
    
}());
