//=============================================================================
// Phileas_OptionsManager.js
//=============================================================================
// [Update History]
// 2023.July.23 Ver1.0.0 First Release
// 2023.July.24 Ver1.1.0 Fixed a bug hiding standard options
//                       Automatic correction of incorrect variable values
//                       Now you can specify the status text of the variable
// 2023.Oct.01 Ver1.2.0 Added message speed option
// 2023.Oct.06 Ver1.3.0 Added window state option
// 2023.November.22 Ver1.3.1 Fixed arrow keys
// 2024.January.29 Ver1.3.2 Fixed compatibility with PKD_ExtendedLoot
// 2024.May.8 Ver1.3.3 Switch labels
// 2024.November.10 Ver1.3.4 Added window width, status width and visible options max number parameters
// 2024.December.09 Ver1.3.5 Fixed switch option arrow keys
// 2024.December.30 Ver1.4.0 Added always dash custom option
// 2025.February.23 Ver1.4.1 Added fullscreen default value
// 2025.April.06 Ver1.4.2 Fixed compatibility with plugin Animated busts by Astfgl
// 2025.April.12 Ver1.5.0 Customizable names for different message speeds
// 2025.April.21 Ver1.5.1 Option to skip message speeds without names
// 2025.April.23 Ver1.5.2 Fixed pause
// 2025.April.23 Ver1.5.3 Fixed calculation of min message speed value
// 2025.May.09 Ver1.5.4 Fixed custom options
// 2025.May.13 Ver1.5.5 Fixed parameters parsing
// 2025.May.14 Ver1.5.6 Fixed visible options number customization
// 2025.May.15 Ver1.5.7 Fixed parameter parsing
// 2025.May.15 Ver1.5.8 Added error descriptions
// 2025.June.10 Ver1.5.9 Fixed config saving
// 2026.December.14 Ver1.5.10 Validate message speeds and apply global options after a save loads
// 2026.December.14 Ver1.5.11 Synchronize fullscreen with the browser and restore it after a user gesture if required
// 2026.December.14 Ver1.5.12 Apply the configured text speed with Skipping Messages in either plugin order
// 2026.December.17 Ver1.5.13 Read the current game switches and variables when rebuilding the options window
// 2026.December.22 Ver1.5.14 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.5.14 Configures the options menu, adds an unlimited number of custom options
 * @author Phileas
 *
 * @param Options
 * @type struct<Option>[]
 * @default []
 *
 * @param Fullscreen option
 * @type struct<Fullscreen>
 * @default {"AddFullscreen":"false","Fullscreen option name":"Fullscreen","Position":"Top"}
 *
 * @param WindowStateOption
 * @text Window state option
 * @type struct<WindowState>
 * @default {"AddWindowState":"false","WindowStateOptionName":"Window state","Position":"Top"}
 *
 * @param MessageSpeedOption
 * @text Message speed option
 * @type struct<MessageSpeed>
 * @default {"AddMessageSpeed":false,"MessageSpeedOptionName":"Message speed","Position":"Top","MessageSpeedMax":10,"DefaultSpeed":10, "SpeedNames":["{\"value\":10,\"name\":\"Instant\"}"], "SkipSpeedsWithoutNames":false}
 *
 * @param AlwaysDashOption
 * @text 'Always Dash' option
 * @type struct<AlwaysDash>
 * @default {"addAlwaysDash":"true","defaultStatusText":"true","switchOnText":"Dash","switchOffText":"Walk"}
 * 
 * @param Show 'Command Remember' option?
 * @type boolean
 * @default true
 * 
 * @param Show 'Touch UI' option?
 * @type boolean
 * @default true
 * 
 * @param Show 'BGM Volume' option?
 * @type boolean
 * @default true
 * 
 * @param Show 'BGS Volume' option?
 * @type boolean
 * @default true
 * 
 * @param Show 'ME Volume' option?
 * @type boolean
 * @default true
 * 
 * @param Show 'SE Volume' option?
 * @type boolean
 * @default true
 *
 * @param Volume offset
 * @type number
 * @default 20
 * @desc The value by which the volume changes in one click.
 *
 * @param optionsWindowWidth
 * @text Options window`s width
 * @type number
 * @default 0
 * @min 0
 * @desc Input 0 to use the default value.
 *
 * @param statusTextWidth
 * @text Option value width (status)
 * @type number
 * @default 0
 * @min 0
 * @desc Input 0 to use the default value.
 * 
 * @param optionsWindowMaxVisibleCommands
 * @text Max number of visible options
 * @type number
 * @default 0
 * @min 0
 * @desc Input 0 to use the default value.
 * 
 * @help
 * The plugin does not provide commands.
 * The options menu is configured via the plugin parameters.
 *
 * Custom options are set in the plugin parameters via the structure. Each option adjusts a switch or variable.
 * If a switch is selected in the option settings, the option will adjust it. Otherwise, you need to select a variable!
 * When selecting a variable, you can adjust the minimum and maximum values, as well as offset.
 * You can choose whether to place the new option at the beginning, middle or end of the menu.
 *
 * You can also add the Fullscreen command to the options menu and input any name for it.
 * If you enable the Remember option in the Fullscreen structure, the plugin will remember the state of the fullscreen (even if the option is hidden from the options menu).
 * The game restores fullscreen at startup. If a browser requires interaction,
 * the switch happens on the first eligible key press or pointer action.
 *
 * The Window State option allows you to remember the size and state of the window: normal or maximized!
 *
 * The Message Speed option allows you to adjust the speed of text display in game messages: from slow to instant.
 * You choose the scale yourself!
 *
 * You can hide standard options with a number of options that start with the word Show.
 * You can also use Volume offset to adjust the step length when changing the volume of music and sounds.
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
 * @plugindesc v1.5.14 Настраивает меню опций, добавляет неограниченное количество пользовательских опций
 * @author Phileas
 *
 * @param Options
 * @text Опции
 * @type struct<Option>[]
 * @default []
 *
 * @param Fullscreen option
 * @text Опция полного экрана
 * @type struct<Fullscreen>
 * @default {"AddFullscreen":"false","Fullscreen option name":"Полный экран","Position":"Top"}
 *
 * @param WindowStateOption
 * @text Опция состояния окна
 * @type struct<WindowState>
 * @default {"AddWindowState":"false","WindowStateOptionName":"Состояние окна","Position":"Top"}
 *
 * @param MessageSpeedOption
 * @text Опция скорости сообщения
 * @type struct<MessageSpeed>
 * @default {"AddMessageSpeed":false,"MessageSpeedOptionName":"Скорость сообщения","Position":"Top","MessageSpeedMax":10,"DefaultSpeed":10, "SpeedNames":["{\"value\":10,\"name\":\"Моментально\"}"], "SkipSpeedsWithoutNames":false}
 *
 * @param AlwaysDashOption
 * @text Опция 'Бег по умолчанию'
 * @type struct<AlwaysDash>
 * @default {"addAlwaysDash":"true","defaultStatusText":"true","switchOnText":"Бег","switchOffText":"Шаг"}
 * 
 * @param Show 'Command Remember' option?
 * @text Показывать опцию 'Запоминать команду'?
 * @type boolean
 * @default true
 * 
 * @param Show 'Touch UI' option?
 * @text Показывать опцию 'Сенсорный UI'?
 * @type boolean
 * @default true
 * 
 * @param Show 'BGM Volume' option?
 * @text Показывать опцию 'Громкость BGM'?
 * @type boolean
 * @default true
 * 
 * @param Show 'BGS Volume' option?
 * @text Показывать опцию 'Громкость BGS'?
 * @type boolean
 * @default true
 * 
 * @param Show 'ME Volume' option?
 * @text Показывать опцию 'Громкость ME'?
 * @type boolean
 * @default true
 * 
 * @param Show 'SE Volume' option?
 * @text Показывать опцию 'Громкость SE'?
 * @type boolean
 * @default true
 *
 * @param Volume offset
 * @text Смещение громкости
 * @type number
 * @default 20
 * @desc Значение, на которое изменяется громкость за один клик.
 *
 * @param optionsWindowWidth
 * @text Ширина окна настроек
 * @type number
 * @default 0
 * @min 0
 * @desc Введите 0, чтобы использовать значение по умолчанию.
 *
 * @param statusTextWidth
 * @text Ширина значения опции
 * @type number
 * @default 0
 * @min 0
 * @desc Введите 0, чтобы использовать значение по умолчанию.
 * 
 * @param optionsWindowMaxVisibleCommands
 * @text Макс. кол-во видимых опций
 * @type number
 * @default 0
 * @min 0
 * @desc Введите 0, чтобы использовать значение по умолчанию.
 * 
 * @help
 * Плагин не предоставляет команд.
 * Меню опций настраивается с помощью параметров плагина.
 *
 * Пользовательские параметры задаются в параметрах плагина через структуру. Каждая опция настраивает переключатель или переменную.
 * Если в настройках опции выбран переключатель, опция настроит его. В противном случае вам нужно выбрать переменную!
 * При выборе переменной вы можете настроить минимальное и максимальное значения, а также смещение (то, насколько значение переменной будет меняться за один клик).
 * Вы можете выбрать, размещать новую опцию в начале, середине или конце меню.
 *
 * Вы также можете добавить опцию Полного экрана в меню настроек и ввести для неё любое название.
 * Если вы включите опцию Remember в структуре Полного экрана, плагин запомнит состояние полноэкранного режима (даже если опция скрыта в меню настроек).
 * Игра восстанавливает полноэкранный режим при запуске. Если браузер требует
 * взаимодействия с игроком, режим включится при первом подходящем нажатии клавиши
 * или действии указателя.
 *
 * Опция Состояния окна позволяет запоминать размеры и состояние окна: нормальный или максимизированный!
 *
 * Опция Скорости сообщения позволяет настроить скорость отображения текста в игровых сообщениях: от медленной до моментальной.
 * Вы сами выбираете шкалу!
 *
 * Вы можете скрыть стандартные параметры с помощью нескольких опций, которые начинаются со слова "Show".
 * Вы также можете использовать Volume offset для регулировки длины шага при изменении громкости музыки и звуков.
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
 
/*~struct~Option:
 * @param Option name
 * @type string
 * @default Option
 *
 * @param Option switch
 * @type switch
 * @desc If the option should control the switch, select it here. Otherwise, do not assign a switch to the option in any case.
 * 
 * @param switchOnText
 * @text Switch On Label
 * @desc Leave the field empty for the default value.
 * 
 * @param switchOffText
 * @text Switch Off Label
 * @desc Leave the field empty for the default value.
 * 
 * @param Option variable
 * @type variable
 * @desc If the option should control the variable, select it here.
 *
 * @param Variable min value
 * @type number
 * @desc If it is variable option.
 * @default 0
 *
 * @param Variable max value
 * @type number
 * @desc If it is variable option.
 * @default 100
 *
 * @param Variable offset
 * @type number
 * @desc If it is variable option. The value by which the variable changes in one click.
 * @default 20
 *
 * @param Variable status text
 * @desc The text that will be written to the right of the variable value. You can input an empty string.
 * @default %
 *
 * @param Position
 * @desc The position of the option in the options menu.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 */
 
/*~struct~Option:ru
 * @param Option name
 * @text Название опции
 * @type string
 * @default Option
 *
 * @param Option switch
 * @text Переключатель опции
 * @type switch
 * @desc Если опция должна управлять переключателем, выберите его здесь. Иначе ни в коем случае не назначайте переключатель для этой опции.
 * 
 * @param switchOnText
 * @text Переключатель включён
 * @desc Надпись состояния. Оставьте поле пустым для значения по умолчанию.
 * 
 * @param switchOffText
 * @text Переключателя выключен
 * @desc Надпись состояния. Оставьте поле пустым для значения по умолчанию.
 * 
 * @param Option variable
 * @text Переменная опции
 * @type variable
 * @desc Если опция должна управлять переменной, выберите её здесь.
 *
 * @param Variable min value
 * @text Минимальное значение переменной
 * @type number
 * @desc Если опция управляет переменной.
 * @default 0
 *
 * @param Variable max value
 * @text Максимальное значение переменной
 * @type number
 * @desc Если опция управляет переменной.
 * @default 100
 *
 * @param Variable offset
 * @text Измененеи переменной
 * @type number
 * @desc Если опция управляет переменной. Значение, на которое изменяется переменная за один клик.
 * @default 20
 *
 * @param Variable status text
 * @text Текст статуса переменной
 * @desc Текст, который будет писаться справа от значения переменной. Можно ввести пустую строку.
 * @default %
 *
 * @param Position
 * @text Положение
 * @desc Положение опции в меню опций.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 */
 
/*~struct~Fullscreen:
 * @param AddFullscreen
 * @text Add 'Fullscreen' option?
 * @type boolean
 * @default false
 * @desc Adds a fullscreen option to the Options window.
 *
 * @param Fullscreen option name
 * @default Fullscreen
 *
 * @param Position
 * @desc The position of the option in the options menu.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @type boolean
 * @default true
 * @desc If the value is true, the option value will be restored when the game is restarted.
 *
 * @param Default
 * @text Default value
 * @type boolean
 * @default false
 */
 
/*~struct~Fullscreen:ru
 * @param AddFullscreen
 * @text Добавить опцию 'Полный экран'?
 * @type boolean
 * @default false
 * @desc Добавляет опцию полноэкранного режима в окно опций.
 *
 * @param Fullscreen option name
 * @text Название опции полного экрана
 * @default Полный экран
 *
 * @param Position
 * @text Положение
 * @desc Положение опции в меню опций.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @text Запоминать
 * @type boolean
 * @default true
 * @desc Если значение равно true, значение параметра будет восстановлено при перезапуске игры.
 *
 * @param Default
 * @text Значение по умолчанию
 * @type boolean
 * @default false
 */
 
/*~struct~WindowState:
 * @param AddWindowState
 * @text Add 'Window state' option?
 * @type boolean
 * @default false
 * @desc Adds a window state option to the Options window.
 *
 * @param WindowStateOptionName
 * @text Option name
 * @default Save window state?
 *
 * @param Position
 * @desc The position of the option in the options menu.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @type boolean
 * @default true
 * @desc If the value is true, the option value will be restored when the game is restarted.
 */
 
/*~struct~WindowState:ru
 * @param AddWindowState
 * @text Добавить опцию 'Состояние окна'?
 * @type boolean
 * @default false
 * @desc Добавляет опцию состояния окна в окно опций.
 *
 * @param WindowStateOptionName
 * @text Название опции
 * @default Сохранять состояние окна?
 *
 * @param Position
 * @text Положение
 * @desc Положение опции в меню опций.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @text Запоминать
 * @type boolean
 * @default true
 * @desc Если значение равно true, значение параметра будет восстановлено при перезапуске игры.
 */
 
/*~struct~MessageSpeed:
 * @param AddMessageSpeed
 * @text Add 'Message speed' option?
 * @type boolean
 * @default false
 * @desc Adds a message speed option to the Options window.
 *
 * @param MessageSpeedOptionName
 * @text Message speed option name
 * @default Message speed
 *
 * @param MessageSpeedMax
 * @text Max number
 * @type number
 * @desc The speed scale will be divided into numbers from 1 to max. max is the instant speed. max >= 1.
 * @default 10
 *
 * @param DefaultSpeed
 * @text Default speed
 * @type number
 * @desc >= 1 and <= max.
 * @default 10
 *
 * @param SpeedNames
 * @text Text names of speeds
 * @type struct<MessageSpeedName>[]
 * @default ["{\"value\":10,\"name\":\"Instant\"}"]
 *
 * @param SkipSpeedsWithoutNames
 * @text Skip speeds without names
 * @type boolean
 * @default false
 * @desc If the speed doesn`t have a text name, it will be skipped in the options menu
 *
 * @param Position
 * @desc The position of the option in the options menu.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @type boolean
 * @default true
 * @desc If the value is true, the option value will be restored when the game is restarted.
 */

