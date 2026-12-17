"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");
const { plugins, editorDefaults } = require("./mz-engine.cjs");

const mvPlugins = plugins.filter(name => name.endsWith("_MV"));
const pluginFolder = path.join(process.env.PHILEAS_REPO || path.resolve(__dirname, ".."), "plugins");
const engine = process.argv[2];
assert(engine, "Pass the path to the rpgtkoolmv/corescript checkout.");
const core = new Map();
for (const file of ["pixi.js", "pixi-tilemap.js", "pixi-picture.js", "fpsmeter.js", "lz-string.js", "iphone-inline-video.browser.js"]) {
    core.set(file, fs.readFileSync(path.join(engine, "js", "libs", file)));
}
for (const module of ["rpg_core", "rpg_managers", "rpg_objects", "rpg_scenes", "rpg_sprites", "rpg_windows"]) {
    const files = JSON.parse(fs.readFileSync(path.join(engine, module + ".json"), "utf8"));
    core.set(module + ".js", files.map(file => fs.readFileSync(path.join(engine, file), "utf8")).join("\n"));
}

const tests = mvPlugins.map(name => [name + " boot and save/load", name, {}, page => page.evaluate(() => {
    $gameParty.gainGold(31);
    $gameSystem.onBeforeSave();
    expect(DataManager.saveGame(1), "MV save failed");
    $gameParty.gainGold(4);
    expect(DataManager.loadGame(1), "MV load failed");
    $gameSystem.onAfterLoad();
    expect($gameParty.gold() === 31 && $gameMap.mapId() === 1, "Loading did not restore the saved MV state");
})]);
tests.push(["MV event priority and passability tags", "Phileas_EventPassability_MV", {}, page => page.evaluate(() => {
    for (const [id, x] of [[1, 3], [2, 4]]) {
        $dataMap.events[id] = { id, x, y: 3, name: "Fixture", note: "", pages: [] };
        const event = $gameMap._events[id] = new Game_Event(1, id);
        event.setThrough(false);
        event.setPriorityType(0);
    }
    expect($gameMap.event(1).isCollidedWithEvents(4, 3), "The plugin changed MV default event collisions");
    $dataMap.events[2].note = "<Passability:events>";
    const scene = SceneManager._scene = new Scene_Map();
    scene._spriteset = { _characterSprites: $gameMap.events().map(event => new Sprite_Character(event)) };
    scene.setPhileasEventPassabilityOptions();
    expect(!$gameMap.event(1).isCollidedWithEvents(4, 3), "The passability note did not allow passage");
})]);
tests.push(["MV Action Button still starts a player-through NPC", "Phileas_EventPassability_MV", {}, page => page.evaluate(() => {
    const id = 1;
    const x = $gamePlayer.x + 1, y = $gamePlayer.y;
    $dataMap.events[id] = { id, x, y, note: "", pages: [] };
    const event = $gameMap._events[id] = new Game_Event(1, id);
    $dataMap.events[id].pages[0] = { list: [{ code: 121, indent: 0, parameters: [1, 1, 0] }, { code: 0 }] };
    event._pageIndex = 0;
    event._trigger = 0;
    event.setThrough(false);
    event.setPriorityType(1);
    $gamePlayer.setDirection(6);
    $gamePlayer.checkEventTriggerThere([0, 1, 2]);
    expect(event.isStarting(), "The fixture cannot start its action event");
    event.clearStartingFlag();
    $dataMap.events[id].note = "<Passability:player>";
    const scene = SceneManager._scene = new Scene_Map();
    scene._spriteset = { _characterSprites: [new Sprite_Character(event)] };
    scene.setPhileasEventPassabilityOptions();
    expect(!$gamePlayer.isCollidedWithEvents(x, y), "Player passability did not let the player through");
    $gamePlayer.checkEventTriggerThere([0, 1, 2]);
    expect(event.isStarting(), "Player passability stopped the Action Button event from starting");
    event.clearStartingFlag();
    event._trigger = 1;
    $gamePlayer.checkEventTriggerTouch(x, y);
    expect(!event.isStarting(), "Passing through an event fired its blocked touch trigger");
})]);
tests.push(["MV picture commands preserve the native common event reservation", "Phileas_PointerPictureTrigger_MV", {}, page => page.evaluate(() => {
    $dataCommonEvents = [null, ...[1, 2, 3].map(id => ({ id, list: [{ code: 0, indent: 0, parameters: [] }] }))];
    const plugin = Phileas_PointerPictureTrigger;
    $gameScreen.showPicture(1, "Fixture", 0, 32, 32, 100, 100, 255, 0);
    plugin.assignAction({ pictureId: 1, action: "Click", commonEventId: 1 });
    plugin.assignGlobal({ action: "Click", commonEventId: 2 });
    const sprite = new Sprite_Picture(1);
    $gameTemp.reserveCommonEvent(3);
    sprite.onClick();
    const event = new Game_Interpreter();
    for (const id of [3, 1, 2]) {
        expect(event.setupReservedCommonEvent() && event._list === $dataCommonEvents[id].list, "MV picture reservation order changed");
    }
    const oldSave = DataManager.makeSaveContents();
    delete oldSave.globalPhileasPictureTrigger;
    DataManager.extractSaveContents(oldSave);
    sprite.onClick();
    expect(event.setupReservedCommonEvent() && event._list === $dataCommonEvents[1].list, "Loading without plugin data broke the picture");
})]);
tests.push(["MV pointer command enables and disables coordinate updates", "Phileas_UpdatePointerPosition_MV",
    { xVariable: "1", yVariable: "2", updateSwitch: "1" }, page => page.evaluate(() => {
        Graphics._canvas = document.createElement("canvas");
        Graphics._realScale = 1;
        const event = new Game_Interpreter();
        event.pluginCommand("Phileas_UpdatePointerPosition_SwitchPlugin", ["true"]);
        document.dispatchEvent(new MouseEvent("mousemove", { clientX: 13, clientY: 17 }));
        expect($gameVariables.value(1) === 13 && $gameVariables.value(2) === 17 && $gameSwitches.value(1), "The pointer values were not updated");
        event.pluginCommand("Phileas_UpdatePointerPosition_SwitchPlugin", ["false"]);
        document.dispatchEvent(new MouseEvent("mousemove", { clientX: 18, clientY: 24 }));
        expect($gameVariables.value(1) === 13, "The disabled plugin still updated the pointer");
    })]);
