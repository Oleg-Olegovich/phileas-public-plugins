//=============================================================================
// Phileas_SkippingMessages.js
//=============================================================================
// [Update History]
// 2022.September.3 Ver1.0.0 First Release
// 2023.July.25 Ver1.1.0 Added skip speed selection
//                       Added commands that allow to change the text skip key and skip speed during the game
// 2024.February.05 Ver1.2.0 Added mouse support
// 2024.October.15 Ver1.3.0 Added skip only seen feature
// 2025.August.13 Ver1.3.1 Added skip disabling feature
// 2025.November.10 Ver1.4.0 Added the ability to assign a key by numeric code
//                           Added menu button
//                           Fixed "skip only seen text" feature for parallel events
//                           Added "skip to input" feature
// 2026.February.2 Ver1.4.1 Fixed message skipping during battle
// 2026.April.4 Ver1.4.2 Fixed "skip only seen text" feature
// 2026.December.14 Ver1.4.3 Initialize the seen-message cache and preserve message identity across events
//                       Data about seen text is saved more often
// 2026.December.14 Ver1.4.4 Honor Action Button Settings in either order and reset skip flags on New Game and load
// 2026.December.17 Ver1.4.5 Keep event commands running while skipping to input and show skip buttons during dialogue
// 2026.December.20 Ver1.4.6 Remove obsolete key bindings, restore the active dialogue owner, and identify seen battle messages by troop and page
// 2026.December.22 Ver1.4.7 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.4.7 The plugin allows to skip messages by pressing any key
 * @author Phileas
 * 
 * 
 * @param fastForward
 * @text Fast Forward
 *
 * @param defaultSkipKey
 * @parent fastForward
 * @text Default Skip Key
 * @type string
 * @desc String identifier of the key
 * @default control
 *
 * @param defaultSkipKeyCode
 * @parent fastForward
 * @text Skip Key Numeric Code
 * @desc If it is greater than 0, the parameter with the name is ignored
 * @type number
 * @default 0
 *
 * @param defaultSkipSpeed
 * @parent fastForward
 * @text Default Skip Speed
 * @type combo
 * @option Slow
 * @option Fast
 * @default Fast
 * 
 * 
 * @param fastForwardButton
 * @text Fast Forward Button
 * 
 * @param fastForwardButtonFile
 * @parent fastForwardButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param fastForwardButtonFilePressed
 * @parent fastForwardButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param fastForwardButtonX
 * @parent fastForwardButton
 * @text The X coordinate
 * @type number
 * @default 576
 * 
 * @param fastForwardButtonY
 * @parent fastForwardButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param skipToChoices
 * @text Skip To Input
 *
 * @param defaultSkipToChoicesKey
 * @parent skipToChoices
 * @text Default Skip Key
 * @type string
 * @desc String identifier of the key
 *
 * @param defaultSkipToChoicesKeyCode
 * @parent skipToChoices
 * @text Skip Key Numeric Code
 * @desc If it is greater than 0, the parameter with the name is ignored
 * @type number
 * @default 0
 * 
 * 
 * @param skipToChoicesButton
 * @text Skip To Input Button
 * 
 * @param skipToChoicesButtonFile
 * @parent skipToChoicesButton
 * @text Button Picture
 * @desc If the picture is not specified, the button will not be displayed
 * @type file
 * @dir /img/system/
 * 
 * @param skipToChoicesButtonFilePressed
 * @parent skipToChoicesButton
 * @text Button Picture (pressed)
 * @desc If the picture is not specified, the default picture will be used
 * @type file
 * @dir /img/system/
 * 
 * @param skipToChoicesButtonX
 * @parent skipToChoicesButton
 * @text The X coordinate
 * @type number
 * @default 624
 * 
 * @param skipToChoicesButtonY
 * @parent skipToChoicesButton
 * @text The Y coordinate
 * @type number
 * @default 2
 * 
 * 
 * @param skipUnseenSection
 * @text Skip Unseen
 * 
 * @param skipUnseenFeatureEnabled
 * @parent skipUnseenSection
 * @text Is skip only seen feature enabled
 * @type boolean
 * @default false
 * @desc If it is off, feature will not work
 * 
 * @param defaultSkipUnseen
 * @parent skipUnseenSection
 * @text Default skip unseen
 * @type boolean
 * @default false
 * 
 * @param skipUnseenSwitch
 * @parent skipUnseenSection
 * @text Skip unseen switch
 * @type switch
 * @default 0
 * @desc If the switch is on, unseen text will be skipped
 * 
 * @param autoSkipUnseenFrequency
 * @parent skipUnseenSection
 * @text Autosave frequency
 * @type number
 * @default 0
 * @desc How many times the data about the read text will be saved. If 0, auto-save is disabled
 * 
 *
 * @command setSkipKey
 * @text Set the skip key
 * @desc Assigns a new messages skip key.
 * @arg keyName
 * @text Key name
 * @type string
 * @default control
 * @arg keyCode
 * @text Key Numeric Code
 * @desc If it is greater than 0, the argument with the name is ignored
 * @type number
 * @default 0
 *
 * @command setSkipSpeed
 * @text Set the skip speed
 * @desc Assigns a new messages skip speed.
 * @arg skipSpeed
 * @text Skip speed
 * @type combo
 * @option Slow
 * @option Fast
 * @default Fast
 * 
 * @command skipUnseen
 * @text Skip unseen
 * 
 * @command dontSkipUnseen
 * @text Don`t skip unseen
 * 
 * @command enableSkip
 * @text Allow skipping
 * 
 * @command disableSkip
 * @text Prohibit skipping
 *
 * @command enableFastForward
 * @text Allow default fast forward
 *
 * @command disableFastForward
 * @text Prohibit default fast forward
 * 
 *
 * @help
 * Skip To Input advances dialogue up to a choice, number input, or item selection.
 * Event commands between messages still run.
 *
 * To assign a keyboard key, use a unique string identifier.
 * If you haven't redefined them, then they look like this:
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
 * Alternatively, you can specify a numeric key code,
 * if the desired key is not in the default dictionary of the engine.
 *
 * You can also choose the speed of text skipping: slow or fast.
 * 
 * The plugin provides 8 commands:
 * 1) Set the skip key - assigns a new messages skip key.
 * 2) Set the skip speed - assigns a new messages skip speed.
 * 3) Skip unseen.
 * 4) Don`t skip unseen.
 * 5) Allow skipping.
 * 6) Prohibit skipping.
 * 7) Allow default fast forward.
 * 8) Prohibit default fast forward.
 * 
 * The plugin allows you to allow only read text to be skipped
 * (unread text will not be skipped).
 * To do this, you need to enable the skip read-only text function and
 * configure the skip read/unread text option.
 * 
 * You can add an option to the settings menu using the Phileas_OptionsManager plugin!
 * 
 * In version 1.4.0, the function of skipping to the nearest input window was added:
 * choices, number input, or item selection. The function can be assigned
 * to a keyboard key or a button on the screen.
 * 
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
 * @plugindesc v1.4.7 Плагин позволяет пропускать сообщения нажатием любой клавиши
 * @author Phileas
 * 
 * 
 * @param fastForward
 * @text Быстрая промотка
 *
 * @param defaultSkipKey
 * @parent fastForward
 * @text Клавиша пропуска по умолчанию
 * @type string
 * @desc Строковый идентификатор 
 * @default control
 *
 * @param defaultSkipKeyCode
 * @parent fastForward
 * @text Числовой код клавишы пропуска
 * @desc Если больше 0, то параметр с названием игнорируется
 * @type number
 * @default 0
 *
 * @param defaultSkipSpeed
 * @parent fastForward
 * @text Скорость пропуска по умолчанию
 * @desc Slow - медленно, Fast - быстро.
 * @type combo
 * @option Slow
 * @option Fast
 * @default Fast
 * 
 * 
 * @param fastForwardButton
 * @text Кнопка пропуска
 * 
 * @param fastForwardButtonFile
 * @parent fastForwardButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param fastForwardButtonFilePressed
 * @parent fastForwardButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param fastForwardButtonX
 * @parent fastForwardButton
 * @text Координата X
 * @type number
 * @default 576
 * 
 * @param fastForwardButtonY
 * @parent fastForwardButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param skipToChoices
 * @text Пропуск до ввода
 *
 * @param defaultSkipToChoicesKey
 * @parent skipToChoices
 * @text Клавиша пропуска по умолчанию
 * @type string
 * @desc Строковый идентификатор 
 *
 * @param defaultSkipToChoicesKeyCode
 * @parent skipToChoices
 * @text Числовой код клавишы пропуска
 * @desc Если больше 0, то параметр с названием игнорируется
 * @type number
 * @default 0
 * 
 * 
 * @param skipToChoicesButton
 * @text Кнопка пропуска до ввода
 * 
 * @param skipToChoicesButtonFile
 * @parent skipToChoicesButton
 * @text Картинка кнопки
 * @desc Если картинка не указана, то кнопка не будет отображаться
 * @type file
 * @dir /img/system/
 * 
 * @param skipToChoicesButtonFilePressed
 * @parent skipToChoicesButton
 * @text Картинка кнопки (при нажатии)
 * @desc Если картинка не указана, то будет использоваться стандартная картинка
 * @type file
 * @dir /img/system/
 * 
 * @param skipToChoicesButtonX
 * @parent skipToChoicesButton
 * @text Координата X
 * @type number
 * @default 624
 * 
 * @param skipToChoicesButtonY
 * @parent skipToChoicesButton
 * @text Координата Y
 * @type number
 * @default 2
 * 
 * 
 * @param skipUnseenSection
 * @text Пропуск непрочитанного
 * 
 * @param skipUnseenFeatureEnabled
 * @parent skipUnseenSection
 * @text Функция пропуска только прочитанного включена?
 * @type boolean
 * @default false
 * @desc Если выключено, функция не будет работать
 * 
 * @param defaultSkipUnseen
 * @parent skipUnseenSection
 * @text Пропускать непрочитанное по умолчанию
 * @type boolean
 * @default false
 * 
 * @param skipUnseenSwitch
 * @parent skipUnseenSection
 * @text Переключатель пропуска непрочитанного
 * @type switch
 * @default 0
 * @desc Если переключатель включён, будет пропускаться непрочитанный текст
 * 
 * @param autoSkipUnseenFrequency
 * @parent skipUnseenSection
 * @text Частота автосохранения
 * @type number
 * @default 0
 * @desc Раз в сколько сообщений будут сохраняться данные о прочитанном тексте. Если 0 - автосохранение отключено
 * 
 *
 * @command setSkipKey
 * @text Установить клавишу пропуска
 * @desc Назначает новую клавишу пропуска сообщений, используйте имя или код.
 * @arg keyName
 * @text Название клавиши
 * @type string
 * @default control
 * @arg keyCode
 * @text Числовой код клавиши
 * @desc Если больше 0, то аргумент с названием игнорируется
 * @type number
 * @default 0
 *
 * @command setSkipSpeed
 * @text Установить скорость пропуска
 * @desc Назначает новую скорость пропуска сообщений.
 * @arg skipSpeed
 * @text Скорость пропуска
 * @type combo
 * @option Slow
 * @option Fast
 * @default Fast
 * 
 * @command skipUnseen
 * @text Пропускать непрочитанное
 * 
 * @command dontSkipUnseen
 * @text Не пропускать непрочитанное
 * 
 * @command enableSkip
 * @text Разрешить пропуск
 * 
 * @command disableSkip
 * @text Запретить пропуск
 *
 * @command enableFastForward
 * @text Разрешить стандартную перемотку
 *
 * @command disableFastForward
 * @text Запретить стандартную перемотку
 * 
 *
 * @help
 * Пропуск до ввода ускоряет диалог до выбора, ввода числа или выбора предмета.
 * Команды события между сообщениями продолжают выполняться.
 *
 * Чтобы назначить клавишу клавиатуры,
 * используйте её уникальный строковый идентификатор.
 * Если вы не переопределили их, то они выглядят так:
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
 * Либо вы можете указать числовой код клавиши,
 * если нужной клавиши нет в стандартном словаре движка.
 *
 * Вы также можете выбрать скорость пропуска текста: медленную или быструю.
 * 
 * Плагин предоставляет 8 команд:
 * 1) Установить клавишу пропуска - назначает новую клавишу пропуска сообщений.
 * 2) Установить скорость пропуска - назначает новую скорость пропуска сообщений.
 * 3) Пропускать непрочитанное.
 * 4) Не пропускать непрочитанное.
 * 5) Разрешить пропуск.
 * 6) Запретить пропуск.
 * 7) Разрешить стандартную перемотку.
 * 8) Запретить стандартную перемотку.
 * 
 * Плагин позволяет разрешить пропускать только прочитанный текст
 * (непрочитанный нельзя будет пропустить).
 * Для эту необходимо включить функцию пропуска только прочитанного текста и
 * настроить опцию пропуска прочитанного/непрочитанного текста.
 * 
 * Вы можете добавить опцию в меню настроек с помощью плагина Phileas_OptionsManager!
 * 
 * В версии 1.4.0 была добавлена функция пропуска до ближайшего окна ввода:
 * выборы, ввод числа или выбор предмета. Функцию можно назначить
 * на клавишу клавиатуры или кнопку на экране.
 * 
 *
 * Вы всегда можете написать автору, если вам нужны другие функции или даже плагины.
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Телеграм: olekolegovich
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

    const $seenCashFileName = "seenMsgCash";

    const $parameters = PluginManager.parameters("Phileas_SkippingMessages");
    let $skipKeyName = null;
    let $ownedSkipKeyCode = null;
    let $skipFlag = false;
    let $skipToChoicesKeyCode = null;
    setSkipKey($parameters["defaultSkipKey"], $parameters["defaultSkipKeyCode"]);
    setSkipToChoicesKey($parameters["defaultSkipToChoicesKey"], $parameters["defaultSkipToChoicesKeyCode"]);
    const $defaultFastMode = $parameters["defaultSkipSpeed"] == "Fast";
    const $skipUnseenFeatureEnabled = $parameters["skipUnseenFeatureEnabled"] == "true";
    const $defaultSkipUnseen = $parameters["defaultSkipUnseen"] == "true";
    const $skipUnseenSwitch = Number($parameters["skipUnseenSwitch"] || 0);
    const $autoSkipUnseenFrequency = Number($parameters["autoSkipUnseenFrequency"] || 0);

    const $fastForwardButton = {
        file: $parameters["fastForwardButtonFile"],
        filePressed: $parameters["fastForwardButtonFilePressed"],
        x: Number($parameters["fastForwardButtonX"] || 576),
        y: Number($parameters["fastForwardButtonY"] || 2)
    };
    const $skipToChoicesButton = {
        file: $parameters["skipToChoicesButtonFile"],
        filePressed: $parameters["skipToChoicesButtonFilePressed"],
        x: Number($parameters["skipToChoicesButtonX"] || 576),
        y: Number($parameters["skipToChoicesButtonY"] || 2)
    };
    
    let $skipEnabled = true;
    let $fastForwardEnabled = true;

    let $isFastMode = false;
    let $skipUnseenOn = false;

    let $messageInterpreter = null;
    let $skipToInputInterpreter = null;

    let $seenCash = {}; // { tag: true }
    let $seenCashDirtiness = 0;
    let $seenCashLoad;
    let $seenCashSave = Promise.resolve();
    const commonEventIdByList = new WeakMap();