/*~struct~MessageSpeedName:
 * @param value
 * @text Value
 * @type number
 * @desc Numeric value
 *
 * @param name
 * @text Name
 * @type string
 * @desc String value
 */
 
/*~struct~MessageSpeed:ru
 * @param AddMessageSpeed
 * @text Добавить опцию 'Скорость сообщения'?
 * @type boolean
 * @default false
 * @desc Добавляет опцию скорости сообщения в окно опций.
 *
 * @param MessageSpeedOptionName
 * @text Название опции скорости сообщения
 * @default Скорость сообщения
 *
 * @param MessageSpeedMax
 * @text Максимальное число
 * @type number
 * @desc Шкала скорости будет разбита на числа от 1 до max. max - это моментальная скорость. max >= 1
 * @default 10
 *
 * @param DefaultSpeed
 * @text Скорость по умолчанию
 * @type number
 * @desc >= 1 и <= max.
 * @default 10
 *
 * @param SpeedNames
 * @text Текстовые названия скоростей
 * @type struct<MessageSpeedName>[]
 * @default ["{\"value\":10,\"name\":\"Моментально\"}"]
 *
 * @param SkipSpeedsWithoutNames
 * @text Пропускать скорости без названий
 * @type boolean
 * @desc Если у скорости нет текстового названия, она будет пропускаться в меню опций
 * @default false
 *
 * @param Position
 * @text Положение
 * @desc Положение опции в меню опций.
 * @type combo
 * @option Top
 * @option Middle
 * @option Bottom
 * @default Bottom
 *
 * @param Remember
 * @text Запоминать
 * @type boolean
 * @default true
 * @desc Если значение равно true, значение параметра будет восстановлено при перезапуске игры.
 */

