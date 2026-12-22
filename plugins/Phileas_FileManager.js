//=============================================================================
// Phileas_FileManager.js
//=============================================================================
// [Update History]
// 2025.February.16 Ver1.0.0 First Release
// 2025.February.17 Ver1.0.1 Added read/write file methods
// 2025.March.01 Ver1.0.2 Fixed read/write json file methods
// 2025.April.23 Ver1.0.3 When writing a file, non-existent folders are created from its path
// 2025.June.09 Ver1.1.0 Switched web storage from localStorage to IndexedDB (Web)
// 2026.December.13 Ver1.1.1 Validate imported and numbered saves before replacing game data
// 2026.December.14 Ver1.1.2 Keep Global Data writes inside the numbered save queue
// 2026.December.14 Ver1.1.3 Capture numbered saves and their previews consistently with Global Data
// 2026.December.17 Ver1.1.4 Wait for the thumbnail write before completing a numbered save
// 2026.December.20 Ver1.1.5 Prepare numbered saves after reading their backups and expose when the browser file index is ready
// 2026.December.22 Ver1.1.6 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc 1.1.6 Cross-platform file manager
 * @author Phileas
 * 
 * @param updateStamp
 * @text Update files stamp at startup
 * @type boolean
 * @desc Disable this before deploying the game
 * @default true
 * 
 * 
 * @help
 * 
 * This is an auxiliary plugin that allows to work with files in any environment.
 * 
 * The plugin provides the following methods that can be used in other
 * plugins or scripts:
 * - Phileas_FileManager.fileExistsSync(path) - checks for a packaged or locally stored file using the current index
 * - Phileas_FileManager.getFilesInDirectory(path) - synchronously returns a list of files
 *   in the specified directory, including nested directories of any level
 * - Phileas_FileManager.readFile(path) - reads a locally stored or packaged file
 * - Phileas_FileManager.readJsonFile(path) - asynchronously returns the deserialized contents
 *   of the JSON file
 * - Phileas_FileManager.writeFile(path, data) - asynchronously saves the specified
 *   data to a file
 * - Phileas_FileManager.writeJsonFile(path, data) - serializes the specified data in JSON
 *   and asynchronously saves it to a file
 * - Phileas_FileManager.downloadFile(path) - downloads a file from the local storage.
 *   This method only works in a web environment and on mobile platforms.
 *   The method must be called after saving the file using Phileas_FileManager.writeFile
 *   or Phileas_FileManager.writeJsonFile
 * - Phileas_FileManager.importSaveFile() - imports a numbered MZ save
 *   such as file1.rmmzsave into the game's Load menu on the web or on Android.
 *   The imported file replaces the save in the matching slot. The Load menu
 *   shows slot 0 when autosave is enabled.
 * - Phileas_FileManager.copyLegacyWebFile(path) - copies one file from the old
 *   browser store into this game and returns a promise of whether it was copied.
 *   Check that the old file belongs to this game before copying it. If the new
 *   store already contains that path, the existing file is kept.
 * 
 * The path in all methods is the path to the file/directory relative to the root of the game.
 * 
 * Save import uses RPG Maker MZ storage. On Android, the WebView wrapper
 * must support the file picker. For custom native file writes, see the
 * optional Android interface:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/android/Phileas_FileManager_WebInterface.java
 * 
 * Contact the author of the plugin if you need other methods or commands of the plugin.
 *
 * In web and mobile builds, data/FilesStamp.json lists packaged resources.
 * Generate it by running the desktop game or playtest with updateStamp enabled.
 * Disable updateStamp before deployment. Files created by this plugin are
 * stored per game directory in the browser.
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

