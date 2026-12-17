"use strict";

const assert = require("node:assert/strict");
const { plugins, withEngine, startGame, inGame } = require("./mz-engine.cjs");

const tests = [];
function test(name, plugins, run) { tests.push({ name, plugins, run }); }

const globals = ["Phileas_GlobalData", { globalSwitches: '["1"]', globalVariables: '["1"]' }];
const fm = "Phileas_FileManager";
for (const order of ["without File Manager", "File Manager first", "File Manager last"]) {
    for (const quick of [true, false]) {
        for (const file of ["file1", "named-slot"]) {
            const plugin = quick ? ["Phileas_QuickSave", { saveFile: file }] : "Phileas_SaveManager";
            const names = order === "File Manager first" ? [fm, globals, plugin]
                : order === "File Manager last" ? [plugin, globals, fm] : [plugin, globals];
            test([quick ? "Quick Save" : "Save Manager", file, order].join(", "), names, async (page, origin) => {
                const saveOrLoad = async (operation, value, flag) => page.evaluate(async ({ quick, file, operation, value, flag }) => {
                    if (operation === "load") testTitleScene();
                    else testMapScene();
                    const invoke = async operation => {
                        if (quick) {
                            if (operation === "load") {
                                await DataManager.quickLoad();
                            } else {
                                SceneManager.onKeyDown({ keyCode: 117 });
                                const pending = DataManager.quickSave();
                                expect(pending && DataManager.quickSave() === pending, "Repeated F6 did not join the pending save");
                                await pending;
                            }
                        } else {
                            const event = new Game_Interpreter();
                            event.setup([pluginCommand("Phileas_SaveManager", operation, { file }), eventCommand(0)]);
                            event.update();
                            expect(event.isRunning(), "Save Manager did not wait for the operation");
                            await until(() => {
                                event.update();
                                return !event.isRunning() || SceneManager.isSceneChanging();
                            });
                        }
                    };
                    const setState = (flag, value) => {
                        $gameSwitches.setValue(1, flag);
                        $gameVariables.setValue(1, { nested: { value } });
                        $gameVariables.setValue(2, value);
                        Graphics.frameCount = value * 60;
                    };
                    if (operation === "load") {
                        await invoke("load");
                        expect(SceneManager._nextScene instanceof Scene_Map, "Loading from the title did not open the map");
                        expect($gameSwitches.value(1) === flag && $gameVariables.value(1).nested.value === value &&
                            $gameVariables.value(2) === value, "The reopened game differs from the committed save");
                        return;
                    }
                    setState(flag, value);
                    if (operation === "retry") {
                        await invoke("save");
                        return;
                    }
                    const saveObject = StorageManager.saveObject;
                    try {
                        let entered, release;
                        const enteredGlobalWrite = new Promise(resolve => { entered = resolve; });
                        const gate = new Promise(resolve => { release = resolve; });
                        StorageManager.saveObject = function(name, data) {
                            if (name === "phileas_global") {
                                entered();
                                return gate.then(() => saveObject.call(this, name, data));
                            }
                            return saveObject.call(this, name, data);
                        };
                        const saving = invoke("save");
                        await Promise.race([enteredGlobalWrite, saving.then(() => { throw new Error("No global write"); })]);
                        $gameVariables.value(1).nested.value = 20;
                        $gameSwitches.setValue(1, true);
                        $gameVariables.setValue(2, 20);
                        Graphics.frameCount = 1200;
                        release();
                        await saving;
                        const slot = await StorageManager.loadObject(file);
                        const global = await StorageManager.loadObject("phileas_global");
                        expect(slot.variables.value(2) === value && slot.variables.value(1).nested.value === value &&
                            global.switches[1] === flag && global.variables[1].nested.value === value,
                            "The slot and Global Data came from different frames");
                        if (file === "file1") expect(DataManager.savefileInfo(1).playtime === "00:00:10", "The catalog came from a later frame");

                        let failures = 0;
                        SoundManager.playBuzzer = () => failures++;
                        const files = file === "file1" ? ["phileas_global", file, "global"] : ["phileas_global", file];
                        const originals = await Promise.all(files.map(name => StorageManager.loadZip(name)));
                        for (const rejected of files) {
                            StorageManager.saveObject = async function(name, data) {
                                const result = await saveObject.call(this, name, data);
                                if (name === rejected) throw new Error("Write failed for " + name);
                                return result;
                            };
                            await invoke("save");
                            for (const [index, name] of files.entries()) {
                                expect(await StorageManager.loadZip(name) === originals[index], "Failure writing " + rejected + " left " + name + " changed");
                            }
                            expect($gameSwitches.value(1), "A failed save replaced the running game");
                        }
                        expect(failures === files.length, "Write failures were not reported exactly once");
                    } finally {
                        StorageManager.saveObject = saveObject;
                    }
                }, { quick, file, operation, value, flag });
                await saveOrLoad("save", 10, false);
                await startGame(page, origin, names);
                await saveOrLoad("load", 10, false);
                await saveOrLoad("retry", 30, true);
                await startGame(page, origin, names);
                await saveOrLoad("load", 30, true);
            });
        }
    }
}

