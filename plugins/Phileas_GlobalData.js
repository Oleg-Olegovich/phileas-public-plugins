//=============================================================================
// Phileas_GlobalData.js
//=============================================================================
// [Update History]
// 2026.February.14 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Serialize global writes and load global values before applying them
// 2026.December.14 Ver1.0.2 Await global writes in events and preserve the active game when a write fails
// 2026.December.14 Ver1.0.3 Capture global and slot data together, roll back failed writes, and isolate cached values
// 2026.December.17 Ver1.0.4 Recover the previous globals, slot, and catalog after an interrupted save
// 2026.December.22 Ver1.0.5 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.5 Save switches, variables, and other data to a global file
 * @author Phileas
 * 
 *
 * @param globalSwitches
 * @text Global Switches
 * @type switch[]
 * @default []
 * @desc Switches listed here will permanently become global, and will be saved in Global Data
 *
 * @param globalVariables
 * @text Global Variables
 * @type variable[]
 * @default []
 * @desc Variables listed here will permanently become global, and will be saved in Global Data
 * 
 *
 * @command saveData
 * @text Save Data
 * @desc Saves global data without saving the rest of the game
 * 
 *
 * @command addSwitchData
 * @text Add Switch Data
 * @desc Stores a piece of data
 *
 * @arg key
 * @text Key
 * @desc The string required to access the data later
 *
 * @arg switch
 * @text Switch
 * @type switch
 * @default 1
 * @desc The switch to store under this key
 * 
 *
 * @command addVariableData
 * @text Add Variable Data
 * @desc Stores a piece of data
 *
 * @arg key
 * @text Key
 * @desc The string required to access the data later
 *
 * @arg variable
 * @text Variable
 * @type variable
 * @default 1
 * @desc The variable to store under this key
 * 
 *
 * @command addTextData
 * @text Add Text Data
 * @desc Stores a piece of data
 *
 * @arg key
 * @text Key
 * @desc The string required to access the data later
 *
 * @arg text
 * @text Text
 * @desc The text to store under this key
 * 
 *
 * @command addNumberData
 * @text Add Number Data
 * @desc Stores a piece of data
 *
 * @arg key
 * @text Key
 * @desc The string required to access the data later
 *
 * @arg number
 * @text Number
 * @type number
 * @default 0
 * @min -9999999
 * @desc The number to store under this key
 * 
 *
 * @command getSwitchDataByKey
 * @text Get Switch Data By Key
 * @desc Retrieves a piece of data and stores it in a switch
 *
 * @arg key
 * @text Key
 * @desc The string set when stored to access the data
 *
 * @arg switch
 * @text Switch
 * @type switch
 * @desc The switch to store the data in
 * 
 *
 * @command getDataByKey
 * @text Get Data By Key
 * @desc Retrieves a piece of data and stores it in a variable
 *
 * @arg key
 * @text Key
 * @desc The string set when stored to access the data
 *
 * @arg variable
 * @type variable
 * @desc The variable to store the data in
 * 
 *
 * @command clearDataByKey
 * @text Clear Data By Key
 * @desc Removes a piece of data by key
 *
 * @arg key
 * @text Key
 * @desc The string set when stored to access the data
 * 
 *
 * @command clearAllData
 * @text Clear All Data
 * @desc Removes all data, that was added by keys via commands
 *
 * 
 * @help
 * 
 * This plugin allows you to save global data that will be available
 * across all local game sessions.
 * You can store the values of switches and variables specified
 * in the plugin parameters globally, and you can also add arbitrary data
 * (switches, variables, text, numbers) to the plugin storage via plugin commands or scripts.
 * 
 * Global data can be saved independently from regular save data.
 *
 * This plugin was created as an alternative to CGMZ_GlobalData
 * due to several issues in CGMZ, specifically:
 * 1) Save files become outdated when you change the list of global
 *    switches or variables in the plugin parameters.
 * 2) CGMZ_GlobalData required the CGMZ_Core plugin, which conflicted
 *    with some of my plugins, including Phileas' Skipping Messages.
 * 3) The save command in CGMZ_GlobalData starts an asynchronous process
 *    and does not wait for it to finish. There is no guarantee that
 *    the global file will be saved before the game process ends.
 *    This is especially critical in browser builds, where saving
 *    is performed to local web storage (localforage).
 * 
 * This plugin works independently and queues writes to its global file.
 *
 * It saves global data on game exit or restart, on standard saves and loads,
 * and when saving or loading during play with Phileas' Quick Save or Save Manager.
 * A failed global write aborts the save or load operation.
 * If a slot save is interrupted, the next startup restores the previous save.
 * 
 * However, I cannot guarantee that data will be saved
 * if the game process is terminated abruptly via Task Manager
 * or if the browser tab with the game is closed.
 *
 * You can use the plugin commands or scripts listed below:
 *
 * Command:
 *     Save Data
 *     The event waits for the write to finish.
 * Script:
 *     GlobalDataManager.saveData();
 * 
 * Command:
 *     Add Switch Data
 * Script:
 *     GlobalDataManager.addSwitchData(key, switchId);
 * Script Arguments: 
 *     key - The string required to access the data later
 *     switchId - The switch to store under this key
 * 
 * Command:
 *     Add Variable Data
 * Script:
 *     GlobalDataManager.addVariableData(key, variableId);
 * Script Arguments: 
 *     key - The string required to access the data later
 *     variableId - The variable to store under this key
 * 
 * Command:
 *     Add Text Data
 * Script:
 *     GlobalDataManager.addTextData(key, text);
 * Script Arguments: 
 *     key - The string required to access the data later
 *     text - The text to store under this key
 * 
 * Command:
 *     Add Number Data
 * Script:
 *     GlobalDataManager.addNumberData(key, number);
 * Script Arguments: 
 *     key - The string required to access the data later
 *     number - The number to store under this key
 * 
 * Command:
 *     Get Switch Data By Key
 * Script:
 *     GlobalDataManager.getSwitchDataByKey(key, switchId);
 * Script Arguments: 
 *     key - The string set when stored to access the data
 *     switchId - The switch to store the data in
 * 
 * Command:
 *     Get Data By Key
 * Script:
 *     GlobalDataManager.getDataByKey(key, variableId);
 * Script Arguments: 
 *     key - The string set when stored to access the data
 *     variableId - The variable to store the data in
 * 
 * Command:
 *     Clear Data By Key
 * Script:
 *     GlobalDataManager.clearDataByKey(key);
 * Script Arguments: 
 *     key - The string set when stored to access the data
 * 
 * Command:
 *     Clear All Data
 * Script:
 *     GlobalDataManager.clearAllData();
 * 
 *-----------------------------------------------------------------------------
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
 * @plugindesc v1.0.5 Сохраняйте переключатели, переменные и другие данные в глобальный файл
 * @author Phileas
 * 
 *
 * @param globalSwitches
 * @text Глобальные переключатели
 * @type switch[]
 * @default []
 * @desc Перечисленные здесь переключатели навсегда станут глобальными и будут сохранены в глобальных данных
 *
 * @param globalVariables
 * @text Глобальные переменные
 * @type variable[]
 * @default []
 * @desc Перечисленные здесь переменные навсегда станут глобальными и будут сохранены в глобальных данных
 * 
 *
 * @command saveData
 * @text Сохранить данные
 * @desc Сохраняет глобальные данные без сохранения остальной части игры
 * 
 *
 * @command addSwitchData
 * @text Добавить данные переключателя
 * @desc Хранит часть данных
 *
 * @arg key
 * @text Ключ
 * @desc Строка, необходимая для последующего доступа к данным
 *
 * @arg switch
 * @text Переключатель
 * @type switch
 * @default 1
 * @desc Переключатель, который будет сохранён под указанным ключом
 * 
 *
 * @command addVariableData
 * @text Добавить данные переменной
 * @desc Хранит часть данных
 *
 * @arg key
 * @text Ключ
 * @desc Строка, необходимая для последующего доступа к данным
 *
 * @arg variable
 * @text Переменная
 * @type variable
 * @default 1
 * @desc Переменная, которая будет сохранена под указанным ключом
 * 
 *
 * @command addTextData
 * @text Добавить текстовые данные
 * @desc Хранит часть данных
 *
 * @arg key
 * @text Ключ
 * @desc Строка, необходимая для последующего доступа к данным
 *
 * @arg text
 * @text Текст
 * @desc Текст, который будет сохранён под указанным ключом
 * 
 *
 * @command addNumberData
 * @text Добавить числовые данные
 * @desc Хранит часть данных
 *
 * @arg key
 * @text Ключ
 * @desc Строка, необходимая для последующего доступа к данным
 *
 * @arg number
 * @text Число
 * @type number
 * @default 0
 * @min -9999999
 * @desc Число, которое будет сохранено под указанным ключом
 * 
 *
 * @command getSwitchDataByKey
 * @text Получить данные переключателя по ключу
 * @desc Извлекает фрагмент данных и сохраняет его в переключателе
 *
 * @arg key
 * @text Ключ
 * @desc Строка, заданная при сохранении данных
 *
 * @arg switch
 * @text Переключатель
 * @type switch
 * @desc Переключатель, в который сохранятся данные
 * 
 *
 * @command getDataByKey
 * @text Получить данные по ключу
 * @desc Извлекает фрагмент данных и сохраняет его в переменной
 *
 * @arg key
 * @text Ключ
 * @desc Строка, заданная при сохранении данных
 *
 * @arg variable
 * @type variable
 * @desc Переменная, в которую сохранятся данные
 * 
 *
 * @command clearDataByKey
 * @text Удалить данные по ключу
 * @desc Удаляет часть данных по ключу
 *
 * @arg key
 * @text Ключ
 * @desc Строка, заданная при сохранении данных
 * 
 *
 * @command clearAllData
 * @text Удалить все данные
 * @desc Удаляет все данные, которые были добавлены по ключам через команды
 * 
 * 
 * @help
 * 
 * Этот плагин позволяет вам сохранять глобальные данные,
 * которые будут доступны во всех локальных игровых сессиях.
 * Вы можете глобально сохранять значения переменных и переключателей,
 * указанных в параметрах плагина, а также добавлять произвольные данные
 * (переключатели, переменные, тексты, числа) в хранилище плагина с помощью
 * команд плагина или скриптов.
 * 
 * Сохранение глобальных данных можно выполнять отдельно
 * от сохранения обычных игровых данных.
 * 
 * Этот плагин был разработан как аналог плагина CGMZ_GlobalData
 * из-за ряда проблем в CGMZ, а именно:
 * 1) Сохранения становятся неактуальными при изменении списка
 *    глобальных переключателей или переменных в параметрах плагина.
 * 2) CGMZ_GlobalData требовал включения плагина CGMZ_Core, который
 *    конфликтовал с рядом моих плагинов, включая Phileas' Skipping Messages.
 * 3) Команда сохранения данных в CGMZ_GlobalData запускает асинхронный процесс
 *    и не ждёт его завершения. Нет гарантии, что глобальный файл сохранится до
 *    завершения процесса игры. Это особенно критично при запуске в браузере,
 *    так как сохранение происходит в локальное веб-хранилище (localforage).
 * 
 * Плагин работает автономно и последовательно записывает глобальные данные.
 * 
 * Плагин сохраняет данные при выходе из игры и перезапуске, при штатном
 * сохранении и загрузке, а также при сохранении и загрузке во время игры
 * через Phileas' Quick Save и Save Manager.
 * Ошибка записи глобальных данных прерывает сохранение или загрузку.
 * После прерывания записи слота следующий запуск восстановит состояние,
 * которое было до начала сохранения.
 * Однако я не могу гарантировать сохранение данных при внезапном завершении
 * процесса игры через диспетчер задач или при закрытии вкладки браузера с игрой.
 * 
 * Вы можете использовать команды плагина или скрипты, список ниже:
 * 
 * Команда:
 *     Сохранить данные
 *     Событие ждёт завершения записи.
 * Скрипт:
 *     GlobalDataManager.saveData();
 * 
 * Команда:
 *     Добавить данные переключателя
 * Скрипт:
 *     GlobalDataManager.addSwitchData(key, switchId);
 * Аргументы скрипта: 
 *     key - Строка, необходимая для последующего доступа к данным
 *     switchId - Переключатель, который будет сохранён под указанным ключом
 * 
 * Команда:
 *     Добавить данные переменной
 * Скрипт:
 *     GlobalDataManager.addVariableData(key, variableId);
 * Аргументы скрипта: 
 *     key - Строка, необходимая для последующего доступа к данным
 *     variableId - Переменная, которая будет сохранена под указанным ключом
 * 
 * Команда:
 *     Добавить текстовые данные
 * Скрипт:
 *     GlobalDataManager.addTextData(key, text);
 * Аргументы скрипта: 
 *     key - Строка, необходимая для последующего доступа к данным
 *     text - Текст, который будет сохранён под указанным ключом
 * 
 * Команда:
 *     Добавить числовые данные
 * Скрипт:
 *     GlobalDataManager.addNumberData(key, number);
 * Аргументы скрипта: 
 *     key - Строка, необходимая для последующего доступа к данным
 *     number - Число, которое будет сохранено под указанным ключом
 * 
 * Команда:
 *     Получить данные переключателя по ключу
 * Скрипт:
 *     GlobalDataManager.getSwitchDataByKey(key, switchId);
 * Аргументы скрипта: 
 *     key - Строка, заданная при сохранении данных
 *     switchId - Переключатель, в который сохранятся данные
 * 
 * Команда:
 *     Получить данные по ключу
 * Скрипт:
 *     GlobalDataManager.getDataByKey(key, variableId);
 * Аргументы скрипта: 
 *     key - Строка, заданная при сохранении данных
 *     variableId - Переменная, в которую сохранятся данные
 * 
 * Команда:
 *     Удалить данные по ключу
 * Скрипт:
 *     GlobalDataManager.clearDataByKey(key);
 * Аргументы скрипта: 
 *     key - Строка, заданная при сохранении данных
 * 
 * Команда:
 *     Удалить все данные
 * Скрипт:
 *     GlobalDataManager.clearAllData();
 * 
 *-----------------------------------------------------------------------------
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

 //-----------------------------------------------------------------------------
