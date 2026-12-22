//=============================================================================
// Phileas_LanguageLocalisation.js
//=============================================================================
// [Update History]
// 2024.November.09 Ver1.0.0 First Release
// 2024.November.16 Ver1.1.0 Added media localization
// 2024.November.29 Ver1.2.0 Added language data export/import and language selection menu
// 2024.December.25 Ver1.2.1 Fixed text code decoding
// 2024.December.30 Ver1.2.2 Fixed name edit setup
// 2025.January.04 Ver1.2.3 Language selection menu customization
// 2025.January.12 Ver1.2.4 Added API method, battle test setup
// 2025.January.19 Ver1.2.5 Refactoring
// 2025.January.20 Ver1.2.6 Compatibility with TAA_BookMenu
// 2025.January.26 Ver1.2.7 Fixed data loading
// 2025.February.15 Ver1.3.0 Moved the xlsx library to a separate file
//                           Fixed title screen loading
//                           Fixed the operation of the plugin in the browser
//                           Removed files parameter
// 2025.March.15 Ver1.3.1 Added language selection menu text padding
// 2025.April.06 Ver1.3.2 Added file filtering
// 2025.May.06 Ver1.3.3 Fixed config loading
// 2026.April.05 Ver1.3.4 Fixed processing of nested arrays
// 2026.December.13 Ver1.3.5 Refresh localized BGM and BGS buffers and update SheetJS
// 2026.December.17 Ver1.3.6 Translate the full actor name before applying the name input limit and restore the translated default
// 2026.December.20 Ver1.3.7 Resolve nested translation keys in titles and other text while stopping at cycles
// 2026.December.22 Ver1.3.8 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.3.8 Language localizations of text in the game
 * @author Phileas
 * 
 * @param option
 * @text Option label
 * @desc The label for the language selection option. Can be a translatable text ${<text code>}
 * @type string
 * @default Language
 * 
 * @param languages
 * @text Languages
 * @desc The list of the languages used in the game
 * @type struct<language>[]
 * @default []
 * 
 * @param languageSelectionMenuParent
 * @text Language selection menu
 * 
 * @param openLanuageSelectionMenu
 * @parent languageSelectionMenuParent
 * @text Open menu
 * @desc If ON, the language selection will open when the game is started for the first time. If OFF, the first language from the "Languages" parameter will be set
 * @type boolean
 * @default true
 * 
 * @param languageSelectionWindowMargin
 * @parent languageSelectionMenuParent
 * @text Language selection window margin
 * @desc The value is added to the margin items vertically
 * @type number
 * @default 32
 * 
 * @param languageSelectionTextPadding
 * @parent languageSelectionMenuParent
 * @text Language selection text padding
 * @desc The value is added to the padding items horizontally
 * @type number
 * @default 16
 *
 * 
 * @command setLanguage
 * @text Set the language
 * @desc Changes the current language localization
 *
 * @arg id
 * @text Language ID
 * @type number
 * @min 0
 * @desc The index of the language in the list in the "Languages" parameter, starting from 0
 * @default 0
 * 
 * 
 * @command exportToXlsx
 * @text Export to XLSX
 * @desc Exports all language data to a table
 * 
 * @command importFromXlsx
 * @text Import from XLSX
 * @desc Imports all language data from the table. JSON files will be overwritten!
 * 
 * 
 * @help
 * 
 * The plugin allows to translate all the text in the game into many languages.
 *
 * To support custom fonts, install the Phileas_CustomFonts plugin.
 * 
 * Use the Phileas_TextWrap plugin to automatically move words to a new line.
 * 
 * If you are using the Phileas_OptionsManager plugin, place it above
 * the real plugin in the Plugin Manager menu.
 * 
 * If the language is not selected when starting the game,
 * the plugin will display the language selection menu.
 * 
 * API methods for other plugins and script calls:
 * - Phileas_LanguageLocalization.getText
 * 
 *-----------------------------------------------------------------------------
 * INSTALLATION
 * 
 * For the plugin to work, you need to install Phileas' File Manager:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_FileManager.js
 * 
 * If you need commands to export and import language data to XLSX, then install the XLSX library:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/xlsx.js
 * Before deploying without XLSX support, disable or remove xlsx in the
 * Plugin Manager. Then you can delete xlsx.js.
 * 
 *-----------------------------------------------------------------------------
 * MANUAL
 * 
 * 1. Configure the "Languages" parameter. Set the language codes. 
 *    It is important that they are unique.
 * 
 * 2. Create a "languages" folder in the root of the project.
 * 
 * 3. Create a folder for each language inside "languages".
 *    Name each folder after its language code.
 * 
 * 4. Create a "main.json" file in each language folder.
 *    It will store the root properties of the language dictionary.
 *    There must be an object (curly brackets) at the root of this file.
 * 
 * 5. You can add other localization files. It is important that
 *    the list of files in each language data folder matches.
 *    You can create subfolders of any level. At the root of
 *    the file should be either an object (curly brackets)
 *    or an array (square brackets).
 * 
 * 6. Fill in the localization files with text.
 *    The structures of all objects must match,
 *    only the final string values can differ.
 * 
 * 7. To use localized text in the game, type a line
 *    like this in the right place:
 * 
 *    ${<text code>}
 * 
 *    <text code>
 *    The text code should lead to the value in the localization files.
 * 
 * 8. The properties specified in "languages/<language code>/main.json"
 *    will be at the root of the localization dictionary.
 *    For example, if main is set like this:
 * 
 *    {
 *        "yes": "Yes"
 *    }
 * 
 *    To use this value, type this:
 *    ${yes}
 * 
 * 9. If the property is specified in another file,
 *    then you need to specify the path to the file before its name.
 *    For example, if you have a file with the path
 *    "../languages/<text code>/chapter_1/dialogues.json"
 *    and such a structure:
 * 
 *    {
 *        "point_0": "Реплика"
 *    }
 * 
 *    To use this value, type this:
 *    ${chapter_1.dialogues.point_0}
 * 
 * 10. In addition to objects, you can use arrays.
 *     Let's change the example from point 9:
 *     
 *     {
 *        "point_0":
 *        [
 *            "Hello",
 *            "Bye"
 *        ]
 *     }
 * 
 *     To use these values, type this:
 *     ${chapter_1.dialogues.point_0[0]}
 *     ${chapter_1.dialogues.point_0[1]}
 * 
 * 11. The array can be located right at the root of the localization file
 *     (except for the "main.json").
 *     Let's change the example from paragraph 10:
 * 
 *     [
 *        [
 *            "Hello",
 *            "Bye"
 *        ]
 *     ]
 * 
 *     To use these values, type this:
 *     ${chapter_1.dialogues[0][0]}
 *     ${chapter_1.dialogues[0][1]}
 * 
 * 12. You can optionally nest objects and arrays into each other.
 *     The nesting level is unlimited!
 * 
 * 13. You can also use the translated text inside the translated text:
 *     
 *     "first_text": "Simple example",
 *     "second_text": "The first text is ${first_text}."
 * 
 * 14. To use control symbols to set text, use a variable,
 *     icon, and more, add a second slash:
 *     
 *     \C[0] -> \\C[0] OR \V[1] -> \\V[1] OR \. -> \\.
 * 
 * 15. The plugin provides the following commands:
 *     - "Set the language" - changes the current language localization.
 *     - "Export to XLSX" - exports language data from JSON to
 *       a file "language_data.xlsx", which will be created
 *       at the root of the project.
 *     - "Import from XLSX" - in a desktop build or playtest, reads
 *       "language_data.xlsx" and replaces the localization JSON files.
 *       Keep the worksheet names, "Text code" column, and language headers.
 *       Keep "Value type" and "_PhileasFiles" when present.
 *       Back up the JSON files before importing.
 * 
 *-----------------------------------------------------------------------------
 * LOCALIZED RESOURCES (MEDIA)
 * 
 * You can use different files (audio, images, video) for each language.
 * 
 * The function works for all types of images (animations, pictures,
 * tilesets and others), all types of audio (BGM, BGS, ME, SE)
 * and video (movies).
 * 
 * Manual:
 * 1. The language specified first in the "Languages" parameter
 *    is considered the default language.
 *    For example, the default language may be with the code "en".
 * 2. Place the media file to the directory you need.
 *    This should be a file for the default language.
 *    For example, you can execute an image in the "img/pictures" directory.
 *    Let it be "a.png":
 *    "img/pictures/a.png"
 * 3. If you want another image for a different language to appear
 *    instead of this image, create a folder in the same directory.
 *    Its name must match the code of the desired language. Example:
 *    "img/pictures/ru".
 * 4. In this new directory, create a media file with the same name
 *    and relative path:
 *    "img/pictures/ru/a.png".
 * 5. In the "Show Picture" command, select the file for the default language.
 *    If a second language is enabled in the game settings,
 *    a picture for this language will appear.
 * 6. You don't have to create a separate file for each language.
 *    If a file for any language is not found,
 *    the file for the default language will be used. 
 * 7. You can use subfolders. Then the relative paths must match. Example:
 *    "img/pictures/sub_folder/b.png"
 *    "img/pictures/ru/sub_folder/b.png"
 * 
 *-----------------------------------------------------------------------------
 * COMPATIBILITY WITH OTHER PLUGINS
 * The plugin is compatible with "Phileas' Text Wrap".
 * Place this plugin under "Phileas' Text Wrap" in the Plugin Manager.
 * 
 * The plugin is compatible with "TAA_BookMenu".
 * Place this plugin under "TAA_BookMenu" in the Plugin Manager.
 * 
 * If you are using "Phileas' Language Localization",
 * "Phileas' Text Wrap" and "TAA_BookMenu" at the same time,
 * arrange them exactly in this order in the Plugin Manager:
 * 1. TAA_BookMenu
 * 2. Phileas_TextWrap
 * 3. Phileas_LanguageLocalisation
 * 
 *-----------------------------------------------------------------------------
 * DEMO PROJECT
 * The plugin has a demo project.
 * Please review it if you still have questions about using the plugin:
 * https://rpgmakerunion.ru/game/phileass-language-localisation-demo.33521384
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
 *-----------------------------------------------------------------------------
 * [License]
 * Released under the MIT License. You may use, modify, and distribute
 * this plugin in commercial and non-commercial projects.
 * When distributing a copy or a substantial portion of the plugin, retain
 * the copyright notice and the license text.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * If you use this plugin in a game, please mention Phileas in the credits.
 */