/*:ru
 * @target MZ
 * @plugindesc 1.1.6 Кроссплатформенный менеджер файлов
 * @author Phileas
 * 
 * @param updateStamp
 * @text Обновить штамп файлов при запуске
 * @type boolean
 * @desc Отключите перед деплоем игры
 * @default true
 * 
 * 
 * @help
 * 
 * Это вспомогательный плагин, который позволяет работать с файлами в любой среде.
 * 
 * Плагин предоставляет следующие методы, которые можно использовать в других
 * плагинах или в скриптах:
 * - Phileas_FileManager.fileExistsSync(path) - синхронно проверяет наличие файла
 * - Phileas_FileManager.getFilesInDirectory(path) - синхронно возвращает список файлов
 *   в указанной директории, включая вложенные директории любого уровня
 * - Phileas_FileManager.readFile(path) - асинхронно возвращает содержимое файла
 * - Phileas_FileManager.readJsonFile(path) - асинхронно возвращает десериализованное
 *   содержимое JSON-файла
 * - Phileas_FileManager.writeFile(path, data) - асинхронно сохраняет указанные
 *   данные в файл
 * - Phileas_FileManager.writeJsonFile(path, data) - сериализует указанные данные
 *   в JSON и асинхронно сохраняет их в файл
 * - Phileas_FileManager.downloadFile(path) - скачивает файл из локального хранилища.
 *   Этот метод работает только в веб-среде и на мобильных платформах. Метод нужно
 *   вызывать после сохранения файла с помощью Phileas_FileManager.writeFile
 *   или Phileas_FileManager.writeJsonFile
 * - Phileas_FileManager.importSaveFile() - импортирует сохранение MZ
 *   (например, file1.rmmzsave) в меню загрузки в браузере или на Android.
 *   Импорт заменяет сохранение в одноимённом слоте. Слот 0 отображается
 *   в меню загрузки при включённом автосохранении.
 * - Phileas_FileManager.copyLegacyWebFile(path) - копирует один файл из
 *   прежнего браузерного хранилища и возвращает промис с результатом копирования.
 *   Перед копированием убедитесь, что файл принадлежит этой игре. Если по
 *   указанному пути уже есть файл в новом хранилище, он сохранится.
 * 
 * path во всех методах - это путь к файлу/директории относительно корня игры.
 * 
 * Импорт использует хранилище RPG Maker MZ. На Android оболочка WebView должна
 * поддерживать выбор файла. Для записи файлов через нативный код можно
 * использовать отдельный интерфейс Android:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/android/Phileas_FileManager_WebInterface.java
 * 
 * Обратитесь к автору плагина, если вам нужны другие методы или команды плагина.
 * 
 * Для браузерных и мобильных сборок data/FilesStamp.json содержит список ресурсов.
 * Чтобы создать его, запустите игру или тест на компьютере с включённым updateStamp.
 * Перед публикацией отключите updateStamp. Файлы, записанные плагином в браузере,
 * хранятся отдельно для каждого каталога игры.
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

"use strict";


function Phileas_FileManager() {
    throw new Error("This is a static class");
}

Phileas_FileManager._stampFile = "data/FilesStamp.json";
Phileas_FileManager._cache = {};
Phileas_FileManager._storedPaths = new Set();
Phileas_FileManager._databaseName = "PhileasFiles:" + (globalThis.location?.pathname || "/").replace(/[^/]*$/, "");

Phileas_FileManager._parameters = PluginManager.parameters("Phileas_FileManager");
Phileas_FileManager._updateRequired = Phileas_FileManager._parameters["updateStamp"] === "true";

Phileas_FileManager._openDb = function() {
    if (this._db) {
        return Promise.resolve(this._db);
    }
    
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(this._databaseName, 1);
        req.onupgradeneeded = e => {
            e.target.result.createObjectStore("files");
        };
        req.onsuccess = e => {
            this._db = e.target.result;
            resolve(this._db);
        };
        req.onerror = e => reject(e.target.error);
        req.onblocked = () => reject(new Error("The project file store is blocked."));
    });
};

Phileas_FileManager.writeFileWeb = function(path, data) {
    return this._openDb().then(db => new Promise((res, rej) => {
        const tx = db.transaction("files", "readwrite");
        tx.objectStore("files").put(data, path);
        tx.oncomplete = () => {
            this._storedPaths.add(path);
            console.log(`Saved file to IndexedDB: ${path}`);
            res();
        };
        tx.onerror = e => rej(e.target.error);
    }));
};

Phileas_FileManager._readIndexedFile = function(db, path) {
    return new Promise((res, rej) => {
        const tx = db.transaction("files", "readonly");
        const req = tx.objectStore("files").get(path);
        req.onsuccess = () => {
            if (req.result != null) {
                res(req.result);
            } else {
                const error = new Error("No entry for " + path);
                error.code = "ENOENT";
                rej(error);
            }
        };
        req.onerror = e => rej(e.target.error);
    });
};

Phileas_FileManager.readFileWeb = async function(path) {
    return this._readIndexedFile(await this._openDb(), path);
};

Phileas_FileManager.copyLegacyWebFile = async function(path) {
    if (Utils.isNwjs() || typeof indexedDB === "undefined") return false;

    const legacy = await new Promise((resolve, reject) => {
        const request = indexedDB.open("RMMZ-Screenshots");
        let missing = false;
        request.onupgradeneeded = () => {
            missing = true;
            request.transaction.abort();
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => missing ? resolve(null) : reject(request.error);
    });
    if (!legacy) return false;

    let data;
    try {
        data = await this._readIndexedFile(legacy, path);
    } catch (error) {
        if (error.code === "ENOENT") return false;
        throw error;
    } finally {
        legacy.close();
    }

    const db = await this._openDb();
    return new Promise((resolve, reject) => {
        const tx = db.transaction("files", "readwrite");
        const files = tx.objectStore("files");
        const key = files.getKey(path);
        let copied = false;
        key.onsuccess = () => {
            if (key.result === undefined) {
                files.put(data, path);
                copied = true;
            }
        };
        tx.oncomplete = () => {
            if (copied) this._storedPaths.add(path);
            resolve(copied);
        };
        tx.onabort = () => reject(tx.error);
    });
};

Phileas_FileManager.removeFileWeb = function(path) {
    return this._openDb().then(db => new Promise((res, rej) => {
        const tx = db.transaction("files", "readwrite");
        tx.objectStore("files").delete(path);
        tx.oncomplete = () => {
            this._storedPaths.delete(path);
            res();
        };
        tx.onerror = e => rej(e.target.error);
    }));
};
// -----------------------------------------------

Phileas_FileManager.scanFileSystem = async function() {
    if (!Utils.isNwjs() || !Phileas_FileManager._updateRequired) {
        return;
    }

    const fs = require("fs");
    const path = require("path");
    const projectPath = path.dirname(process.mainModule.filename);
    const stampFile = path.join(projectPath, Phileas_FileManager._stampFile);

    function scanDir(dir) {
        let result = {};
        fs.readdirSync(dir).forEach(file => {
            const fullPath = path.join(dir, file);
            if (fs.statSync(fullPath).isDirectory()) {
                result[file] = scanDir(fullPath);
            } else {
                result[file] = true;
            }
        });

        return result;
    }

    const fileTree = scanDir(projectPath);
    fs.writeFileSync(stampFile, JSON.stringify(fileTree, null, 2));
    console.log("Phileas_FileManager: file scanning completed");
};

Phileas_FileManager.loadCache = async function() {
    if (Utils.isNwjs()) {
        return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch(Phileas_FileManager._stampFile, { signal: controller.signal });

        if (!response.ok) {
            throw new Error(`${Phileas_FileManager._stampFile} not found`);
        }
 
        Object.assign(Phileas_FileManager._cache, await response.json());
        console.log("Phileas_FileManager: cache loaded");
    } catch (error) {
        console.error("Phileas_FileManager: cache loading failed", error);
    } finally {
        clearTimeout(timeout);
    }
};

Phileas_FileManager.fileExistsSync = function(path) {
    if (Utils.isNwjs()) {
        const fs = require("fs");
        const pathModule = require("path");
        return fs.existsSync(pathModule.join(pathModule.dirname(process.mainModule.filename), path));
    }

    if (this._storedPaths.has(path)) return true;
    const parts = path.split("/").filter(Boolean);
    let current = Phileas_FileManager._cache;
    for (const part of parts) {
        if (!current || !Object.prototype.hasOwnProperty.call(current, part)) {
            return false;
        }
 
        current = current[part];
    }
 
    return true;
};

Phileas_FileManager.getFilesInDirectoryNwJs = function(path) {
    const fs = require("fs");
    const pathModule = require("path");
    const projectPath = pathModule.dirname(process.mainModule.filename);
    const fullPath = pathModule.join(projectPath, path);
 
    function scanDir(dir) {
        let files = [];
        fs.readdirSync(dir).forEach(file => {
            const filePath = pathModule.join(dir, file);
            if (fs.statSync(filePath).isDirectory()) {
                files = files.concat(scanDir(filePath).map(subFile => file + "/" + subFile));
            } else {
                files.push(file);
            }
        });
        return files;
    }
 
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isDirectory()) {
        console.warn("Path not found:", path);
        return [];
    }
 
    return scanDir(fullPath);
};

Phileas_FileManager.getFilesInDirectoryWeb = function(path) {
    const parts = path.split("/").filter(Boolean);
    let current = Phileas_FileManager._cache;
    for (const part of parts) {
        current = current && Object.prototype.hasOwnProperty.call(current, part) ? current[part] : undefined;
    }
 
    function collectFiles(node, prefix = "") {
        let files = [];
        for (const [key, value] of Object.entries(node || {})) {
            if (value && typeof value === "object") {
                files = files.concat(collectFiles(value, prefix + key + "/"));
            } else {
                files.push(prefix + key);
            }
        }

        return files;
    }
 
    const prefix = parts.length ? parts.join("/") + "/" : "";
    const files = new Set(collectFiles(current));
    for (const stored of this._storedPaths) {
        if (stored.startsWith(prefix)) files.add(stored.slice(prefix.length));
    }
    return [...files];
};

Phileas_FileManager.getFilesInDirectory = function(path) {
    return Utils.isNwjs()
        ? Phileas_FileManager.getFilesInDirectoryNwJs(path)
        : Phileas_FileManager.getFilesInDirectoryWeb(path);
};

Phileas_FileManager.readFileNwJs = async function(path) {
    const fs = require("fs");
    const pathModule = require("path");
    const fullPath = pathModule.join(pathModule.dirname(process.mainModule.filename), path);
    return fs.readFileSync(fullPath, "utf8");
};

Phileas_FileManager.readFile = async function(path) {
    if (Utils.isNwjs()) return this.readFileNwJs(path);
    if (typeof indexedDB !== "undefined") {
        try {
            return await this.readFileWeb(path);
        } catch (error) {
            if (error.code !== "ENOENT" && !this.fileExistsSync(path)) throw error;
        }
    }
    const response = await fetch(path);
    if (!response.ok) throw new Error("Could not read " + path + ": " + response.status);
    return response.text();
};

Phileas_FileManager.readJsonFile = async function(path) {
    const data = await Phileas_FileManager.readFile(path);
    return data ? JSON.parse(data) : null;
};

Phileas_FileManager.writeFileNwJs = function(path, data) {
    const fs = require("fs");
    const pathModule = require("path");
    const fullPath = pathModule.join(pathModule.dirname(process.mainModule.filename), path);
    const dirPath = pathModule.dirname(fullPath);
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(fullPath, data);
    console.log(`Saved file: ${path}`);
};

Phileas_FileManager.writeFile = async function(path, data) {
    if (Utils.isNwjs()) {
        Phileas_FileManager.writeFileNwJs(path, data);
    } else {
        await Phileas_FileManager.writeFileWeb(path, data);
    }
};

Phileas_FileManager.writeJsonFile = async function(path, data) {
    await Phileas_FileManager.writeFile(path, JSON.stringify(data));
};

Phileas_FileManager.removeFile = async function(path) {
    if (!Utils.isNwjs()) return this.removeFileWeb(path);
    const fs = require("fs");
    const pathModule = require("path");
    const fullPath = pathModule.join(pathModule.dirname(process.mainModule.filename), path);
    try {
        fs.unlinkSync(fullPath);
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }
};

Phileas_FileManager.downloadFile = async function(path) {
    if (Utils.isNwjs()) {
        console.warn("Phileas_FileManager.downloadFile is only for web builds");
        return;
    }
    try {
        const data = await Phileas_FileManager.readFileWeb(path);
        const blob = new Blob([data], { type: "application/json" });
        const fileName = path.split("/").pop();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log(`📂 File downloaded: ${fileName}`);
    } catch (e) {
        console.error(`Download failed for ${path}`, e);
    }
};

Phileas_FileManager._saveImportQueue = Promise.resolve();
Phileas_FileManager._saveQueue = Promise.resolve();

Phileas_FileManager.queueSaveOperation = function(operation) {
    const pending = this._saveQueue.then(operation);
    this._saveQueue = pending.catch(() => {});
    return pending;
};

DataManager.phileasWriteNumberedSlot = async function(savefileId, write, prepare) {
    const globalInfo = this._globalInfo;
    if (!Array.isArray(globalInfo)) {
        throw new Error("Wait for the game to finish starting before writing a save.");
    }

    const saveName = this.makeSavename(savefileId);
    const previousInfo = globalInfo.slice();
    const previousZip = StorageManager.isLocalMode() && !StorageManager.localFileExists(saveName)
        ? null
        : await StorageManager.loadZip(saveName);
    prepare?.();
    try {
        return await write(saveName, globalInfo);
    } catch (error) {
        if (Object.prototype.hasOwnProperty.call(previousInfo, savefileId)) {
            globalInfo[savefileId] = previousInfo[savefileId];
        } else {
            delete globalInfo[savefileId];
        }
        globalInfo.length = previousInfo.length;

        const restoreSave = () => previousZip == null
            ? StorageManager.remove(saveName)
            : StorageManager.saveZip(saveName, previousZip);
        for (const restore of [restoreSave, () => StorageManager.saveObject("global", previousInfo)]) {
            try {
                await restore();
            } catch (restoreError) {
                console.error("Could not roll back the save:", restoreError);
            }
        }
        throw error;
    }
};

// The stock save method does not await its separate catalog write.
if (DataManager.phileasCatalogWrite === undefined) {
    DataManager.phileasCatalogWrite = null;
    const saveObject = StorageManager.saveObject;
    StorageManager.saveObject = function(name, object) {
        const pending = saveObject.call(this, name, object);
        if (name === "global") {
            DataManager.phileasCatalogWrite = pending;
            pending.catch(error => console.error("Could not write the save catalog:", error));
        }
        return pending;
    };
}

Phileas_FileManager.handlesGlobalDataSave = true;
Phileas_FileManager.supportsSavePreparation = true;
const Phileas_FileManager_saveGame = DataManager.saveGame;
DataManager.saveGame = function(savefileId, beforeSave) {
    const system = $gameSystem;
    return Phileas_FileManager.queueSaveOperation(async () => {
        if (system !== $gameSystem) throw new Error("The active game changed before the slot could be saved.");
        let preview;
        const prepare = () => {
            if (system !== $gameSystem) throw new Error("The active game changed before the slot could be saved.");
            beforeSave?.();
            try {
                preview = this.phileasPrepareSavePreview?.(savefileId, this.savefileInfo(savefileId));
            } catch (error) {
                console.warn("Could not capture the save preview:", error);
            }
        };

        const globals = globalThis.GlobalDataManager;
        let result;
        if (globals?.saveSlot) {
            prepare();
            result = await globals.saveSlot(this.makeSavename(savefileId), savefileId);
        } else {
            if (globals?.saveBeforeSlot) await globals.saveBeforeSlot(system);
            result = await this.phileasWriteNumberedSlot(savefileId, async () => {
                DataManager.phileasCatalogWrite = null;
                const saved = await Phileas_FileManager_saveGame.call(this, savefileId);
                await DataManager.phileasCatalogWrite;
                return saved;
            }, prepare);
        }
        if (preview) {
            try {
                await preview(this.savefileInfo(savefileId));
            } catch (error) {
                console.warn("Could not store the save preview:", error);
            }
        }
        return result;
    });
};

DataManager.phileasValidateSaveContents ??= function(contents) {
    const types = {
        system: Game_System, screen: Game_Screen, timer: Game_Timer, switches: Game_Switches,
        variables: Game_Variables, selfSwitches: Game_SelfSwitches, actors: Game_Actors,
        party: Game_Party, map: Game_Map, player: Game_Player
    };
    if (!Object.entries(types).every(([key, type]) => contents?.[key] instanceof type)) {
        throw new Error("The file does not contain a complete RPG Maker MZ save.");
    }

    const { actors, party, map, player, screen, switches, variables, selfSwitches } = contents;
    if (!Array.isArray(actors._data) || !actors._data.every(actor => actor == null || actor instanceof Game_Actor) ||
        !Array.isArray(party._actors) || !Array.isArray(map._events) ||
        !map._events.every(event => event == null || event instanceof Game_Event) ||
        !Array.isArray(map._commonEvents) || !Array.isArray(map._vehicles) ||
        !(map._interpreter instanceof Game_Interpreter) ||
        !(player._followers instanceof Game_Followers) || !Array.isArray(player._followers._data) ||
        !Array.isArray(screen._pictures) || !Array.isArray(switches._data) || !Array.isArray(variables._data) ||
        !selfSwitches._data || typeof selfSwitches._data !== "object") {
        throw new Error("The file does not contain a complete RPG Maker MZ save.");
    }

    if (Array.isArray($dataMapInfos)) {
        const currentMapId = map.mapId();
        const transferMapId = player.isTransferring() ? player.newMapId() : null;
        if ((currentMapId !== 0 || transferMapId === null) && !$dataMapInfos[currentMapId] ||
            transferMapId !== null && !$dataMapInfos[transferMapId]) {
            throw new Error("The save refers to a map that does not exist in this game.");
        }
    }
};

DataManager.phileasRestoreSaveContents ??= function(contents) {
    this.phileasValidateSaveContents(contents);
    const previous = this.makeSaveContents();
    const temporaryObjects = [$gameTemp, $gameMessage, $gameTroop];
    try {
        this.createGameObjects();
        this.extractSaveContents(contents);
        this.correctDataErrors();
    } catch (error) {
        [$gameTemp, $gameMessage, $gameTroop] = temporaryObjects;
        // Keep the live objects even if another plugin's extract hook throws.
        ({
            system: $gameSystem, screen: $gameScreen, timer: $gameTimer, switches: $gameSwitches,
            variables: $gameVariables, selfSwitches: $gameSelfSwitches, actors: $gameActors,
            party: $gameParty, map: $gameMap, player: $gamePlayer
        } = previous);
        try {
            this.extractSaveContents(previous);
        } catch (restoreError) {
            console.error("Could not restore all plugin state after a failed load:", restoreError);
        }
        throw error;
    }
};

DataManager.loadGame = function(savefileId) {
    return Phileas_FileManager.queueSaveOperation(async () => {
        const contents = await StorageManager.loadObject(this.makeSavename(savefileId));
        this.phileasRestoreSaveContents(contents);
        return 0;
    });
};

Phileas_FileManager._importNumberedSave = async function(file) {
    const match = /^file(0|[1-9]\d*)\.rmmzsave$/i.exec(file.name);
    if (!match || Number(match[1]) >= DataManager.maxSavefiles()) {
        throw new Error("Select an MZ save file for a slot that exists in this game.");
    }

    const slot = Number(match[1]);
    const zip = await file.text();
    const contents = JsonEx.parse(await StorageManager.zipToJson(zip));
    DataManager.phileasValidateSaveContents(contents);

    const actors = contents.party._actors
        .slice(0, $gameParty?.maxBattleMembers() ?? 4)
        .map(id => contents.actors._data[id])
        .filter(actor => actor && !actor._hidden);
    const seconds = Math.floor((Number(contents.system._framesOnSave) || 0) / 60);
    const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
    const info = {
        title: $dataSystem.gameTitle,
        characters: actors.map(actor => [actor._characterName, actor._characterIndex]),
        faces: actors.map(actor => [actor._faceName, actor._faceIndex]),
        playtime: time.map(value => String(value).padStart(2, "0")).join(":"),
        timestamp: Date.now(),
        phileasScreenshotVersion: 3
    };

    return this.queueSaveOperation(() => DataManager.phileasWriteNumberedSlot(slot, async (saveName, globalInfo) => {
        const updatedGlobalInfo = globalInfo.slice();
        updatedGlobalInfo[slot] = info;
        await StorageManager.saveZip(saveName, zip);
        await StorageManager.saveObject("global", updatedGlobalInfo);
        globalInfo[slot] = info;
        console.log("Save file imported:", file.name);
    }));
};

Phileas_FileManager.importSaveFile = function() {
    if (Utils.isNwjs()) {
        console.warn("Phileas_FileManager.importSaveFile is only for web builds");
        return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".rmmzsave";
    input.onchange = event => {
        const file = event.target.files[0];
        if (file) {
            Phileas_FileManager._saveImportQueue = Phileas_FileManager._saveImportQueue
                .then(() => Phileas_FileManager._importNumberedSave(file))
                .catch(error => console.error("Save import failed:", error));
        }
    };

    input.click();
};

Phileas_FileManager.importSaveFileWeb = Phileas_FileManager.importSaveFile;
Phileas_FileManager.importSaveFileAndroid = Phileas_FileManager.importSaveFile;

Phileas_FileManager.scanFileSystem().catch(error => console.error("Could not generate the project file stamp:", error));
const Phileas_FileManager_cacheReady = [Phileas_FileManager.loadCache()];
if (!Utils.isNwjs() && typeof indexedDB !== "undefined") {
    Phileas_FileManager_cacheReady.push(Phileas_FileManager._openDb().then(db => new Promise((resolve, reject) => {
        const req = db.transaction("files", "readonly").objectStore("files").getAllKeys();
        req.onsuccess = () => {
            for (const path of req.result) Phileas_FileManager._storedPaths.add(path);
            resolve();
        };
        req.onerror = () => reject(req.error);
    })).catch(error => console.warn("Could not index saved project files:", error)));
}
Phileas_FileManager.cacheReady = Promise.all(Phileas_FileManager_cacheReady).then(results => {
    Phileas_FileManager.cacheLoaded = true;
    return results;
});