// API

function GlobalDataManager() {
    throw new Error("This is a static class");
}

GlobalDataManager.saveData = async function() {
    if (!$gameSwitches || !$gameVariables) return this.loadData();
    const content = this.makeGlobalSaveContent();
    return this.queueWrite(async () => {
        const result = await StorageManager.saveObject(this._globalSaveFileName, content);
        this.rememberWrittenContent(content);
        return result;
    });
};

GlobalDataManager.withSaveLock = function(operation) {
    if (!StorageManager.isLocalMode() && navigator.locks) {
        return navigator.locks.request(StorageManager.forageKey(this._transactionName), operation);
    }
    return operation();
};

GlobalDataManager.queueWrite = function(operation) {
    const pending = this._saveQueue.catch(() => {}).then(() => this.withSaveLock(async () => {
        await this.recoverSaveTransaction();
        return operation();
    }));
    this._saveQueue = pending;
    pending.catch(error => console.warn("Phileas Global Data could not save:", error));
    return pending;
};

GlobalDataManager.rememberWrittenContent = function(content) {
    this._cachedContent = content;
    this._loaded = true;
};

GlobalDataManager.checkActiveSystem = function(system) {
    if (system !== $gameSystem) {
        throw new Error("The active game changed before the slot could be saved.");
    }
};