//-----------------------------------------------------------------------------
// Commands
    
    PluginManager.registerCommand("Phileas_SkippingMessages", "setSkipKey", setSkipKeyByCommand);
    PluginManager.registerCommand("Phileas_SkippingMessages", "setSkipSpeed", setSkipSpeed);
    PluginManager.registerCommand("Phileas_SkippingMessages", "skipUnseen", skipUnseen);
    PluginManager.registerCommand("Phileas_SkippingMessages", "dontSkipUnseen", dontSkipUnseen);
    PluginManager.registerCommand("Phileas_SkippingMessages", "enableSkip", enableSkip);
    PluginManager.registerCommand("Phileas_SkippingMessages", "disableSkip", disableSkip);
    PluginManager.registerCommand("Phileas_SkippingMessages", "enableFastForward", enableFastForward);
    PluginManager.registerCommand("Phileas_SkippingMessages", "disableFastForward", disableFastForward);

    function setSkipKeyByCommand(params) {
        const keyName = params["keyName"];
        const keyCode = params["keyCode"];
        setSkipKey(keyName, keyCode);
    }
    
    function setSkipSpeed(params) {
        const skipSpeed = params["skipSpeed"];
        $isFastMode = skipSpeed == "Fast";
    }

    function skipUnseen() {
        $skipUnseenOn = true;
    }

    function dontSkipUnseen() {
        $skipUnseenOn = false;
    }

    function enableSkip() {
        $skipEnabled = true;
    }

    function disableSkip() {
        $skipEnabled = false;
        $skipToInputInterpreter = null;
    }

    function enableFastForward() {
        $fastForwardEnabled = true;
    }

    function disableFastForward() {
        $fastForwardEnabled = false;
        $skipToInputInterpreter = null;
    }