/*~struct~MessageSpeedName:ru
 * @param value
 * @text Значение
 * @type number
 * @desc Числовое значение
 *
 * @param name
 * @text Название
 * @type string
 * @desc Строковое значение
 */

/*~struct~AlwaysDash:
 * @param addAlwaysDash
 * @text Add 'Always Dash' option?
 * @type boolean
 * @default true
 * @desc Adds a option to the Options window.
 *
 * @param defaultStatusText
 * @text Default status text
 * @type boolean
 * @default true
 * @desc Use the default values (ON/OFF)?
 *
 * @param switchOnText
 * @text Switch On Label
 * @default Dash
 * @desc Status text.
 * 
 * @param switchOffText
 * @text Switch Off Label
 * @default Walk
 * @desc Status text.
 */

/*~struct~AlwaysDash:ru
 * @param addAlwaysDash
 * @text Добавить опцию 'Бег по умолчанию'?
 * @type boolean
 * @default true
 * @desc Добавляет опцию в окно опций.
 *
 * @param defaultStatusText
 * @text Текст состояния по умолчанию
 * @type boolean
 * @default true
 * @desc Использовать надписи по умолчанию (ВКЛ/ВЫКЛ)?
 *
 * @param switchOnText
 * @text Текст ВКЛ
 * @default Бег
 * @desc Надпись состояния.
 * 
 * @param switchOffText
 * @text Текст ВЫКЛ
 * @default Шаг
 * @desc Надпись состояния.
 */