/*~struct~language:
 * @param code
 * @text Language сode
 * @desc String identifier of the language
 * @type string
 * @default en
 * 
 * @param label
 * @text Label
 * @desc The label of this language, in its original translation (displayed as a language selection option).
 * @type string
 * @default English
 * 
 * @param fontName
 * @text Font name
 * @desc The font name used as the main font for this language.
 * @type string
 * @default rmmz-mainfont
 * 
 * @param fontSize
 * @text Font size
 * @desc The font size used for the main font for this language, a value between 12 and 108.
 * @type number
 * @min 12
 * @max 108
 * @default 26
 * 
 * @param coreTexts
 * @text Core texts
 * @desc Hardcoded game engine texts that cannot be translated from the database.
 * 
 * @param missText
 * @parent coreTexts
 * @text Miss text
 * @desc A miss in battle. Can be a translatable text ${<text code>}.
 * @type string
 * @default Miss
 * 
 * @param onText
 * @parent coreTexts
 * @text ON text
 * @desc The "ON" wording of the option value. Can be a translatable text ${<text code>}.
 * @type string
 * @default ON
 * 
 * @param offText
 * @parent coreTexts
 * @text OFF text
 * @desc The "OFF" wording of the option value. Can be a translatable text ${<text code>}.
 * @type string
 * @default OFF
 * 
 */