// File Manager versions that still write the slot themselves use this hook.
GlobalDataManager.saveBeforeSlot = async function(system) {
    this.checkActiveSystem(system);
    await this.saveData();
    this.checkActiveSystem(system);
};

GlobalDataManager.loadZipIfPresent = function(name) {
    if (StorageManager.isLocalMode() && !StorageManager.localFileExists(name)) return Promise.resolve(null);
    return StorageManager.loadZip(name);
};

GlobalDataManager.writeSaveTransaction = async function(backups) {
    const name = this._transactionName;
    if (!StorageManager.isLocalMode()) return StorageManager.saveObject(name, backups);

    // Publish the journal only after its full contents are on disk.
    const zip = await StorageManager.jsonToZip(await StorageManager.objectToJson(backups));
    const path = StorageManager.filePath(name);
    const temporary = path + ".tmp";
    StorageManager.fsMkdir(StorageManager.fileDirectoryPath());
    StorageManager.fsWriteFile(temporary, zip);
    StorageManager.fsRename(temporary, path);
};

GlobalDataManager.restoreSaveTransaction = async function(backups) {
    for (const [name, zip] of backups.slice().reverse()) {
        if (zip == null) await StorageManager.remove(name);
        else await StorageManager.saveZip(name, zip);
    }
    await StorageManager.remove(this._transactionName);
};