//-----------------------------------------------------------------------------
// Main
    
    function setSkipKey(name, code) {
        name = String(name || "control");
        code = Number(code || "0");

        const action = "phileasFastForward";
        if ($ownedSkipKeyCode !== null && Input.keyMapper[$ownedSkipKeyCode] === action) {
            delete Input.keyMapper[$ownedSkipKeyCode];
            delete Input._currentState[action];
        }
        $ownedSkipKeyCode = null;

        if (code === 0) {
            $skipKeyName = name;
        } else if (Input.keyMapper[code]) {
            $skipKeyName = Input.keyMapper[code];
        } else {
            $skipKeyName = action;
            Input.keyMapper[code] = action;
            $ownedSkipKeyCode = code;
        }

        setSkipOnCancel();
    }

    function setSkipToChoicesKey(name, code) {
        name = String(name || "");
        code = Number(code || "0");

        if (!name && code === 0) {
            return;
        }

        if (code !== 0) {
            $skipToChoicesKeyCode = code;
            return;
        }

        code = Object.keys(Input.keyMapper).find(key => Input.keyMapper[key] === name);

        if (code) {
            $skipToChoicesKeyCode = Number(code);
        }
    }
    
    function setSkipOnCancel() {
        if ($skipKeyName !== "escape") {
            $skipFlag = false;
            document.removeEventListener("mousedown", skippingMouseDownHandler);
            document.removeEventListener("mouseup", skippingMouseUpHandler);
            return;
        }
        
        document.addEventListener("mousedown", skippingMouseDownHandler);
        document.addEventListener("mouseup", skippingMouseUpHandler);
    }
    
    function skippingMouseDownHandler(event) {
        if (event.button == 2) {
            $skipFlag = true;
        }
    };
    
    function skippingMouseUpHandler(event) {
        if (event.button == 2) {
            $skipFlag = false;
        }
    };
    
    function isSkipKeyPressed() {
        if (!$skipEnabled) {
            return false;
        }

        const scene = SceneManager._scene;

        return scene instanceof Scene_Message && scene.isFastForwardButtonPressed()
            || Input.isPressed($skipKeyName)
            || $skipKeyName === "ok" && TouchInput.isLongPressed()
            || $skipFlag;
    }

    function isSkipUnseenEnabled() {
        if (!$skipUnseenFeatureEnabled || $skipUnseenOn) {
            return true;
        }

        if ($skipUnseenSwitch == 0) {
            return false;
        }

        return $gameSwitches.value($skipUnseenSwitch);
    }

    function addSeenCash(tag) {
        if (!tag) {
            return;
        }

        $seenCash[tag] = true;

        if ($autoSkipUnseenFrequency === 0) {
            return;
        }

        ++$seenCashDirtiness;

        if ($seenCashDirtiness >= $autoSkipUnseenFrequency) {
            saveSeenCash();
        }
    }

    function checkSeenCash(tag) {
        return tag
            ? !!$seenCash[tag]
            : false;
    }

    function saveSeenCash() {
        const json = JSON.stringify($seenCash);
        $seenCashDirtiness = 0;
        $seenCashSave = $seenCashSave.then(() => StorageManager.saveObject($seenCashFileName, json)).catch(error => {
            console.warn("Could not save seen messages cache:", error);
        });
        return $seenCashSave;
    }

    function loadSeenCash() {
        $seenCashLoad ??= StorageManager.loadObject($seenCashFileName).then(json => {
            const seen = typeof json === "string" ? JSON.parse(json) : json;
            if (seen && typeof seen === "object" && !Array.isArray(seen)) {
                $seenCash = { ...seen, ...$seenCash };
            }
        }).catch(error => {
            console.warn("Could not load seen messages cache:", error);
        });
        return $seenCashLoad;
    }