test("Global Data isolates cached values from live object mutations", [globals], page => page.evaluate(async () => {
    $gameVariables.setValue(1, { nested: { value: 7 } });
    const event = new Game_Interpreter();
    event.setup([pluginCommand("Phileas_GlobalData", "saveData"), eventCommand(0)]);
    await until(() => { event.update(); return !event.isRunning(); });
    DataManager.setupNewGame();
    $gameVariables.value(1).nested.value = 11;
    DataManager.setupNewGame();
    expect($gameVariables.value(1).nested.value === 7, "An uncommitted mutation overwrote the cached value");
}));

for (const quick of [true, false]) {
    const file = "legacy-globals";
    const savePlugin = quick ? ["Phileas_QuickSave", { saveFile: file }] : "Phileas_SaveManager";
    test((quick ? "Quick Save" : "Save Manager") + " can write a named slot with the legacy Global Data API", [globals, savePlugin],
        page => page.evaluate(async ({ quick, file }) => {
            delete GlobalDataManager.saveSlot;
            testMapScene();
            $gameSwitches.setValue(1, true);
            $gameParty.gainGold(19);
            if (quick) {
                await DataManager.quickSave();
            } else {
                const interpreter = new Game_Interpreter();
                interpreter.setup([pluginCommand("Phileas_SaveManager", "save", { file }), eventCommand(0)]);
                await until(() => { interpreter.update(); return !interpreter.isRunning(); });
            }
            expect((await StorageManager.loadObject(file))?.party.gold() === 19 &&
                (await StorageManager.loadObject("phileas_global"))?.switches[1], "The legacy plugin API did not save both files");
        }, { quick, file }));
}

for (const combine of [false, true]) {
    test("All choices hidden, combineChoices=" + combine, [["Phileas_ChoicesManager", { combineChoices: String(combine) }]], page => page.evaluate(combine => {
        const scene = testMapScene();
        const block = (text, id, cancel = -1) => [eventCommand(102, [[text], cancel, 0, 2, 0]),
            eventCommand(402, [0, text]), eventCommand(121, [id, id, 0], 1), eventCommand(0, [], 1),
            ...(cancel === -2 ? [eventCommand(403), eventCommand(121, [5, 5, 0], 1), eventCommand(0, [], 1)] : []), eventCommand(404)];
        const hide = id => pluginCommand("Phileas_ChoicesManager", "hideChoice", { id: String(id), condition: "true" });
        const event = new Game_Interpreter();
        event.setup([...block("Visible", 2), hide(1), ...(combine ? [hide(2)] : []),
            ...block("Hidden", 3, -2), ...(combine ? block("Also hidden", 4, -2) : []), eventCommand(0)]);
        event.update();
        scene._messageWindow.startInput();
        scene._choiceListWindow.callOkHandler();
        event.update();
        expect($gameSwitches.value(2), "The visible choice did not run");
        expect(![3, 4, 5].some(id => $gameSwitches.value(id)), "An invisible choice or a cancel branch ran");
        expect(!event.isRunning() && !$gameMessage.isChoice(), "The event did not finish");
    }, combine));
}

