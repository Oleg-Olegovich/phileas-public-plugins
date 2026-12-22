//=============================================================================
// Phileas_EventLabel.js
//=============================================================================
// [Update History]
// 2023.July.05 Ver1.0.0 First Release
// 2023.July.07 Ver1.1.0 Added a player label and hiding invisible event labels
// 2023.July.07 Ver1.1.1 Fix
// 2023.July.18 Ver1.2.0 Added image display
// 2023.December.16 Ver1.2.1 Fixed checking the player's direction
// 2024.April.20 Ver1.2.2 Fixed event command
// 2024.April.20 Ver1.2.3 Added saving settings from commands
// 2024.April.20 Ver1.2.4 Custom line spacing
// 2024.May.19 Ver1.2.5 Displaying labels on hover
// 2025.January.07 Ver1.3.0 Alternative commands with parameters
// 2025.January.08 Ver1.3.1 Fixed center picture rendering
// 2025.April.06 Ver1.4.0 Added font family tag
// 2026.December.14 Ver1.4.1 Keep event notes intact and restore label settings across saves
// 2026.December.17 Ver1.4.2 Keep original and previously overridden label tags across maps and saves, and fix image chooser directories
// 2026.December.20 Ver1.4.3 Use the current event position and loop-map distances for label visibility and direction
// 2026.December.22 Ver1.4.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.4.4 Labels above map events
 * @author Phileas
 *
 * @param Draw by default
 * @type boolean
 * @default true
 * @desc If true, the labels appear automatically after loading the map.
 *
 * @param Default x offset
 * @type number
 * @default 0
 * @desc Applies if the parameter is not specified via the tag.
 *
 * @param Default y offset
 * @type number
 * @default 25
 * @desc Applies if the parameter is not specified via the tag.
 *
 * @param defaultFontFamily
 * @text Default font family
 * @default rmmz-mainfont
 * @desc Applies if the parameter is not specified via the tag.
 *
 * @param Default font size
 * @type number
 * @default 26
 * @desc Applies if the parameter is not specified via the tag.
 * 
 * @param Default line spacing
 * @type number
 * @default 0
 * @min -1000
 * @max 1000
 * @desc Allows to decrease or increase the height of the line
 *
 * @param Default distance
 * @type number
 * @default 500
 * @desc The distance beyond which the label is hidden. Applies if the parameter is not specified via the tag.
 *
 * @param Default check direction
 * @type boolean
 * @default false
 * @desc If true, the label is not shown if the player is not looking towards the event. Applies if the parameter is not specified via the tag.
 *
 * @param Minimum width
 * @type number
 * @default 130
 * @desc Minimum width of the label window. You hardly need to change that.
 *
 * @param Default player label
 * @type string
 * @desc The label that is displayed above the player character, unless another one has been set via the plugin command. Input an empty string so that the label is not displayed.
 *
 * @param Hide the invisible character label
 * @type boolean
 * @default true
 * @desc If the character is invisible, then its label will not be displayed.
 * 
 * @param defaultOnlyOnHover
 * @text Show only on hover
 * @type boolean
 * @default false
 * @desc The label will be displayed only when the cursor hovers over the event (the default value of the option).
 *
 * @param defaultPicturePosition
 * @text Default picture position
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc The position of the picture relative to the text.
 * 
 * @command showAllLabels
 * @text Show all labels
 * @desc Displays all labels on the map. If the labels of invisible events are hidden, then you will not see the labels.
 *
 * @command hideAllLabels
 * @text Hide all labels
 * @desc Hides all labels on the map.
 *
 * @command redrawAllLabels
 * @text Redraw all labels
 * @desc Redraws the contents of the label windows without deleting the windows themselves.
 *
 * @command setLabelText
 * @text Set the label tags by id
 * @desc Changes the text of the event label to an arbitrary one.
 * @arg eventId
 * @text Event ID
 * @type number
 * @desc Enter an event ID (it is a positive number).
 * @default 1
 * @arg text
 * @text Tags
 * @type string
 * @desc Input tags. If you input an empty line, the label will not be displayed. It can be used to hide a label.
 * @default <LabelText:text>
 *
 * @command setPlayerLabelText
 * @text Set the player label tags
 * @desc Changes the text of the player character label to an arbitrary one.
 * @arg text
 * @text Tags
 * @type string
 * @desc Input tags. If you input an empty line, the label will not be displayed. It can be used to hide a label.
 * @default <LabelText:text>
 * 
 *
 * @command setLabelTextParams
 * @text Set the label text by id
 * @desc Changes the text of the event label to an arbitrary one.
 * @arg eventId
 * @text Event ID
 * @type number
 * @desc Enter an event ID (it is a positive number).
 * @default 1
 * 
 * @arg LabelText
 * @text Text
 * @type string
 * 
 * @arg LabelFontFamily
 * @text Font family
 * 
 * @arg LabelFontSize
 * @text Font size
 * @type number
 * 
 * @arg LabelLineSpacing
 * @text Line spacing
 * @type number
 * 
 * @arg LabelXOffset
 * @text X offset
 * @type number
 * 
 * @arg LabelYOffset
 * @text Y offset
 * @type number
 * 
 * @arg LabelDistance
 * @text Distance
 * @type number
 * 
 * @arg LabelCheckDirection
 * @text Check direction
 * @type boolean
 * 
 * @arg LabelHideInvisible
 * @text Hide invisible
 * @type boolean
 * 
 * @arg LabelImage
 * @text Image
 * @type file
 * @dir img/pictures/
 * 
 * @arg LabelImagePosition
 * @text Image position
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc The position of the image relative to the text.
 * 
 * @arg LabelOnlyOnHover
 * @text Only on hover
 * @type boolean
 * 
 * 
 *
 * @command setPlayerLabelTextParams
 * @text Set the player label text
 * @desc Changes the text of the player character label to an arbitrary one.
 * 
 * @arg LabelText
 * @text Text
 * @type string
 * 
 * @arg LabelFontFamily
 * @text Font family
 * 
 * @arg LabelFontSize
 * @text Font size
 * @type number
 * 
 * @arg LabelLineSpacing
 * @text Line spacing
 * @type number
 * 
 * @arg LabelXOffset
 * @text X offset
 * @type number
 * 
 * @arg LabelYOffset
 * @text Y offset
 * @type number
 * 
 * @arg LabelHideInvisible
 * @text Hide invisible
 * @type boolean
 * 
 * @arg LabelImage
 * @text Image
 * @type file
 * @dir img/pictures/
 * 
 * @arg LabelImagePosition
 * @text Image position
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc The position of the image relative to the text.
 * 
 * @arg LabelOnlyOnHover
 * @text Only on hover
 * @type boolean
 * 
 *
 * @command showPlayerLabel
 * @text Show the player label
 * @desc Displays the player label. If the invisible player label is hidden, then you will not see the label.
 *
 * @command hidePlayerLabel
 * @text Hide the player label
 * @desc Hides the player label.
 *
 * 
 * @help
 * The plugin adds labels above map events.
 *
 * Use the note field. It is located to the right of the name field in the event editor. 
 * There you can enter one or more of the following tags:
 * <LabelText:Name> - shows the label "Name". Standard engine control symbols are supported here (\C, \V, etc).
 * <LabelFontFamily:Arial> - sets the font family for a specific label.
 * <LabelFontSize:26> - sets the font size for a specific label.
 * <LabelLineSpacing:-10> - reduces or increases the line spacing.
 * <LabelImage:Actor1> - displays the picture "Actor1.png".
 * <LabelImagePosition:left> - "left", "center" or "right". The position of the image relative to the text.
 * <LabelXOffset:0> - sets the horizontal offset for a specific label.
 * <LabelYOffset:25> - sets the vertical offset for a specific label.
 * <LabelDistance:50> - the distance beyond which the label is hidden.
 * <LabelCheckDirection:yes> - if "yes", the label is not shown if the player is not looking towards the event.
 * <LabelHideInvisible:no> - if "yes", the label will be hidden if the event is invisible.
 * <LabelOnlyOnHover:yes> - if "yes", the label will only be displayed when the cursor is hovered over.
 * 
 * If you are using a non-default font family (LabelFontFamily),
 * then you need the Phileas_CustomFonts plugin:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_CustomFonts.js
 * Use the name of the font family as the value of the LabelFontFamily tag,
 * which you have set in the Phileas_CustomFonts plugin parameters.
 *
 * It is mandatory to use the <LabelText> or <LabelImage> tag (at least one of them, you can use both)
 * if you want to display the label above the event. The other tags are optional.
 * If you don't write them, the default values that are configured in the plugin parameters will be used.
 *
 * You can assign a label to the player character via the plugin parameter or command. Use the same tags as for map events.
 * 
 * Plugin Commands:
 * 0) Show all labels - displays all labels on the map; if the labels of invisible events are hidden, then you will not see their labels.
 * 1) Hide all labels - hides all labels on the map.
 * 2) Redraw all labels - redraws the contents of the label windows without deleting the windows themselves.
 * 3) Set the label tags by id - changes the tags of the event label to an arbitrary one.
 * 4) Set the player label tags - changes the tags of the player character label to an arbitrary one.
 * 5) Set the label text by id - changes the text of the event label to an arbitrary one.
 * 6) Set the player label text - changes the text of the player character label to an arbitrary one.
 * 7) Show the player label - displays the player label; if the invisible player label is hidden and the player is invisible, then you will not see the label.
 * 8) Hide the player label - hides the player label.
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
 * @plugindesc v1.4.4 Надписи над событиями карты
 * @author Phileas
 *
 * @param Draw by default
 * @text Рисовать по умолчанию
 * @type boolean
 * @default true
 * @desc Если true, надписи появляются автоматически после загрузки карты.
 *
 * @param Default x offset
 * @text Смещение по X по умолчанию
 * @type number
 * @default 0
 * @desc Применяется если параметр не задан тегом.
 *
 * @param Default y offset
 * @text Смещение по Y по умолчанию
 * @type number
 * @default 25
 * @desc Применяется если параметр не задан тегом.
 *
 * @param defaultFontFamily
 * @text Семейство шрифта по умолчанию
 * @default rmmz-mainfont
 * @desc Применяется если параметр не задан тегом.
 *
 * @param Default font size
 * @text Размер шрифта по умолчанию
 * @type number
 * @default 26
 * @desc Применяется если параметр не задан тегом.
 * 
 * @param Default line spacing
 * @text Межстрочный интервал по умолчанию
 * @type number
 * @default 0
 * @min -1000
 * @max 1000
 * @desc Позволяет уменьшить или увеличить высоту строки
 *
 * @param Default distance
 * @text Расстояние по умолчанию
 * @type number
 * @default 500
 * @desc Расстояние, за пределами которого надпись скрыта. Применяется если параметр не задан тегом.
 *
 * @param Default check direction
 * @text Проверка направления по умолчанию
 * @type boolean
 * @default false
 * @desc Если true, надпись не показывается если игрок не смотрит в сторону события. Применяется если параметр не задан тегом.
 *
 * @param Minimum width
 * @text Минимальная ширина
 * @type number
 * @default 130
 * @desc Минимальная ширина окна с надписью. Вам вряд ли нужно это менять.
 *
 * @param Default player label
 * @text Надпись игрока по умолчанию
 * @type string
 * @desc Надпись, которая отображается над персонажем игрока, если только с помощью команды плагина не была установлена другая. Введите пустую строку, чтобы надпись не отображалась.
 *
 * @param Hide the invisible character label
 * @text Скрывать надпись невидимых
 * @type boolean
 * @default true
 * @desc Если событие невидимое, то его надпись отображаться не будет. 
 *
 * @param defaultOnlyOnHover
 * @text Показывать только при наведении
 * @type boolean
 * @default false
 * @desc Надпись будет показываться только при наведении курсора на событие (значение опции по умолчанию).
 *
 * @param defaultPicturePosition
 * @text Положение картинки по умолчанию
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc Положение картинки относительно текста.
 *
 * @command showAllLabels
 * @text Показать все надписи
 * @desc Отображает все надписи на карте. Если надписи невидимых событий скрыты, то вы их не увидите.
 *
 * @command hideAllLabels
 * @text Скрыть все надписи
 * @desc Скрывает все надписи на карте.
 *
 * @command redrawAllLabels
 * @text Перерисовать все надписи
 * @desc Перерисовывает содержимое окон с надписями, не удаляя сами окна.
 *
 * @command setLabelText
 * @text Установить теги по id
 * @desc Изменяет текст надписи события на произвольный.
 * @arg eventId
 * @text ID события
 * @type number
 * @desc Ввести ID события (это положительное число).
 * @default 1
 * @arg text
 * @text Теги
 * @type string
 * @desc Введите текст. Если вы введете пустую строку, надпись отображаться не будет. Это можно использовать для скрытия надписи.
 * @default <LabelText:text>
 *
 * @command setPlayerLabelText
 * @text Установить теги игрока
 * @desc Изменяет текст надписи игрока.
 * @arg text
 * @text Теги
 * @type string
 * @desc Введите текст. Если вы введете пустую строку, надпись отображаться не будет. Это можно использовать для скрытия надписи.
 * @default <LabelText:text>
 * 
 *
 * @command setLabelTextParams
 * @text Установить надпись по id
 * @desc Изменяет текст надписи события на произвольный.
 * @arg eventId
 * @text Event ID
 * @type number
 * @desc Ввести ID события (это положительное число).
 * @default 1
 * 
 * @arg LabelText
 * @text Текст
 * @type string
 * 
 * @arg LabelFontFamily
 * @text Семейство шрифта
 * 
 * @arg LabelFontSize
 * @text Размер шрифта
 * @type number
 * 
 * @arg LabelLineSpacing
 * @text Межстрочный интервал
 * @type number
 * 
 * @arg LabelXOffset
 * @text Смещение по X
 * @type number
 * 
 * @arg LabelYOffset
 * @text Смещение по Y
 * @type number
 * 
 * @arg LabelDistance
 * @text Расстояние
 * @type number
 * 
 * @arg LabelCheckDirection
 * @text Проверять направление
 * @type boolean
 * 
 * @arg LabelHideInvisible
 * @text Скрывать невидимое
 * @type boolean
 * 
 * @arg LabelImage
 * @text Картинка
 * @type file
 * @dir img/pictures/
 * 
 * @arg LabelImagePosition
 * @text Позиция картинки
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc Положение картинки относительно текста.
 * 
 * @arg LabelOnlyOnHover
 * @text Только при наведении
 * @type boolean
 * 
 * 
 *
 * @command setPlayerLabelTextParams
 * @text Установить надпись игрока
 * @desc Изменяет текст надписи игрока.
 * 
 * @arg LabelText
 * @text Текст
 * @type string
 * 
 * @arg LabelFontFamily
 * @text Семейство шрифта
 * 
 * @arg LabelFontSize
 * @text Размер шрифта
 * @type number
 * 
 * @arg LabelLineSpacing
 * @text Межстрочный интервал
 * @type number
 * 
 * @arg LabelXOffset
 * @text Смещение по X
 * @type number
 * 
 * @arg LabelYOffset
 * @text Смещение по Y
 * @type number
 * 
 * @arg LabelHideInvisible
 * @text Скрывать невидимое
 * @type boolean
 * 
 * @arg LabelImage
 * @text Картинка
 * @type file
 * @dir img/pictures/
 * 
 * @arg LabelImagePosition
 * @text Позиция картинки
 * @type combo
 * @option left
 * @option center
 * @option right
 * @default left
 * @desc Положение картинки относительно текста.
 * 
 * @arg LabelOnlyOnHover
 * @text Только при наведении
 * @type boolean
 * 
 *
 * @command showPlayerLabel
 * @text Показать надпись игрока
 * @desc Показывает надпись игрока. Если надпись невидимого игрока скрывается, вы её не увидите.
 *
 * @command hidePlayerLabel
 * @text Скрыть надпись игрока
 * @desc Скрывает надпись игрока.
 *
 * 
 * @help
 * Плагин добавляет надписи над событиями карты.
 *
 * Используйте поле "Заметка". Оно расположено справа от поля "Название" в редакторе событий.
 * Там вы можете ввести один или больше из следующих тегов:
 * <LabelText:Name> - показывает надпись "Name". Здесь поддерживаются стандартные символы управления движка (\C, \V и т.д.).
 * <LabelFontFamily:Arial> - устанавливает семейство шрифта для конкретной надписи.
 * <LabelFontSize:26> - устанавливает размер шрифта для конкретной надписи.
 * <LabelLineSpacing:-10> - уменьшает или увеличивает междустрочный интервал.
 * <LabelImage:Actor1> - показывает картинку "Actor1.png".
 * <LabelImagePosition:left> - "left", "center" или "right". Положение картинки относительно текста.
 * <LabelXOffset:0> - указывает горизонтальное смещение для конкретной надписи.
 * <LabelYOffset:25> - указывает вертикальное смещение для конкретной надписи.
 * <LabelDistance:50> - расстояние, за которым надпись скрывается.
 * <LabelCheckDirection:yes> - если "yes", надпись не показывается, если игрок не смотрит в сторону события.
 * <LabelHideInvisible:no> - если "yes", надпись скрывается, если событие невидимое.
 * <LabelOnlyOnHover:yes> - если "yes",надпись будет показываться только при наведении курсора.
 * 
 * Если вы используете семейство шрифта не по умолчанию (LabelFontFamily),
 * то вам необходим плагин Phileas_CustomFonts:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_CustomFonts.js
 * В качестве значения тега LabelFontFamily используйте название семейства шрифта,
 * которое вы установили в параметрах плагина Phileas_CustomFonts.
 *
 * Обязательно используйте тег <LabelText> или <LabelImage> (хотя бы один из них, вы можете использовать оба),
 * если хотите отобразить надпись над событием. Остальные теги необязательны.
 * Если вы их не запишете, будут использоваться значения по умолчанию, заданные в параметрах плагина.
 *
 * Вы можете присвоить персонажу игрока надпись с помощью параметра плагина или команды. Используйте те же теги, что и для событий на карте.
 * 
 * Команды плагина:
 * 0) Показать все надписи
 * 1) Скрыть все надписи
 * 2) Перерисовать все надписи
 * 3) Установить теги по id
 * 4) Установить теги игрока
 * 5) Установить надпись по id
 * 6) Установить надпись игрока
 * 7) Показать надпись игрока
 * 8) Скрыть надпись игрока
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
    PluginManager.registerCommand("Phileas_EventLabel", "showAllLabels", showPhileasEventLabels);
    PluginManager.registerCommand("Phileas_EventLabel", "hideAllLabels", hidePhileasEventLabels);
    PluginManager.registerCommand("Phileas_EventLabel", "redrawAllLabels", redrawPhileasEventLabels);
    PluginManager.registerCommand("Phileas_EventLabel", "setLabelText", setPhileasEventLabelText);
    PluginManager.registerCommand("Phileas_EventLabel", "setPlayerLabelText", setPhileasPlayerLabelText);
    PluginManager.registerCommand("Phileas_EventLabel", "setLabelTextParams", setPhileasLabelTextParams);
    PluginManager.registerCommand("Phileas_EventLabel", "setPlayerLabelTextParams", setPhileasPlayerLabelTextParams);
    PluginManager.registerCommand("Phileas_EventLabel", "showPlayerLabel", showPhileasPlayerLabel);
    PluginManager.registerCommand("Phileas_EventLabel", "hidePlayerLabel", hidePhileasPlayerLabel);

    var parameters = PluginManager.parameters("Phileas_EventLabel");

    var PhileasEventLabelSettings = PhileasEventLabelSettings || {};
    PhileasEventLabelSettings.drawByDefault = (parameters["Draw by default"] || "true") == "true";
    PhileasEventLabelSettings.defaultXOffset = parameters["Default x offset"] || 0;
    PhileasEventLabelSettings.defaultYOffset = parameters["Default y offset"] || 25;
    PhileasEventLabelSettings.defaultFontFamily = parameters["defaultFontFamily"];
    PhileasEventLabelSettings.defaultFontSize = parameters["Default font size"] || 26;
    PhileasEventLabelSettings.defaultLineSpacing = parameters["Default line spacing"] || 0;
    PhileasEventLabelSettings.defaultDistance = parameters["Default distance"] || 500;
    PhileasEventLabelSettings.defaultCheckDirection = (parameters["Default check direction"] || "false") == "true";
    PhileasEventLabelSettings.minWidth = parameters["Minimum width"] || 130;
    PhileasEventLabelSettings.defaultPlayerLabel = parameters["Default player label"] || "";
    PhileasEventLabelSettings.defaultHideInvisibleCharacterLabel = (parameters["Hide the invisible character label"] || "true") == "true";
    PhileasEventLabelSettings.defaultOnlyOnHover = parameters["defaultOnlyOnHover"] == "true";
    PhileasEventLabelSettings.defaultPicturePosition = parameters["defaultPicturePosition"];
    PhileasEventLabelSettings.tags = ["LabelText", "LabelFontFamily", "LabelFontSize", "LabelLineSpacing", "LabelXOffset", "LabelYOffset", "LabelDistance", "LabelCheckDirection", "LabelHideInvisible", "LabelImage", "LabelImagePosition", "LabelOnlyOnHover"];

    var playerLabelWindow = null;

    var playerLabelText = null;
    // Dictionary<mapId, Dictionary<eventId, note>>.
    var commandEventLabels = {};

    var currentCursorX = 0;
    var currentCursorY = 0;

    function PhileasEventLabelData() {
        this.LabelText = "";
        this.LabelXOffset = PhileasEventLabelSettings.defaultXOffset;
        this.LabelYOffset = PhileasEventLabelSettings.defaultYOffset;
        this.LabelFontFamily = PhileasEventLabelSettings.defaultFontFamily;
        this.LabelFontSize = PhileasEventLabelSettings.defaultFontSize;
        this.LabelLineSpacing = PhileasEventLabelSettings.defaultLineSpacing;
        this.LabelDistance = PhileasEventLabelSettings.defaultDistance;
        this.LabelCheckDirection = PhileasEventLabelSettings.defaultCheckDirection;
        this.LabelHideInvisible = PhileasEventLabelSettings.defaultHideInvisibleCharacterLabel;
        this.LabelOnlyOnHover = PhileasEventLabelSettings.defaultOnlyOnHover;
        this.LabelImage = "";
        this.LabelImagePosition = PhileasEventLabelSettings.defaultPicturePosition;
    }
    PhileasEventLabelData.prototype.constructor = PhileasEventLabelData;


    function Window_PhileasEventLabel() {
        this.initialize(...arguments);
    }

    Window_PhileasEventLabel.prototype = Object.create(Window_Base.prototype);
    Window_PhileasEventLabel.prototype.constructor = Window_PhileasEventLabel;

    Window_PhileasEventLabel.prototype.initialize = function(eventObject, isVisible, isEventVisible, note) {
        this.eventObject = eventObject;
        this.isPlayer = this.eventObject instanceof Game_Player;
        this.isVisible = isVisible;
        this.isEventVisible = isEventVisible;
        this.phileasEventLabelData = new PhileasEventLabelData();
        let width = PhileasEventLabelSettings.minWidth;
        Window_Base.prototype.initialize.call(this, new Rectangle(0, 0, width, this.fittingHeight(1) + 10));
        this.opacity = this.contentsOpacity = 0;
        this.visible = false;
        this.setPhileasLabelData(note ?? (eventObject instanceof Game_Event ? eventObject.event().note : eventObject.note));
        this.drawPhileasLabel();
        SceneManager._scene._spriteset.addChild(this);
    };

    Window_PhileasEventLabel.prototype.lineHeight = function() {
        return Window_Base.prototype.lineHeight.call(this) + this.phileasEventLabelData.LabelLineSpacing;
    };

    function getMeta(data) {
        const regExp = /<([^<>:]+)(:?)([^>]*)>/g;
        let meta = {};
        for (; ;) {
            const match = regExp.exec(data);
            if (match) {
                if (match[2] === ":") {
                    meta[match[1]] = match[3];
                } else {
                    meta[match[1]] = true;
                }
            } else {
                break;
            }
        }

        return meta;
    };

    function getLabelOverrides(text) {
        if (typeof text === "string" && !text.trim()) return { LabelText: "", LabelImage: "" };
        return getMeta(text);
    }

    function mergeLabelOverrides(previous, text) {
        const meta = { ...getLabelOverrides(previous), ...getLabelOverrides(text) };
        return PhileasEventLabelSettings.tags.filter(tag => meta[tag] !== undefined)
            .map(tag => meta[tag] === true ? `<${tag}>` : `<${tag}:${meta[tag]}>`).join("");
    }

    function labelNote(note, overrides) {
        return overrides === "" ? note + "<LabelText:><LabelImage:>" : note + (overrides ?? "");
    }

    Window_PhileasEventLabel.prototype.setPhileasLabelData = function(data) {
        if (typeof data === "string" && data.trim() === "") {
            this.phileasEventLabelData.LabelText = "";
            this.phileasEventLabelData.LabelImage = "";
        }

        let meta = getMeta(data);
        if (meta == undefined) {
            return;
        }

        for (let i in PhileasEventLabelSettings.tags) {
            let tag = PhileasEventLabelSettings.tags[i];
            if (meta[tag] != undefined) {
                this.phileasEventLabelData[tag] = meta[tag];
            }
        }

        this.phileasEventLabelData.LabelText = this.phileasEventLabelData.LabelText || "";
        this.phileasEventLabelData.LabelImage = this.phileasEventLabelData.LabelImage || "";
        this.phileasEventLabelData.LabelFontFamily = this.phileasEventLabelData.LabelFontFamily == "" || !this.phileasEventLabelData.LabelFontFamily
            ? PhileasEventLabelSettings.defaultFontFamily
            : this.phileasEventLabelData.LabelFontFamily;
        this.phileasEventLabelData.LabelFontSize = Number(this.phileasEventLabelData.LabelFontSize);
        this.phileasEventLabelData.LabelLineSpacing = Number(this.phileasEventLabelData.LabelLineSpacing);
        this.phileasEventLabelData.LabelXOffset = Number(this.phileasEventLabelData.LabelXOffset);
        this.phileasEventLabelData.LabelYOffset = Number(this.phileasEventLabelData.LabelYOffset);
        this.phileasEventLabelData.LabelDistance = Number(this.phileasEventLabelData.LabelDistance);
        this.phileasEventLabelData.LabelCheckDirection = this.phileasEventLabelData.LabelCheckDirection == true || this.phileasEventLabelData.LabelCheckDirection == "yes";
        this.phileasEventLabelData.LabelHideInvisible = this.phileasEventLabelData.LabelHideInvisible == true || this.phileasEventLabelData.LabelHideInvisible == "yes";
        this.phileasEventLabelData.LabelOnlyOnHover = this.phileasEventLabelData.LabelOnlyOnHover == true || this.phileasEventLabelData.LabelOnlyOnHover == "yes";
    }

    function isFacingEvent(dx, dy) {
        switch ($gamePlayer.direction()) {
            case 1: return dx < 0 && dy > 0;
            case 2: return dy > 0;
            case 3: return dx > 0 && dy > 0;
            case 4: return dx < 0;
            case 6: return dx > 0;
            case 7: return dx < 0 && dy < 0;
            case 8: return dy < 0;
            case 9: return dx > 0 && dy < 0;
            default: return false;
        }
    }

    Window_PhileasEventLabel.prototype.isOnHover = function() {
        const mapX = $gameMap.canvasToMapX(currentCursorX);
        const mapY = $gameMap.canvasToMapY(currentCursorY);
        return $gameMap.eventsXy(mapX, mapY).includes(this.eventObject);
    };

    Window_PhileasEventLabel.prototype.playerIsOnHover = function() {
        const mapX = $gameMap.canvasToMapX(currentCursorX);
        const mapY = $gameMap.canvasToMapY(currentCursorY);
        return mapX == $gamePlayer.x && mapY == $gamePlayer.y;
    };

    Window_PhileasEventLabel.prototype.isPhileasEventLabelVisible = function() {
        if (this.phileasEventLabelData.LabelText == "" && this.phileasEventLabelData.LabelImage == ""
            || !this.isVisible
            || this.phileasEventLabelData.LabelHideInvisible && !this.isEventVisible) {
            return false;
        }

        const dx = $gameMap.deltaX(this.eventObject.x, $gamePlayer.x);
        const dy = $gameMap.deltaY(this.eventObject.y, $gamePlayer.y);
        if (this.phileasEventLabelData.LabelDistance < Math.abs(dx)
            || this.phileasEventLabelData.LabelDistance < Math.abs(dy)
            || this.phileasEventLabelData.LabelCheckDirection && !isFacingEvent(dx, dy)
            || SceneManager._scene._encounterEffectDuration > 0) {
            return false;
        }

        if (this.phileasEventLabelData.LabelOnlyOnHover) {
            return this.isPlayer
                ? this.playerIsOnHover()
                : this.isOnHover();
        }

        return true;
    };

    Window_PhileasEventLabel.prototype.show = function() {
        if (this.contentsOpacity >= 255) {
            return;
        }

        this.contentsOpacity += 20;
        this.visible = true;
    };

    Window_PhileasEventLabel.prototype.hide = function() {
        if (this.contentsOpacity <= 0) {
            if (this.visible) {
                this.visible = false;
            }
            return;
        }
        this.contentsOpacity -= 20;
    };

    Window_PhileasEventLabel.prototype.tryShow = function() {
        if (this.isPhileasEventLabelVisible()) {
            this.show();
            return;
        }

        this.hide();
    };

    Window_PhileasEventLabel.prototype.resetFontSettings = function() {
        Window_Base.prototype.resetFontSettings.call(this);
        this.contents.fontFace = this.phileasEventLabelData.LabelFontFamily;
        this.contents.fontSize = this.phileasEventLabelData.LabelFontSize;
    };

    Window_PhileasEventLabel.prototype.drawPhileasLabelPictureLeft = function(x) {
        const bitmap = this.phileasLabelBitmap;
        this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, x - bitmap.width, 0);
    }

    Window_PhileasEventLabel.prototype.drawPhileasLabelPictureCenter = function() {
        const bitmap = this.phileasLabelBitmap;
        this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, (this.contents.width - bitmap.width) / 2, 0);
    }

    Window_PhileasEventLabel.prototype.drawPhileasLabelPictureRight = function(x, offset) {
        const bitmap = this.phileasLabelBitmap;
        this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, x + offset, 0);
    }

    Window_PhileasEventLabel.prototype.drawPhileasLabel2 = function() {
        this.contents.clear();
        let textWidth = this.textSizeEx(this.phileasEventLabelData.LabelText).width;
        if (textWidth > 0) {
            textWidth += this.itemPadding() * 2;
        }

        if (this.phileasEventLabelData.LabelImagePosition == "center") {
            this.width = Math.max(this.imageWidth, Math.max(textWidth, PhileasEventLabelSettings.minWidth)) + this.padding * 2;
        } else {
            this.width = Math.max(textWidth, PhileasEventLabelSettings.minWidth) + this.imageWidth + this.padding * 2;

            if (this.imageWidth > 0) {
                this.width += textWidth * 2;
            }
        }
        

        this.height = this.fittingHeight(1) + 10 + this.imageHeight;
        this.createContents();
        const wx = (this.contents.width - textWidth) / 2 + this.itemPadding();

        if (this.phileasLabelBitmap != undefined) {
            if (this.phileasEventLabelData.LabelImagePosition == "center") {
                this.drawPhileasLabelPictureCenter();
            } else if (this.phileasEventLabelData.LabelImagePosition == "left") {
                this.drawPhileasLabelPictureLeft(wx);
            } else {
                this.drawPhileasLabelPictureRight(wx, textWidth);
            }
        }

        this.drawTextEx(this.phileasEventLabelData.LabelText, wx, 0, textWidth);
        this.visible = true;
        if (this.isPhileasEventLabelVisible()) {
            this.contentsOpacity = 255;
        }
    }

    Window_PhileasEventLabel.prototype.setPhileasLabelPictureSizes = function() {
        this.phileasLabelBitmap = undefined;
        if (this.phileasEventLabelData.LabelImage == "") {
            this.imageWidth = 0;
            this.imageHeight = 0;
            this.drawPhileasLabel2();
            return;
        }

        const bitmap = ImageManager.loadPicture(this.phileasEventLabelData.LabelImage);
        this.phileasLabelBitmap = bitmap;
        bitmap.addLoadListener(() => {
            if (this.phileasLabelBitmap !== bitmap) {
                return;
            }

            const bt = bitmap.baseTexture;
            this.imageWidth = bt.width + this.itemPadding() * 6;
            this.imageHeight = bt.height;
            this.drawPhileasLabel2();
        });
    }

    Window_PhileasEventLabel.prototype.drawPhileasLabel = function() {
        this.setPhileasLabelPictureSizes();
    }

    Scene_Map.prototype.drawPhileasEventLabels = function() {
        if (!(SceneManager._scene instanceof Scene_Map)) {
            return;
        }

        //let events = $gameMap.events();
        let events = SceneManager._scene._spriteset._characterSprites;
        SceneManager._scene.phileasLabelWindows = {};

        for (var i = 0; i < events.length; ++i) {
            if (events[i]._character instanceof Game_Player) {
                $gamePlayer.note = labelNote(PhileasEventLabelSettings.defaultPlayerLabel, playerLabelText);
                playerLabelWindow = new Window_PhileasEventLabel($gamePlayer, true, events[i].visible);
                events[i].phileasEventLabelWindow = playerLabelWindow;
                continue;
            }

            if (!(events[i]._character instanceof Game_Event)) {
                continue;
            }

            const event = events[i]._character;
            const id = event.eventId();
            const note = labelNote(event.event().note, commandEventLabels[$gameMap._mapId]?.[id]);
            const meta = getMeta(note);

            if (meta.LabelText != undefined || meta.LabelImage != undefined) {
                const label = new Window_PhileasEventLabel(event, PhileasEventLabelSettings.drawByDefault, events[i].visible, note);
                SceneManager._scene.phileasLabelWindows[id] = label;
                events[i].phileasEventLabelWindow = label;
            }
        }
    };

    Sprite_Character.prototype.setPhileasEventLabelPosition = function() {
        let scale = SceneManager._scene._spriteset.scale;
        let scaleX = 1 / scale.x;
        let scaleY = 1 / scale.y;
        let width = this.phileasEventLabelWindow.width * scaleX;
        this.phileasEventLabelWindow.x = this.x - width / 2 + this.phileasEventLabelWindow.phileasEventLabelData.LabelXOffset;
        let height = this.phileasEventLabelWindow.height * scaleY;
        let offset = this.phileasEventLabelWindow.phileasEventLabelData.LabelYOffset * scaleY;
        this.phileasEventLabelWindow.y = this.y - this.height - height + offset;
    };

    function iteratePhileasEventLabels(func) {
        let scene = SceneManager._scene;
        if (!(scene instanceof Scene_Map)) {
            return;
        }

        for (const [key, label] of Object.entries(scene.phileasLabelWindows)) {
            func(label);
        }
    }

    function showPhileasEventLabel(label) {
        label.isVisible = true;
    }

    function showPhileasEventLabels() {
        iteratePhileasEventLabels(showPhileasEventLabel);
    };

    function hidePhileasEventLabel(label) {
        label.isVisible = false;
    }

    function hidePhileasEventLabels() {
        iteratePhileasEventLabels(hidePhileasEventLabel);
    };

    function redrawPhileasEventLabel(label) {
        label.drawPhileasLabel();
    }

    function redrawPhileasEventLabels() {
        iteratePhileasEventLabels(redrawPhileasEventLabel);
    };

    function setPhileasEventLabelTextCommon(eventId, text) {
        const scene = SceneManager._scene;
        if (!(scene instanceof Scene_Map) || eventId < 1) {
            return;
        }

        const event = $gameMap.event(eventId);
        if (!event) return;

        if (text == undefined) {
            text = "";
        }

        if (commandEventLabels[$gameMap._mapId] == undefined) {
            commandEventLabels[$gameMap._mapId] = {};
        }
        const labels = commandEventLabels[$gameMap._mapId];
        const merged = mergeLabelOverrides(labels[eventId], text);
        labels[eventId] = merged || undefined;

        let label = undefined;
        if (eventId in scene.phileasLabelWindows) {
            label = scene.phileasLabelWindows[eventId];
        }
        else {
            const sprite = scene._spriteset._characterSprites.find(sprite => sprite._character === event);
            label = new Window_PhileasEventLabel(event, PhileasEventLabelSettings.drawByDefault, sprite?.visible);
            scene.phileasLabelWindows[eventId] = label;
            if (sprite) sprite.phileasEventLabelWindow = label;
        }

        label.setPhileasLabelData(text);
        label.drawPhileasLabel();
    }

    function setPhileasPlayerLabelTextCommon(text) {
        if (text == undefined) {
            text = "";
        }

        playerLabelText = mergeLabelOverrides(playerLabelText, text) || null;
        playerLabelWindow?.setPhileasLabelData(text);
        playerLabelWindow?.drawPhileasLabel();
    }

    function setPhileasEventLabelText(params) {
        const eventId = Number(params["eventId"]);
        const text = params["text"];
        setPhileasEventLabelTextCommon(eventId, text);
    }

    function setPhileasPlayerLabelText(params) {
        const text = params["text"];
        setPhileasPlayerLabelTextCommon(text);
    }

    function getPhileasLabelTextTags(params) {
        const text = [];

        for (let i in PhileasEventLabelSettings.tags) {
            const tag = PhileasEventLabelSettings.tags[i];
            const value = params[tag];

            if (tag == "LabelFontFamily") {
                text.push(`<${tag}:${value}>`);
                continue;
            }

            if (!value || value == "") {
                continue;
            }

            const isFlag = tag === "LabelCheckDirection" || tag === "LabelHideInvisible" || tag === "LabelOnlyOnHover";
            if (isFlag && String(value) === "true") {
                text.push(`<${tag}:yes>`);
                continue;
            }

            if (isFlag && String(value) === "false") {
                text.push(`<${tag}:no>`);
                continue;
            }

            text.push(`<${tag}:${value}>`);
        }

        return text.join("");
    }

    function setPhileasLabelTextParams(params) {
        const scene = SceneManager._scene;
        const eventId = Number(params["eventId"]);
        if (!(scene instanceof Scene_Map) || eventId < 1) {
            return;
        }

        const text = getPhileasLabelTextTags(params);
        setPhileasEventLabelTextCommon(eventId, text);
    }

    function setPhileasPlayerLabelTextParams(params) {
        const text = getPhileasLabelTextTags(params);
        setPhileasPlayerLabelTextCommon(text);
    }

    function showPhileasPlayerLabel() {
        showPhileasEventLabel(playerLabelWindow);
    }

    function hidePhileasPlayerLabel() {
        hidePhileasEventLabel(playerLabelWindow);
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function() {
        Origin_onMapLoaded.call(this);
        this.drawPhileasEventLabels();
    };

    const Origin_eventUpdate = Sprite_Character.prototype.update;
    Sprite_Character.prototype.update = function() {
        Origin_eventUpdate.call(this);
        if (this.phileasEventLabelWindow != undefined) {
            this.phileasEventLabelWindow.isEventVisible = this.visible;
            this.setPhileasEventLabelPosition();
            this.phileasEventLabelWindow.tryShow();
        }
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        playerLabelText = null;
        commandEventLabels = {};
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasPlayerLabelText = playerLabelText;
        contents.phileasCommandEventLabels = commandEventLabels;
        return contents;
    };

    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        playerLabelText = contents.phileasPlayerLabelText ?? null;
        commandEventLabels = contents.phileasCommandEventLabels || {};
    };

    const Origin_onMouseMove = TouchInput._onMouseMove;
    TouchInput._onMouseMove = function(event) {
        Origin_onMouseMove.call(this, event);

        const x = Graphics.pageToCanvasX(event.pageX);
        const y = Graphics.pageToCanvasY(event.pageY);
        const scene = SceneManager._scene;

        if (!Graphics.isInsideCanvas(x, y)
            || !(scene instanceof Scene_Map)
            || !scene.isActive()
            || $gameMessage.isBusy()) {

            return;
        }

        currentCursorX = this._x;
        currentCursorY = this._y;
    };
}());