for (const [show, after, background] of [[false, true, "Window"], [true, true, "Dim"], [true, false, "Transparent"]]) {
    const plugin = "Ramza_PreTitleSplash_MV";
    const disclaimer = { ...JSON.parse(editorDefaults(plugin).Disclaimer), Show: String(show), After: String(after), MessageBackground: background };
    tests.push(["MV Ramza disclaimer " + [show, after, background].join("/"), plugin,
        { Disclaimer: JSON.stringify(disclaimer), Screens: "[]", WaitFrames: "12" }, page => page.evaluate(({ show, background }) => {
            SceneManager._scene = new Scene_Boot();
            SceneManager.goto(Scene_Title);
            const splash = SceneManager._nextScene;
            if (splash instanceof Scene_PretitleSplash) {
                SceneManager._scene = splash;
                splash.create();
                for (let tick = 0; tick < 12; tick++) splash._dummyWindow.update();
            }
            const scene = SceneManager._nextScene;
            if (!show) {
                expect(scene instanceof Scene_Title, "A disabled disclaimer appeared");
                return;
            }
            expect(scene instanceof Scene_Disclaimer, "The configured disclaimer did not appear");
            SceneManager._scene = scene;
            scene.create();
            const expected = ["Window", "Dim", "Transparent"].indexOf(background);
            expect($gameMessage.background() === expected && $gameMessage.choiceBackground() === expected, "Wrong disclaimer background");
            $gameMessage.onChoice(0);
            expect(SceneManager._nextScene instanceof Scene_Title || SceneManager._nextScene instanceof Scene_PretitleSplash,
                "Accepting the disclaimer did not advance the splash sequence");
        }, { show, background })]);
}