for (const legacy of [false, true]) {
    test("Variable-height text and final choice, legacy queue=" + legacy, ["Phileas_TextWrap", "Phileas_ChoicesManager"], page => page.evaluate(legacy => {
        const scene = testMapScene();
        const message = scene._messageWindow;
        const lines = Array.from({ length: 12 }, (_, i) => "Line" + String(i + 1).padStart(2, "0"));
        const event = new Game_Interpreter();
        event.setup([pluginCommand("Phileas_ChoicesManager", "hideChoice", { id: "1", condition: "true" }),
            eventCommand(101, ["", 0, 0, 2, ""]),
            ...lines.map((line, i) => eventCommand(401, [i === 4 ? "\\FS[72]" + line + "\\FS[26]" : line])),
            eventCommand(102, [["Hidden", "Continue"], -1, 1, 2, 0]), eventCommand(402, [1, "Continue"]),
            eventCommand(121, [2, 2, 0], 1), eventCommand(404), eventCommand(0)]);
        event.update();
        if (legacy) $gameMessage._nextTexts = $gameMessage._texts.splice(4);
        const drawText = message.contents.drawText;
        const drawn = [];
        message.contents.drawText = function(text, ...args) {
            drawn.push(text);
            return drawText.call(this, text, ...args);
        };
        for (let frame = 0; frame < 500 && !scene._choiceListWindow.active; frame++) {
            if (message.updateWait()) continue;
            if (message.pause) {
                setTestKey(13, true);
                message.updateInput();
                setTestKey(13, false);
            } else if (!message._textState && message.canStart()) {
                message.startMessage();
            } else {
                message.updateMessage();
            }
        }
        const seen = drawn.join("").match(/Line\d+/g) ?? [];
        expect(seen.join() === lines.join(), "Text reached the choice out of order: " + seen.join());
        expect(scene._choiceListWindow.active && $gameMessage.choices().join() === "Continue", "The choice did not open after the last page");
        scene._choiceListWindow.callOkHandler();
        event.update();
        expect($gameSwitches.value(2), "The last choice led to the wrong branch");
    }, legacy));
}

const skipping = "Phileas_SkippingMessages";
const options = ["Phileas_OptionsManager", { MessageSpeedOption: JSON.stringify({
    AddMessageSpeed: "true", MessageSpeedOptionName: "Message speed", Position: "Top", MessageSpeedMax: "10", DefaultSpeed: "2"
}) }];
for (const order of [[options, skipping], [skipping, options]]) {
    test("Text speed and skipping with " + (order[0] === options ? "Options Manager" : "Skipping Messages") + " first", order, page => page.evaluate(() => {
        const call = (command, args = {}) => PluginManager.callCommand(new Game_Interpreter(), "Phileas_SkippingMessages", command, args);
        const step = key => {
            $gameMessage.clear();
            const window = testMapScene()._messageWindow;
            $gameMessage.add("A message with more than one character.");
            window.startMessage();
            if (key) setTestKey(key, true);
            window.updateMessage();
            if (key) setTestKey(key, false);
            return window;
        };
        const slow = window => window._textState.index === 1 && window._waitCount === 7;
        call("setSkipKey", { keyName: "shift", keyCode: "16" });
        call("setSkipSpeed", { skipSpeed: "Fast" });
        expect(slow(step()), "Configured text speed was lost");
        expect(step(16)._textState === null && !$gameMessage.hasText(), "Fast skip did not advance the message");
        call("disableSkip");
        expect(slow(step(16)), "Disabling skip changed the text speed");
        call("enableSkip");
        call("disableFastForward");
        expect(slow(step(13)), "Disabling native fast-forward changed the text speed");
        ConfigManager.applyData({ messageSpeed: 10 });
        expect(step()._textState === null, "Maximum speed did not display the message immediately");
    }));
}