//-----------------------------------------------------------------------------
// Objects

    Game_Interpreter.prototype.makeCurrentShowTextUid = function() {
        const info = this._eventSourceInfo;
        const textCommandIndex = this._index;

        if (info?.type === "map") {
            return `map:${info.mapId}:event:${info.eventId}:page:${info.pageIndex}:text:${textCommandIndex}`;
        }

        if (info?.type === "common") {
            return `common:${info.commonEventId}:text:${textCommandIndex}`;
        }

        if (info?.type === "troop") {
            return `troop:${info.troopId}:page:${info.pageIndex}:text:${textCommandIndex}`;
        }

        return null;
    };

    Game_Interpreter.prototype._phileasResolveEventSourceInfo = function(list, eventId) {
        if (!list) return null;

        let commonEventId = commonEventIdByList.get(list);
        if (!commonEventId) {
            commonEventId = this._phileasFindCommonEventIdByList(list);
            if (commonEventId > 0) {
                commonEventIdByList.set(list, commonEventId);
            }
        }

        if (commonEventId > 0) {
            return {
                type: "common",
                commonEventId
            };
        }

        const troop = $gameTroop?.troop();
        const troopPage = troop?.pages?.findIndex(page => page?.list === list) ?? -1;
        if (troopPage >= 0) {
            return { type: "troop", troopId: troop.id, pageIndex: troopPage };
        }

        if (eventId > 0) {
            const pageIndex = this._phileasFindPageIndexByList(eventId, list);
            if (pageIndex >= 0) {
                return { type: "map", mapId: this._mapId || $gameMap.mapId(), eventId, pageIndex };
            }
        }

        return null;
    };

    Game_Interpreter.prototype._phileasFindPageIndexByList = function(eventId, list) {
        const eventData = $dataMap?.events?.[eventId];
        if (!eventData?.pages) {
            return -1;
        }

        for (let i = 0; i < eventData.pages.length; i++) {
            if (eventData.pages[i] && eventData.pages[i].list === list) {
                return i;
            }
        }

        return -1;
    };

    Game_Interpreter.prototype._phileasFindCommonEventIdByList = function(list) {
        const commonEvents = $dataCommonEvents;
        if (!commonEvents) {
            return 0;
        }

        for (let i = 1; i < commonEvents.length; i++) {
            const ce = commonEvents[i];
            if (ce && ce.list === list) {
                return ce.id;
            }
        }

        return 0;
    };