"use strict";

(function() {

//--------DATA:
    var parameters = PluginManager.parameters("Phileas_OptionsManager");
    var customOptions = parsePluginParamArray(parameters["Options"]) || [];
    var topCustomOptions = [];
    var middleCustomOptions = [];
    var bottomCustomOptions = [];
    var fullscreenOption = getFullsreenOptionArray(parseParameter(parameters["Fullscreen option"], {"AddFullscreen":false,"Fullscreen option name":"Fullscreen","Position":"Top","Default":false}));
    var windowStateOption = getWindowStateOptionArray(parseParameter(parameters["WindowStateOption"], {"AddWindowState":"false","WindowStateOptionName":"Состояние окна","Position":"Top"}));
    var messageSpeedOption = getMessageSpeedOptionArray(parseParameter(parameters["MessageSpeedOption"], {"AddMessageSpeed":false,"MessageSpeedOptionName":"Message speed","Position":"Top","MessageSpeedMax":10,"DefaultSpeed":10, "SpeedNames":[{"value":10, "name":"Instant"}], "SkipSpeedsWithoutNames":false}));
    var alwaysDashOption = parseAlwaysDashOption(parameters["AlwaysDashOption"] || "{\"addAlwaysDash\":\"true\",\"defaultStatusText\":\"true\",\"switchOnText\":\"\",\"switchOffText\":\"\"}");
    var showCommandRemember = parameters["Show 'Command Remember' option?"] == "true";
    var showTouchUI = parameters["Show 'Touch UI' option?"] == "true";
    var showBGMVolume = parameters["Show 'BGM Volume' option?"] == "true";
    var showBGSVolume = parameters["Show 'BGS Volume' option?"] == "true";
    var showMEVolume = parameters["Show 'ME Volume' option?"] == "true";
    var showSEVolume = parameters["Show 'SE Volume' option?"] == "true";
    var volumeOffset = Number(parameters["Volume offset"]) || 20;
    var optionsWindowWidth = Number(parameters["optionsWindowWidth"]) || 0;
    var statusTextWidth = Number(parameters["statusTextWidth"]) || 0;
    var optionsWindowMaxVisibleCommands = Number(parameters["optionsWindowMaxVisibleCommands"]) || 0;
    
    const namedMessageSpeeds = messageSpeedOption[7]
        ? Object.keys(messageSpeedOption[6]).map(Number).sort((a, b) => a - b)
        : [];
    var messageSpeedValue = normalizeMessageSpeed(messageSpeedOption[5]);
    
    setCustomOptionsDictionaries();

//-----------------------------------------------------------------------------
// MY CODE

    function getClamp(number, min, max) {
        return Math.min(Math.max(number, min), max);
    }

    function parseParameter(data, defaultValue) {
        try {
            return JSON.parse(data);
        } catch {
            return defaultValue;
        }
    }

    function parsePluginParamArray(data) {
        if (data == undefined) {
            return undefined;
        }
        
        try {
            let arr = JSON.parse(data);
            for (let i = 0; i < arr.length; ++i) {
                arr[i] = JSON.parse(arr[i]);
            }

            return arr;
        } catch {
            throw new Error("Couldn't parse the 'Custom options' parameter. Fix the Phileas_OptionsManager plugin parameters.");
        }
    }

    function getFullsreenOptionArray(dict) {
        let pos = dict["Position"];
        switch (pos) {
            case "Top":
                pos = 0;
                break;
            case "Middle":
                pos = 1;
                break;
            default:
                pos = 2;
                break;
        }
        
        return [dict["AddFullscreen"] == "true", dict["Fullscreen option name"], pos, dict["Remember"] == "true", dict["Default"] == "true"];
    }
    
    function getWindowStateOptionArray(dict) {
        let pos = dict["Position"];
        switch (pos) {
            case "Top":
                pos = 0;
                break;
            case "Middle":
                pos = 1;
                break;
            default:
                pos = 2;
                break;
        }
        
        return [dict["AddWindowState"] == "true", dict["WindowStateOptionName"], pos, dict["Remember"] == "true"];
    }
    
    function getMessageSpeedOptionArray(dict) {
        let pos = dict["Position"];
        switch (pos) {
            case "Top":
                pos = 0;
                break;
            case "Middle":
                pos = 1;
                break;
            default:
                pos = 2;
                break;
        }
        
        let max = Number(dict["MessageSpeedMax"]) || 10;
        if (max < 1) {
            max = 1;
        }
        
        let def = Number(dict["DefaultSpeed"]) || 10;
        if (def < 1 || def > max) {
            def = max;
        }

        const speedNames = {};
        let skipSpeedsWithoutNames = false;
        
        if (dict["SpeedNames"]) {
            try {
                const speedNamesArray = typeof dict["SpeedNames"] === "string"
                    ? JSON.parse(dict["SpeedNames"])
                    : dict["SpeedNames"];

                if (Array.isArray(speedNamesArray)) {
                    for (let i = 0; i < speedNamesArray.length; ++i) {
                        const entry = speedNamesArray[i];
                        const pair = typeof entry === "string" ? JSON.parse(entry) : entry;
                        const value = Number(pair.value);
                        if (Number.isInteger(value) && value >= 1 && value <= max && pair.name) {
                            speedNames[value] = pair.name;
                        }
                    }

                    skipSpeedsWithoutNames = dict["SkipSpeedsWithoutNames"] == "true" && Object.keys(speedNames).length > 0;
                }
            } catch {
                throw new Error("Couldn't parse the 'Speed names' parameter. Fix the Phileas_OptionsManager plugin parameters.");
            }
        }
        
        return [dict["AddMessageSpeed"] == "true", dict["MessageSpeedOptionName"], pos, dict["Remember"] == "true", max, def, speedNames, skipSpeedsWithoutNames];
    }

    function normalizeMessageSpeed(value) {
        const speed = getClamp(Number(value) || messageSpeedOption[5], 1, messageSpeedOption[4]);
        if (namedMessageSpeeds.length > 0) {
            return namedMessageSpeeds.find(named => named >= speed) ?? namedMessageSpeeds.at(-1);
        }
        return speed;
    }

    function parseAlwaysDashOption(par) {
        try {
            var opt = JSON.parse(par);
            opt.addAlwaysDash = opt.addAlwaysDash == "true";
            opt.defaultStatusText = opt.defaultStatusText == "true";
            return opt;
        } catch {
            throw new Error("Couldn't parse the 'Always Dash' parameter. Fix the Phileas_OptionsManager plugin parameters.");
        }
    }
    
    function setCustomOptionsDictionaries() {
        let dict = {};
        for (let i in customOptions) {
            let opt = customOptions[i];
            let tag = "phileasCustomOption" + i;
            let isSwitchOption = opt["Option switch"] != "" && opt["Option switch"] != "0";
            opt["Option switch"] = Number(opt["Option switch"]);
            opt["switchOnText"] = opt["switchOnText"] || "";
            opt["switchOffText"] = opt["switchOffText"] || "";
            opt["Option variable"] = Number(opt["Option variable"]);
            opt["Variable min value"] = Number(opt["Variable min value"]);
            opt["Variable max value"] = Number(opt["Variable max value"]);
            opt["Variable offset"] = Number(opt["Variable offset"]);
            if (isSwitchOption) {
                tag += "Switch";
                dict[tag] = [true, opt["Option switch"], opt["switchOnText"], opt["switchOffText"]];
            }
            else {
                tag += "Volume";
                dict[tag] = [false, opt["Option variable"], opt["Variable min value"], opt["Variable max value"], opt["Variable offset"], opt["Variable status text"]];
            }

            switch (opt["Position"]) {
                case "Top":
                    topCustomOptions.push([tag, opt["Option name"], isSwitchOption]);
                    break;
                case "Middle":
                    middleCustomOptions.push([tag, opt["Option name"], isSwitchOption]);
                    break;
                default:
                    bottomCustomOptions.push([tag, opt["Option name"], isSwitchOption]);
                    break;
            }
        }
        
        customOptions = dict;
    }

    Window_Options.prototype.addFullscreenOption = function(pos) {
        if (fullscreenOption[0] === true && fullscreenOption[2] == pos && this.findSymbol("fullscreen") < 0) {
            this.addCommand(fullscreenOption[1], "fullscreen");
        }
    };
    
    Window_Options.prototype.addWindowStateOption = function(pos) {
        if (windowStateOption[0] === true && windowStateOption[2] == pos) {
            this.addCommand(windowStateOption[1], "windowStateOption");
        }
    };
    
    Window_Options.prototype.addMessageSpeedOption = function(pos) {
        if (messageSpeedOption[0] === true && messageSpeedOption[2] == pos) {
            this.addCommand(messageSpeedOption[1], "messageSpeedVolume");
            this.changeValue("messageSpeedVolume", messageSpeedValue);
        }
    };

    Window_Options.prototype.updateMessageSpeed = function(offset, wrap) {
        if (namedMessageSpeeds.length > 0) {
            const index = namedMessageSpeeds.indexOf(messageSpeedValue) + offset;
            messageSpeedValue = wrap && index >= namedMessageSpeeds.length
                ? namedMessageSpeeds[0]
                : namedMessageSpeeds[getClamp(index, 0, namedMessageSpeeds.length - 1)];
            return;
        }
        const nextSpeed = messageSpeedValue + offset;
        messageSpeedValue = wrap && nextSpeed > messageSpeedOption[4]
            ? 1
            : getClamp(nextSpeed, 1, messageSpeedOption[4]);
    };
    
    Window_Options.prototype.changeMessageSpeed = function(symbol, forward, wrap) {
        const offset = (forward ? 1 : -1);
        this.updateMessageSpeed(offset, wrap);

        this.changeValue("messageSpeedVolume", messageSpeedValue);
    };
    
    Window_Options.prototype.addCustomOptions = function(pos) {
        let arr = undefined;
        switch (pos) {
            case 0:
                arr = topCustomOptions;
                break;
            case 1:
                arr = middleCustomOptions;
                break;
            default:
                arr = bottomCustomOptions;
                break;
        }
        
        for (const [symbol, name, isSwitch] of arr) {
            this.addCommand(name, symbol);
            const [, id, min, max] = customOptions[symbol];
            if (isSwitch) {
                this.setConfigValue(symbol, $gameSwitches.value(id));
            } else {
                const value = $gameVariables.value(id);
                if (value < min) $gameVariables.setValue(id, min);
                else if (value > max) $gameVariables.setValue(id, max);
                this.setConfigValue(symbol, $gameVariables.value(id));
            }
        }
    };

    function isFullscreen() {
        return !!(document.fullscreenElement || Graphics._isFullScreen());
    }

    Graphics.phileasSetFullscreen ??= function(enabled) {
        const target = enabled ? document.body : document;
        const request = enabled ? target.requestFullscreen : target.exitFullscreen;
        if (request) {
            return Promise.resolve(request.call(target))
                .catch(error => console.warn("Could not change fullscreen mode:", error));
        }
        return enabled ? this._requestFullScreen() : this._cancelFullScreen();
    };

    Window_Options.prototype.phileasProcessOk = function(method, fullscreen) {
        const index = this.index();
        const symbol = this.commandSymbol(index);
        if (symbol == "fullscreen") {
            const current = isFullscreen();
            const requested = fullscreen ?? !current;
            if (current !== requested) {
                Graphics.phileasSetFullscreen(requested);
                this.playCursorSound();
            }
        }
        else {
            method.call(this);
            const opt = customOptions[symbol];
            if (opt != undefined && opt[0] == true) {
                $gameSwitches.setValue(opt[1], this.getConfigValue(symbol));
            }
        }
    };

//-----------------------------------------------------------------------------
// MODIFIED CODE

    Scene_Options.prototype.optionsWindowRect = function() {
        const n = Math.min(this.maxCommands(), this.maxVisibleCommands());
        const ww = optionsWindowWidth == 0 ? 400 : optionsWindowWidth;
        const wh = this.calcWindowHeight(n, true);
        const wx = (Graphics.boxWidth - ww) / 2;
        const wy = (Graphics.boxHeight - wh) / 2;
        return new Rectangle(wx, wy, ww, wh);
    };

    const Origin_Scene_Options_maxVisibleCommands = Scene_Options.prototype.maxVisibleCommands;
    Scene_Options.prototype.maxVisibleCommands = function() {
        return optionsWindowMaxVisibleCommands == 0
            ? Origin_Scene_Options_maxVisibleCommands.call(this)
            : optionsWindowMaxVisibleCommands;
    };

    const Origin_Scene_Options_maxCommands = Scene_Options.prototype.maxCommands;
    Scene_Options.prototype.maxCommands = function() {
        return optionsWindowMaxVisibleCommands == 0
            ? Origin_Scene_Options_maxCommands.call(this)
            : optionsWindowMaxVisibleCommands;
    };

    Window_Options.prototype.makeCommandList = function() {
        this.addFullscreenOption(0);
        this.addWindowStateOption(0);
        this.addMessageSpeedOption(0);
        this.addCustomOptions(0);
        this.addGeneralOptions();
        this.addFullscreenOption(1);
        this.addWindowStateOption(1);
        this.addCustomOptions(1);
        this.addMessageSpeedOption(1);
        this.addVolumeOptions();
        this.addFullscreenOption(2);
        this.addWindowStateOption(2);
        this.addCustomOptions(2);
        this.addMessageSpeedOption(2);
    };

    Window_Options.prototype.addGeneralOptions = function() {
        if (alwaysDashOption.addAlwaysDash) {
            this.addCommand(TextManager.alwaysDash, "alwaysDash");
        }
        
        if (showCommandRemember) {
            this.addCommand(TextManager.commandRemember, "commandRemember");
        }
        
        if (showTouchUI) {
            this.addCommand(TextManager.touchUI, "touchUI");
        }
    };

    Window_Options.prototype.addVolumeOptions = function() {
        if (showBGMVolume) {
            this.addCommand(TextManager.bgmVolume, "bgmVolume");
        }
        
        if (showBGSVolume) {
            this.addCommand(TextManager.bgsVolume, "bgsVolume");
        }
        
        if (showMEVolume) {
            this.addCommand(TextManager.meVolume, "meVolume");
        }
        
        if (showSEVolume) {
            this.addCommand(TextManager.seVolume, "seVolume");
        }
    };
    
    const Origin_changeVolume = Window_Options.prototype.changeVolume;
    Window_Options.prototype.changeVolume = function(symbol, forward, wrap) {
        if (symbol == "messageSpeedVolume") {
            this.changeMessageSpeed(symbol, forward, wrap);
            return;
        }
        
        let opt = customOptions[symbol];
        if (opt == undefined || opt[0] == true) {
            Origin_changeVolume.call(this, symbol, forward, wrap);
            return;
        }
        
        const lastValue = this.getConfigValue(symbol);
        const offset = opt[4];
        let value = lastValue + (forward ? offset : -offset);
        if (value > opt[3] && wrap) {
            value = opt[2];
        } else {
            value = getClamp(value, opt[2], opt[3]);
        }
        
        this.changeValue(symbol, value);
        $gameVariables.setValue(opt[1], value);
    };
    
    Window_Options.prototype.volumeOffset = function() {
        return volumeOffset;
    };
    
    const Origin_Window_Options_processOk = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function() {
        this.phileasProcessOk(Origin_Window_Options_processOk);
    };

    const Origin_Window_Options_cursorRight = Window_Options.prototype.cursorRight;
    Window_Options.prototype.cursorRight = function() {
        this.phileasProcessOk(Origin_Window_Options_cursorRight, true);
    };
    
    const Origin_Window_Options_cursorLeft = Window_Options.prototype.cursorLeft;
    Window_Options.prototype.cursorLeft = function() {
        this.phileasProcessOk(Origin_Window_Options_cursorLeft, false);
    };
    
    Window_Options.prototype.statusText = function(index) {
        const symbol = this.commandSymbol(index);
        if (symbol == "messageSpeedVolume") {
            const speedName = messageSpeedOption[6][String(messageSpeedValue)];
            return speedName ? speedName : messageSpeedValue;
        }

        const value = symbol === "fullscreen" ? isFullscreen() : this.getConfigValue(symbol);

        if (symbol == "alwaysDash" && !alwaysDashOption.defaultStatusText) {
            return value
                ? alwaysDashOption.switchOnText
                : alwaysDashOption.switchOffText;
        }

        let opt = customOptions[symbol];

        if (this.isVolumeSymbol(symbol)) {
            return opt != undefined ? value + opt[5] : this.volumeStatusText(value);
        }

        if (opt == undefined) {
            return this.booleanStatusText(value);
        }

        if (value && opt[2] != "") {
            return opt[2];
        }

        if (!value && opt[3] != "") {
            return opt[3];
        }

        return this.booleanStatusText(value);
    };

    const Origin_Window_Options_statusWidth = Window_Options.prototype.statusWidth;
    Window_Options.prototype.statusWidth = function() {
        if (statusTextWidth == 0) {
            return Origin_Window_Options_statusWidth.call(this);
        }

        return statusTextWidth;
    };
    
    let lastFullscreenState = isFullscreen();
    function onFullscreenChange() {
        const fullscreen = isFullscreen();
        if (lastFullscreenState === fullscreen) return;
        lastFullscreenState = fullscreen;
        ConfigManager["fullscreen"] = fullscreen;

        const window = SceneManager._scene?._optionsWindow;
        const index = window?.findSymbol("fullscreen") ?? -1;
        if (index >= 0) window.redrawItem(index);
        if (fullscreenOption[3]) ConfigManager.save();
    }
    for (const event of ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange"]) {
        document.addEventListener(event, onFullscreenChange);
    }

    const Origin_onWindowResize = Graphics._onWindowResize;
    Graphics._onWindowResize = function() {
        Origin_onWindowResize.call(this);
        if (!Utils.isNwjs() || Utils.isMobileDevice()) {
            return;
        }
        
        const nwWindow = nw.Window.get();
        ConfigManager["windowWidth"] = nwWindow.width;
        ConfigManager["windowHeight"] = nwWindow.height;
        ConfigManager["windowState"] = nwWindow.cWindow.state;
        ConfigManager.save();
    };
    
    const Origin_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        const config = Origin_makeData.call(this);
        config.fullscreen = fullscreenOption[3] === true ? ConfigManager["fullscreen"] : undefined;
        config.windowStateOption = windowStateOption[3] === true ? ConfigManager["windowStateOption"] : undefined;
        config.messageSpeed = messageSpeedOption[3] === true ? messageSpeedValue : undefined;
        config.screenWidth = ConfigManager["windowStateOption"] === true ? ConfigManager["windowWidth"] : undefined;
        config.screenHeight = ConfigManager["windowStateOption"] === true ? ConfigManager["windowHeight"] : undefined;
        config.windowState = ConfigManager["windowStateOption"] === true ? ConfigManager["windowState"] : undefined;

        const switches = $gameSwitches ? $gameSwitches : new Game_Switches();
        const variables = $gameVariables ? $gameVariables : new Game_Variables();

        config.phileasCustomOption = {};
        for (let tag in customOptions) {
            const opt = customOptions[tag];
            const value = opt[0] ? switches.value(opt[1]) : variables.value(opt[1]);
            config.phileasCustomOption[tag] = [...opt, value];
        }
        return config;
    };
    
    const Origin_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        if (config.fullscreen != undefined) {
            ConfigManager["fullscreen"] = config.fullscreen;
        }
        
        if (config.windowStateOption != undefined) {
            ConfigManager["windowStateOption"] = config.windowStateOption;
        }
        else {
            ConfigManager["windowStateOption"] = true;
        }
        
        if (config.messageSpeed != undefined) {
            messageSpeedValue = normalizeMessageSpeed(config.messageSpeed);
        }
        
        ConfigManager["windowWidth"] = config.screenWidth || $dataSystem.advanced.screenWidth;
        ConfigManager["windowHeight"] = config.screenHeight || $dataSystem.advanced.screenHeight;
        ConfigManager["windowState"] = config.windowState || "normal";
        
        if (config.phileasCustomOption != undefined) {
            for (let tag in config.phileasCustomOption) {
                let opt = config.phileasCustomOption[tag];
                ConfigManager[tag] = opt[opt.length - 1];
            }
        }
        
        Origin_applyData.call(this, config);
    };
    
    const fullscreenGestureEvents = ["keydown", "pointerdown", "pointerup"];

    function enterFullscreenOnGesture(event) {
        if (!event.isTrusted || navigator.userActivation?.isActive === false) return;
        for (const type of fullscreenGestureEvents) {
            document.removeEventListener(type, enterFullscreenOnGesture, true);
        }
        // The engine's F4 handler already requests fullscreen.
        if (event.code !== "F4" && !isFullscreen()) Graphics.phileasSetFullscreen(true);
    }

    function restoreFullscreen() {
        if (isFullscreen()) return;
        if (!Utils.isNwjs() && navigator.userActivation?.isActive === false) {
            if (document.fullscreenEnabled === false) return;
            for (const type of fullscreenGestureEvents) {
                document.addEventListener(type, enterFullscreenOnGesture, true);
            }
        } else {
            Graphics.phileasSetFullscreen(true);
        }
    }

    const Origin_SceneBoot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        Origin_SceneBoot_start.call(this);
        if (ConfigManager["fullscreen"] == undefined) {
            ConfigManager["fullscreen"] = fullscreenOption[4];
        }

        if (ConfigManager["fullscreen"] === true) restoreFullscreen();
    };
    
    const Origin_SceneBoot_resizeScreen = Scene_Boot.prototype.resizeScreen;
    Scene_Boot.prototype.resizeScreen = function() {
        if (Utils.isNwjs() && !Utils.isMobileDevice()) {
            const screenWidth = Number(ConfigManager["windowWidth"]) || $dataSystem.advanced.screenWidth;
            const screenHeight = Number(ConfigManager["windowHeight"]) || $dataSystem.advanced.screenHeight;
            window.resizeTo(screenWidth, screenHeight);
            if (ConfigManager["windowState"] == "maximized") {
                nw.Window.get().maximize();
            }
        }
        
        Origin_SceneBoot_resizeScreen.call(this);
    };
    
    function applyCustomOptions(rememberSaveValue) {
        for (let tag in customOptions) {
            let opt = customOptions[tag];
            const value = ConfigManager[tag];
            const target = opt[0] ? $gameSwitches : $gameVariables;
            if (value !== undefined) {
                target.setValue(opt[1], value);
            } else if (rememberSaveValue) {
                ConfigManager[tag] = target.value(opt[1]);
            }
        }
    }

    const Origin_createGameObjects = DataManager.createGameObjects;
    DataManager.createGameObjects = function() {
        Origin_createGameObjects.call(this);
        applyCustomOptions(false);
    };

    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        applyCustomOptions(true);
    };

    const Origin_shouldBreakHere = Window_Message.prototype.shouldBreakHere;
    Window_Message.prototype.shouldBreakHere = function(textState) {
        const delay = messageSpeedOption[4] - messageSpeedValue;
        if (delay === 0) {
            this._showFast = true;
        }

        const shouldBreak = Origin_shouldBreakHere.call(this, textState);
        if (shouldBreak && delay > 1 && !this._anim && !this._showFast && !this._lineShowFast && !this.isWaiting()) {
            this.startWait(delay - 1);
        }
        return shouldBreak;
    };

}());