test("Skipping Messages resets disabled flags on New Game", [skipping], page => page.evaluate(async () => {
    for (const command of ["disableSkip", "disableFastForward"]) {
        PluginManager.callCommand(new Game_Interpreter(), "Phileas_SkippingMessages", command, {});
    }
    $gameSystem.onBeforeSave();
    await DataManager.saveGame(1);
    const canSkip = () => {
        const window = testMapScene()._messageWindow;
        $gameMessage.clear();
        $gameMessage.add("A test message.");
        window.startMessage();
        setTestKey(17, true);
        window.updateMessage();
        setTestKey(17, false);
        return window._textState === null;
    };
    await DataManager.loadGame(1);
    expect(!canSkip(), "Loading failed to restore disabled skip");
    testTitleScene().commandNewGame();
    expect(canSkip(), "New Game inherited the previous game's disabled skip");
}));

const actionButton = "Phileas_ActionButtonSettings";
for (const order of [[actionButton, skipping], [skipping, actionButton]]) {
    test("Action Button Settings and Skipping Messages with " + order[0] + " first", order, page => page.evaluate(() => {
        const event = new Game_Interpreter();
        const run = command => {
            PluginManager.callCommand(event, "Phileas_ActionButtonSettings", command, {});
            $gameMessage.clear();
            $gameMessage.add("A test message.");
            const window = testMapScene()._messageWindow;
            window.startMessage();
            setTestKey(13, true);
            window.updateMessage();
            setTestKey(13, false);
            return window._textState;
        };
        expect(run("disableFastForward")?.index === 1, "OK accelerated the message even though Action Button Settings disabled it");
        expect(run("enableOnlyMessagesFastForward") === null, "OK did not accelerate the message when explicitly enabled");
    }));
}

for (const kind of ["dialogue", "choice", "silent event"]) {
    test("Open Menu Plus from " + kind, ["Phileas_OpenMenuPlus"], page => page.evaluate(kind => {
        const scene = testMapScene();
        const event = $gameMap._interpreter;
        const commands = kind === "dialogue" ? [eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["A dialogue."])]
            : kind === "choice" ? [eventCommand(102, [["First", "Second"], -2, 0, 2, 0]), eventCommand(404)]
                : [eventCommand(230, [300])];
        event.setup([...commands, eventCommand(0)]);
        event.update();
        if (kind === "choice") {
            scene._messageWindow.startInput();
            scene._choiceListWindow.select(1);
            scene._choiceListWindow.update();
        }
        expect($gameMap.isEventRunning() && $gameMessage.isBusy() === (kind !== "silent event"), "Fixture did not start the event");
        // Keep the engine menu and window input paths. Omit map rendering in the fixture.
        scene.updateMainMultiply = scene.updateWaitCount = scene.updateEncounter = scene.updateCallDebug = () => {};
        scene._spriteset = { isAnimationPlaying: () => false };
        $gameSystem.disableMenu();
        setTestKey(27, true); scene.update(); setTestKey(27, false);
        expect(!SceneManager.isSceneChanging(), "Escape bypassed the disabled menu setting");
        $gameSystem.enableMenu();
        setTestKey(27, true); scene.update(); setTestKey(27, false);
        expect(SceneManager._nextScene instanceof Scene_Menu && event.isRunning(), "Escape did not open the menu while the event was running");
        if (kind === "choice") expect($gameMessage.isChoice() && scene._choiceListWindow.index() === 1, "Escape changed the highlighted choice");
    }, kind));
}

test("Open Menu Plus restores the visible choice and its mapped branch", ["Phileas_ChoicesManager", "Phileas_OpenMenuPlus"],
    page => page.evaluate(async () => {
        let scene = testMapScene();
        const event = $gameMap._interpreter;
        event.setup([pluginCommand("Phileas_ChoicesManager", "hideChoice", { id: "1", condition: "true" }),
            eventCommand(102, [["Hidden", "First", "Second"], -1, 1, 2, 0]), eventCommand(402, [2, "Second"]),
            eventCommand(121, [3, 3, 0], 1), eventCommand(0, [], 1), eventCommand(404), eventCommand(0)]);
        event.update();
        scene._messageWindow.startInput();
        scene._choiceListWindow.select(1);
        scene._choiceListWindow.update();
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        await DataManager.loadGame(1);
        scene = testMapScene();
        $gameMap._interpreter.update();
        scene._messageWindow.startInput();
        expect($gameMessage.choices().join() === "First,Second" && scene._choiceListWindow.index() === 1,
            "Loading changed the visible choices or highlighted item");
        scene._choiceListWindow.callOkHandler();
        $gameMap._interpreter.update();
        expect($gameSwitches.value(3), "The restored choice executed the wrong branch");
    }));

