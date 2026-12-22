//=============================================================================
// Phileas_MessageWindowRectSettings.js
//=============================================================================
// [Update History]
// 2022.September.3 Ver1.0.0 First Release
// 2023.May.8 Ver1.1.0 Added nextChoiceListPosition command
// 2023.May.9 Ver1.1.1 Fixed the compatibility issue of HIME_HiddenChoiceConditions by changing the logic of the plugin command
// 2024.January.28 Ver1.2.0 Added commands for runtime customization
// 2024.February.25 Ver1.2.1 Updating the message window after the plugin command
// 2025.February.10 Ver1.3.0 Added dimmer window settings
// 2026.December.14 Ver1.3.1 Allow negative horizontal offsets and use a separate default value
// 2026.December.14 Ver1.3.2 Preserve legacy offsets and active dialogue, and store window settings per save
// 2026.December.17 Ver1.3.3 Apply pending message window sizes before wrapping and correct the English color struct annotation
// 2026.December.20 Ver1.3.4 Keep embedded choices aligned in either plugin order and document both dimmer color commands
// 2026.December.22 Ver1.3.5 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.3.5 Customization of the size and position of message and choice lists windows
 * @author Phileas
 *
 * @param messageWindowWidth
 * @text Default message window width
 * @type number
 * @default 0
 *
 * @param messageWindowHeight
 * @text Default message window height
 * @type number
 * @default 0
 *
 * @param messageWindowHorizontalOffset
 * @text Default message window horizontal offset
 * @type number
 * @min -1001
 * @default 0
 *
 * @param dimColors
 * @text Dimmer window colors
 *
 * @param dimColor1
 * @parent dimColors
 * @text Background color
 * @type struct<ColorStruct>
 * @desc Input an empty line to use the default value
 * @default 
 *
 * @param dimColor2
 * @parent dimColors
 * @text Border color
 * @type struct<ColorStruct>
 * @desc Input an empty line to use the default value
 * @default 
 *
 * @command nextMessageWindowSettings
 * @text Change the message window
 * @desc
 *
 * @arg width
 * @text Width
 * @type number
 * @desc Input a value less than 1 to keep the default value.
 *
 * @arg height
 * @text Height
 * @type number
 * @desc Input a value less than 1 to keep the default value.
 *
 * @arg horizontalOffset
 * @text Horizontal offset
 * @type number
 * @min -1001
 * @default -1001
 * @desc With Exact horizontal offset disabled, values below 1 use the plugin default.
 *
 * @arg exactHorizontalOffset
 * @text Exact horizontal offset
 * @type boolean
 * @default false
 * @desc Allows zero and negative offsets. Use -1001 for the plugin default.
 *
 * @arg y
 * @text The Y coordinate
 * @type number
 * @min -1
 * @default -1
 * @desc Input a value less than 0 to keep the default value.
 *
 *
 * @command defaultMessageWindowSettings
 * @text Default message window
 * @desc Set the default message window settings
 *
 *
 * @command nextChoiceListPosition
 * @text Change the choice list
 * @desc Change position of the choice list window
 *
 * @arg X
 * @text The X coordinate
 * @type number
 * @min -1
 * @desc Input a value less than 0 to keep the default value.
 *
 * @arg Y
 * @text The Y coordinate
 * @type number
 * @min -1
 * @default -1
 * @desc Input a value less than 0 to keep the default value.
 *
 *
 * @command defaultChoiceListWindowSettings
 * @text Default choice list
 * @desc Set the default choice list window settings
 *
 *
 * @command setDimColors
 * @text Set dimmer window colors
 *
 * @arg dimColor1
 * @text Background color
 * @type struct<ColorStruct>
 * @desc Input an empty line to use the default value
 * @default 
 *
 * @arg dimColor2
 * @text Border color
 * @type struct<ColorStruct>
 * @desc Input an empty line to use the default value
 * @default 
 *
 *
 * @command defaultDimColors
 * @text Default dimmer window colors
 *
 * 
 * @help
 * [Summary]
 * If the value of the width or height parameter is less than 1 
 * or greater than the default value, then the default value is set.
 * 
 * [Plugin commands]
 * The plugin provides 6 commands:
 * 0) Change the message window - sets the width, height, horizontal 
 *     offset, and Y for subsequent message windows. 
 *     If Y is set, the position setting in the editor is ignored.
 *     Enable Exact horizontal offset to apply zero or a negative value.
 *     Settings changed by commands are stored in each save.
 * 1) Default message window - sets all settings to default values (from plugin parameters).
 * 2) Change the choice list - changes the position of all subsequent choice list windows.
 * 3) Default choice list - sets all settings to default values.
 * 4) Set dimmer window colors - sets both colors of the dimmed background.
 * 5) Default dimmer window colors - restores the default dimmed background colors.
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
 * @plugindesc v1.3.5 Кастомизация размера и положения окон сообщений и списков выбора
 * @author Phileas
 *
 * @param messageWindowWidth
 * @text Ширина окна сообщения по умолчанию
 * @type number
 * @default 0
 *
 * @param messageWindowHeight
 * @text Высота окна сообщения по умолчанию
 * @type number
 * @default 0
 *
 * @param messageWindowHorizontalOffset
 * @text Горизонтальное смещение окна сообщения по умолчанию
 * @type number
 * @min -1001
 * @default 0
 *
 * @param dimColors
 * @text Цвета затемнённого окна
 *
 * @param dimColor1
 * @parent dimColors
 * @text Цвет фона
 * @type struct<ColorStruct>
 * @desc Введите пустую строку, чтобы использовать значение по умолчанию
 * @default 
 *
 * @param dimColor2
 * @parent dimColors
 * @text Цвет границы
 * @type struct<ColorStruct>
 * @desc Введите пустую строку, чтобы использовать значение по умолчанию
 * @default 
 *
 * @command nextMessageWindowSettings
 * @text Изменить окно сообщения
 * @desc
 *
 * @arg width
 * @text Ширина
 * @type number
 * @desc Введите значение меньше 1, чтобы сохранить значение по умолчанию.
 *
 * @arg height
 * @text Высота
 * @type number
 * @desc Введите значение меньше 1, чтобы сохранить значение по умолчанию.
 *
 * @arg horizontalOffset
 * @text Горизонтальное смещение
 * @type number
 * @min -1001
 * @default -1001
 * @desc Если точное смещение выключено, значения меньше 1 берутся из параметров плагина.
 *
 * @arg exactHorizontalOffset
 * @text Точное горизонтальное смещение
 * @type boolean
 * @default false
 * @desc Разрешает нулевое и отрицательное смещение. Введите -1001 для настройки по умолчанию.
 *
 * @arg y
 * @text Координата Y
 * @type number
 * @min -1
 * @default -1
 * @desc Введите значение меньше 0, чтобы сохранить значение по умолчанию.
 *
 *
 * @command defaultMessageWindowSettings
 * @text Окно сообщения по умолчанию
 * @desc Устанавливает стандартные настройки окна сообщения
 *
 *
 * @command nextChoiceListPosition
 * @text Изменить список выбора
 * @desc Изменяет позицию окна списка выбора
 *
 * @arg X
 * @text Координата X
 * @type number
 * @min -1
 * @desc Введите значение меньше 0, чтобы сохранить значение по умолчанию.
 *
 * @arg Y
 * @text Координата Y
 * @type number
 * @min -1
 * @default -1
 * @desc Введите значение меньше 0, чтобы сохранить значение по умолчанию.
 *
 *
 * @command defaultChoiceListWindowSettings
 * @text Список выбора по умолчанию
 * @desc Устанавливает стандартные настройки окна списка выбора
 *
 *
 * @command setDimColors
 * @text Изменить цвета затемнённого фона
 *
 * @arg dimColor1
 * @text Цвет фона
 * @type struct<ColorStruct>
 * @desc Введите пустую строку, чтобы использовать значение по умолчанию
 * @default 
 *
 * @arg dimColor2
 * @text Цвет границы
 * @type struct<ColorStruct>
 * @desc Введите пустую строку, чтобы использовать значение по умолчанию
 * @default 
 *
 *
 * @command defaultDimColors
 * @text Цвета затемнённого фона по умолчанию
 *
 * 
 * @help
 * [Резюме]
 * Если значение параметра width или height меньше 1
 * или больше значения по умолчанию, то устанавливается значение по умолчанию.
 * 
 * [Команды плагина]
 * Плагин предоставляет 6 команд:
 * 0) Изменить окно сообщения - устанавливает ширину, высоту, горизонтальное
 * смещение и Y для последующих окон сообщений.
 * Если задано значение Y, настройка положения в редакторе игнорируется.
 * Включите точное смещение, чтобы применить нулевое или отрицательное значение.
 * Настройки, изменённые командами, хранятся в каждом сохранении.
 * 1) Окно сообщения по умолчанию - устанавливает все настройки на значения по умолчанию (из параметров плагина).
 * 2) Изменить список выбора - изменяет положение всех последующих окон списка выбора.
 * 3) Список выбора по умолчанию - устанавливает все настройки на значения по умолчанию.
 * 4) Изменить цвета затемнённого фона - задаёт оба цвета затемнённого фона.
 * 5) Цвета затемнённого фона по умолчанию - восстанавливает стандартные цвета фона.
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
 * [Лицензия]
 * Плагин распространяется по лицензии MIT. Его можно использовать
 * в коммерческих и некоммерческих проектах, изменять и распространять.
 * При распространении копии плагина или его существенной части
 * сохраняйте уведомление об авторских правах и текст лицензии.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * Если вы используете плагин в игре, пожалуйста, укажите Phileas в титрах.
 */