GlobalDataManager.recoverSaveTransaction = async function() {
    const zip = await this.loadZipIfPresent(this._transactionName);
    if (zip == null) return;
    const json = await StorageManager.zipToJson(zip);
    const backups = await StorageManager.jsonToObject(json);
    await this.restoreSaveTransaction(backups);
};

GlobalDataManager.saveSlot = async function(saveName, savefileId) {
    const system = $gameSystem;
    const numbered = savefileId !== undefined;
    // The stock save contents reference live game objects. Capture both
    // save files and the catalog entry before running any asynchronous work.
    const contents = JsonEx.makeDeepCopy(DataManager.makeSaveContents());
    const globalContent = this.makeGlobalSaveContent();
    const info = numbered ? DataManager.makeSavefileInfo() : null;

    return this.queueWrite(async () => {
        const catalog = DataManager._globalInfo;
        if (numbered && !Array.isArray(catalog)) {
            throw new Error("Wait for the game to finish starting before writing a save.");
        }
        const files = [[this._globalSaveFileName, globalContent], [saveName, contents]];
        if (numbered) {
            const updatedCatalog = catalog.slice();
            updatedCatalog[savefileId] = info;
            files.push(["global", updatedCatalog]);
        }

        const backups = await Promise.all(files.map(async ([name]) => [name, await this.loadZipIfPresent(name)]));
        this.checkActiveSystem(system);

        // A restart can interrupt any of the writes below. Keep the old files
        // until every write has succeeded, so boot can restore the same save.
        await this.writeSaveTransaction(backups);
        try {
            for (const [name, content] of files) {
                this.checkActiveSystem(system);
                await StorageManager.saveObject(name, content);
            }
            this.checkActiveSystem(system);
            await StorageManager.remove(this._transactionName);
        } catch (error) {
            try {
                await this.restoreSaveTransaction(backups);
            } catch (restoreError) {
                console.error("Could not roll back an interrupted save:", restoreError);
            }
            throw error;
        }

        if (numbered) catalog[savefileId] = info;
        this.rememberWrittenContent(globalContent);
        return 0;
    });
};