test("Open Menu Plus restores dialogue after a fully hidden choice", ["Phileas_ChoicesManager", "Phileas_OpenMenuPlus"],
    page => page.evaluate(async () => {
        $gameMap._interpreter.setup([pluginCommand("Phileas_ChoicesManager", "hideChoice", { id: "1", condition: "true" }),
            eventCommand(102, [["Hidden"], -1, 0, 2, 0]), eventCommand(404),
            eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["After the hidden choice"]), eventCommand(0)]);
        $gameMap._interpreter.update();
        expect($gameMessage.allText() === "After the hidden choice" && !$gameMessage.isChoice(), "Dialogue fixture did not start");
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        await DataManager.loadGame(1);
        $gameMap._interpreter.update();
        expect($gameMessage.allText() === "After the hidden choice", "The old choice prevented restoration of the current dialogue");
    }));

test("Open Menu Plus restores dialogue from an older save with a stale choice interpreter", ["Phileas_OpenMenuPlus"],
    page => page.evaluate(async () => {
        const event = $gameMap._interpreter;
        event.setup([eventCommand(101, ["", 0, 0, 2, ""]), eventCommand(401, ["Saved dialogue"]), eventCommand(0)]);
        event.update();
        $gameSystem.onBeforeSave();
        const contents = DataManager.makeSaveContents();
        delete contents.message;
        contents.interpreters = [{ stateKey: event.getStateKey(), state: {
            index: event._index - 1, depth: event._depth, selectedChoice: null, message: $gameMessage
        } }];
        await StorageManager.saveObject("file1", contents);
        await DataManager.loadGame(1);
        $gameMap._interpreter.update();
        expect($gameMessage.allText() === "Saved dialogue", "Loading an older save lost its pending dialogue");
    }));

test("Audio SE loop stops at the title and resumes from a save", ["Phileas_AudioManager"], async page => {
    await page.evaluate(() => {
        expect(WebAudio.initialize(), "No Web Audio context");
        PluginManager.callCommand(new Game_Interpreter(), "Phileas_AudioManager", "playLoopingSe", {
            name: "FixtureA", volume: "65", pitch: "120", pan: "-15"
        });
        window.originalLoop = AudioManager._seBuffers[0];
    });
    await page.mouse.click(15, 15);
    await page.waitForFunction(() => originalLoop.isReady() && originalLoop.isPlaying() && originalLoop.seek() > 0);
    await page.evaluate(async () => {
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        new Scene_GameEnd().commandToTitle();
        const title = testTitleScene(SceneManager._nextScene);
        title.playTitleMusic();
        expect(!originalLoop.isPlaying() && !AudioManager._seBuffers.includes(originalLoop), "The SE loop survived at the title");
        title.commandNewGame();
        expect(!$gameSystem.isLoopingSePlaying(), "New Game inherited the previous loop");
        await DataManager.loadGame(1);
        $gameSystem.onAfterLoad();
    });
    await page.waitForFunction(() => AudioManager._seBuffers[0]?.isReady() && AudioManager._seBuffers[0].seek() > 0);
    await page.evaluate(() => {
        expect(AudioManager._seBuffers.length === 1 && AudioManager._seBuffers[0] !== originalLoop && $gameSystem.isLoopingSePlaying(),
            "Load did not restore one fresh loop");
        const { name, volume, pitch, pan } = $gameSystem._loopingSE;
        expect(name === "FixtureA" && volume === 65 && pitch === 120 && pan === -15, "Loading changed the SE parameters");
        PluginManager.callCommand(new Game_Interpreter(), "Phileas_AudioManager", "playLoopingSeSafe", { name: "FixtureB" });
        expect($gameSystem._loopingSE.name === "FixtureA", "Safe playback replaced the current loop");
        DataManager.setupNewGame();
        expect(AudioManager._seBuffers.length === 0, "A direct New Game left an active loop");
    });
});