/*:ru
 * @target MZ
 * @plugindesc v1.3.8 Языковые локализации текста в игре
 * @author Phileas
 * 
 * @param option
 * @text Надпись опции
 * @desc Надпись опции выбора языка. Может быть переводимым текстом ${<текстовый код>}
 * @type string
 * @default Язык
 * 
 * @param languages
 * @text Языки
 * @desc Список языков, используемых в игре
 * @type struct<language>[]
 * @default []
 * 
 * @param languageSelectionMenuParent
 * @text Меню выбора языка
 * 
 * @param openLanuageSelectionMenu
 * @parent languageSelectionMenuParent
 * @text Открывать меню
 * @desc Если ON, при первом запуске игры будет открываться выбор языка. Если OFF, установится первый язык из параметра "Языки"
 * @type boolean
 * @default true
 * 
 * @param languageSelectionWindowMargin
 * @parent languageSelectionMenuParent
 * @text Отступ окна выбора языка
 * @desc Значение прибавляется к отступу пунктов по вертикали
 * @type number
 * @default 32
 * 
 * @param languageSelectionTextPadding
 * @parent languageSelectionMenuParent
 * @text Отступ текста
 * @desc Значение прибавляется к отступу пунктов по горизонтали
 * @type number
 * @default 16
 *
 * 
 * @command setLanguage
 * @text Установить язык
 * @desc Изменяет текущую языковую локализацию
 *
 * @arg id
 * @text ID языка
 * @type number
 * @min 0
 * @desc Индекс языка в списке в параметре "Языки", начинающийся с 0
 * @default 0
 * 
 * 
 * @command exportToXlsx
 * @text Экспортировать в XLSX
 * @desc Экспортирует все языковые данные в таблицу
 * 
 * @command importFromXlsx
 * @text Импортировать из XLSX
 * @desc Импортирует все языковые данные из таблицы. Будут перезаписаны JSON файлы!
 * 
 * 
 * @help
 * 
 * Плагин позволяет перевести весь текст в игре на множество языков.
 * 
 * Для поддержки кастомных шрифтов установите плагин Phileas_CustomFonts.
 * 
 * Используйте плагин Phileas_TextWrap для автоматического переноса
 * слов на новую строку.
 * 
 * Если вы используете плагин Phileas_OptionsManager, расположите его выше
 * настоящего плагина в меню менеджера плагинов.
 * 
 * Если при запуске игры язык не выбран,
 * плагин отобразит меню выбора языка.
 * 
 * API методы для других плагинов и скриптов:
 * - Phileas_LanguageLocalization.getText
 * 
 *-----------------------------------------------------------------------------
 * УСТАНОВКА
 * 
 * Для работы плагина необходимо установить Phileas' File Manager:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_FileManager.js
 * 
 * Если вам нужны команды импорта и экспорта языковых данных в XLSX,
 * то установите библиотеку XLSX:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/xlsx.js
 * Если в сборке не нужен XLSX, сначала отключите или удалите xlsx
 * в менеджере плагинов. После этого можно удалить файл xlsx.js.
 * 
 *-----------------------------------------------------------------------------
 * ИНСТРУКЦИЯ
 * 
 * 1. Настройте параметр "Языки". Задайте коды языков. 
 *    Важно, чтобы они были уникальными.
 * 
 * 2. В корне проекта создайте папку "languages".
 * 
 * 3. В папке "languages" создайте папки языков, название
 *    каждой папки должно совпадать с кодом языка.
 * 
 * 4. В каждой папке языка создайте файл "main.json".
 *    В нём будут храниться корневые свойства словаря языка.
 *    В корне этого файла должен быть объект (фигурные скобки).
 * 
 * 5. Вы можете добавить другие файлы локализации. Важно, чтобы в каждой
 *    папке языковых данных совпадал список файлов. Вы можете создавать
 *    вложенные папки любого уровня. В корне файла должен быть либо
 *    объект (фигурные скобки), либо массив (квадратные скобки).
 * 
 * 6. Заполните файлы локализаций текстом. Структуры всех объектов должны
 *    совпадать, отличаться могут только конечные строковые значения.
 * 
 * 7. Чтобы использовать локализованный текст в игре, введите в нужном
 *    месте строку такого вида:
 * 
 *    ${<текстовый код>}
 * 
 *    <текстовый код>
 *    Текстовый код должен вести к значению в файлах локализации.
 * 
 * 8. Свойства, указанные в "languages/<код языка>/main.json",
 *    будут лежать в корне словаря локализации.
 *    К примеру, если main задан вот так:
 * 
 *    {
 *        "yes": "Да"
 *    }
 * 
 *    Чтобы использовать это значение, введите это:
 *    ${yes}
 * 
 * 9. Если свойство указано в другом файле, то перед его названием нужно
 *    прописать путь к файлу. К примеру, если у вас есть файл с
 *    путём "../languages/<код языка>/chapter_1/dialogues.json"
 *    и такой структурой:
 * 
 *    {
 *        "point_0": "Реплика"
 *    }
 * 
 *    Чтобы использовать это значение, введите это:
 *    ${chapter_1.dialogues.point_0}
 * 
 * 10. Помимо объектов, вы можете использовать массивы. Изменим
 *     пример из пункта 9:
 *     
 *     {
 *        "point_0":
 *        [
 *            "Привет",
 *            "Пока"
 *        ]
 *     }
 * 
 *     Чтобы использовать эти значения, введите это:
 *     ${chapter_1.dialogues.point_0[0]}
 *     ${chapter_1.dialogues.point_0[1]}
 * 
 * 11. Массив может лежать прямо в корне файла локализации
 *     (кроме файла "main.json"). Изменим пример из пункта 10:
 * 
 *     [
 *        [
 *            "Привет",
 *            "Пока"
 *        ]
 *     ]
 * 
 *     Чтобы использовать эти значения, введите это:
 *     ${chapter_1.dialogues[0][0]}
 *     ${chapter_1.dialogues[0][1]}
 * 
 * 12. Вы можете произвольно вкладывать объекты и массивы
 *     друг в друга. Уровень вложенности не ограничен!
 * 
 * 13. Вы также можете использовать переводимый текст внутри
 *     переводимого текста:
 *     
 *     "first_text": "Простой пример",
 *     "second_text": "Первый текст - ${first_text}."
 * 
 * 14. Чтобы использовать символы управления для установки
 *     текста, использования переменной, иконки и прочего,
 *     добавляйте второй слэш:
 *     
 *     \C[0] -> \\C[0] ИЛИ \V[1] -> \\V[1] ИЛИ \. -> \\.
 * 
 * 15. Плагин предоставляет следующие команды:
 *     - "Установить язык" - изменяет текущую языковую локализацию.
 *     - "Экспортировать в XLSX" - экспортирует языковые данные из
 *       JSON в файл "language_data.xlsx", который будет создан в корне проекта.
 *     - "Импортировать из XLSX" в настольной сборке или тестовом запуске
 *       загружает "language_data.xlsx" и заменяет JSON-файлы локализации.
 *       Сохраните названия листов, столбец "Text code" и коды языков в заголовках.
 *       Если есть столбец "Value type" или лист "_PhileasFiles", сохраните их.
 *       Сделайте резервную копию JSON-файлов перед импортом.
 * 
 *-----------------------------------------------------------------------------
 * ЛОКАЛИЗОВАННЫЕ РЕСУРСЫ (МЕДИА)
 * 
 * Вы можете использовать разные файлы (аудио, изображения, видео)
 * для каждого языка.
 * 
 * Функция работает для всех типов изображений (animations, pictures,
 * tilesets и остальных), всех типов аудио (BGM, BGS, ME, SE) и
 * видео (movies).
 * 
 * Инструкция:
 * 1. Язык, указанный первым в параметре "Языки", считается
 *    языком по умолчанию.
 *    К примеру, язык по умолчанию может быть с кодом "en".
 * 2. Расположите медиа-файл в нужной вам директории. Это должен
 *    быть файл для языка по умолчанию.
 *    К примеру, вы можете положить изображение в директорию
 *    "img/pictures". Пусть это будет "a.png":
 *    "img/pictures/a.png"
 * 3. Если вы хотите, чтобы для другого языка вместо этого
 *    изображения отображалось другое, в этой же директории
 *    создайте папку. Её название должно совпадать с
 *    кодом нужного языка. Пример: "img/pictures/ru".
 * 4. В этой новой директории создайте медиа-файл с таким же
 *    именем и относительным путём:
 *    "img/pictures/ru/a.png".
 * 5. В команде "Показать картинку" выберете файл для языка
 *    по умолчанию. Если в настройках игры будет включён
 *    второй язык, отобразится картинка для него.
 * 6. Вам необязательно создавать отдельный файл для каждого
 *    языка. Если файл для какого-то языка не будет найден,
 *    будет использоваться файл для языка по умолчанию.
 * 7. Вы можете использовать подпапки. Тогда относительные
 *    пути должны совпадать. Пример:
 *    "img/pictures/sub_folder/b.png"
 *    "img/pictures/ru/sub_folder/b.png"
 * 
 *-----------------------------------------------------------------------------
 * СОВМЕСТИМОСТЬ С ДРУГИМИ ПЛАГИНАМИ
 * Плагин совместим с "Phileas' Text Wrap". Располагайте этот плагин под
 * "Phileas' Text Wrap" в меню плагинов.
 * 
 * Плагин совместим с "TAA_BookMenu". Располагайте этот плагин под
 * "TAA_BookMenu" в меню плагинов.
 * 
 * Если вы одновременно используете "Phileas' Language Localisation",
 * "Phileas' Text Wrap" и "TAA_BookMenu", располагайте их точно в
 * таком порядке в меню плагинов:
 * 1. TAA_BookMenu
 * 2. Phileas_TextWrap
 * 3. Phileas_LanguageLocalisation
 * 
 *-----------------------------------------------------------------------------
 * ДЕМО ПРОЕКТ
 * У плагина есть демонстрационный проект. Пожалуйста, ознакомьтесь с ним,
 * если у вас остались вопросы по использованию плагина:
 * https://rpgmakerunion.ru/game/phileass-language-localisation-demo.33521384
 * 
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
 *-----------------------------------------------------------------------------
 * [License]
 * Плагин распространяется по лицензии MIT. Его можно использовать
 * в коммерческих и некоммерческих проектах, изменять и распространять.
 * При распространении копии плагина или его существенной части
 * сохраняйте уведомление об авторских правах и текст лицензии.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * Если вы используете плагин в игре, пожалуйста, укажите Phileas в титрах.
 */