GlobalDataManager.loadData = function() {
    if (this._loaded) {
        if (this._cachedContent) this.extractGlobalSaveContent();
        return Promise.resolve();
    }

    const name = this._globalSaveFileName;
    this._loadPromise ??= (async () => {
        if (StorageManager.isLocalMode() && !StorageManager.localFileExists(name)) return;
        const content = await StorageManager.loadObject(name);
        if (!this._loaded && content && Array.isArray(content.switches) && Array.isArray(content.variables)) {
            this._cachedContent = content;
            this.extractGlobalSaveContent();
        }
    })().catch(error => console.warn("Phileas Global Data could not load:", error)).finally(() => {
        this._loaded = true;
    });
    return this._loadPromise;
};

GlobalDataManager.addSwitchData = function(key, switchId) {
    this._data[key] = {
        type: this._type.SWITCH,
        id: switchId,
        value: $gameSwitches.value(switchId)
    };
};

GlobalDataManager.addVariableData = function(key, variableId) {
    this._data[key] = {
        type: this._type.VARIABLE,
        id: variableId,
        value: $gameVariables.value(variableId)
    };
};

GlobalDataManager.addTextData = function(key, text) {
    this._data[key] = {
        type: this._type.TEXT,
        value: text
    };
};

GlobalDataManager.addNumberData = function(key, number) {
    this._data[key] = {
        type: this._type.NUMBER,
        value: number
    };
};

GlobalDataManager.getSwitchDataByKey = function(key, switchId) {
    const obj = this._data[key];

    if (!obj || obj.type !== this._type.SWITCH) {
        console.warn(`[Phileas's] Switch data getting failed. Key: ${key}. Switch ID: ${switchId}`);
        return;
    }

    $gameSwitches.setValue(switchId, obj.value);
};