test("Audio playlist releases a track reused in the title", ["Phileas_AudioManager", fm], async page => {
    await page.evaluate(async () => {
        expect(WebAudio.initialize(), "No Web Audio context");
        await Phileas_FileManager.loadCache();
        const event = new Game_Interpreter();
        PluginManager.callCommand(event, "Phileas_AudioManager", "launchPlaylistFromDir", {
            dir: "", volume: "70", pitch: "100", pan: "0", random: "false", loop: "true"
        });
        expect(AudioManager._currentBgm.name === "FixtureA", "Directory playlist did not start");
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        const playlistBuffer = AudioManager._bgmBuffer;
        $dataSystem.titleBgm = { name: "FixtureA", volume: 90, pitch: 100, pan: 0 };
        event.setup([eventCommand(354), eventCommand(0)]);
        event.update();
        testTitleScene(SceneManager._nextScene).playTitleMusic();
        expect(AudioManager._bgmBuffer !== playlistBuffer && AudioManager._bgmBuffer._loop, "Title inherited the non-looping playlist track");
        await DataManager.loadGame(1);
        $gameSystem.onAfterLoad();
        expect($gameSystem._playlist.id === 1 && AudioManager._currentBgm.name === "FixtureA" && !AudioManager._bgmBuffer._loop,
            "Loading did not resume the saved playlist track");
    });
    await page.waitForFunction(() => AudioManager._bgmBuffer?.isReady() && AudioManager._bgmBuffer.isPlaying());
});

test("Picture Outline parses documented RGB colors", ["Phileas_PictureOutline"], page => page.evaluate(() => {
    PluginManager.callCommand(new Game_Interpreter(), "Phileas_PictureOutline", "setSeveral", {
        pictureNumbers: '["1","2"]', thickness: "3", color: "rgb(12, 34, 56)", backing: "false", isInner: "false"
    });
    expect(DataManager.makeSaveContents().phileasOutlinePictureFilters[0].color === 0x0c2238, "The outline used the wrong RGB color");
}));

test("Picture Outline replaces an existing outline and reloads it", ["Phileas_PictureOutline"], page => page.evaluate(async () => {
    const call = (command, args) => PluginManager.callCommand(new Game_Interpreter(), "Phileas_PictureOutline", command, args);
    call("setSeveral", { pictureNumbers: '["1","2"]', thickness: "3", color: "0x0c2238", backing: "false", isInner: "false" });
    const recorded = () => DataManager.makeSaveContents().phileasOutlinePictureFilters;
    for (let i = 0; i < 2; i++) call("set", { pictureNumber: "1", thickness: "5", color: "#00ff00", backing: "false", isInner: "true" });
    expect(recorded().length === 2 && recorded().filter(filter => filter.phileasPictureNumbers.includes(1)).length === 1,
        "Repeated outline commands kept obsolete filters in the save");
    $gameSystem.onBeforeSave();
    await DataManager.saveGame(1);
    await DataManager.loadGame(1);
    expect(recorded().some(filter => filter.isInner && filter.thickness === 5 && filter.color === 0x00ff00), "Loading lost the inner outline");
    call("eraseSeveral", { pictureNumbers: '["1","2"]' });
    expect(!recorded().length, "Erase several left a picture outline defined");
}));

test("Event Passability preserves default event-to-event collision", ["Phileas_EventPassability"], page => page.evaluate(() => {
    for (const [id, x] of [[1, 3], [2, 4]]) {
        $dataMap.events[id] = { id, x, y: 3, name: "Fixture", note: "", pages: [] };
        const event = $gameMap._events[id] = new Game_Event(1, id);
        event.setThrough(false);
        event.setPriorityType(0);
    }
    const moving = $gameMap.event(1);
    const call = (command, args) => PluginManager.callCommand(new Game_Interpreter(), "Phileas_EventPassability", command, args);
    call("setEventPassabilityLocal", { eventId: "1", passability: "0" });
    expect(moving.isCollidedWithEvents(4, 3), "Default removed collision with a below-player event");
    call("setEventPassabilityGlobal", { mapId: "1", eventId: "2", passability: "2" });
    expect(!moving.isCollidedWithEvents(4, 3), "Other events only did not allow passage through the target");
}));