/*~struct~language:ru
 * @param code
 * @text Код языка
 * @desc Строковый идентификатор языка 
 * @type string
 * @default en
 * 
 * @param label
 * @text Надпись
 * @desc Название этого языка в его оригинальном переводе (отображается в качестве опции выбора языка)
 * @type string
 * @default English
 * 
 * @param fontName
 * @text Шрифт
 * @desc Название шрифта, используемого в качестве основного шрифта для данного языка
 * @type string
 * @default rmmz-mainfont
 * 
 * @param fontSize
 * @text Размер шрифта
 * @desc Размер шрифта, используемый в качестве основного шрифта для данного языка
 * @type number
 * @min 12
 * @max 108
 * @default 26
 * 
 * @param coreTexts
 * @text Базовые тексты
 * @desc Жестко закодированные тексты дживка, которые невозможно указать в БД
 * 
 * @param missText
 * @parent coreTexts
 * @text Текст промаха
 * @desc Промах в бою. Может быть переводимым текстом ${<текстовый код>}
 * @type string
 * @default Miss
 * 
 * @param onText
 * @parent coreTexts
 * @text Текст для "Включено"
 * @desc Значение опции "Включено". Может быть переводимым текстом ${<текстовый код>}
 * @type string
 * @default ON
 * 
 * @param offText
 * @parent coreTexts
 * @text Текст для "Выключено"
 * @desc Значение опции "Выключено". Может быть переводимым текстом ${<текстовый код>}
 * @type string
 * @default OFF
 * 
 */
    
"use strict";

var Phileas_LanguageLocalization = Phileas_LanguageLocalization || {};

(function() {

//-----------------------------------------------------------------------------
// MY CODE

//-----------------------------------------------------------------------------
// API

    Phileas_LanguageLocalization.getText = function(originalText) {
        return getText(originalText);
    }

//-----------------------------------------------------------------------------
// Constants

    const FOLDER = "languages";
    const MAIN_FILE = "main";
    const EXPORT_FILE = "language_data.xlsx";

//-----------------------------------------------------------------------------
// Data

    var $parameters = PluginManager.parameters("Phileas_LanguageLocalisation");
    var $option = $parameters["option"];
    var $languages = loadLanguages();
    var $files = null;
    var $openLanuageSelectionMenu = $parameters["openLanuageSelectionMenu"] == "true";
    var $languageSelectionWindowMargin = Number($parameters["languageSelectionWindowMargin"]);
    var $languageSelectionTextPadding = Number($parameters["languageSelectionTextPadding"]);

    var $languageData = {};
    let currentLanguageIndex = 0;
    let requestedLanguageIndex = null;
    let languageRequest = 0;


//-----------------------------------------------------------------------------
// Data loading

    function loadLanguages() {
        let langs = JSON.parse($parameters["languages"] || "[]");

        for (var i = 0; i < langs.length; ++i) {
            langs[i] = JSON.parse(langs[i]);
            langs[i].fontSize = Number(langs[i].fontSize);
        }

        return langs;
    }

    function isLanguageIndex(index) {
        return Number.isInteger(index) && index >= 0 && index < $languages.length;
    }

    function loadFiles() {
        if (!$languages.length) return [];
        const dir = FOLDER + "/" + $languages[0].code;
        const files = globalThis.Phileas_FileManager?.getFilesInDirectory(dir) ?? [];
        return [MAIN_FILE, ...files.filter(name => name.endsWith(".json") && name !== MAIN_FILE + ".json")
            .map(name => name.slice(0, -5))];
    }

    async function setLanguage(id, save = true) {
        if (!isLanguageIndex(id)) return false;
        const request = ++languageRequest;
        requestedLanguageIndex = id;
        try {
            const data = await loadLanguageFiles($languages[id]);
            if (request !== languageRequest) return false;
            $languageData = data;
            currentLanguageIndex = id;
            if (save) {
                ConfigManager.phileasLanguageIndex = id;
                ConfigManager.save();
            }
            return true;
        } catch (error) {
            if (request === languageRequest) console.error("Could not load language " + $languages[id].code, error);
            return false;
        } finally {
            if (request === languageRequest) requestedLanguageIndex = null;
        }
    }

    async function loadLanguageData(nextFunction = () => {}) {
        if (await setLanguage(currentLanguageIndex, false)) nextFunction();
    }

    function loadLanguageFile(url) {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("GET", url, true);
            xhr.timeout = 15000;
            xhr.onload = () => {
                if ((xhr.status >= 200 && xhr.status < 300) || (xhr.status === 0 && xhr.response)) {
                    resolve({ response: xhr.response });
                } else {
                    reject(new Error("Error loading " + url + ": " + xhr.status));
                }
            };
            xhr.onerror = xhr.ontimeout = () => reject(new Error("Could not read " + url));
            xhr.send();
        });
    }

    async function loadLanguageFiles(language) {
        const results = await Promise.all($files.map(file =>
            loadLanguageFile(FOLDER + "/" + language.code + "/" + file + ".json")));
        const data = JSON.parse(results[0].response);
        if (!data || Array.isArray(data) || typeof data !== "object") {
            throw new Error("main.json must contain a JSON object.");
        }

        for (let i = 1; i < results.length; i++) {
            const parts = $files[i].split("/");
            let parent = data;
            for (const part of parts.slice(0, -1)) {
                if (!Object.prototype.hasOwnProperty.call(parent, part)) {
                    Object.defineProperty(parent, part, { value: {}, enumerable: true, writable: true, configurable: true });
                }
                parent = parent[part];
            }
            Object.defineProperty(parent, parts[parts.length - 1], {
                value: JSON.parse(results[i].response), enumerable: true, writable: true, configurable: true
            });
        }
        return data;
    }

