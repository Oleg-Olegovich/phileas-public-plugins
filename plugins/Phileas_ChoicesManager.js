//=============================================================================
// Phileas_ChoicesManager.js
//=============================================================================
// [Update History]
// 2025.November.08 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Correct branch mapping and keep choices across message pages
// 2026.December.14 Ver1.0.2 Skip all choice branches when the entire list is hidden
// 2026.December.22 Ver1.0.3 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.3 Advanced choices window management
 * @author Phileas
 * 
 * @param combineChoices
 * @text Combine Choices
 * @desc Combines consecutive "Show Choices" commands into a single list
 * @type boolean
 * @default false
 * 
 * 
 * @command hideChoice
 * @text Hide Choice
 *
 * @arg id
 * @text Choice ID
 * @type number
 * @desc The choices numbering starts from 1
 * @min 1
 * @default 1
 *
 * @arg condition
 * @text Condition
 * @desc Examples: "true", "$gameSwitches.value(5) === false"
 * @default true
 * 
 * 
 * @command disableChoice
 * @text Disable Choice
 *
 * @arg id
 * @text Choice ID
 * @type number
 * @desc The choices numbering starts from 1
 * @min 1
 * @default 1
 *
 * @arg condition
 * @text Condition
 * @desc Examples: "true", "$gameSwitches.value(5) === false"
 * @default true
 * 
 * 
 * @help
 * 
 * The plugin extends the choice window:
 * 1) Combining consecutive selection windows into one.
 * 2) Hiding choices by condition.
 * 3) Disabling choices by condition.
 * The functionality will be expanded according to user requests.
 * 
 * Parameters:
 * 1) "Combine Choices"
 *    If there are several "Show Choices" commands
 *    in the event one after the other, their choices will be combined
 *    in one list. The last command that allows cancellation determines
 *    what happens when the player cancels.
 * 
 * Commands:
 * 1) "Hide Choice"
 *    Hides the choice in the next choices window if
 *    the condition is fulfilled. The condition is set by the JS code.
 *    Examples of conditions:
 *    "true" - the choice is always hidden
 *    "$gameSwitches.value(5) === false" - the switch with the index 5 is off
 *    "$gameVariables.value(3) > 5" - variable 3 is greater than 5
 * 2) "Disable Choice"
 *    Disables the choice in the next choices window if
 *    the condition is met (similar to the previous command).
 *    The choice will be displayed in the window, but it cannot be selected.
 *
 * Script calls:
 * 1) hideChoice(id, condition)
 *     An analog of the "Hide Choice" command. Example:
 *     hideChoice(2, "$gameSwitches.value(5) === false");
 * 2) disableChoice(id, condition)
 *
 * This plugin is compatible with my other plugins,
 * for example - Phileas_InputSubWindowsInMessage (displays choices inside the message window).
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
 * @plugindesc v1.0.3 Расширенное управление окном выборов
 * @author Phileas
 * 
 * @param combineChoices
 * @text Объединять выборы
 * @desc Объединяет последовательные команды "Показать выбор" в один список
 * @type boolean
 * @default false
 * 
 * 
 * @command hideChoice
 * @text Скрыть опцию выбора
 *
 * @arg id
 * @text ID выбора
 * @type number
 * @desc Нумерация выборов начинается с 1
 * @min 1
 * @default 1
 *
 * @arg condition
 * @text Условие
 * @desc Примеры: "true", "$gameSwitches.value(5) === false"
 * @default true
 * 
 * 
 * @command disableChoice
 * @text Отключить опцию выбора
 *
 * @arg id
 * @text ID выбора
 * @type number
 * @desc Нумерация выборов начинается с 1
 * @min 1
 * @default 1
 *
 * @arg condition
 * @text Условие
 * @desc Примеры: "true", "$gameSwitches.value(5) === false"
 * @default true
 * 
 * 
 * @help
 * 
 * Плагин расширяет управление окном выборов:
 * 1) Объединение последовательных окон выбора в одно.
 * 2) Скрытие опций по условию.
 * 3) Отключение опций по условию.
 * Функционал будет расширяться по запросам пользователей.
 * 
 * Параметры:
 * 1) "Объединять выборы"
 *    Если в событии несколько команд "Показать выбор"
 *    идут одна за другой, то их опции будут объединены
 *    в один список. Действие при отмене задаёт последняя команда,
 *    в которой разрешена отмена.
 * 
 * Команды:
 * 1) "Скрыть опцию выбора"
 *    Скрывает опцию в следующем окне выбора, если
 *    выполняется условие. Условие задаётся JS-кодом.
 *    Примеры условий:
 *    "true" - опция всегда скрывается
 *    "$gameSwitches.value(5) === false" - переключатель
 *                                 с индексом 5 выключен
 *    "$gameVariables.value(3) > 5" - переменная с
 *                             индексом 3 больше 5
 * 2) "Отключить опцию выбора"
 *    Отключает опцию в следующем окне выбора, если
 *    выполняется условие (по аналогии с предыдущей командой).
 *    Опция будет отображаться в окне, но её нельзя будет выбрать.
 * 
 * Скрипты:
 * 1) hideChoice(id, condition)
 *    Аналог команды "Скрыть опцию выбора". Пример:
 *    hideChoice(2, "$gameSwitches.value(5) === false");
 * 2) disableChoice(id, condition)
 * 
 * Этот плагин совместим с другими моими плагинами,
 * например - Phileas_InputSubWindowsInMessage (отображает выборы внутри окна сообщения).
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

    "use strict";