GlobalDataManager.getDataByKey = function(key, variableId) {
    const obj = this._data[key];

    if (!obj) {
        console.warn(`[Phileas's] Data getting failed. Key: ${key}. Variable ID: ${variableId}`);
        return;
    }

    $gameVariables.setValue(variableId, obj.value);
};

GlobalDataManager.clearDataByKey = function(key) {
    if (this._data[key]) {
        delete this._data[key];
    }
};

GlobalDataManager.clearAllData = function() {
    this._data = {};
};

GlobalDataManager.makeGlobalSaveContent = function() {
    return JsonEx.makeDeepCopy({
        switches: $gameSwitches._data,
        variables: $gameVariables._data,
        data: this._data
    });
};

GlobalDataManager.extractGlobalSaveContent = function() {
    const content = JsonEx.makeDeepCopy(this._cachedContent);
    this._data = content.data ?? {};

    if (!$gameSwitches || !$gameVariables) {
        return;
    }

    this._globalSwitchIds.forEach(id => $gameSwitches.setValue(id, content.switches[id] ?? false));
    this._globalVariableIds.forEach(id => $gameVariables.setValue(id, content.variables[id] ?? 0));
};

GlobalDataManager.flush = function() {
    return this._saveQueue;
};

/* GlobalDataManager._data = { key1: obj1, key2: obj2, ... }
 * obj = { type:<switch,variable,text,number>, id:<if switch or variable>, value:<...> }
 */
GlobalDataManager._data = {};

GlobalDataManager._globalSwitchIds = [];
GlobalDataManager._globalVariableIds = [];

GlobalDataManager._saveQueue = Promise.resolve();
GlobalDataManager._cachedContent = null;
GlobalDataManager._loadPromise = null;
GlobalDataManager._loaded = false;

GlobalDataManager._type = {
    SWITCH: 0,
    VARIABLE: 1,
    TEXT: 2,
    NUMBER: 3
};