//-----------------------------------------------------------------------------
// Main (getters)

    function getText(originalText, resolving) {
        if (typeof originalText !== "string" || !originalText.includes("${")) return originalText;

        resolving ??= new Set();
        return originalText.replace(/\$\{([\w.|\[\]]+)\}/g, (token, code) => {
            if (resolving.has(code) || resolving.size >= 32) return token;

            resolving.add(code);
            try {
                return getText(getLanguageData($languageData, code), resolving);
            } finally {
                resolving.delete(code);
            }
        });
    }

    function getLanguageData(data, textCode) {
        if (data == undefined) {
            return textCode;
        }

        if (textCode == "") {
            return data;
        }

        const arrayI = textCode.indexOf("[");
        const dictI = textCode.indexOf(".");

        if (arrayI == -1 && dictI == -1) {
            if (Object.prototype.hasOwnProperty.call(data, textCode)) {
                return data[textCode];
            }
    
            return textCode;
        }

        if (dictI == -1 || arrayI != -1 && arrayI < dictI) {
            return getLanguageDataArrayItem(data, textCode, arrayI);
        }

        const key = textCode.substring(0, dictI);

        if (!Object.prototype.hasOwnProperty.call(data, key)) {
            return textCode;
        }

        data = data[key];
        textCode = textCode.substring(dictI + 1);
        return getLanguageData(data, textCode);
    }

    function getLanguageDataArrayItem(data, textCode, arrayI) {
        const key = textCode.substring(0, arrayI);

        if (key != "") {
            if (!Object.prototype.hasOwnProperty.call(data, key)) {
                return textCode;
            }

            data = data[key]
        }

        const arrayJ = textCode.indexOf("]");
        const id = Number(textCode.substring(arrayI + 1, arrayJ));

        if (!Array.isArray(data) || id < 0 || id >= data.length) {
            return textCode;
        }

        data = data[id];
        const offset = textCode[arrayJ + 1] == "."
            ? 2
            : 1;
        textCode = textCode.substring(arrayJ + offset);

        return getLanguageData(data, textCode);
    }

    function getCurrentLanguageIndex() {
        return currentLanguageIndex;
    }

    function getPreviousLanguageIndex() {
        return ((requestedLanguageIndex ?? currentLanguageIndex) + $languages.length - 1) % $languages.length;
    }

    function getNextLanguageIndex() {
        return ((requestedLanguageIndex ?? currentLanguageIndex) + 1) % $languages.length;
    }

    function getCurrentLanguage() {
        const index = getCurrentLanguageIndex();
        return $languages[index] ?? { code: "", label: "" };
    }

    function getLabel(index) {
        return $languages[index]?.label ?? "";
    }

    function getCurrentFontName() {
        const lang = getCurrentLanguage();

        if (lang == undefined) {
            return null;
        }

        return lang.fontName;
    }

    function getCurrentFontSize() {
        const lang = getCurrentLanguage();

        if (lang == undefined) {
            return null;
        }

        return lang.fontSize;
    }

    function getCurrentMissText() {
        const lang = getCurrentLanguage();

        if (lang == undefined) {
            return null;
        }

        return lang.missText;
    }

    function getCurrentOnText() {
        const lang = getCurrentLanguage();

        if (lang == undefined) {
            return null;
        }

        return lang.onText;
    }

    function getCurrentOffText() {
        const lang = getCurrentLanguage();

        if (lang == undefined) {
            return null;
        }

        return lang.offText;
    }

    function updateGameTitle() {
        document.title = getText($dataSystem.gameTitle);
    }

    function localizedFileExists(path, encrypted) {
        if (!encrypted) return Phileas_FileManager.fileExistsSync(path);
        // A web deployment can use a file stamp generated before encryption.
        return Phileas_FileManager.fileExistsSync(path + "_") ||
            (!Utils.isNwjs() && Phileas_FileManager.fileExistsSync(path));
    }

    function getLocalizationImageFolder(folder, filename) {
        const code = getCurrentLanguage().code;
        if (getCurrentLanguageIndex() === 0 || !code) return folder;
        const newFolder = folder + code + "/";

        return localizedFileExists(newFolder + filename, Utils.hasEncryptedImages())
            ? newFolder
            : folder;
    }

    function getLocalizationAudioFolder(folder, filename) {
        const code = getCurrentLanguage().code;
        if (getCurrentLanguageIndex() === 0 || !code) return folder;
        const newFolder = folder + code + "/";

        return localizedFileExists("audio/" + newFolder + filename, Utils.hasEncryptedAudio())
            ? newFolder
            : folder;
    }

    function getLocalizationMovieSrc(src) {
        const code = getCurrentLanguage().code;
        if (getCurrentLanguageIndex() === 0 || !code) return src;

        const id = src.indexOf("/");
        const dir = src.substring(0, id + 1);
        const file = src.substring(id);
        const newSrc = dir + code + file;

        return Phileas_FileManager.fileExistsSync(newSrc)
            ? newSrc
            : src;
    }