//-----------------------------------------------------------------------------
// MY CODE

//-----------------------------------------------------------------------------
// Data

    const $parameters = PluginManager.parameters("Phileas_ChoicesManager");
    const $combineChoices = $parameters["combineChoices"] === "true";


//-----------------------------------------------------------------------------
// API

    window.hideChoice = function(id, condition) {
        $gameMessage.hideChoice(id - 1, condition);
    };

    window.disableChoice = function(id, condition) {
        $gameMessage.disableChoice(id - 1, condition);
    };


//-----------------------------------------------------------------------------
// Commands

    PluginManager.registerCommand("Phileas_ChoicesManager", "hideChoice", hideChoiceByCommand);
    PluginManager.registerCommand("Phileas_ChoicesManager", "disableChoice", disableChoiceByCommand);

    function hideChoiceByCommand(params) {
        const id = Number(params["id"]) - 1;
        const condition = params["condition"];
        $gameMessage.hideChoice(id, condition);
    }

    function disableChoiceByCommand(params) {
        const id = Number(params["id"]) - 1;
        const condition = params["condition"];
        $gameMessage.disableChoice(id, condition);
    }


//-----------------------------------------------------------------------------
// Objects

    Game_Message.prototype.hideChoice = function(id, condition) {
        const flag = eval(condition);
        this._hiddenChoices[id] = flag;
    };

    Game_Message.prototype.disableChoice = function(id, condition) {
        const flag = eval(condition);
        this._disabledChoices[id] = flag;
    };

    Game_Message.prototype.isChoiceHidden = function(id) {
        return !!this._hiddenChoices[id];
    };

    Game_Message.prototype.isChoiceDisabled = function(id) {
        return !!this._disabledChoices[id];
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

//-----------------------------------------------------------------------------
// Windows

    const Origin_Window_ChoiceList_makeCommandList = Window_ChoiceList.prototype.makeCommandList;
    Window_ChoiceList.prototype.makeCommandList = function() {
        Origin_Window_ChoiceList_makeCommandList.call(this);
        for (var i = 0; i < this._list.length; ++i) {
            if ($gameMessage.isChoiceDisabled(i)) {
                this._list[i].enabled = false;
            }
        }
    };

    const Origin_Window_ChoiceList_drawItem = Window_ChoiceList.prototype.drawItem;
    Window_ChoiceList.prototype.drawItem = function(index) {
        this.changePaintOpacity(!$gameMessage.isChoiceDisabled(index));
        Origin_Window_ChoiceList_drawItem.call(this, index);
    };


//-----------------------------------------------------------------------------
// Objects

    const Origin_Game_Message_clear = Game_Message.prototype.clear;
    Game_Message.prototype.clear = function() {
        const hasMorePages = this._nextTexts?.length > 0;
        Origin_Game_Message_clear.call(this);
        if (hasMorePages) {
            return;
        }
        this._hiddenChoices = [];
        this._disabledChoices = [];
        this._choicesMap = [];
    };

    const Origin_Game_Message_setChoices = Game_Message.prototype.setChoices;
    Game_Message.prototype.setChoices = function(choices, defaultType, cancelType) {
        const visibleChoices = [];
        const disabledChoices = [];
        const choicesMap = [];
        for (let i = 0; i < choices.length; ++i) {
            if (!this.isChoiceHidden(i)) {
                visibleChoices.push(choices[i]);
                disabledChoices.push(this.isChoiceDisabled(i));
                choicesMap.push(i);
            }
        }

        this._hiddenChoices = [];
        this._disabledChoices = disabledChoices;
        this._choicesMap = choicesMap;
        const visibleDefault = defaultType >= 0 ? choicesMap.indexOf(defaultType) : defaultType;
        let visibleCancel = cancelType >= 0 ? choicesMap.indexOf(cancelType) : cancelType;
        if (disabledChoices[visibleCancel]) {
            visibleCancel = -1;
        }
        Origin_Game_Message_setChoices.call(this, visibleChoices, visibleDefault, visibleCancel);
    };

    const Origin_Game_Message_onChoice = Game_Message.prototype.onChoice;
    Game_Message.prototype.onChoice = function(n) {
        const originalIndex = n >= 0 ? (this._choicesMap?.[n] ?? n) : n;
        Origin_Game_Message_onChoice.call(this, originalIndex);
        this._choicesMap = [];
    };

    const Origin_Game_Interpreter_setupChoices = Game_Interpreter.prototype.setupChoices;
    Game_Interpreter.prototype.setupChoices = function(params) {
        if ($combineChoices && this._list?.[this._index]?.code === 102) {
            params = combineChoices.call(this, params);
        }
        Origin_Game_Interpreter_setupChoices.call(this, params);
        if (!$gameMessage.isChoice()) {
            // An index past the list skips every branch, including When Cancel.
            this._branch[this._indent] = params[0].length;
        }
    };

    function combineChoices(params) {
        const starts = [this._index];
        let end = this._index;
        for (let i = this._index + 1; i < this._list.length; i++) {
            const command = this._list[i];
            if (command.indent === this._indent && command.code === 404) {
                end = i;
                const next = this._list[i + 1];
                if (next?.code !== 102 || next.indent !== this._indent) {
                    break;
                }
                starts.push(++i);
            }
        }
        if (starts.length === 1 || end < starts.at(-1)) {
            return params;
        }

        // Keep command offsets and event-list metadata used by other plugins.
        const list = Object.assign(this._list.slice(), this._list);
        const merged = [[], params[1], params[2], params[3], params[4]];
        const cancels = [];
        let activeCancel = -1;
        for (const [block, start] of starts.entries()) {
            const stop = starts[block + 1] ?? end + 1;
            const offset = merged[0].length;
            const [choices, cancel, defaultChoice] = list[start].parameters;
            merged[0].push(...choices);
            if (cancel >= 0 || cancel === -2) {
                merged[1] = cancel === -2 ? cancel : offset + cancel;
                activeCancel = cancel === -2 ? block : -1;
            }
            if (defaultChoice >= 0) {
                merged[2] = offset + defaultChoice;
            }
            if (block > 0) {
                list[start - 1] = { ...list[start - 1], code: 0 };
                list[start] = { ...list[start], code: 0 };
            }
            for (let i = start + 1; i < stop; i++) {
                const command = list[i];
                if (command.indent !== this._indent) continue;
                if (command.code === 402) {
                    const [choice, ...rest] = command.parameters;
                    list[i] = { ...command, parameters: [offset + choice, ...rest] };
                } else if (command.code === 403) {
                    cancels.push({ index: i, block });
                }
            }
        }
        for (const { index, block } of cancels) {
            if (block !== activeCancel) {
                list[index] = { ...list[index], phileasIgnoreCancel: true };
            }
        }
        list[this._index] = { ...list[this._index], parameters: merged };
        this._list = list;
        return merged;
    }

    const Origin_Game_Interpreter_command403 = Game_Interpreter.prototype.command403;
    Game_Interpreter.prototype.command403 = function(params) {
        if (this.currentCommand().phileasIgnoreCancel) {
            this.skipBranch();
            return true;
        }
        return Origin_Game_Interpreter_command403.call(this, params);
    };

})();