GlobalDataManager._globalSaveFileName = "phileas_global";
// StorageManager adds its own extension. Named slots cannot end with a dot.
GlobalDataManager._transactionName = "phileas_global_transaction.";


 (function() {

//-----------------------------------------------------------------------------
// MY CODE

//-----------------------------------------------------------------------------
// Data

    const $parameters = PluginManager.parameters("Phileas_GlobalData");
    GlobalDataManager._globalSwitchIds = parsePluginParamArray($parameters["globalSwitches"]);
    GlobalDataManager._globalVariableIds = parsePluginParamArray($parameters["globalVariables"]);
    const pendingCommandWrites = new WeakMap();


//-----------------------------------------------------------------------------
// Commands
    
    PluginManager.registerCommand("Phileas_GlobalData", "saveData", saveData);
    PluginManager.registerCommand("Phileas_GlobalData", "addSwitchData", addSwitchData);
    PluginManager.registerCommand("Phileas_GlobalData", "addVariableData", addVariableData);
    PluginManager.registerCommand("Phileas_GlobalData", "addTextData", addTextData);
    PluginManager.registerCommand("Phileas_GlobalData", "addNumberData", addNumberData);
    PluginManager.registerCommand("Phileas_GlobalData", "getSwitchDataByKey", getSwitchDataByKey);
    PluginManager.registerCommand("Phileas_GlobalData", "getDataByKey", getDataByKey);
    PluginManager.registerCommand("Phileas_GlobalData", "clearDataByKey", clearDataByKey);
    PluginManager.registerCommand("Phileas_GlobalData", "clearAllData", clearAllData);

    function saveData() {
        const pending = GlobalDataManager.saveData();
        if (!(this instanceof Game_Interpreter)) return;

        pendingCommandWrites.set(this, pending);
        this.setWaitMode("phileasGlobalData");
        const finish = () => {
            if (pendingCommandWrites.get(this) === pending) pendingCommandWrites.delete(this);
        };
        pending.then(finish, finish);
    }

    function addSwitchData(params) {
        const key = params["key"];
        const switchId = Number(params["switch"] || 0);
        GlobalDataManager.addSwitchData(key, switchId);
    }

    function addVariableData(params) {
        const key = params["key"];
        const variableId = Number(params["variable"] || 0);
        GlobalDataManager.addVariableData(key, variableId);
    }

    function addTextData(params) {
        const key = params["key"];
        const text = params["text"] || "";
        GlobalDataManager.addTextData(key, text);
    }

    function addNumberData(params) {
        const key = params["key"];
        const number = Number(params["number"] || 0);
        GlobalDataManager.addNumberData(key, number);
    }

    function getSwitchDataByKey(params) {
        const key = params["key"];
        const switchId = Number(params["switch"] || 0);
        GlobalDataManager.getSwitchDataByKey(key, switchId);
    }

    function getDataByKey(params) {
        const key = params["key"];
        const variableId = Number(params["variable"] || 0);
        GlobalDataManager.getDataByKey(key, variableId);
    }

    function clearDataByKey(params) {
        const key = params["key"];
        GlobalDataManager.clearDataByKey(key);
    }

    function clearAllData() {
        GlobalDataManager.clearAllData();
    }


//-----------------------------------------------------------------------------
// Main

    function parsePluginParamArray(data) {
        if (data == undefined) {
            return [];
        }
        
        const arr = JSON.parse(data);
        for (let i = 0; i < arr.length; ++i) {
            arr[i] = Number(arr[i]);
        }

        return arr;
    }


//-----------------------------------------------------------------------------
// MODIFIED CODE

//-----------------------------------------------------------------------------
// Managers

    const Original_SceneManager_exit = SceneManager.exit;
    SceneManager.exit = function() {
        GlobalDataManager.saveData().catch(() => {}).then(() => Original_SceneManager_exit.call(this));
    };

    const Original_SceneManager_reloadGame = SceneManager.reloadGame;
    SceneManager.reloadGame = function() {
        GlobalDataManager.saveData().catch(() => {}).then(() => Original_SceneManager_reloadGame.call(this));
    };

    const Original_DataManager_saveGame = DataManager.saveGame;
    DataManager.saveGame = function(savefileId, beforeSave) {
        if (globalThis.Phileas_FileManager?.handlesGlobalDataSave) {
            return Original_DataManager_saveGame.call(this, savefileId, beforeSave);
        }
        beforeSave?.();
        return GlobalDataManager.saveSlot(this.makeSavename(savefileId), savefileId);
    };

    const Original_Game_Interpreter_updateWaitMode = Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode = function() {
        if (this._waitMode === "phileasGlobalData") {
            if (pendingCommandWrites.has(this)) return true;
            this._waitMode = "";
        }
        return Original_Game_Interpreter_updateWaitMode.call(this);
    };

    let recoveryError;
    const Original_DataManager_loadGlobalInfo = DataManager.loadGlobalInfo;
    DataManager.loadGlobalInfo = function() {
        GlobalDataManager.withSaveLock(() => GlobalDataManager.recoverSaveTransaction()).then(() => {
            Original_DataManager_loadGlobalInfo.call(this);
            return GlobalDataManager.loadData();
        }).catch(error => {
            recoveryError = error;
        });
    };

    const Original_DataManager_isGlobalInfoLoaded = DataManager.isGlobalInfoLoaded;
    DataManager.isGlobalInfoLoaded = function() {
        if (recoveryError) throw recoveryError;
        return Original_DataManager_isGlobalInfoLoaded.call(this) && GlobalDataManager._loaded;
    };

    const Original_DataManager_setupNewGame= DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Original_DataManager_setupNewGame.call(this);
        GlobalDataManager.loadData();
    };

    const Original_DataManager_extractSaveContents= DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Original_DataManager_extractSaveContents.call(this, contents);
        GlobalDataManager.loadData();
    };

//-----------------------------------------------------------------------------
// Scenes

    const Original_Scene_Load_executeLoad = Scene_Load.prototype.executeLoad;
    Scene_Load.prototype.executeLoad = function(savefileId) {
        return GlobalDataManager.saveData().then(
            () => Original_Scene_Load_executeLoad.call(this, savefileId),
            () => this.onLoadFailure()
        );
    };

}());
