//=============================================================================
// Phileas_AudioManager.js
//=============================================================================
// [Update History]
// 2025.May.16 Ver1.0.0 First Release
// 2025.July.30 Ver1.1.0 Added Playlist Features
// 2026.December.13 Ver1.1.1 Resume the active playlist after battle and continue to the next track
// 2026.December.14 Ver1.1.2 Stop looping sound effects and release the active playlist when leaving a game
// 2026.December.20 Ver1.1.3 Wait for the browser file index before starting directory playlists and apply default volume, pitch, and pan to script calls
// 2026.December.22 Ver1.1.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.1.4 Extends music and sound control
 * @author Phileas
 * 
 * @command playLoopingSe
 * @text Play looping SE
 * @arg name
 * @text Audiofile
 * @type file
 * @dir audio/se/
 * @require 1
 * @arg volume
 * @text Volume
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Pitch
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Pan
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command playLoopingSeSafe
 * @text Play looping SE safe
 * @arg name
 * @text Audiofile
 * @type file
 * @dir audio/se/
 * @require 1
 * @arg volume
 * @text Volume
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Pitch
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Pan
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command stopPlayingLoopingSe
 * @text Stop playing looping SE
 * 
 * @command modifyBgm
 * @text Modify BGM
 * @arg value
 * @text Modifier
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * 
 * @command modifyBgs
 * @text Modify BGS
 * @arg value
 * @text Modifier
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * 
 * @command modifyBgmGradually
 * @text Modify BGM gradually
 * @arg value
 * @text Modifier
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * @arg frames
 * @text Frames
 * @type number
 * @min 1
 * @default 60
 * 
 * @command modifyBgsGradually
 * @text Modify BGS gradually
 * @arg value
 * @text Modifier
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * @arg frames
 * @text Frames
 * @type number
 * @min 1
 * @default 60
 * 
 * @command launchPlaylist
 * @text Launch a playlist
 * @desc Reproduces the specified files one after the other
 * @arg files
 * @type file[]
 * @dir audio/bgm/
 * @arg random
 * @text Shuffle the list?
 * @type boolean
 * @default false
 * @arg loop
 * @text Loop the list?
 * @desc If the list has been shuffled, it will be shuffled again before a new cycle
 * @type boolean
 * @default false
 * @arg volume
 * @text Volume
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Pitch
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Pan
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command launchPlaylistFromDir
 * @text Launch a playlist (from dir)
 * @desc Plays files from the specified audio/bgm/ subfolder one after the other
 * @arg dir
 * @default subdir
 * @arg random
 * @text Shuffle the list?
 * @type boolean
 * @default false
 * @arg loop
 * @text Loop the list?
 * @desc If the list has been shuffled, it will be shuffled again before a new cycle
 * @type boolean
 * @default false
 * @arg volume
 * @text Volume
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Pitch
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Pan
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command stopPlaylist
 * @text Stop the playlist
 * 
 * 
 * @help
 * 
 * This plugin extends music and sound control in the game.
 * You can use plugin commands or scripts.
 * 
 * I will gradually add new functionality.
 * You can write to me if your project
 * needs a feature that hasn't been implemented yet.
 * 
 * Command:
 *     Play looping SE
 * Script:
 *     $gameSystem.playLoopingSe(name, volume, pitch, pan);
 * Script arguments: 
 *     name - filename in audio/se/ folder without extension
 *     volume - volume from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pitch - tempo from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pan - pan from -100 to 100. Optional argument.
 *              Default value - 0.
 * Description:
 *     The command plays a sound in a loop, similar to BGM or BGS.
 *     The difference from BGS is that there can be multiple sounds.
 *     (However, in the current implementation only one sound can be looped).
 * 
 * Command:
 *     Play looping SE safely
 * Script:
 *     $gameSystem.playLoopingSeSafe(name, volume, pitch, pan);
 * Script arguments:
 *     Same as "Play looping SE" command
 * Description:
 *     Same as "Play looping SE" command,
 *     but if there is already any looping sound,
 *     the new one won't play.
 * 
 * Command:
 *     Stop playing looping SE
 * Script:
 *     $gameSystem.stopPlayingLoopingSe();
 * Description:
 *     Stops all looping SE.
 * 
 * Command:
 *     Modify BGM
 * Script:
 *     $gameSystem.modifyBgm(value);
 * Script arguments:
 *     value - value from 0.00 to 1.00
 * Description:
 *     Multiplies BGM volume by value
 *     during playback. The value is saved
 *     in the save file and restored when
 *     loading the game. Unlike regular sound
 *     volume settings, this value is not controlled
 *     by the player and is saved in the local save file,
 *     not the global config.
 *     
 * Command:
 *     Modify BGS
 * Script:
 *     $gameSystem.modifyBgs(value);
 * Script arguments:
 *     value - value from 0.00 to 1.00
 * Description:
 *     Same as "Modify BGM" command, but for BGS.
 * 
 * Command:
 *     Modify BGM gradually
 * Script:
 *     $gameSystem.modifyBgmGradually(value, frames);
 * Script arguments:
 *     value - value from 0.00 to 1.00
 *     frames - positive integer. 
 * Description:
 *     Same as "Modify BGM" command, but
 *     the value changes gradually over the specified
 *     number of frames.
 * 
 * Command:
 *     Modify BGS gradually
 * Script:
 *     $gameSystem.modifyBgsGradually(value, frames);
 * Script arguments: 
 *     value - value from 0.00 to 1.00
 *     frames - positive integer. 
 * Description:
 *     Same as "Modify BGM gradually" command,
 *     but for BGS.
 * 
 * Command:
 *     Launch a playlist
 * Script:
 *     $gameSystem.launchPlaylist(files, random, loop, volume, pitch, pan);
 * Script arguments:
 *     files - an array of files in the audio/bgm/ folder without extension
 *     random - whether to shuffle the list: true or false
 *     loop - whether to loop the list: true or false
 *     volume - volume from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pitch - tempo from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pan - pan from -100 to 100. Optional argument.
 *              Default value - 0.
 * Description:
 *     Reproduces the specified files one after the other.
 * 
 * Command:
 *     Launch a playlist (from dir)
 * Script:
 *     $gameSystem.launchPlaylistFromDir(dir, random, loop, volume, pitch, pan);
 * Script arguments:
 *     dir - the path to the subfolder in audio/bgm/
 *     random - whether to shuffle the list: true or false
 *     loop - whether to loop the list: true or false
 *     volume - volume from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pitch - tempo from 0 to 100. Optional argument.
 *              Default value - 100.
 *     pan - pan from -100 to 100. Optional argument.
 *              Default value - 0.
 * Description:
 *     Plays files from the specified audio/bgm/ subfolder one after the other.
 *     The Phileas_FileManager plugin is required. The event waits for the file index in browser builds.
 * 
 * Command:
 *     Stop the playlist
 * Script:
 *     $gameSystem.stopPlaylist();
 * Description:
 *     Stops the current playlist.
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