test("Pictures Collision reads the current picture before the sprite updates", ["Phileas_PicturesCollision"], page => page.evaluate(() => {
    const bitmap = new Bitmap(20, 20);
    bitmap.fillAll("#ffffff");
    ImageManager.loadPicture = name => name === "Solid" ? bitmap : new Bitmap(20, 20);
    new Sprite().addChild(new Sprite_Picture(1), new Sprite_Picture(2));
    const check = () => pluginCommand("Phileas_PicturesCollision", "isColliding", {
        firstPictureId: "1", secondPictureId: "2", resultSwitchId: "3", ignoreTransparentPixels: "true"
    });
    const show = (id, name, x) => eventCommand(231, [id, name, 0, 0, x, 10, 100, 100, 255, 0]);
    const run = (...list) => {
        const event = new Game_Interpreter();
        event.setup([...list, eventCommand(0)]);
        event.update();
    };
    run(show(1, "Solid", 10), show(2, "Solid", 35), check());
    expect(!$gameSwitches.value(3), "Separated pictures were reported as colliding");
    run(show(2, "Solid", 20), check());
    expect($gameSwitches.value(3), "The collision check used the previous picture position");
    run(show(2, "Transparent", 20), check());
    expect(!$gameSwitches.value(3), "The collision check used the previous opaque pixels");
}));

require("./mz-commands.cjs")(test);
require("./mz-review-regressions.cjs")(test);

test("A stock MZ save opens with the updated plugins", [], async (page, origin) => {
    await page.evaluate(async () => {
        $gameParty.gainGold(17);
        $gameVariables.setValue(3, "Before installing the plugins");
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
    });
    await startGame(page, origin, [fm, globals, "Phileas_SaveManager", "Phileas_AudioManager", skipping,
        "Phileas_ChoicesManager", "Phileas_TextWrap", "Phileas_OpenMenuPlus", "Phileas_PictureOutline", "Phileas_MovementController"]);
    await page.evaluate(async () => {
        await DataManager.loadGame(1);
        $gameSystem.onAfterLoad();
        expect($gameParty.gold() === 17 && $gameVariables.value(3) === "Before installing the plugins" &&
            $gameSystem.isAutosaveEnabled() && !$gameSystem.isLoopingSePlaying(), "A plugin expected fields absent from the old save");
    });
});

for (const plugin of plugins.filter(name => !name.endsWith("_MV") && name !== "xlsx")) {
    const names = plugin === "Phileas_LanguageLocalisation" ? [fm, plugin] : [plugin];
    test("Default launch and save/load for " + plugin, names, page => page.evaluate(async () => {
        $gameParty.gainGold(31);
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        $gameParty.gainGold(4);
        await DataManager.loadGame(1);
        $gameSystem.onAfterLoad();
        expect($gameParty.gold() === 31 && $gameMap.mapId() === 1, "Loading failed to restore the saved party or map");
    }));
}

withEngine(async (browser, origin) => {
    const filter = new RegExp(process.env.PHILEAS_TEST_FILTER ?? ".", "i");
    const chosen = tests.filter(({ name }) => filter.test(name));
    assert(chosen.length, "The filter matched no tests.");
    let next = 0;
    let passed = 0;
    await Promise.all(Array.from({ length: 3 }, async () => {
        while (next < chosen.length) {
            const { name, plugins, run } = chosen[next++];
            try {
                await inGame(browser, origin, plugins, page => run(page, origin));
                console.log("PASS " + name);
                passed++;
            } catch (error) {
                console.error("FAIL " + name + "\n" + error.stack);
            }
        }
    }));
    console.log(passed + "/" + chosen.length + " MZ scenarios passed.");
    if (passed !== chosen.length) process.exitCode = 1;
}).catch(error => { console.error(error); process.exitCode = 1; });