//-----------------------------------------------------------------------------
// Sprites

    function Sprite_PhilesSkipButton() {
        this.initialize(...arguments);
    }

    Sprite_PhilesSkipButton.prototype = Object.create(Sprite_Button.prototype);
    Sprite_PhilesSkipButton.prototype.constructor = Sprite_PhilesSkipButton;

    Sprite_PhilesSkipButton.prototype.initialize = function(file, filePressed) {
        Sprite_Clickable.prototype.initialize.call(this);

        this._defaultBitmap = ImageManager.loadSystem(file);
        this._pressedBitmap = filePressed ? ImageManager.loadSystem(filePressed) : this._defaultBitmap;
        this._clickHandler = null;

        this.updateFrame();
        this.updateOpacity();
    };

    Sprite_PhilesSkipButton.prototype.updateFrame = function() {
        this.bitmap = this.isPressed() ? this._pressedBitmap : this._defaultBitmap;
    };

    Sprite_PhilesSkipButton.prototype.checkBitmap = function() {
    };

    Sprite_PhilesSkipButton.prototype.onClick = function() {
        if (this._clickHandler) {
            this._clickHandler();
        }
    };


//-----------------------------------------------------------------------------
// Windows

    Window_Message.prototype.phileasGetTag = function() {
        return $gameMessage.messageUid?.() ?? null;
    };