/*:ru
 * @target MZ
 * @plugindesc v1.1.4 Расширяет управление музыкой и звуками
 * @author Phileas
 * 
 * @command playLoopingSe
 * @text Проигрывать зацикленный SE
 * @arg name
 * @text Аудиофайл
 * @type file
 * @dir audio/se/
 * @require 1
 * @arg volume
 * @text Громкость
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Темп
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Панорама
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command playLoopingSeSafe
 * @text Проигрывать зацикленный SE безопасно
 * @arg name
 * @text Аудиофайл
 * @type file
 * @dir audio/se/
 * @require 1
 * @arg volume
 * @text Громкость
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Темп
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Панорама
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command stopPlayingLoopingSe
 * @text Остановить зацикленный SE
 * 
 * @command modifyBgm
 * @text Модифицировать BGM
 * @arg value
 * @text Модификатор
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * 
 * @command modifyBgs
 * @text Модифицировать BGS
 * @arg value
 * @text Модификатор
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * 
 * @command modifyBgmGradually
 * @text Модифицировать BGM постепенно
 * @arg value
 * @text Модификатор
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * @arg frames
 * @text Кадры
 * @type number
 * @min 1
 * @default 60
 * 
 * @command modifyBgsGradually
 * @text Модифицировать BGS постепенно
 * @arg value
 * @text Модификатор
 * @type number
 * @min 0
 * @max 1
 * @decimals 2
 * @default 1
 * @arg frames
 * @text Кадры
 * @type number
 * @min 1
 * @default 60
 * 
 * @command launchPlaylist
 * @text Запустить плейлист
 * @desc Воспроизводит указанные файлы друг за другом
 * @arg files
 * @type file[]
 * @dir audio/bgm/
 * @arg random
 * @text Перемешать список?
 * @type boolean
 * @default false
 * @arg loop
 * @text Зациклить список?
 * @desc Если список был перемешан, то перед новым циклом он перемешается заново.
 * @type boolean
 * @default false
 * @arg volume
 * @text Громкость
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Темп
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Панорама
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command launchPlaylistFromDir
 * @text Запустить плейлист (из папки)
 * @desc Воспроизводит файлы из указанной подпапки audio/bgm/ друг за другом
 * @arg dir
 * @default subdir
 * @arg random
 * @text Перемешать список?
 * @type boolean
 * @default false
 * @arg loop
 * @text Зациклить список?
 * @desc Если список был перемешан, то перед новым циклом он перемешается заново.
 * @type boolean
 * @default false
 * @arg volume
 * @text Громкость
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pitch
 * @text Темп
 * @type number
 * @min 0
 * @max 100
 * @default 100
 * @arg pan
 * @text Панорама
 * @type number
 * @min -100
 * @max 100
 * @default 0
 * 
 * @command stopPlaylist
 * @text Остановить плейлист
 * 
 * 
 * @help
 * 
 * Плагин расширяет управление музыкой и звуками в игре.
 * Вы можете использовать команды плагина или скрипты.
 * 
 * Я буду постепенно добавлять новый функционал.
 * Вы можете написать мне, если для вашего проекта
 * потребуется фича, которая ещё не реализована.
 * 
 * Команда:
 *     Проигрывать зацикленный SE
 * Скрипт:
 *     $gameSystem.playLoopingSe(name, volume, pitch, pan);
 * Аргументы скрипта: 
 *     name - название файла в папке audio/se/ без расширения
 *     volume - громкость от 0 до 100. Необязательный аргумент.
 *              Значение по умолчанию - 100.
 *     pitch - темп от 0 до 100. Необязательный аргумент.
 *             Значение по умолчанию - 100.
 *     pan - панорама от -100 до 100. Необязательный аргумент.
 *           Значение по умолчанию - 0.
 * Описание:
 *     Команда играет звук в цикле, подобно BGM или BGS.
 *     Отличие от BGS в том, что звуков может быть несколько.
 *     (Однако в текущей реализации только один звук может быть зацикленным).
 * 
 * Команда:
 *     Проигрывать зацикленный SE безопасно
 * Скрипт:
 *     $gameSystem.playLoopingSeSafe(name, volume, pitch, pan);
 * Аргументы скрипта:
 *     Аналогично команде "Проигрывать зацикленный SE"
 * Описание:
 *     Аналогично команде "Проигрывать зацикленный SE",
 *     но если уже есть какой-либо зацикленный звук,
 *     то новый не будет проигрываться.
 * 
 * Команда:
 *     Остановить зацикленный SE
 * Скрипт:
 *     $gameSystem.stopPlayingLoopingSe();
 * Описание:
 *     Останавливает все зацикленные SE.
 * 
 * Команда:
 *     Модифицировать BGM
 * Скрипт:
 *     $gameSystem.modifyBgm(value);
 * Аргументы скрипта:
 *     value - значение от 0.00 до 1.00
 * Описание:
 *     Умножает громкость BGM на значение value
 *     при воспроизведении. Значение сохраняется
 *     в файле сохранения и восстанавливается при
 *     загрузке игры. В отличие от обычной настройки
 *     громкости звука, это значение не контролируется
 *     игроком и сохраняется в локальном файле сохранения,
 *     а не глобальном конфиге.
 *     
 * Команда:
 *     Модифицировать BGS
 * Скрипт:
 *     $gameSystem.modifyBgs(value);
 * Аргументы скрипта:
 *     value - значение от 0.00 до 1.00
 * Описание:
 *     Аналогично команде "Модифицировать BGM", но для BGS.
 * 
 * Команда:
 *     Модифицировать BGM постепенно
 * Скрипт:
 *     $gameSystem.modifyBgmGradually(value, frames);
 * Аргументы скрипта:
 *     value - значение от 0.00 до 1.00
 *     frames - целое положительное число. 
 * Описание:
 *     Аналогично команде "Модифицировать BGM", но
 *     значение меняется постепенно за указанное
 *     кол-во кадров.
 * 
 * Команда:
 *     Модифицировать BGS постепенно
 * Скрипт:
 *     $gameSystem.modifyBgsGradually(value, frames);
 * Аргументы скрипта: 
 *     value - значение от 0.00 до 1.00
 *     frames - целое положительное число. 
 * Описание:
 *     Аналогично команде "Модифицировать BGM постепенно",
 *     но для BGS.
 * 
 * Команда:
 *     Запустить плейлист
 * Скрипт:
 *     $gameSystem.launchPlaylist(files, random, loop, volume, pitch, pan);
 * Аргументы скрипта:
 *     files - массив файлов в папке audio/bgm/ без расширения
 *     random - перемешать ли список: true или false
 *     loop - зациклить ли список: true или false
 *     volume - громкость от 0 до 100. Необязательный аргумент.
 *              Значение по умолчанию - 100.
 *     pitch - темп от 0 до 100. Необязательный аргумент.
 *             Значение по умолчанию - 100.
 *     pan - панорама от -100 до 100. Необязательный аргумент.
 *           Значение по умолчанию - 0.
 * Описание:
 *     Воспроизводит указанные файлы друг за другом.
 * 
 * Команда:
 *     Запустить плейлист (из папки)
 * Скрипт:
 *     $gameSystem.launchPlaylistFromDir(dir, random, loop, volume, pitch, pan);
 * Аргументы скрипта:
 *     dir - путь к подпапке в audio/bgm/
 *     random - перемешать ли список: true или false
 *     loop - зациклить ли список: true или false
 *     volume - громкость от 0 до 100. Необязательный аргумент.
 *              Значение по умолчанию - 100.
 *     pitch - темп от 0 до 100. Необязательный аргумент.
 *             Значение по умолчанию - 100.
 *     pan - панорама от -100 до 100. Необязательный аргумент.
 *           Значение по умолчанию - 0.
 * Описание:
 *     Воспроизводит файлы из указанной подпапки audio/bgm/ друг за другом.
 *     Требуется Phileas_FileManager. В браузере событие ждёт готовности списка файлов.
 * 
 * Команда:
 *     Остановить плейлист
 * Скрипт:
 *     $gameSystem.stopPlaylist();
 * Описание:
 *     Останавливает текущий плейлист.
 * 
 * 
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

(function() {

//-----------------------------------------------------------------------------
// Commands

    PluginManager.registerCommand("Phileas_AudioManager", "playLoopingSe", playLoopingSeByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "playLoopingSeSafe", playLoopingSeSafeByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "stopPlayingLoopingSe", stopPlayingLoopingSeByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "modifyBgm", modifyBgmByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "modifyBgs", modifyBgsByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "modifyBgmGradually", modifyBgmGraduallyByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "modifyBgsGradually", modifyBgsGraduallyByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "launchPlaylist", launchPlaylistByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "launchPlaylistFromDir", launchPlaylistFromDirByCommand);
    PluginManager.registerCommand("Phileas_AudioManager", "stopPlaylist", stopPlaylistByCommand);

    function playLoopingSeByCommand(params) {
        const name = params["name"];
        const volume = Number(params["volume"] || 100);
        const pitch = Number(params["pitch"] || 100);
        const pan = Number(params["pan"] || 0);
        $gameSystem.playLoopingSe(name, volume, pitch, pan);
    }

    function playLoopingSeSafeByCommand(params) {
        const name = params["name"];
        const volume = Number(params["volume"] || 100);
        const pitch = Number(params["pitch"] || 100);
        const pan = Number(params["pan"] || 0);
        $gameSystem.playLoopingSeSafe(name, volume, pitch, pan);
    }

    function stopPlayingLoopingSeByCommand() {
        $gameSystem.stopPlayingLoopingSe();
    }

    function modifyBgmByCommand(params) {
        const value = Number(params["value"]);
        $gameSystem.modifyBgm(value);
    }

    function modifyBgsByCommand(params) {
        const value = Number(params["value"]);
        $gameSystem.modifyBgs(value);
    }

    function modifyBgmGraduallyByCommand(params) {
        const value = Number(params["value"]);
        const frames = Number(params["frames"]);
        $gameSystem.modifyBgmGradually(value, frames);
    }

    function modifyBgsGraduallyByCommand(params) {
        const value = Number(params["value"]);
        const frames = Number(params["frames"]);
        $gameSystem.modifyBgsGradually(value, frames);
    }

    function launchPlaylistByCommand(params) {
        const files = JSON.parse(params["files"] || "[]");
        const random = params["random"] === "true";
        const loop = params["loop"] === "true";
        const volume = Number(params["volume"] || 100);
        const pitch = Number(params["pitch"] || 100);
        const pan = Number(params["pan"] || 0);

        if (files.length === 0) {
            return;
        }

        $gameSystem.launchPlaylist(files, random, loop, volume, pitch, pan);
    }

    function launchPlaylistFromDirByCommand(params) {
        const dir = "audio/bgm/" + (params["dir"] || "");
        const random = params["random"] === "true";
        const loop = params["loop"] === "true";
        const volume = Number(params["volume"] || 100);
        const pitch = Number(params["pitch"] || 100);
        const pan = Number(params["pan"] || 0);
        const pending = $gameSystem.launchPlaylistFromDir(dir, random, loop, volume, pitch, pan);
        if (!pending) return;

        if (this?.setWaitMode) {
            directoryPlaylistCommands.set(this, pending);
            this.setWaitMode("phileasDirectoryPlaylist");
        }
        pending.catch(error => {
            console.error("Could not launch the directory playlist:", error);
        }).finally(() => {
            if (directoryPlaylistCommands.get(this) === pending) directoryPlaylistCommands.delete(this);
        });
    }

    function stopPlaylistByCommand() {
        $gameSystem.stopPlaylist();
    }

//-----------------------------------------------------------------------------
// API

    let loopingSeBuffer;
    let playlistBuffer;
    const pendingDirectoryPlaylists = new WeakMap();
    const directoryPlaylistCommands = new WeakMap();

    Game_System.prototype.playLoopingSe = function(name, volume = 100, pitch = 100, pan = 0) {
        this.stopPlayingLoopingSe();
        if (name) {
            this._loopingSE = { name, volume, pitch, pan, isPlaying: true };
            loopingSeBuffer = AudioManager.playLoopSe(this._loopingSE);
        }
    };

    Game_System.prototype.playLoopingSeSafe = function(name, volume = 100, pitch = 100, pan = 0) {
        if (!this.isLoopingSePlaying()) {
            this.playLoopingSe(name, volume, pitch, pan);
        }
    };

    Game_System.prototype.stopPlayingLoopingSe = function() {
        this._loopingSE = null;
        if (loopingSeBuffer) {
            AudioManager._seBuffers = AudioManager._seBuffers.filter(buffer => buffer !== loopingSeBuffer);
            loopingSeBuffer.destroy();
            loopingSeBuffer = null;
        }
    };

    Game_System.prototype.modifyBgm = function(value) {
        this._bgmModifier = this._targetBgmModifier = value;
        AudioManager.updateBgmParameters(AudioManager._currentBgm);
    };

    Game_System.prototype.modifyBgs = function(value) {
        this._bgsModifier = this._targetBgsModifier = value;
        AudioManager.updateBgsParameters(AudioManager._currentBgs);
    };

    Game_System.prototype.modifyBgmGradually = function(value, frames) {
        this._targetBgmModifier = value;
        this._bgmModifierStep = (value - this._bgmModifier) / frames;
    };

    Game_System.prototype.modifyBgsGradually = function(value, frames) {
        this._targetBgsModifier = value;
        this._bgsModifierStep = (value - this._bgsModifier) / frames;
    };

    Game_System.prototype.launchPlaylist = function(files, random, loop, volume = 100, pitch = 100, pan = 0) {
        this.stopPlaylist();
        files = files.filter(Boolean);
        if (files.length === 0) {
            return;
        }

        if (random) {
            shuffleArray(files);
        }

        this._playlist = {
            files: files,
            volume: volume,
            pitch: pitch,
            pan: pan,
            random: random,
            loop: loop,
            id: 0
        };

        this.launchPlaylistTrack();
    };

    Game_System.prototype.launchPlaylistFromDir = function(dir, random, loop, volume = 100, pitch = 100, pan = 0) {
        const fileManager = globalThis.Phileas_FileManager;
        if (!fileManager) throw new Error("Directory playlists require Phileas_FileManager.");

        const launch = () => {
            const folder = dir.replace(/^audio\/bgm(?:\/|$)/, "").replace(/\/+$/, "");
            const prefix = folder ? folder + "/" : "";
            const extension = AudioManager.audioFileExt();
            const encrypted = Utils.hasEncryptedAudio();
            const extensions = encrypted ? [extension + "_"] : [extension];
            if (encrypted && !Utils.isNwjs()) extensions.push(extension);
            const tracks = new Set();
            for (const file of fileManager.getFilesInDirectory(dir)) {
                const suffix = extensions.find(value => file.endsWith(value));
                if (suffix) tracks.add(prefix + file.slice(0, -suffix.length));
            }
            if (tracks.size > 0) this.launchPlaylist([...tracks], random, loop, volume, pitch, pan);
        };

        if (Utils.isNwjs() || fileManager.cacheLoaded || !fileManager.cacheReady) {
            pendingDirectoryPlaylists.delete(this);
            launch();
            return;
        }

        const pending = fileManager.cacheReady.then(() => {
            if (pendingDirectoryPlaylists.get(this) !== pending) return;
            pendingDirectoryPlaylists.delete(this);
            if (this === $gameSystem) launch();
        });
        pendingDirectoryPlaylists.set(this, pending);
        return pending;
    };

    Game_System.prototype.stopPlaylist = function() {
        pendingDirectoryPlaylists.delete(this);
        if (!this._playlist) {
            return;
        }

        this._playlist = null;
        if (playlistBuffer && AudioManager._bgmBuffer === playlistBuffer) {
            AudioManager.stopBgm();
        }
        playlistBuffer = null;
    };

//-----------------------------------------------------------------------------
// New code

    function addStep(value, target, step) {
        value += step;
        return step > 0
            ? Math.min(value, target)
            : Math.max(value, target);
    }

    function getRandomInt(max) {
        return Math.floor(Math.random() * max);
    }

    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; --i) {
            const j = getRandomInt(i + 1);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }

    AudioManager.updateBgmParameters = function(bgm) {
        this.updateBufferParameters(this._bgmBuffer, this._bgmVolume * ($gameSystem?._bgmModifier ?? 1), bgm);
    };

    AudioManager.updateBgsParameters = function(bgs) {
        this.updateBufferParameters(this._bgsBuffer, this._bgsVolume * ($gameSystem?._bgsModifier ?? 1), bgs);
    };

    AudioManager.playLoopSe = function(se) {
        if (se.name) {
            const buffer = this.createBuffer("se/", se.name);
            this.updateSeParameters(buffer, se);
            buffer.play(true);
            this._seBuffers.push(buffer);
            this.cleanupSe();
            return buffer;
        }
    };

    const Origin_AudioManager_stopSe = AudioManager.stopSe;
    AudioManager.stopSe = function() {
        Origin_AudioManager_stopSe.call(this);
        loopingSeBuffer = null;
        if ($gameSystem) $gameSystem._loopingSE = null;
    };

    Game_System.prototype.update = function() {
        if (this._targetBgmModifier != this._bgmModifier) {
            this._bgmModifier = addStep(this._bgmModifier, this._targetBgmModifier, this._bgmModifierStep);
            AudioManager.updateBgmParameters(AudioManager._currentBgm);
        }

        if (this._targetBgsModifier != this._bgsModifier) {
            this._bgsModifier = addStep(this._bgsModifier, this._targetBgsModifier, this._bgsModifierStep);
            AudioManager.updateBgsParameters(AudioManager._currentBgs);
        }
    };

    Game_System.prototype.isLoopingSePlaying = function() {
        return !!(this._loopingSE?.isPlaying && (!loopingSeBuffer || loopingSeBuffer.isPlaying()));
    };

    Game_System.prototype.launchPlaylistTrack = function(position = 0) {
        const playlist = this._playlist;
        if (this !== $gameSystem || !playlist?.files?.length) {
            return;
        }

        if (playlist.id >= playlist.files.length) {
            if (!playlist.loop) {
                this.stopPlaylist();
                return;
            }

            playlist.id = 0;
            if (playlist.random) {
                shuffleArray(playlist.files);
            }
        }

        const fileName = playlist.files[playlist.id++];
        const bgm = {
            name: fileName,
            volume: playlist.volume,
            pitch: playlist.pitch,
            pan: playlist.pan
        };

        AudioManager.stopBgm();
        const buffer = AudioManager.createBuffer("bgm/", fileName);
        playlistBuffer = AudioManager._bgmBuffer = buffer;
        const play = buffer.play;
        // The engine resumes BGM with looping enabled after a music effect.
        buffer.play = function(_loop, offset) {
            return play.call(this, false, offset);
        };
        const onStop = () => {
            queueMicrotask(() => {
                if (this !== $gameSystem || this._playlist !== playlist || AudioManager._bgmBuffer !== buffer) {
                    return;
                }
                if (AudioManager._meBuffer || buffer.isPlaying()) {
                    buffer.addStopListener(onStop);
                } else {
                    this.launchPlaylistTrack();
                }
            });
        };
        buffer.addStopListener(onStop);
        AudioManager.updateBgmParameters(bgm);
        AudioManager.updateCurrentBgm(bgm, position);
        if (!AudioManager._meBuffer) {
            buffer.play(false, position);
        }
    };

    const savedPlaylistTracks = new WeakMap();
    const Origin_AudioManager_saveBgm = AudioManager.saveBgm;
    AudioManager.saveBgm = function() {
        const bgm = Origin_AudioManager_saveBgm.call(this);
        const playlist = $gameSystem?._playlist;
        if (playlist && playlistBuffer && this._bgmBuffer === playlistBuffer) {
            savedPlaylistTracks.set(bgm, { playlist, track: playlist.id - 1 });
        }
        return bgm;
    };

    const Origin_AudioManager_replayBgm = AudioManager.replayBgm;
    AudioManager.replayBgm = function(bgm) {
        const saved = savedPlaylistTracks.get(bgm);
        if (!saved || saved.playlist !== $gameSystem?._playlist || saved.playlist.id !== saved.track + 1 ||
            (this._bgmBuffer === playlistBuffer && this.isCurrentBgm(bgm))) {
            return Origin_AudioManager_replayBgm.call(this, bgm);
        }

        saved.playlist.id = saved.track;
        $gameSystem.launchPlaylistTrack(bgm.pos || 0);
        this.fadeInBgm(this._replayFadeTime);
    };

    const Origin_Scene_Map_stopAudioOnBattleStart = Scene_Map.prototype.stopAudioOnBattleStart;
    Scene_Map.prototype.stopAudioOnBattleStart = function() {
        Origin_Scene_Map_stopAudioOnBattleStart.call(this);
        // MZ keeps the buffer when battle BGM has the same name. The battle
        // needs its own looping buffer while the playlist keeps its place.
        if (playlistBuffer && AudioManager._bgmBuffer === playlistBuffer) {
            AudioManager.stopBgm();
        }
    };

//-----------------------------------------------------------------------------
// Modified code

    const Origin_Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === "phileasDirectoryPlaylist") {
            if (directoryPlaylistCommands.has(this)) return true;
            this._waitMode = "";
        }
        return Origin_Game_Interpreter_updateWaitMode.call(this);
    };

    function initModifiers(system) {
        system._bgmModifier ??= 1;
        system._targetBgmModifier ??= system._bgmModifier;
        system._bgmModifierStep ??= 0;
        system._bgsModifier ??= 1;
        system._targetBgsModifier ??= system._bgsModifier;
        system._bgsModifierStep ??= 0;
    }

    const Origin_Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() {
        Origin_Game_System_initialize.call(this);
        initModifiers(this);
    };

    const Origin_Scene_Title_playTitleMusic = Scene_Title.prototype.playTitleMusic;
    Scene_Title.prototype.playTitleMusic = function() {
        $gameSystem?.stopPlayingLoopingSe();
        $gameSystem?.stopPlaylist();
        Origin_Scene_Title_playTitleMusic.call(this);
    };

    const Origin_DataManager_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        $gameSystem?.stopPlayingLoopingSe();
        $gameSystem?.stopPlaylist();
        Origin_DataManager_setupNewGame.call(this);
    };

    const Origin_Game_System_onAfterLoad = Game_System.prototype.onAfterLoad;
    Game_System.prototype.onAfterLoad = function() {
        initModifiers(this);
        const savedSe = this._loopingSE;
        const savedBgm = this._bgmOnSave;
        const playlist = this._playlist;
        this.stopPlayingLoopingSe();
        Origin_Game_System_onAfterLoad.call(this);
        if (savedSe?.isPlaying) {
            this.playLoopingSe(savedSe.name, savedSe.volume, savedSe.pitch, savedSe.pan);
        }
        if (savedBgm?.name && playlist?.files?.[playlist.id - 1] === savedBgm.name) {
            delete playlist.timeout;
            playlist.id--;
            this.launchPlaylistTrack(savedBgm.pos || 0);
        } else if (playlist) {
            this._playlist = null;
        }
    };

    const Origin_Game_Screen_update = Game_Screen.prototype.update;
    Game_Screen.prototype.update = function() {
        Origin_Game_Screen_update.call(this);

        $gameSystem.update();
    };

}());
