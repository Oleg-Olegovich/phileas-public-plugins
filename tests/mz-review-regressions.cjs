"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { startGame } = require("./mz-engine.cjs");

const fileManager = "Phileas_FileManager";
const saveManager = "Phileas_SaveManager";
const globalData = ["Phileas_GlobalData", { globalVariables: '["1"]' }];

module.exports = function register(test) {
    for (const quick of [true, false]) {
        const name = quick ? "Quick Save" : "Save Manager";
        const plugins = quick ? [["Phileas_QuickSave", { saveFile: "file2", quickSaveHotKeyNumber: "117" }]] : [saveManager];
        test("Review: " + name + " rollback preserves a concurrent stock save", plugins, async (page, origin) => {
            await page.evaluate(async quick => {
                testMapScene();
                const saveZip = StorageManager.saveZip;
                let release;
                let catalogEntered;
                const catalogGate = new Promise((_, reject) => { release = reject; });
                const writingCatalog = new Promise(resolve => { catalogEntered = resolve; });
                let blocked = false;
                StorageManager.saveZip = function(name, zip) {
                    if (name === "global" && !blocked) {
                        blocked = true;
                        catalogEntered();
                        return catalogGate;
                    }
                    return saveZip.call(this, name, zip);
                };
                $gameParty.gainGold(13);
                let shortcut;
                if (quick) {
                    SceneManager.onKeyDown({ keyCode: 117 });
                    shortcut = DataManager.quickSave();
                } else {
                    const event = new Game_Interpreter();
                    event.setup([pluginCommand("Phileas_SaveManager", "save", { file: "file2" }), eventCommand(0)]);
                    event.update();
                    shortcut = until(() => { event.update(); return !event.isRunning(); });
                }
                await writingCatalog;
                $gameParty.gainGold(10);
                const stock = new Scene_Save();
                const saving = new Promise((resolve, reject) => {
                    stock.onSaveSuccess = resolve;
                    stock.onSaveFailure = () => reject(new Error("Stock save failed"));
                    stock.executeSave(3);
                });
                // On the old implementation this save finishes before the first write rolls back.
                await Promise.race([saving, new Promise(resolve => setTimeout(resolve, 100))]);
                release(new Error("Injected catalog write failure"));
                await Promise.all([shortcut, saving]);
                expect(DataManager.savefileInfo(3), "Rolling back slot 2 removed successfully written slot 3");
                expect(!DataManager.savefileInfo(2), "The failed slot remained in the menu");
            }, quick);
            await startGame(page, origin, plugins);
            await page.evaluate(async () => {
                expect(DataManager.savefileInfo(3), "Slot 3 disappeared after restarting");
                await DataManager.loadGame(3);
                expect($gameParty.gold() === 23, "Slot 3 no longer contains the successfully written party");
            });
        });
    }

    test("Review: F6 during a choice preserves the previous quick save", [
        ["Phileas_QuickSave", { saveFile: "file2", quickSaveHotKeyNumber: "117", quickLoadHotKeyNumber: "118" }]
    ], page => page.evaluate(async () => {
        testMapScene();
        $gameParty.gainGold(13);
        SceneManager.onKeyDown({ keyCode: 117 });
        await DataManager.quickSave();
        const previous = await StorageManager.loadZip("file2");
        const event = $gameMap._interpreter;
        event.setup([
            eventCommand(102, [["Yes", "No"], -2, 0, 2, 0]),
            eventCommand(402, [0, "Yes"]), eventCommand(122, [2, 2, 0, 0, 7], 1),
            eventCommand(403), eventCommand(122, [2, 2, 0, 0, 9], 1),
            eventCommand(404), eventCommand(0)
        ]);
        event.update();
        SceneManager._scene._messageWindow.startInput();
        SceneManager.onKeyDown({ keyCode: 117 });
        await DataManager.quickSave();
        SceneManager.onKeyDown({ keyCode: 118 });
        await DataManager.quickLoad();
        $gameMap._interpreter.update();
        expect($gameVariables.value(2) === 0, "Loading a quick save executed the unfinished choice's cancel branch");
        expect(await StorageManager.loadZip("file2") === previous, "F6 replaced the previous save during a choice");
        $gameMessage.clear();
        testMapScene();
        $gameParty.gainGold(5);
        SceneManager.onKeyDown({ keyCode: 117 });
        await DataManager.quickSave();
        expect((await StorageManager.loadObject("file2")).party.gold() === 18, "F6 did not work again after the choice");
    }));

    const quick = ["Phileas_QuickSave", { saveFile: "file2", quickSaveHotKeyNumber: "117", quickLoadHotKeyNumber: "118" }];
    test("Review: quick loading restores the selected choice with Open Menu Plus",
        ["Phileas_OpenMenuPlus", quick], page => page.evaluate(async () => {
            let scene = testMapScene();
            const event = $gameMap._interpreter;
            event.setup([
                eventCommand(102, [["Left", "Right"], -2, 0, 2, 0]),
                eventCommand(402, [1, "Right"]), eventCommand(121, [1, 1, 0], 1),
                eventCommand(403), eventCommand(121, [2, 2, 0], 1),
                eventCommand(404), eventCommand(0)
            ]);
            event.update();
            scene._messageWindow.startInput();
            scene._choiceListWindow.select(1);
            scene._choiceListWindow.update();
            SceneManager.onKeyDown({ keyCode: 117 });
            await DataManager.quickSave();
            expect(DataManager.savefileInfo(2), "F6 did not save the choice supported by Open Menu Plus");
            SceneManager.onKeyDown({ keyCode: 118 });
            await DataManager.quickLoad();
            scene = testMapScene();
            $gameMap._interpreter.update();
            scene._messageWindow.startInput();
            expect(scene._choiceListWindow.active && scene._choiceListWindow.index() === 1,
                "F7 did not restore the pending choice and its selection");
            scene._choiceListWindow.processOk();
            $gameMap._interpreter.update();
            expect($gameSwitches.value(1) && !$gameSwitches.value(2), "Loading the choice changed its selected branch");
        }));

    test("Review: Global Data accepts an older named slot called phileas_global_transaction", [], async (page, origin) => {
        const file = "phileas_global_transaction";
        await page.evaluate(async file => {
            $gameParty.gainGold(19);
            $gameSystem.onBeforeSave();
            await StorageManager.saveObject(file, DataManager.makeSaveContents());
        }, file);
        await startGame(page, origin, [globalData, saveManager]);
        await page.evaluate(async file => {
            testTitleScene();
            const event = new Game_Interpreter();
            event.setup([pluginCommand("Phileas_SaveManager", "load", { file }), eventCommand(0)]);
            event.update();
            await until(() => { event.update(); return SceneManager._nextScene instanceof Scene_Map; });
            expect($gameParty.gold() === 19, "Installing Global Data hid an existing named save");
        }, file);
    });

    for (const [file, blocked] of [["file1", "file1"], ["file1", "global"], ["named-review-slot", "named-review-slot"]]) {
        const plugins = [fileManager, globalData, saveManager];
        test("Review: Global Data recovers " + file + " after restart during " + blocked, plugins, async (page, origin) => {
            await page.evaluate(async ({ file, blocked }) => {
                const state = value => {
                    $gameVariables.setValue(1, value);
                    $gameVariables.setValue(2, value);
                };
                const beginSave = () => {
                    const event = new Game_Interpreter();
                    event.setup([pluginCommand("Phileas_SaveManager", "save", { file }), eventCommand(0)]);
                    event.update();
                    return event;
                };
                testMapScene();
                state(10);
                const first = beginSave();
                await until(() => { first.update(); return !first.isRunning(); });
                state(20);
                const saveObject = StorageManager.saveObject;
                let started;
                const writing = new Promise(resolve => { started = resolve; });
                StorageManager.saveObject = function(name, data) {
                    if (name === blocked) {
                        started();
                        return new Promise(() => {});
                    }
                    return saveObject.call(this, name, data);
                };
                beginSave();
                await writing;
                expect((await StorageManager.loadObject("phileas_global")).variables[1] === 20,
                    "Test did not reach a partially written save");
            }, { file, blocked });
            await startGame(page, origin, plugins);
            await page.evaluate(async file => {
                expect($gameVariables.value(1) === 10, "Boot loaded the globals from the interrupted save");
                testTitleScene();
                const event = new Game_Interpreter();
                event.setup([pluginCommand("Phileas_SaveManager", "load", { file }), eventCommand(0)]);
                event.update();
                await until(() => { event.update(); return SceneManager._nextScene instanceof Scene_Map; });
                expect($gameVariables.value(1) === 10 && $gameVariables.value(2) === 10,
                    "The restarted game used globals and slot contents from different saves");
                expect(await StorageManager.loadZip(GlobalDataManager._transactionName) == null, "Boot left an interrupted transaction pending");
                testMapScene();
                $gameVariables.setValue(1, 30);
                $gameVariables.setValue(2, 30);
                event.setup([pluginCommand("Phileas_SaveManager", "save", { file }), eventCommand(0)]);
                event.update();
                await until(() => { event.update(); return !event.isRunning(); });
            }, file);
            await startGame(page, origin, plugins);
            await page.evaluate(async file => {
                expect($gameVariables.value(1) === 30 && (await StorageManager.loadObject(file)).variables.value(2) === 30,
                    "The save after recovery was not durable");
            }, file);
        });
    }

    for (const touchUI of [true, false]) {
        const skipping = ["Phileas_SkippingMessages", {
            defaultSkipToChoicesKeyCode: "67", fastForwardButtonFile: "Fixture", skipToChoicesButtonFile: "Fixture"
        }];
        test("Review: Skip To Input preserves commands and exposes buttons with Touch UI " + touchUI, [skipping],
            page => page.evaluate(touchUI => {
                ConfigManager.touchUI = touchUI;
                const scene = testMapScene();
                scene.createButtons();
                const message = scene._messageWindow;
                const event = $gameMap._interpreter;
                event.setup([
                    eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["First message"]),
                    eventCommand(121, [1, 1, 0]), eventCommand(230, [3]),
                    eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["Second message"]),
                    eventCommand(102, [["Continue"], -1, 0, 2, 0]),
                    eventCommand(402, [0, "Continue"]), eventCommand(121, [2, 2, 0], 1),
                    eventCommand(404),
                    eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["After the choice"]),
                    eventCommand(0)
                ]);
                event.update();
                message.startMessage();
                message.openness = 255;
                scene.updateMenuButton();
                const visibleDuringDialogue = scene._fastForwardButton.visible && scene._skipToChoicesButton.visible;
                if (touchUI) SceneManager.onKeyDown({ keyCode: 67 });
                else scene._skipToChoicesButton.onClick();
                const frame = () => { event.update(); message.update(); };
                for (let i = 0; i < 80 && !scene._choiceListWindow.active; i++) frame();
                expect(scene._choiceListWindow.active, "Skip To Input did not stop at the choice");
                expect($gameSwitches.value(1), "Skip To Input skipped a switch command between messages");
                expect(visibleDuringDialogue, "The skip buttons were hidden during dialogue");
                scene.updateMenuButton();
                expect(!scene._fastForwardButton.visible && !scene._skipToChoicesButton.visible, "The skip buttons covered the choice");
                expect(!$gameSwitches.value(2), "Skip To Input selected a choice automatically");
                scene._choiceListWindow.processOk();
                for (let i = 0; i < 80 && !message.pause; i++) frame();
                expect($gameSwitches.value(2) && message.pause && $gameMessage.allText() === "After the choice",
                    "Skip To Input stayed armed after selecting a choice");
            }, touchUI));
    }

    for (const [command, parameters, windowName] of [
        [103, [2, 2], "_numberInputWindow"],
        [104, [2, 1], "_eventItemWindow"]
    ]) {
        test("Review: Skip To Input stops at " + windowName, [["Phileas_SkippingMessages", { defaultSkipToChoicesKeyCode: "67" }]],
            page => page.evaluate(({ command, parameters, windowName }) => {
                const scene = testMapScene();
                const message = scene._messageWindow;
                const event = $gameMap._interpreter;
                event.setup([
                    eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["First message"]),
                    eventCommand(121, [1, 1, 0]),
                    eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["Message with input"]),
                    eventCommand(command, parameters), eventCommand(121, [2, 2, 0]), eventCommand(0)
                ]);
                event.update();
                message.startMessage();
                message.openness = 255;
                SceneManager.onKeyDown({ keyCode: 67 });
                for (let i = 0; i < 80 && !scene[windowName].active; i++) {
                    event.update();
                    message.update();
                }
                expect(scene[windowName].active && $gameSwitches.value(1) && !$gameSwitches.value(2),
                    "Skipping changed a command or bypassed the input");
            }, { command, parameters, windowName }));
    }

    for (const names of [
        ["Phileas_MessageWindowRectSettings", "Phileas_TextWrap"],
        ["Phileas_TextWrap", "Phileas_MessageWindowRectSettings"]
    ]) {
        test("Review: Text Wrap uses the pending width with " + names[0] + " first", names, page => page.evaluate(() => {
            const scene = testMapScene();
            const event = new Game_Interpreter();
            event.setup([
                eventCommand(101, ["", 0, 0, 2, ""]),
                eventCommand(401, ["Wrapping uses the resized window even when a parallel event sets its width."]),
                eventCommand(0)
            ]);
            event.update();
            const parallel = new Game_Interpreter();
            parallel.setup([pluginCommand("Phileas_MessageWindowRectSettings", "nextMessageWindowSettings", { width: "220" }), eventCommand(0)]);
            parallel.update();
            const message = scene._messageWindow;
            message.startMessage();
            expect(message.width === 220, "The pending window width was not applied");
            const lines = message._textState.text.split("\n");
            expect(lines.length > 1 && lines.every(line => message.textWidth(line) <= message.innerWidth),
                "The pending width was applied after wrapping");
        }));
    }

    const language = ["Phileas_LanguageLocalisation", {
        languages: JSON.stringify([JSON.stringify({ code: "review", label: "Review", fontSize: "26" })])
    }];
    test("Review: Name Input translates before truncating and restores the translated default", [fileManager, language],
        async page => {
            await page.route("**/languages/review/main.json", route => route.fulfill({ json: { actors: { hero: "Alice Wonderland" } } }));
            await page.evaluate(async () => {
                testMapScene();
                const boot = new Scene_Boot();
                boot._databaseLoaded = true;
                boot.isPlayerDataLoaded = () => true;
                await until(() => boot.isReady());
                const changeLanguage = new Game_Interpreter();
                changeLanguage.setup([pluginCommand("Phileas_LanguageLocalisation", "setLanguage", { id: "0" }), eventCommand(0)]);
                changeLanguage.update();
                await until(() => { changeLanguage.update(); return !changeLanguage.isRunning(); });
                expect(Phileas_LanguageLocalization.getText("${actors.hero}") === "Alice Wonderland", "The fixture translation did not load");
                $dataSystem.equipTypes = ["", "Weapon", "Shield"];
                $dataActors[1] = { id: 1, name: "${actors.hero}", nickname: "", profile: "", initialLevel: 1,
                    characterName: "", characterIndex: 0, faceName: "", faceIndex: 0, battlerName: "", classId: 1, equips: [], traits: [] };
                $dataClasses[1] = { id: 1, expParams: [30, 20, 30, 30], learnings: [], traits: [],
                    params: Array.from({ length: 8 }, () => Array(100).fill(10)) };
                for (const length of [8, 18]) {
                    const event = new Game_Interpreter();
                    event.setup([eventCommand(303, [1, length]), eventCommand(0)]);
                    event.update();
                    const scene = SceneManager._nextScene;
                    scene.create();
                    const edit = scene._editWindow;
                    const expected = "Alice Wonderland".slice(0, length);
                    expect(edit.name() === expected, "The name input truncated the localization key before translation");
                    edit.back();
                    edit.restoreDefault();
                    expect(edit.name() === expected, "Restore Default inserted the untranslated name");
                    testMapScene();
                }
            });
        });

    const options = ["Phileas_OptionsManager", { Options: JSON.stringify([
        JSON.stringify({ "Option name": "Fixture switch", "Option switch": "1", Position: "Top" }),
        JSON.stringify({ "Option name": "Fixture value", "Option switch": "0", "Option variable": "2",
            "Variable min value": "0", "Variable max value": "10", "Variable offset": "1", Position: "Top" })
    ]) }];
    test("Review: Options Manager takes changed switches and variables from the game", [options], page => page.evaluate(() => {
        const rect = new Rectangle(0, 0, 500, 300);
        new Window_Options(rect);
        const event = new Game_Interpreter();
        event.setup([eventCommand(121, [1, 1, 0]), eventCommand(122, [2, 2, 0, 0, 7]), eventCommand(0)]);
        event.update();
        const window = new Window_Options(rect);
        const toggle = window.findSymbol("phileasCustomOption0Switch");
        const volume = window.findSymbol("phileasCustomOption1Volume");
        expect(window.getConfigValue(window.commandSymbol(toggle)) === true, "The switch option showed the old value");
        expect(window.getConfigValue(window.commandSymbol(volume)) === 7, "The variable option showed the old value");
        window.select(toggle);
        window.processOk();
        expect(!$gameSwitches.value(1), "Toggling the option did not turn the switch off");
        window.select(volume);
        window.cursorRight();
        expect($gameVariables.value(2) === 8, "Changing the option did not use the current variable");
    }));

    test("Review: a delayed save thumbnail refreshes the already-open slot", [
        fileManager, "Phileas_NovelStyleSaveWindow"
    ], page => page.evaluate(async () => {
        new Scene_Boot().adjustBoxSize();
        testMapScene();
        SceneManager.snap = () => {
            const bitmap = new Bitmap(100, 100);
            bitmap.fillAll("blue");
            return bitmap;
        };
        const writeFile = Phileas_FileManager.writeFile;
        let release, entered, finished;
        const gate = new Promise(resolve => { release = resolve; });
        const writing = new Promise(resolve => { entered = resolve; });
        const written = new Promise(resolve => { finished = resolve; });
        Phileas_FileManager.writeFile = async function(name, data) {
            entered(name);
            await gate;
            try {
                await writeFile.call(this, name, data);
            } finally {
                finished();
            }
        };
        let saved = false;
        const saving = DataManager.saveGame(1, () => $gameSystem.onBeforeSave()).then(() => { saved = true; });
        const name = await writing;
        const settledBeforePreview = saved;
        const scene = SceneManager._scene = new Scene_Load();
        const seen = [];
        const drawScreenshotBitmap = Window_SavefileList.prototype.drawScreenshotBitmap;
        Window_SavefileList.prototype.drawScreenshotBitmap = function(bitmap, rect) {
            seen.push(bitmap);
            drawScreenshotBitmap.call(this, bitmap, rect);
        };
        scene.create();
        release();
        await Promise.all([saving, written]);
        expect(Phileas_FileManager.fileExistsSync(name), "The thumbnail did not reach browser storage");
        expect(!settledBeforePreview, "The save reported success before the thumbnail write completed");
        await until(() => seen.some(bitmap => bitmap.canvas.getContext("2d").getImageData(0, 0, 1, 1).data[2] === 255));
    }));

    test("Review: hovering a plain event restores the basic cursor", ["Phileas_Cursor"], page => page.evaluate(async () => {
        const scene = testMapScene();
        for (const [id, x, note] of [[1, 4, "<CursorPicture:Fixture>"], [2, 5, ""]]) {
            $dataMap.events[id] = { id, x, y: 4, note, pages: [] };
            const event = $gameMap._events[id] = new Game_Event(1, id);
            $dataMap.events[id].pages.push({ list: [eventCommand(0)] });
            event._pageIndex = 0;
        }
        const moveOver = x => scene.phileasCheckEventCursors(
            $gameMap.adjustX(x) * 48 + 1, $gameMap.adjustY(4) * 48 + 1
        );
        moveOver(4);
        await until(() => document.body.style.cursor.includes("Fixture.png"));
        moveOver(5);
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        expect(document.body.style.cursor === "default", "A different event kept the previous event's cursor");
    }));

    for (const cursor of ["Phileas_Cursor", "Phileas_SimpleCursor"]) {
        for (const hidden of [true, false]) {
            const names = [[cursor, { hideAtStartup: String(hidden) }]];
            test("Review: New Game restores hideAtStartup=" + hidden + " for " + cursor, names, page => page.evaluate(({ cursor, hidden }) => {
                const state = () => DataManager.makeSaveContents().phileasCursorHidden;
                expect(state() === hidden, "The initial cursor did not use hideAtStartup");
                PluginManager.callCommand(new Game_Interpreter(), cursor, hidden ? "show" : "hide", {});
                const other = DataManager.makeSaveContents();
                expect(state() === !hidden, "The visibility command did not toggle state");
                testTitleScene().commandNewGame();
                expect(state() === hidden, "The new game inherited visibility from the previous game");
                DataManager.extractSaveContents(other);
                expect(state() === !hidden, "Loading a save used the startup default instead of its own visibility");
            }, { cursor, hidden }));
        }

        test("Review: " + cursor + " displays an encrypted cursor image", [cursor], async page => {
            const encryptionKey = "0123456789abcdef0123456789abcdef";
            const png = await page.evaluate(() => {
                const bitmap = new Bitmap(8, 8);
                bitmap.fillAll("red");
                return bitmap.canvas.toDataURL("image/png").split(",")[1];
            });
            const image = Buffer.from(png, "base64");
            const key = Buffer.from(encryptionKey, "hex");
            for (let i = 0; i < key.length; i++) image[i] ^= key[i];
            const encrypted = Buffer.concat([Buffer.from("5250474d560000000003010000000000", "hex"), image]);
            const requests = [];
            page.on("request", request => {
                if (request.url().includes("FixtureEncrypted.png")) requests.push(request.url());
            });
            await page.route("**/FixtureEncrypted.png_", route => route.fulfill({ contentType: "application/octet-stream", body: encrypted }));
            await page.evaluate(async ({ cursor, encryptionKey }) => {
                Utils.setEncryptionInfo(true, false, encryptionKey);
                testMapScene();
                const event = new Game_Interpreter();
                event.setup([pluginCommand(cursor, "setDefaultCursor", { cursorData: JSON.stringify({
                    CursorPicture: "FixtureEncrypted", CursorXOffset: "2", CursorYOffset: "3"
                }) }), eventCommand(0)]);
                event.update();
                await until(() => document.body.style.cursor.includes("data:image/png"));
                const css = document.body.style.cursor;
                const image = new Image();
                image.src = css.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/)[0];
                await image.decode();
                expect(image.width === 8 && image.height === 8 && css.includes("2 3"),
                    "The cursor did not display the bitmap and hotspot from the encrypted asset");
            }, { cursor, encryptionKey });
            if (requests.length !== 1 || !requests[0].endsWith(".png_")) {
                throw new Error("Cursor image requests did not use the single encrypted asset: " + requests.join(", "));
            }
        });

        test("Review: movie confirmation preserves the hidden cursor and resets playback with " + cursor, [
            cursor, "Phileas_MovieSkipping"
        ], async page => {
            await page.route("**/movies/skip-confirmation.webm", route => route.fulfill({
                path: path.join(__dirname, "fixtures", "skip-confirmation.webm"), contentType: "video/webm"
            }));
            await page.evaluate(async cursor => {
                testMapScene();
                Graphics._canvas = document.createElement("canvas");
                Video.initialize(64, 64);
                const event = new Game_Interpreter();
                PluginManager.callCommand(event, cursor, "hide", {});
                const hidden = () => DataManager.makeSaveContents().phileasCursorHidden;
                event.setup([
                    pluginCommand("Phileas_MovieSkipping", "playMovie", { movie: "skip-confirmation", ext: "webm", isConfirmationRequired: "true" }),
                    eventCommand(121, [1, 1, 0]), eventCommand(0)
                ]);
                event.update();
                await until(() => Video._isVisible() && Video._element.currentTime >= 0.2);
                const playbackPosition = Video._element.currentTime;
                const open = () => {
                    window.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 65 }));
                    const scene = SceneManager._scene = SceneManager._nextScene;
                    SceneManager._nextScene = null;
                    scene.create();
                    return scene;
                };
                let confirmation = open();
                expect(Video._element.paused && !Video._isVisible(), "Opening confirmation did not pause playback");
                expect(hidden(), "Opening confirmation changed the saved cursor state");
                expect(Video._element.style.cursor === "default", "The confirmation did not provide a visible cursor");
                confirmation._commandWindow.callHandler("cancel");
                confirmation.terminate();
                testMapScene();
                expect(Video._isVisible() && Video._element.currentTime >= playbackPosition && hidden(), "Cancel did not resume the movie with its original cursor state");
                event.update();
                expect(!$gameSwitches.value(1), "Cancel ended the interpreter's video wait");
                confirmation = open();
                confirmation._commandWindow.callHandler("ok");
                confirmation.terminate();
                testMapScene();
                event.update();
                expect($gameSwitches.value(1) && Video._element.paused && Video._element.currentTime === 0 && !Video.isPlaying(),
                    "Confirming did not stop the native player and end the interpreter's wait");
                expect(hidden() && document.body.style.cursor === "none", "Confirming made the saved cursor visible");
            }, cursor);
        });
    }

    test("Review: Event Label retains note and command tags across maps and saves", ["Phileas_EventLabel"], page => page.evaluate(() => {
        $dataMap.events[1] = { id: 1, x: 4, y: 4, note: "<LabelText:Shop><LabelXOffset:15>", pages: [] };
        const rebuild = () => {
            const scene = testMapScene();
            const event = $gameMap._events[1] = new Game_Event(1, 1);
            scene._spriteset = new Sprite();
            scene._spriteset._characterSprites = [new Sprite_Character(event)];
            scene.drawPhileasEventLabels();
            return scene;
        };
        let scene = rebuild();
        const command = text => PluginManager.callCommand(new Game_Interpreter(), "Phileas_EventLabel", "setLabelText", { eventId: "1", text });
        const data = () => scene.phileasLabelWindows[1].phileasEventLabelData;
        command("<LabelText:Closed>");
        command("<LabelYOffset:24>");
        expect(data().LabelText === "Closed" && data().LabelXOffset === 15, "The live label lost unrelated tags");
        DataManager.extractSaveContents(JsonEx.makeDeepCopy(DataManager.makeSaveContents()));
        scene = rebuild();
        expect(data().LabelText === "Closed" && data().LabelXOffset === 15 && data().LabelYOffset === 24,
            "The restored label lost the note or an earlier command");
        command("");
        scene = rebuild();
        expect(data().LabelText === "" && data().LabelXOffset === 15, "Clearing text failed to preserve the offsets");
        const old = DataManager.makeSaveContents();
        old.phileasCommandEventLabels = { 1: { 1: "<LabelText:Legacy>" } };
        DataManager.extractSaveContents(old);
        scene = rebuild();
        expect(data().LabelText === "Legacy" && data().LabelXOffset === 15, "The old string override lost the default offset");
    }));

    test("Review: a scale 2 destination ring has visible edges and a hollow center", [
        ["Phileas_DestinationSprite", { type: "ring", scale: "2.00" }]
    ], page => page.evaluate(() => {
        const sprite = new Sprite_Destination();
        sprite.createBitmap();
        const bitmap = sprite.bitmap;
        const pixels = bitmap.context.getImageData(0, 0, bitmap.width, bitmap.height);
        const center = 4 * (Math.floor(bitmap.height / 2) * bitmap.width + Math.floor(bitmap.width / 2)) + 3;
        expect(bitmap.width === 96 && pixels.data.some((value, i) => i % 4 === 3 && value > 0),
            "The enlarged ring was clipped out of its bitmap");
        expect(pixels.data[center] === 0 && sprite.anchor.x === 0.5, "The enlarged ring lost its hollow center or alignment");
    }));

    test("Review: Pictures Collision rejects zero-area pictures including a rotated line", ["Phileas_PicturesCollision"],
        page => page.evaluate(() => {
            new Sprite().addChild(new Sprite_Picture(1), new Sprite_Picture(2));
            const picture = (id, x, y, sx, sy) => $gameScreen.showPicture(id, "Fixture", 1, x, y, sx, sy, 255, 0);
            const testCollision = ignore => {
                PluginManager.callCommand(new Game_Interpreter(), "Phileas_PicturesCollision", "isColliding", {
                    firstPictureId: "1", secondPictureId: "2", resultSwitchId: "3", ignoreTransparentPixels: String(ignore)
                });
                return $gameSwitches.value(3);
            };
            picture(1, 120, 120, 100, 100);
            picture(2, 120, 120, 0, 0);
            expect(!testCollision(false), "A point inside a picture was reported as having area");
            picture(2, 120, 120, 0, 100);
            $gameScreen.picture(2)._angle = 45;
            expect(!testCollision(false) && !testCollision(true), "A rotated line was reported as having area");
            picture(2, 130, 130, 100, 100);
            expect(testCollision(false), "Two positive-area pictures at the same place did not collide");
        }));

    test("Review: credits place the next line below enlarged escape-code text", [
        ["Phileas_TitleCredits", { "Credits Text": JSON.stringify("\\FS[72]First\nSecond") }]
    ], page => page.evaluate(() => {
        testTitleScene()._commandWindow.callHandler("phileasCredits");
        const scene = SceneManager._nextScene;
        scene.create();
        const window = scene._creditsWindow;
        const points = [];
        window.drawTextEx = (text, x, y) => points.push({ text, y });
        window.paint();
        const height = window.textSizeEx("\\FS[72]First").height;
        expect(points[1].y >= points[0].y + height, "The next line overlapped the larger first line");
        expect(window.overallHeight() >= points[1].y + window.lineHeight() + window.itemPadding(),
            "Credits omitted the enlarged line from the total scroll height");
    }));

    test("Review: Picture Outline preserves the native face crop with and without a filter", ["Phileas_PictureOutline"],
        page => page.evaluate(() => {
            $dataSystem.faceSize = 192;
            ImageManager.loadFace = () => new Bitmap(768, 384);
            const window = new Window_Base(new Rectangle(0, 0, 500, 300));
            const [expectedWidth, expectedHeight] = [ImageManager.standardFaceWidth, ImageManager.standardFaceHeight];
            const blits = [];
            window.contents.blt = (bitmap, sx, sy, sw, sh, dx, dy) => blits.push({ sx, sy, sw, sh, dx, dy });
            window.drawFace("Fixture", 5, 0, 0);
            expect(blits[0].sw === expectedWidth && blits[0].sh === expectedHeight && blits[0].sx === 216,
                "Without an outline the plugin changed the engine's face crop");
            Graphics._app = new PIXI.Application({ width: 256, height: 256 });
            PluginManager.callCommand(new Game_Interpreter(), "Phileas_PictureOutline", "setFace", {
                color: "255,0,0", thickness: "2"
            });
            window.drawFace("Fixture", 5, 0, 0);
            expect(blits[1].sw === expectedWidth && blits[1].sh === expectedHeight,
                "The outlined face used different dimensions");
        }));

    test("Review: MZ Action Button still starts a player-through NPC", ["Phileas_EventPassability"],
        page => page.evaluate(() => {
            const scene = testMapScene();
            const id = 1;
            const x = $gamePlayer.x + 1, y = $gamePlayer.y;
            $dataMap.events[id] = { id, x, y, note: "", pages: [] };
            const event = $gameMap._events[id] = new Game_Event(1, id);
            $dataMap.events[id].pages[0] = { list: [eventCommand(121, [1, 1, 0]), eventCommand(0)] };
            event._pageIndex = 0;
            event._trigger = 0;
            event.setThrough(false);
            event.setPriorityType(1);
            $gamePlayer.setDirection(6);
            const interact = () => $gamePlayer.checkEventTriggerThere([0, 1, 2]);
            interact();
            expect(event.isStarting(), "The fixture cannot start its action event");
            event.clearStartingFlag();
            PluginManager.callCommand(new Game_Interpreter(), "Phileas_EventPassability", "setEventPassabilityLocal", {
                eventId: String(id), passability: "1"
            });
            scene._spriteset = { _characterSprites: [new Sprite_Character(event)] };
            scene.setPhileasEventPassabilityOptions();
            expect(!$gamePlayer.isCollidedWithEvents(x, y), "Player only did not let the player through");
            interact();
            expect(event.isStarting(), "Player only stopped the Action Button event from starting");
            event.clearStartingFlag();
            event._trigger = 1;
            $gamePlayer.checkEventTriggerTouch(x, y);
            expect(!event.isStarting(), "Passing through an event fired its blocked touch trigger");
        }));
    test("Review: English and Russian editor annotations keep the intended directories and bounds", [], () => {
        const plugins = path.join(process.env.PHILEAS_REPO || path.join(__dirname, ".."), "plugins");
        const source = name => fs.readFileSync(path.join(plugins, "Phileas_" + name + ".js"), "utf8");
        const directories = [...source("EventLabel").matchAll(/@arg LabelImage\b[\s\S]*?@dir ([^\r\n]*)/g)].map(match => match[1]);
        assert.deepEqual(directories, Array(4).fill("img/pictures/"));
        assert.match(source("MessageWindowRectSettings"), /^\/\*~struct~ColorStruct:$/m);
        const exactValue = source("PointerPictureTrigger").match(/@param variableExactValue\b[^]*?(?=^\s*\* @param|\*\/)/gm);
        assert.equal(exactValue.length, 2);
        for (const annotation of exactValue) assert.match(annotation, /@min -9999999\b/);
    });

};