/*~struct~ColorStruct:
 * @param red
 * @text Red
 * @type number
 * @default 0
 *
 * @param green
 * @text Green
 * @type number
 * @default 0
 * 
 * @param blue
 * @text Blue
 * @type number
 * @default 0
 * 
 * @param opacity
 * @text Opacity (%)
 * @type number
 * @default 60
 */

/*~struct~ColorStruct:ru
 * @param red
 * @text Красный
 * @type number
 * @default 0
 *
 * @param green
 * @text Зелёный
 * @type number
 * @default 0
 * 
 * @param blue
 * @text Голубой
 * @type number
 * @default 0
 * 
 * @param opacity
 * @text Непрозрачность (%)
 * @type number
 * @default 60
 */

(function() {

    "use strict";

//--------DATA:
    var parameters = PluginManager.parameters("Phileas_MessageWindowRectSettings");
    var messageWindowWidth = Number(parameters["messageWindowWidth"] || 0);
    var messageWindowHeight = Number(parameters["messageWindowHeight"] || 0);
    var messageWindowHorizontalOffset = Number(parameters["messageWindowHorizontalOffset"] || 0);
    const defaultHorizontalOffset = -1001;
    const messageDefaults = { width: -1, height: -1, horizontalOffset: defaultHorizontalOffset, y: -1 };
    const choiceDefaults = { choiceX: -1, choiceY: -1 };
    const windowDefaults = {
        ...messageDefaults,
        ...choiceDefaults,
        dimColor1: setDimColor(parameters["dimColor1"]),
        dimColor2: setDimColor(parameters["dimColor2"])
    };
    let settings = { ...windowDefaults };
    const pendingResize = new WeakSet();

//-----------------------------------------------------------------------------
// MODIFIED CODE

    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "nextMessageWindowSettings", setNextMessageWindowSettings);
    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "defaultMessageWindowSettings", setDefaultMessageWindowSettings);
    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "nextChoiceListPosition", setNextChoceListPosition);
    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "defaultChoiceListWindowSettings", setDefaultChoiceListWindowSettings);
    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "setDimColors", setDimColors);
    PluginManager.registerCommand("Phileas_MessageWindowRectSettings", "defaultDimColors", defaultDimColors);
    
    function resizeMessageWindow(window, rect) {
        const changedSize = window.width !== rect.width || window.height !== rect.height;
        window.move(rect.x, window.y, rect.width, rect.height);
        if (changedSize) window.createContents();
    }
    
    function updateSceneMessage() {
        const scene = SceneManager._scene;
        if (scene instanceof Scene_Message && scene._messageWindow) {
            if ($gameMessage.isBusy()) {
                pendingResize.add(scene._messageWindow);
            } else {
                pendingResize.delete(scene._messageWindow);
                resizeMessageWindow(scene._messageWindow, scene.messageWindowRect());
            }
        }
    }

    function readCoordinate(value, fallback = -1) {
        const number = Number(value ?? fallback);
        return Number.isFinite(number) ? number : fallback;
    }
    
    function setNextMessageWindowSettings(params) {
        settings.width = readCoordinate(params.width);
        settings.height = readCoordinate(params.height);
        const rawOffset = params.horizontalOffset;
        const offset = rawOffset === "" ? defaultHorizontalOffset : readCoordinate(rawOffset, defaultHorizontalOffset);
        const exactOffset = params.exactHorizontalOffset === "true" || params.exactHorizontalOffset === true;
        settings.horizontalOffset = exactOffset || offset >= 1 ? offset : defaultHorizontalOffset;
        settings.y = readCoordinate(params.y);
        updateSceneMessage();
    }
    
    function setDefaultMessageWindowSettings() {
        Object.assign(settings, messageDefaults);
        updateSceneMessage();
    }
    
    function setNextChoceListPosition(params) {
        settings.choiceX = readCoordinate(params.X);
        settings.choiceY = readCoordinate(params.Y);
    }
    
    function setDefaultChoiceListWindowSettings() {
        Object.assign(settings, choiceDefaults);
    }

    function calculateSize(defaultValue, plaginValue, commandValue) {
        if (commandValue > 0 && commandValue <= defaultValue) {
            return commandValue;
        }
        
        if (plaginValue > 0 && plaginValue <= defaultValue) {
            return plaginValue;
        }
        
        return defaultValue;
    }

    function setDimColor(param) {
        if (param == undefined || param == "") {
            return "";
        }

        const obj = JSON.parse(param);
        const opacity = Number(obj["opacity"]) / 100;
        return `rgba(${obj["red"]}, ${obj["green"]}, ${obj["blue"]}, ${opacity})`;
    }

    function setDimColors(params) {
        settings.dimColor1 = setDimColor(params.dimColor1);
        settings.dimColor2 = setDimColor(params.dimColor2);
    }

    function defaultDimColors() {
        settings.dimColor1 = "";
        settings.dimColor2 = "";
    }

    const Origin_messageWindowRect = Scene_Message.prototype.messageWindowRect;
    Scene_Message.prototype.messageWindowRect = function() {
        var rect = Origin_messageWindowRect.call(this);
        rect.width = calculateSize(rect.width, messageWindowWidth, settings.width);
        rect.height = calculateSize(rect.height, messageWindowHeight, settings.height);
        rect.x = (Graphics.boxWidth - rect.width) / 2;
        rect.x += settings.horizontalOffset > defaultHorizontalOffset
            ? settings.horizontalOffset
            : messageWindowHorizontalOffset;
        return rect;
    };

    Window_Message.prototype.phileasApplyPendingMessageResize = function() {
        const scene = SceneManager._scene;
        if (scene?._messageWindow === this && pendingResize.delete(this)) {
            resizeMessageWindow(this, scene.messageWindowRect());
        }
    };

    const Origin_terminateMessage = Window_Message.prototype.terminateMessage;
    Window_Message.prototype.terminateMessage = function() {
        Origin_terminateMessage.call(this);
        if (!$gameMessage.isBusy()) this.phileasApplyPendingMessageResize();
    };

    const Origin_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        this.phileasApplyPendingMessageResize();
        Origin_startMessage.call(this);
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        settings = { ...windowDefaults };
        Origin_setupNewGame.call(this);
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        const contents = Origin_makeSaveContents.call(this);
        contents.phileasMessageWindowSettings = { ...settings };
        return contents;
    };

    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        settings = { ...windowDefaults, ...contents.phileasMessageWindowSettings };
    };
    
    const Origin_messageUpdatePlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function() {
        Origin_messageUpdatePlacement.call(this);
        
        if (settings.y > -1) {
            this.y = settings.y;
            
            const goldWindow = this._goldWindow;
            if (goldWindow) {
                goldWindow.y = this.y > 0 ? 0 : Graphics.boxHeight - goldWindow.height;
            }
        }
    };

    const Origin_Window_Base_messageUpdatePlacement = Window_Base.prototype.refreshDimmerBitmap;
    Window_Message.prototype.refreshDimmerBitmap = function() {
        const { dimColor1, dimColor2 } = settings;
        if (dimColor1 == "" && dimColor2 == "") {
            Origin_Window_Base_messageUpdatePlacement.call(this);
            return;
        }

        if (this._dimmerSprite) {
            const bitmap = this._dimmerSprite.bitmap;
            const w = this.width > 0 ? this.width + 8 : 0;
            const h = this.height;
            const m = this.padding;
            const c1 = dimColor1 == "" 
                ? ColorManager.dimColor1()
                : dimColor1;
            const c2 = dimColor2 == ""
                ? ColorManager.dimColor2()
                : dimColor2;
            bitmap.resize(w, h);
            bitmap.gradientFillRect(0, 0, w, m, c2, c1, true);
            bitmap.fillRect(0, m, w, h - m * 2, c1);
            bitmap.gradientFillRect(0, h - m, w, m, c1, c2, true);
            this._dimmerSprite.setFrame(0, 0, w, h);
        }
    };
    
    const Origin_updatePlacement = Window_ChoiceList.prototype.updatePlacement;
    Window_ChoiceList.prototype.updatePlacement = function() {
        Origin_updatePlacement.call(this);

        const message = this._messageWindow;
        const embedded = this.phileasIsInnerMessage?.();
        // Embedded windows are children of the scene. The command uses window-layer coordinates.
        const layer = message.parent;
        const movedToScene = embedded && layer && this.parent === layer.parent;
        if (settings.choiceX > -1) {
            this.x = settings.choiceX + (movedToScene ? layer.x : 0);
        } else if (!embedded) {
            const positionType = $gameMessage.choicePositionType();
            if (positionType === 1) {
                this.x = (Graphics.boxWidth - this.windowWidth()) / 2;
            } else if (positionType === 2) {
                this.x = message.x + message.width - this.windowWidth();
            } else {
                this.x = message.x;
            }
        }

        if (settings.choiceY > -1) {
            this.y = settings.choiceY + (movedToScene ? layer.y : 0);
        }
    };

    Window_ChoiceList.prototype.refreshDimmerBitmap = function() {
        const { dimColor1, dimColor2 } = settings;
        if (dimColor1 == "" && dimColor2 == "") {
            Origin_Window_Base_messageUpdatePlacement.call(this);
            return;
        }

        if (this._dimmerSprite) {
            const bitmap = this._dimmerSprite.bitmap;
            const w = this.width > 0 ? this.width + 8 : 0;
            const h = this.height;
            const m = this.padding;
            const c1 = dimColor1 == "" 
                ? ColorManager.dimColor1()
                : dimColor1;
            const c2 = dimColor2 == ""
                ? ColorManager.dimColor2()
                : dimColor2;
            bitmap.resize(w, h);
            bitmap.gradientFillRect(0, 0, w, m, c2, c1, true);
            bitmap.fillRect(0, m, w, h - m * 2, c1);
            bitmap.gradientFillRect(0, h - m, w, m, c1, c2, true);
            this._dimmerSprite.setFrame(0, 0, w, h);
        }
    };

    Window_NameBox.prototype.refreshDimmerBitmap = function() {
        const { dimColor1, dimColor2 } = settings;
        if (dimColor1 == "" && dimColor2 == "") {
            Origin_Window_Base_messageUpdatePlacement.call(this);
            return;
        }

        if (this._dimmerSprite) {
            const bitmap = this._dimmerSprite.bitmap;
            const w = this.width > 0 ? this.width + 8 : 0;
            const h = this.height;
            const m = this.padding;
            const c1 = dimColor1 == "" 
                ? ColorManager.dimColor1()
                : dimColor1;
            const c2 = dimColor2 == ""
                ? ColorManager.dimColor2()
                : dimColor2;
            bitmap.resize(w, h);
            bitmap.gradientFillRect(0, 0, w, m, c2, c1, true);
            bitmap.fillRect(0, m, w, h - m * 2, c1);
            bitmap.gradientFillRect(0, h - m, w, m, c1, c2, true);
            this._dimmerSprite.setFrame(0, 0, w, h);
        }
    };
}());