//-----------------------------------------------------------------------------
// Scenes

    Scene_Map.prototype.createFastForwardButton = function() {
        if (!$fastForwardButton.file) {
            return;
        }

        this._fastForwardButton = new Sprite_PhilesSkipButton($fastForwardButton.file, $fastForwardButton.filePressed);
        this._fastForwardButton.x = $fastForwardButton.x;
        this._fastForwardButton.y = $fastForwardButton.y;
        this._fastForwardButton.visible = false;

        this.addWindow(this._fastForwardButton);
    };

    Scene_Map.prototype.createSkipToChoicesButton = function() {
        if (!$skipToChoicesButton.file) {
            return;
        }

        this._skipToChoicesButton = new Sprite_PhilesSkipButton($skipToChoicesButton.file, $skipToChoicesButton.filePressed);
        this._skipToChoicesButton.x = $skipToChoicesButton.x;
        this._skipToChoicesButton.y = $skipToChoicesButton.y;
        this._skipToChoicesButton.visible = false;
        this._skipToChoicesButton.setClickHandler(startSkippingToInput);

        this.addWindow(this._skipToChoicesButton);
    };

    Scene_Map.prototype.updateSkipButtons = function() {
        const message = this._messageWindow;
        const show = $skipEnabled && this.isActive() && $gameMessage.hasText() &&
            !message.isAnySubWindowActive();
        this.setSkipButtonsVisible(show);
    };

    Scene_Map.prototype.setSkipButtonsVisible = function(visible) {
        if (this._fastForwardButton) this._fastForwardButton.visible = visible;
        if (this._skipToChoicesButton) this._skipToChoicesButton.visible = visible && $fastForwardEnabled;
    };

    Scene_Message.prototype.isFastForwardButtonPressed = function() {
        return this._fastForwardButton && this._fastForwardButton.isPressed();
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

//-----------------------------------------------------------------------------
// Objects

    function setMessageInterpreter(interpreter) {
        if ($messageInterpreter) delete $messageInterpreter._phileasOwnsMessage;
        $messageInterpreter = interpreter;
        if (interpreter) interpreter._phileasOwnsMessage = true;
    }

    function findRestoredMessageInterpreter() {
        const roots = [
            $gameMap._interpreter,
            ...$gameMap.events().map(event => event._interpreter),
            ...$gameMap._commonEvents.map(event => event._interpreter)
        ];
        const waiting = [];
        for (const root of roots) {
            for (let interpreter = root; interpreter; interpreter = interpreter._childInterpreter) {
                if (interpreter.isRunning() && interpreter._waitMode === "message") waiting.push(interpreter);
            }
        }
        const owners = waiting.filter(interpreter => interpreter._phileasOwnsMessage);
        if (owners.length === 1) return owners[0];
        // An older save can identify the owner when only one interpreter is waiting.
        return waiting.length === 1 ? waiting[0] : null;
    }

    function startSkippingToInput() {
        const scene = SceneManager._scene;
        if ($skipEnabled && $fastForwardEnabled && $gameMessage?.hasText() &&
            scene instanceof Scene_Message && scene._messageWindow &&
            !scene._messageWindow.isAnySubWindowActive()) {
            if (!$messageInterpreter && scene instanceof Scene_Map) {
                setMessageInterpreter(findRestoredMessageInterpreter());
            }
            $skipToInputInterpreter = $messageInterpreter;
        }
    }

    function isSkippingToInput() {
        for (let interpreter = $skipToInputInterpreter; interpreter; interpreter = interpreter._childInterpreter) {
            if (interpreter === $messageInterpreter) return true;
        }
        return false;
    }

    const Game_Interpreter_command101 = Game_Interpreter.prototype.command101;
    Game_Interpreter.prototype.command101 = function(params) {
        const uid = $skipUnseenFeatureEnabled ? this.makeCurrentShowTextUid() : null;
        const started = Game_Interpreter_command101.call(this, params);
        if (started) {
            setMessageInterpreter(this);
            if ($skipUnseenFeatureEnabled) {
                this._currentShowTextUid = uid;
                $gameMessage._messageUid = uid;
            }
        }
        return started;
    };

    const Game_Interpreter_terminate = Game_Interpreter.prototype.terminate;
    Game_Interpreter.prototype.terminate = function() {
        Game_Interpreter_terminate.call(this);
        if (this === $skipToInputInterpreter) $skipToInputInterpreter = null;
    };

    const Window_Message_startInput = Window_Message.prototype.startInput;
    Window_Message.prototype.startInput = function() {
        const started = Window_Message_startInput.call(this);
        if (started) $skipToInputInterpreter = null;
        return started;
    };

    const Window_Message_updateWait = Window_Message.prototype.updateWait;
    Window_Message.prototype.updateWait = function() {
        if (isSkippingToInput()) {
            this._waitCount = 0;
            this._pauseSkip = true;
        }
        return Window_Message_updateWait.call(this);
    };

    if ($skipUnseenFeatureEnabled) {
        const Original_SceneManager_reloadGame = SceneManager.reloadGame;
        SceneManager.reloadGame = function() {
            saveSeenCash();
            Original_SceneManager_reloadGame.call(this);
        };

        const Original_SceneManager_onSceneTerminate = SceneManager.onSceneTerminate;
        SceneManager.onSceneTerminate = function() {
            saveSeenCash();
            Original_SceneManager_onSceneTerminate.call(this);
        };
        
        const Original_SceneManager_terminate = SceneManager.terminate;
        SceneManager.terminate = function() {
            saveSeenCash();
            Original_SceneManager_terminate.call(this);
        };

        const Original_Scene_Map_onMapLoaded = Scene_Map.prototype.onMapLoaded;
        Scene_Map.prototype.onMapLoaded = function() {
            saveSeenCash();
            Original_Scene_Map_onMapLoaded.call(this);
        };

        window.onbeforeunload = function() {
            saveSeenCash();
        };

        const Original_Game_Interpreter_clear = Game_Interpreter.prototype.clear;
        Game_Interpreter.prototype.clear = function() {
            Original_Game_Interpreter_clear.call(this);
            this._eventSourceInfo = null;
            this._currentShowTextUid = null;
        };

        const Original_Game_Interpreter_setup = Game_Interpreter.prototype.setup;
        Game_Interpreter.prototype.setup = function(list, eventId) {
            Original_Game_Interpreter_setup.call(this, list, eventId);
            this._eventSourceInfo = this._phileasResolveEventSourceInfo(list, eventId);
            this._currentShowTextUid = null;
        };

        const Original_Game_Message_clear = Game_Message.prototype.clear;
        Game_Message.prototype.clear = function() {
            const hasMorePages = this._nextTexts?.length > 0;
            Original_Game_Message_clear.call(this);
            if (!hasMorePages) {
                this._messageUid = null;
            }
        };

        Game_Message.prototype.messageUid = function() {
            return this._messageUid;
        };

    }

    const Original_isTriggered = Window_Message.prototype.isTriggered;
    Window_Message.prototype.isTriggered = function() {
        if (isSkippingToInput()) {
            this._pauseSkip = true;
            return true;
        }
        if (isSkipKeyPressed() && (isSkipUnseenEnabled() || checkSeenCash(this.phileasGetTag()))) {
            this._pauseSkip = $isFastMode;
            return true;
        }
        return Original_isTriggered.call(this);
    };

    const Original_terminateMessage = Window_Message.prototype.terminateMessage;
    Window_Message.prototype.terminateMessage = function() {
        const hasMorePages = $gameMessage._nextTexts?.length > 0;
        if ($skipUnseenFeatureEnabled && !hasMorePages) addSeenCash(this.phileasGetTag());
        Original_terminateMessage.call(this);
        if (!hasMorePages) setMessageInterpreter(null);
    };

    const Original_updateShowFast = Window_Message.prototype.updateShowFast;
    Window_Message.prototype.updateShowFast = function() {
        if (isSkippingToInput()) {
            this._showFast = true;
            this._pauseSkip = true;
        } else if ($fastForwardEnabled) {
            Original_updateShowFast.call(this);
        }
    };


//-----------------------------------------------------------------------------
// Scenes

    const Scene_Map_createButtons = Scene_Map.prototype.createButtons;
    Scene_Map.prototype.createButtons = function() {
        Scene_Map_createButtons.call(this);
        this.createFastForwardButton();
        this.createSkipToChoicesButton();
    };

    const Scene_Map_updateMenuButton = Scene_Map.prototype.updateMenuButton;
    Scene_Map.prototype.updateMenuButton = function() {
        Scene_Map_updateMenuButton.call(this);
        this.updateSkipButtons();
    };

    const Scene_Map_hideMenuButton = Scene_Map.prototype.hideMenuButton;
    Scene_Map.prototype.hideMenuButton = function() {
        Scene_Map_hideMenuButton.call(this);
        this.setSkipButtonsVisible(false);
    };


//-----------------------------------------------------------------------------
// Managers

    const Original_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function () {
        Original_setupNewGame.call(this);
        $skipEnabled = true;
        $fastForwardEnabled = true;
        $messageInterpreter = null;
        $skipToInputInterpreter = null;
        $isFastMode = $defaultFastMode;
        $skipUnseenOn = $defaultSkipUnseen;

        if ($skipUnseenFeatureEnabled) {
            loadSeenCash();
        }
    };

    const Original_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function () {
        let contents = Original_makeSaveContents.call(this);
        contents.phileasSkippingMessages_skipEnabled = $skipEnabled;
        contents.phileasSkippingMessages_fastForwardEnabled = $fastForwardEnabled;
        contents.phileasSkippingMessages_isFastMode = $isFastMode;
        contents.phileasSkippingMessages_skipUnseenOn = $skipUnseenOn;

        if ($skipUnseenFeatureEnabled) {
            saveSeenCash();
        }

        return contents;
    };

    const Original_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function (contents) {
        Original_extractSaveContents.call(this, contents);
        $messageInterpreter = null;
        $skipToInputInterpreter = null;
        $skipEnabled = contents.phileasSkippingMessages_skipEnabled === false
            ? false
            : true;
        $fastForwardEnabled = contents.phileasSkippingMessages_fastForwardEnabled === false
            ? false
            : true;
        $isFastMode = contents.phileasSkippingMessages_isFastMode === undefined
            ? $defaultFastMode
            : contents.phileasSkippingMessages_isFastMode;
        $skipUnseenOn = contents.phileasSkippingMessages_skipUnseenOn === undefined
            ? $defaultSkipUnseen
            : contents.phileasSkippingMessages_skipUnseenOn;
    };

    const SceneManager_onKeyDown = SceneManager.onKeyDown;
    SceneManager.onKeyDown = function(event) {
        SceneManager_onKeyDown.call(this, event);
        if ($skipToChoicesKeyCode && event.keyCode === $skipToChoicesKeyCode && !event.repeat) {
            startSkippingToInput();
        }
    };

}());