//-----------------------------------------------------------------------------
// Export

    const FILE_MAP_SHEET = "_PhileasFiles";
    const VALUE_TYPE_HEADER = "Value type";

    function flattenObject(value, prefix = "", result = new Map()) {
        if (Array.isArray(value) && value.length > 0) {
            value.forEach((item, index) => flattenObject(item, prefix + "[" + index + "]", result));
            return result;
        }

        if (value && typeof value === "object" && Object.keys(value).length > 0) {
            for (const [key, item] of Object.entries(value)) {
                flattenObject(item, prefix ? prefix + "." + key : key, result);
            }
            return result;
        }

        result.set(prefix, value);
        return result;
    }

    function getCellValueType(value) {
        if (value === null) return "null";
        if (Array.isArray(value)) return "array";
        if (typeof value === "object") return "object";
        return "";
    }

    async function exportToXlsx() {
        const workbook = XLSX.utils.book_new();
        const codes = $languages.map(language => language.code);
        const usedNames = new Set([FILE_MAP_SHEET.toLowerCase()]);
        const fileMap = [];
        let sheetNumber = 1;

        for (const file of $files) {
            const languageFiles = await Promise.all(codes.map(code =>
                loadLanguageFile(FOLDER + "/" + code + "/" + file + ".json")));
            const rows = new Map();

            for (const [index, data] of languageFiles.entries()) {
                for (const [key, value] of flattenObject(JSON.parse(data.response))) {
                    const type = getCellValueType(value);
                    const rowKey = type + ":" + key;
                    if (!rows.has(rowKey)) {
                        const row = new Array(codes.length + 2);
                        row[0] = key;
                        row[codes.length + 1] = type || undefined;
                        rows.set(rowKey, row);
                    }

                    rows.get(rowKey)[index + 1] = type ? true : value;
                }
            }

            let sheetName = file.split("/").join("|");
            if (sheetName.length > 31 || /[:\\?*[\]]|^'|'$/.test(sheetName) ||
                usedNames.has(sheetName.toLowerCase()) || sheetName.toLowerCase() === "history") {
                do {
                    sheetName = "File " + sheetNumber++;
                } while (usedNames.has(sheetName.toLowerCase()));
                fileMap.push([sheetName, file]);
            } else if (file.includes("|")) {
                fileMap.push([sheetName, file]);
            }
            usedNames.add(sheetName.toLowerCase());

            const worksheet = XLSX.utils.aoa_to_sheet([
                ["Text code", ...codes, VALUE_TYPE_HEADER],
                ...rows.values()
            ]);
            XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
        }

        if (fileMap.length > 0) {
            const mappingRows = [["Worksheet", "File"], ...fileMap];
            XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(mappingRows), FILE_MAP_SHEET);
        }
        if (Utils.isNwjs()) XLSX.set_fs?.(require("fs"));
        XLSX.writeFile(workbook, EXPORT_FILE);
        console.log("The export of language data to XLSX is complete!");
    }

    function getTextCodeParts(textCode) {
        if (!/^(?:[^.[\]]+|\[\d+\])(?:\[\d+\]|\.[^.[\]]+)*$/.test(textCode)) {
            throw new Error("Invalid text code: " + textCode);
        }

        return textCode.match(/[^.[\]]+|\[\d+\]/g).map(part => {
            if (part[0] !== "[") return part;

            const index = Number(part.slice(1, -1));
            if (!Number.isSafeInteger(index) || index >= 4294967295) {
                throw new Error("Invalid array index in text code: " + textCode);
            }
            return index;
        });
    }

    function writeToLanguageData(data, textCode, value) {
        const parts = getTextCodeParts(textCode);
        const result = data ?? (typeof parts[0] === "number" ? [] : Object.create(null));
        let current = result;

        for (let i = 0; i < parts.length; ++i) {
            const key = parts[i];
            const isIndex = typeof key === "number";
            if (!current || typeof current !== "object" || Array.isArray(current) !== isIndex) {
                throw new Error("Conflicting text code: " + textCode);
            }

            if (i === parts.length - 1) {
                if (Object.prototype.hasOwnProperty.call(current, key)) {
                    throw new Error("Duplicate text code: " + textCode);
                }
                current[key] = value;
            } else {
                if (!Object.prototype.hasOwnProperty.call(current, key)) {
                    current[key] = typeof parts[i + 1] === "number" ? [] : Object.create(null);
                }
                current = current[key];
            }
        }

        return result;
    }

    function readLanguageColumn(rows, column, typeColumn) {
        let data;
        let hasRootValue = false;

        for (const row of rows) {
            if (row[column] === undefined) {
                continue;
            }

            const textCode = String(row[0] ?? "");
            const type = row[typeColumn];
            let value = row[column];
            if (type === "null") value = null;
            if (type === "array") value = [];
            if (type === "object") value = Object.create(null);

            if (textCode === "") {
                if (data !== undefined || hasRootValue) {
                    throw new Error("Root value conflicts with other text codes.");
                }
                data = value;
                hasRootValue = true;
            } else {
                if (hasRootValue) {
                    throw new Error("Text code conflicts with a root value: " + textCode);
                }
                data = writeToLanguageData(data, textCode, value);
            }
        }

        return data ?? (hasRootValue ? null : {});
    }

    function writeLanguageFiles(files) {
        const fs = require("fs");
        const path = require("path");
        const staging = fs.mkdtempSync(path.join(FOLDER, ".xlsx-import-"));
        const installed = [];
        let keepBackups = false;
        try {
            files.forEach((file, index) => {
                fs.mkdirSync(path.dirname(file.name), { recursive: true });
                const temporary = path.join(staging, index + ".json");
                fs.writeFileSync(temporary, file.json, "utf8");
                const backup = fs.existsSync(file.name) ? path.join(staging, index + ".bak") : null;
                if (backup) {
                    fs.copyFileSync(file.name, backup);
                }
                file.temporary = temporary;
                file.backup = backup;
            });

            for (const file of files) {
                fs.renameSync(file.temporary, file.name);
                installed.push(file);
            }
        } catch (error) {
            for (const file of installed.reverse()) {
                try {
                    if (file.backup) {
                        fs.renameSync(file.backup, file.name);
                    } else {
                        fs.unlinkSync(file.name);
                    }
                } catch (rollbackError) {
                    keepBackups = true;
                    console.error("Could not restore", file.name, "from", staging, rollbackError);
                }
            }
            throw error;
        } finally {
            if (!keepBackups) {
                for (const file of fs.readdirSync(staging)) {
                    fs.unlinkSync(path.join(staging, file));
                }
                fs.rmdirSync(staging);
            }
        }
    }

    function importFromXlsx() {
        if (Utils.isNwjs()) XLSX.set_fs?.(require("fs"));
        const workbook = XLSX.readFile(EXPORT_FILE);
        const mappingSheet = workbook.Sheets[FILE_MAP_SHEET];
        const [mapHeaders, ...mappings] = mappingSheet
            ? XLSX.utils.sheet_to_json(mappingSheet, { header: 1, blankrows: false })
            : [];
        const hasFileMap = mapHeaders?.[0] === "Worksheet" && mapHeaders[1] === "File";
        const fileMap = new Map(hasFileMap ? mappings : []);
        const sheetsByFile = new Map();
        const files = [];

        for (const sheetName of workbook.SheetNames) {
            if (hasFileMap && sheetName === FILE_MAP_SHEET) continue;

            const file = fileMap.get(sheetName) ?? sheetName.split("|").join("/");
            if (!$files.includes(file)) continue;
            if (sheetsByFile.has(file)) {
                throw new Error("Several worksheets map to " + file + ".json");
            }
            sheetsByFile.set(file, workbook.Sheets[sheetName]);
        }

        for (const file of $files) {
            const worksheet = sheetsByFile.get(file);
            if (!worksheet) {
                throw new Error("Missing worksheet for " + file + ".json");
            }

            const [headers, ...rows] = XLSX.utils.sheet_to_json(worksheet, { header: 1, blankrows: false });
            if (headers?.[0] !== "Text code") {
                throw new Error("Missing Text code header for " + file + ".json");
            }

            const typeColumn = headers.lastIndexOf(VALUE_TYPE_HEADER);
            for (const language of $languages) {
                const column = headers.indexOf(language.code, 1);
                if (column < 0) {
                    throw new Error("Missing language column: " + language.code + " in " + file + ".json");
                }

                const data = readLanguageColumn(rows, column, typeColumn);
                if (file === MAIN_FILE && (!data || typeof data !== "object" || Array.isArray(data))) {
                    throw new Error("Expected a JSON object in " + language.code + "/" + MAIN_FILE + ".json");
                }
                files.push({
                    name: FOLDER + "/" + language.code + "/" + file + ".json",
                    json: JSON.stringify(data, null, 4)
                });
            }
        }

        writeLanguageFiles(files);
        loadLanguageData(updateGameTitle);
        console.log("The import of language data from XLSX is complete!");
    }

    function runImportFromXlsx() {
        try {
            importFromXlsx();
        } catch (error) {
            console.error("Failed to import language data from XLSX:", error);
        }
    }

//-----------------------------------------------------------------------------
// Commands

    PluginManager.registerCommand("Phileas_LanguageLocalisation", "setLanguage", setLanguageByCommand);
    PluginManager.registerCommand("Phileas_LanguageLocalisation", "exportToXlsx", () => {
        exportToXlsx().catch(error => console.error("Failed to export language data to XLSX:", error));
    });
    PluginManager.registerCommand("Phileas_LanguageLocalisation", "importFromXlsx", runImportFromXlsx);

    const languageChanges = new WeakMap();

    function setLanguageByCommand(params) {
        const id = Number(params["id"]);
        const pending = setLanguage(id).then(changed => {
            if (changed) updateGameTitle();
        }).catch(error => console.error("Could not change the language:", error));

        if (this?.setWaitMode) {
            languageChanges.set(this, pending);
            this.setWaitMode("phileasLanguage");
            pending.then(() => {
                if (languageChanges.get(this) === pending) languageChanges.delete(this);
            });
        }
        return pending;
    }

    const Origin_Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === "phileasLanguage") {
            if (languageChanges.has(this)) return true;
            this._waitMode = "";
        }
        return Origin_Game_Interpreter_updateWaitMode.call(this);
    };