async function main() {
    const scripts = new Map([["/engine.js", [...core.values()].join("\n")]]);
    for (const name of mvPlugins) scripts.set("/plugins/" + name + ".js", fs.readFileSync(path.join(pluginFolder, name + ".js")));
    const server = http.createServer((request, response) => {
        const route = new URL(request.url, "http://localhost").pathname;
        if (scripts.has(route)) response.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" }).end(scripts.get(route));
        else if (route === "/game/") response.writeHead(200, { "Content-Type": "text/html" }).end("<!doctype html><html><body></body></html>");
        else response.writeHead(404).end();
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    const origin = "http://127.0.0.1:" + server.address().port;
    const filter = new RegExp(process.env.PHILEAS_TEST_FILTER ?? ".", "i");
    let browser, passed = 0;
    const chosen = tests.filter(([name]) => filter.test(name));
    assert(chosen.length, "The filter matched no tests.");
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
        for (const [label, plugin, params, run] of chosen) {
            const context = await browser.newContext();
            try {
                const page = await context.newPage();
                const errors = [];
                page.on("pageerror", error => errors.push(error.message));
                await page.goto(origin + "/game/");
                await page.addScriptTag({ url: origin + "/engine.js" });
                await page.evaluate(([plugin, params]) => {
                    window.expect = (condition, message) => { if (!condition) throw new Error(message); };
                    Graphics._width = Graphics.boxWidth = 816;
                    Graphics._height = Graphics.boxHeight = 624;
                    ImageManager.loadSystem = () => new Bitmap(768, 192);
                    ImageManager.loadPicture = () => new Bitmap(100, 100);
                    $dataSystem = { gameTitle: "MV fixture", locale: "en_US", versionId: 1, windowTone: [0, 0, 0, 0],
                        partyMembers: [], startMapId: 1, startX: 2, startY: 2, switches: Array(10).fill(""), variables: Array(10).fill(""),
                        sounds: Array.from({ length: 24 }, () => ({ name: "" })) };
                    for (const vehicle of ["boat", "ship", "airship"]) {
                        $dataSystem[vehicle] = { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0 };
                    }
                    $dataActors = [null]; $dataCommonEvents = [null]; $dataClasses = [null]; $dataItems = [null]; $dataSkills = [null];
                    $dataMapInfos = [null, { id: 1, name: "Map" }];
                    $dataTilesets = [null, { id: 1, flags: [0x10], tilesetNames: Array(9).fill("") }];
                    $dataMap = { width: 12, height: 12, events: [null], data: Array(12 * 12 * 6).fill(0), tilesetId: 1,
                        scrollType: 0, parallaxName: "", parallaxLoopX: false, parallaxLoopY: false, note: "", meta: {} };
                    Input.clear();
                    TouchInput.clear();
                    PluginManager.setParameters(plugin, params);
                }, [plugin, { ...editorDefaults(plugin), ...params }]);
                await page.addScriptTag({ url: origin + "/plugins/" + plugin + ".js" });
                await page.evaluate(() => {
                    DataManager.setupNewGame();
                    $gamePlayer.performTransfer();
                    expect($gameMap.mapId() === 1, "MV did not enter the test map");
                });
                await run(page);
                assert.deepEqual(errors, []);
                console.log("PASS " + label);
                passed++;
            } catch (error) {
                console.error("FAIL " + label + "\n" + error.stack);
            } finally {
                await context.close();
            }
        }
    } finally {
        await browser?.close();
        await new Promise(resolve => server.close(resolve));
    }
    console.log(passed + "/" + chosen.length + " MV scenarios passed.");
    if (passed !== chosen.length) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exitCode = 1; });