//-----------------------------------------------------------------------------
// Scenes

    function Scene_LanguageSelection() {
        this.initialize.apply(this, arguments);
    }

    Scene_LanguageSelection.prototype = Object.create(Scene_Base.prototype);
    Scene_LanguageSelection.prototype.constructor = Scene_LanguageSelection;

    Scene_LanguageSelection.prototype.initialize = function() {
        Scene_Base.prototype.initialize.call(this);
    };

    Scene_LanguageSelection.prototype.prepare = function(nextScene) {
        this._nextScene = nextScene;
    };

    Scene_LanguageSelection.prototype.create = function() {
        Scene_Base.prototype.create.call(this);
        this.createWindowLayer();
        this.createCommandWindow();
    };

    Scene_LanguageSelection.prototype.update = function() {
        if (!this.isBusy()) {
            this._commandWindow.open();
        }

        Scene_Base.prototype.update.call(this);
    };

    Scene_LanguageSelection.prototype.isBusy = function() {
        return (
            this._commandWindow.isClosing() ||
            Scene_Base.prototype.isBusy.call(this)
        );
    };

    Scene_LanguageSelection.prototype.createCommandWindow = function() {
        const rect = this.commandWindowRect();
        this._commandWindow = new Window_LanguageCommand(rect);

        for (let i = 0; i < $languages.length; ++i) {
            this._commandWindow.setHandler(i, () => {
                setLanguage(i).then(changed => {
                    if (changed) {
                        updateGameTitle();
                        this._commandWindow.close();
                        this.popScene();
                    } else {
                        SoundManager.playBuzzer();
                        this._commandWindow.activate();
                    }
                });
            });
        }

        this.addWindow(this._commandWindow);
    };

    Scene_LanguageSelection.prototype.commandWindowRect = function() {
        const ww = this.maxLabelWidth();
        const wh = $languages.length * (36 + $languageSelectionWindowMargin) + $gameSystem.windowPadding() * 2;
        const wx = (Graphics.boxWidth - ww) / 2;
        const wy = (Graphics.boxHeight - wh) / 2;
        return new Rectangle(wx, wy, ww, wh);
    };

    Scene_LanguageSelection.prototype.maxLabelWidth = function() {
        const calcWindow = new Window_Base(new Rectangle(0, 0, Graphics.boxWidth, Graphics.boxHeight));
        let maxWidth = 0;

        for (const language of $languages) {
            const textWidth = calcWindow.textSizeEx(language.label).width;
            const choiceWidth = Math.ceil(textWidth) + $languageSelectionTextPadding;

            if (maxWidth < choiceWidth) {
                maxWidth = choiceWidth;
            }
        }

        return maxWidth;
    };

    Scene_LanguageSelection.prototype.popScene = function() {
        if (this._nextScene) {
            SceneManager.goto(this._nextScene);
        } else {
            Scene_Base.prototype.popScene.call(this);
        }
    };


//-----------------------------------------------------------------------------
// Windows

    function Window_LanguageCommand() {
        this.initialize(...arguments);
    }
    
    Window_LanguageCommand.prototype = Object.create(Window_Command.prototype);
    Window_LanguageCommand.prototype.constructor = Window_LanguageCommand;
    
    Window_LanguageCommand.prototype.initialize = function(rect) {
        Window_Command.prototype.initialize.call(this, rect);
        this.openness = 0;
        this._lastCommandSymbol = 0;
    };

    Window_LanguageCommand.initCommandPosition = function() {
        this._lastCommandSymbol = 0;
    };
    
    Window_LanguageCommand.prototype.makeCommandList = function() {
        for (let i = 0; i < $languages.length; ++i) {
            this.addCommand($languages[i].label, i);
        }
    };

    Window_LanguageCommand.prototype.processOk = function() {
        Window_LanguageCommand._lastCommandSymbol = this.currentSymbol();
        Window_Command.prototype.processOk.call(this);
    };

    Window_LanguageCommand.prototype.itemWidth = function() {
        return this.innerWidth;
    };
    
    Window_LanguageCommand.prototype.itemHeight = function() {
        return Window_Scrollable.prototype.itemHeight.call(this) + $languageSelectionWindowMargin;
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

//-----------------------------------------------------------------------------
// Core

    const Origin_Bitmap_drawText = Bitmap.prototype.drawText;
    Bitmap.prototype.drawText = function(text, x, y, maxWidth, lineHeight, align) {
        Origin_Bitmap_drawText.call(this, getText(text), x, y, maxWidth, lineHeight, align);
    };

    const Video_play = Video.play;
    Video.play = function(src) {
        src = getLocalizationMovieSrc(src);
        Video_play.call(this, src);
    };

//-----------------------------------------------------------------------------
// Sprites

    Sprite_Damage.prototype.createMiss = function() {
        const h = this.fontSize();
        const w = Math.floor(h * 3.0);
        const sprite = this.createChildSprite(w, h);
        sprite.bitmap.drawText(getCurrentMissText(), 0, 0, w, h, "center");
        sprite.dy = 0;
    };

//-----------------------------------------------------------------------------
// Objects

    const Origin_Game_System_mainFontFace = Game_System.prototype.mainFontFace;
    Game_System.prototype.mainFontFace = function() {
        const languageFontName = getCurrentFontName();
        if (languageFontName) {
            return languageFontName + ", " + $dataSystem.advanced.fallbackFonts;
        } else {
            return Origin_Game_System_mainFontFace.call(this);
        }
    };

    const Origin_Game_System_mainFontSize = Game_System.prototype.mainFontSize;
    Game_System.prototype.mainFontSize = function() {
        const languageFontSize = getCurrentFontSize();
        if (languageFontSize > 0) {
            return languageFontSize;
        } else {
            return Origin_Game_System_mainFontSize.call(this);
        }
    };

    const Origin_Game_Message_add = Game_Message.prototype.add;
    Game_Message.prototype.add = function(text) {
        Origin_Game_Message_add.call(this, getText(text));
    };

    const Origin_Game_Message_setChoices = Game_Message.prototype.setChoices;
    Game_Message.prototype.setChoices = function(choices, defaultType, cancelType) {
        choices = choices.map(choice => getText(choice));
        Origin_Game_Message_setChoices.call(this, choices, defaultType, cancelType);
    };
    
//-----------------------------------------------------------------------------
// Scenes

    const Origin_Scene_Boot_isReady = Scene_Boot.prototype.isReady;
    Scene_Boot.prototype.isReady = function() {
        if (!Origin_Scene_Boot_isReady.call(this)) return false;
        if (!this._phileasLanguageInit) {
            this._phileasLanguageInit = initializeBootLanguage(this).catch(error => {
                console.error("Could not initialize localization:", error);
            }).finally(() => { this._phileasLanguageReady = true; });
        }
        return !!this._phileasLanguageReady;
    };

    async function initializeBootLanguage(scene) {
        await globalThis.Phileas_FileManager?.cacheReady;
        $files = loadFiles();
        if (!$languages.length) return;

        const test = DataManager.isBattleTest() || DataManager.isEventTest();
        const saved = Number(ConfigManager.phileasLanguageIndex);
        const hasSaved = ConfigManager.phileasLanguageIndex != null && isLanguageIndex(saved);
        const index = test || !hasSaved ? 0 : saved;
        scene._phileasChooseLanguage = !test && !hasSaved && $openLanuageSelectionMenu;
        const loaded = await setLanguage(index, false) || (index !== 0 && await setLanguage(0, false));
        if (loaded && !test && !scene._phileasChooseLanguage && ConfigManager.phileasLanguageIndex !== currentLanguageIndex) {
            ConfigManager.phileasLanguageIndex = currentLanguageIndex;
            ConfigManager.save();
        }
    }

    const Origin_Scene_Boot_start = Scene_Boot.prototype.start;
    Scene_Boot.prototype.start = function() {
        Origin_Scene_Boot_start.call(this);
        const next = SceneManager._nextScene?.constructor;
        if (this._phileasChooseLanguage && next) {
            SceneManager.goto(Scene_LanguageSelection);
            SceneManager.prepareNextScene(next);
        }
    };

    Scene_Boot.prototype.updateDocumentTitle = function() {
        updateGameTitle();
    };

//-----------------------------------------------------------------------------
// Windows

    const Origin_Window_Base_textWidth = Window_Base.prototype.textWidth;
    Window_Base.prototype.textWidth = function(text) {
        return Origin_Window_Base_textWidth.call(this, getText(text));
    };

    const Origin_Window_Base_createTextState = Window_Base.prototype.createTextState;
    Window_Base.prototype.createTextState = function(text, x, y, width) {
        return Origin_Window_Base_createTextState.call(this, getText(text), x, y, width);
    };

    const Origin_Window_Base_actorName = Window_Base.prototype.actorName;
    Window_Base.prototype.actorName = function(n)  {
        return getText(Origin_Window_Base_actorName.call(this, n));
    };

    const Origin_Window_Base_partyMemberName = Window_Base.prototype.partyMemberName;
    Window_Base.prototype.partyMemberName = function(n) {
        return getText(Origin_Window_Base_partyMemberName.call(this, n));
    };
    
    const Origin_Window_Base_convertEscapeCharacters = Window_Base.prototype.convertEscapeCharacters;
    Window_Base.prototype.convertEscapeCharacters = function(text) {
        return getText(Origin_Window_Base_convertEscapeCharacters.call(this, text));
    };

    Window_Options.prototype.booleanStatusText = function(value) {
        return value ? getCurrentOnText() : getCurrentOffText();
    };

    const Origin_Window_Options_makeCommandList = Window_Options.prototype.makeCommandList;
    Window_Options.prototype.makeCommandList = function() {
        Origin_Window_Options_makeCommandList.call(this);
        this.addCommand(getText($option), "phileasLanguageIndex");
    };
    
    const Origin_Window_Options_statusText = Window_Options.prototype.statusText;
    Window_Options.prototype.statusText = function(index) {
        const symbol = this.commandSymbol(index);
        const value = this.getConfigValue(symbol);

        if (symbol === "phileasLanguageIndex") {
            return getLabel(value);
        }

        return Origin_Window_Options_statusText.call(this, index);
    };
    
    const Origin_Window_Options_processOk = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function() {
        const index = this.index();
        const symbol = this.commandSymbol(index);
        if (symbol === "phileasLanguageIndex") {
            this.phileasRefreshLanguage(getNextLanguageIndex());
        } else {
            Origin_Window_Options_processOk.call(this);
        }
    };

    const Origin_Window_Options_cursorRight = Window_Options.prototype.cursorRight;
    Window_Options.prototype.cursorRight = function() {
        const index = this.index();
        const symbol = this.commandSymbol(index);
        if (symbol === "phileasLanguageIndex") {
            this.phileasRefreshLanguage(getNextLanguageIndex());
        } else {
            Origin_Window_Options_cursorRight.call(this);
        }
    };

    const Origin_Window_Options_cursorLeft = Window_Options.prototype.cursorLeft;
    Window_Options.prototype.cursorLeft = function() {
        const index = this.index();
        const symbol = this.commandSymbol(index);
        if (symbol === "phileasLanguageIndex") {
            this.phileasRefreshLanguage(getPreviousLanguageIndex());
        } else {
            Origin_Window_Options_cursorLeft.call(this);
        }
    };

    Window_Options.prototype.phileasRefreshLanguage = function(index) {
        setLanguage(index).then(changed => {
            if (!changed) return;
            this.resetFontSettings();
            updateGameTitle();
            if (SceneManager._scene._optionsWindow) {
                SceneManager._scene._optionsWindow.refresh();
            }
        });
    };

    const Origin_Window_NameEdit_setup = Window_NameEdit.prototype.setup;
    Window_NameEdit.prototype.setup = function(actor, maxLength) {
        Origin_Window_NameEdit_setup.call(this, actor, maxLength);
        this._name = getText(actor.name()).slice(0, this._maxLength);
        this._defaultName = this._name;
        this._index = this._name.length;
    };

//-----------------------------------------------------------------------------
// Managers

    const Origin_ConfigManager_makeData = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        const config = Origin_ConfigManager_makeData.call(this);
        config.phileasLanguageIndex = this.phileasLanguageIndex;
        return config;
    };

    const Origin_ConfigManager_applyData = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        this.phileasLanguageIndex = config["phileasLanguageIndex"];
        Origin_ConfigManager_applyData.call(this, config);
    };

    const Origin_TextManager_basic = TextManager.basic;
    TextManager.basic = function(basicId) {
        return getText(Origin_TextManager_basic.call(this, basicId));
    };

    const Origin_TextManager_param = TextManager.param;
    TextManager.param = function(paramId) {
        return getText(Origin_TextManager_param.call(this, paramId));
    };

    const Origin_TextManager_command = TextManager.command;
    TextManager.command = function(commandId) {
        return getText(Origin_TextManager_command.call(this, commandId));
    };

    const Origin_TextManager_message = TextManager.message;
    TextManager.message = function(messageId) {
        return getText(Origin_TextManager_message.call(this, messageId));
    };

    Object.defineProperty(TextManager, "currencyUnit", {
        get: function() {
            return getText($dataSystem.currencyUnit);
        },
        configurable: true
    });

    const Origin_ImageManager_loadBitmap = ImageManager.loadBitmap;
    ImageManager.loadBitmap = function(folder, filename) {
        folder = getLocalizationImageFolder(folder, filename + ".png");
        return Origin_ImageManager_loadBitmap.call(this, folder, filename);
    };

    const audioFolders = new WeakMap();
    const Origin_AudioManager_createBuffer = AudioManager.createBuffer;
    AudioManager.createBuffer = function(folder, name) {
        folder = getLocalizationAudioFolder(folder, name + AudioManager.audioFileExt());
        const buffer = Origin_AudioManager_createBuffer.call(this, folder, name);
        if (buffer) audioFolders.set(buffer, folder);
        return buffer;
    };

    function isCurrentAudioFolder(buffer, folder, name) {
        const loadedFolder = audioFolders.get(buffer);
        return loadedFolder === undefined ||
            loadedFolder === getLocalizationAudioFolder(folder, name + AudioManager.audioFileExt());
    }

    const Origin_AudioManager_isCurrentBgm = AudioManager.isCurrentBgm;
    AudioManager.isCurrentBgm = function(bgm) {
        return Origin_AudioManager_isCurrentBgm.call(this, bgm) &&
            isCurrentAudioFolder(this._bgmBuffer, "bgm/", bgm.name);
    };

    const Origin_AudioManager_isCurrentBgs = AudioManager.isCurrentBgs;
    AudioManager.isCurrentBgs = function(bgs) {
        return Origin_AudioManager_isCurrentBgs.call(this, bgs) &&
            isCurrentAudioFolder(this._bgsBuffer, "bgs/", bgs.name);
    };

    if (typeof Window_BookText != "undefined") {
        const Origin_TaaPreparePrintableObjects = Window_BookText.prototype.preparePrintableObjects;
        Window_BookText.prototype.preparePrintableObjects = function(text) {
            Origin_TaaPreparePrintableObjects.call(this, getText(text));
        }
    }

}());
