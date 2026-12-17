"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const pluginDirectory = path.join(process.env.PHILEAS_REPO || path.resolve(__dirname, ".."), "plugins");
const plugins = fs.readdirSync(pluginDirectory).filter(file => file.endsWith(".js")).map(file => path.basename(file, ".js"));
const sources = new Map(plugins.map(name => [name, fs.readFileSync(path.join(pluginDirectory, name + ".js"), "utf8")]));
const core = ["libs/pixi.js", "libs/pako.min.js", "libs/localforage.min.js", "rmmz_core.js", "rmmz_managers.js",
    "rmmz_objects.js", "rmmz_scenes.js", "rmmz_sprites.js", "rmmz_windows.js"];

function editorDefaults(name) {
    const defaults = {};
    let parameter;
    const header = sources.get(name).match(/\/\*:[ \t]*\r?\n([\s\S]*?)\*\//)?.[1] ?? "";
    for (const line of header.split(/\r?\n/)) {
        const [, tag, value = ""] = line.match(/^\s*\*\s*@(\w+)(?:[ \t]+(.*))?$/) ?? [];
        if (tag === "param") {
            parameter = value.trim();
            defaults[parameter] = "";
        } else if (["command", "arg", "help"].includes(tag)) {
            parameter = undefined;
        } else if (tag === "default" && parameter) {
            defaults[parameter] = value.trim();
        }
    }
    return defaults;
}

function silentWave() {
    const wave = Buffer.alloc(44 + 44100 * 4);
    wave.write("RIFF", 0);
    wave.writeUInt32LE(wave.length - 8, 4);
    wave.write("WAVEfmt ", 8);
    wave.writeUInt32LE(16, 16);
    wave.writeUInt16LE(1, 20);
    wave.writeUInt16LE(1, 22);
    wave.writeUInt32LE(22050, 24);
    wave.writeUInt32LE(44100, 28);
    wave.writeUInt16LE(2, 32);
    wave.writeUInt16LE(16, 34);
    wave.write("data", 36);
    wave.writeUInt32LE(wave.length - 44, 40);
    return wave;
}

async function withEngine(run, assets = {}) {
    assert(process.argv[2], "Pass the js directory of an RPG Maker MZ 1.10.0 project.");
    const bundle = core.map(file => fs.readFileSync(path.join(process.argv[2], file), "utf8")).join("\n");
    const scripts = new Map([["/engine.js", bundle]]);
    for (const [name, source] of sources) scripts.set("/plugins/" + name + ".js", source);
    const wave = silentWave();
    const server = http.createServer((request, response) => {
        const file = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
        if (scripts.has(file)) {
            response.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" }).end(scripts.get(file));
        } else if (file === "/game/") {
            response.writeHead(200, { "Content-Type": "text/html" }).end("<!doctype html><html><body></body></html>");
        } else if (/^\/game\/audio\/(?:se|bgm)\/Fixture[AB]\.ogg$/.test(file)) {
            response.writeHead(200, { "Content-Type": "audio/wav" }).end(wave);
        } else if (file in assets || file === "/game/data/FilesStamp.json") {
            const data = assets[file] ?? { audio: { bgm: { "FixtureA.ogg": true, "FixtureB.ogg": true } } };
            response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(data));
        } else {
            response.writeHead(404).end();
        }
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    let browser;
    try {
        browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ["--autoplay-policy=no-user-gesture-required"] });
        await run(browser, "http://127.0.0.1:" + server.address().port);
    } finally {
        await browser?.close();
        await new Promise(resolve => server.close(resolve));
    }
}

async function startGame(page, origin, names) {
    await page.goto(origin + "/game/");
    await page.addScriptTag({ url: origin + "/engine.js" });
    await page.evaluate(() => {
        window.expect = (condition, message) => { if (!condition) throw new Error(message); };
        expect(Utils.RPGMAKER_VERSION === "1.10.0", "Unexpected MZ core version");
        window.eventCommand = (code, parameters = [], indent = 0) => ({ code, parameters, indent });
        window.pluginCommand = (plugin, command, args = {}) => eventCommand(357, [plugin, command, command, args]);
        window.until = async predicate => {
            const deadline = performance.now() + 5000;
            while (!predicate()) {
                expect(performance.now() < deadline, "Timed out waiting for the engine");
                await new Promise(resolve => setTimeout(resolve, 0));
            }
        };
        window.testMapScene = () => {
            const scene = SceneManager._scene = new Scene_Map();
            SceneManager._nextScene = null;
            scene._active = true;
            scene.createWindowLayer();
            scene.createAllWindows();
            return scene;
        };
        window.testTitleScene = (scene = new Scene_Title()) => {
            SceneManager._scene = scene;
            SceneManager._nextScene = null;
            scene.createWindowLayer();
            scene.createCommandWindow();
            return scene;
        };
        window.setTestKey = (code, pressed) => {
            Input[pressed ? "_onKeyDown" : "_onKeyUp"]({ keyCode: code, preventDefault() {} });
            Input.update();
        };
        Graphics._width = Graphics.boxWidth = 816;
        Graphics._height = Graphics.boxHeight = 624;
        Graphics.frameCount = 0;
        Input.clear();
        TouchInput.clear();
        $dataSystem = {
            gameTitle: "Plugin Test Project", locale: "en_US", versionId: 4, currencyUnit: "G",
            startMapId: 1, startX: 2, startY: 2, partyMembers: [], optAutosave: true, optFollowers: false,
            optDisplayTp: true, optSideView: false, windowTone: [0, 0, 0, 0],
            advanced: { gameId: 800004, screenWidth: 816, screenHeight: 624, uiAreaWidth: 816, uiAreaHeight: 624,
                windowOpacity: 255, numberFontFilename: "", mainFontFilename: "", fontSize: 26 },
            switches: Array(30).fill(""), variables: Array(30).fill(""),
            sounds: Array.from({ length: 24 }, () => ({ name: "", volume: 90, pitch: 100, pan: 0 })),
            terms: { basic: [], params: [], commands: [], messages: {} },
            titleCommandWindow: { background: 0, offsetX: 0, offsetY: 0 },
            titleBgm: { name: "" }, battleBgm: { name: "" }, victoryMe: { name: "" }, defeatMe: { name: "" }
        };
        for (const vehicle of ["boat", "ship", "airship"]) {
            $dataSystem[vehicle] = { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0, bgm: { name: "" } };
        }
        $dataActors = [null]; $dataClasses = [null]; $dataCommonEvents = [null];
        $dataSkills = [null]; $dataItems = [null]; $dataWeapons = [null]; $dataArmors = [null];
        $dataEnemies = [null]; $dataTroops = [null]; $dataStates = [null]; $dataAnimations = [null];
        $dataMapInfos = [null, { id: 1, name: "Test Map" }];
        $dataMap = { width: 12, height: 12, events: [null], data: Array(12 * 12 * 6).fill(0), tilesetId: 1,
            scrollType: 0, parallaxName: "", parallaxLoopX: false, parallaxLoopY: false, parallaxSx: 0, parallaxSy: 0,
            disableDashing: false, displayName: "Test Map", note: "", meta: {} };
        $dataTilesets = [null, { id: 1, flags: [0x10], tilesetNames: Array(9).fill(""), meta: {} }];
        ImageManager.loadSystem = () => new Bitmap(768, 192);
        ImageManager.loadPicture = () => new Bitmap(144, 144);
        ImageManager.loadFace = () => new Bitmap(576, 288);
        ColorManager.loadWindowskin();
        Video._element = { style: { opacity: 0 } };
    });
    for (const entry of names) {
        const [name, overrides] = Array.isArray(entry) ? entry : [entry, {}];
        await page.evaluate(([name, params]) => PluginManager.setParameters(name, params), [name, { ...editorDefaults(name), ...overrides }]);
        await page.addScriptTag({ url: origin + "/plugins/" + encodeURIComponent(name) + ".js" });
    }
    await page.evaluate(async () => {
        const boot = new Scene_Boot();
        boot.setEncryptionInfo = boot.loadSystemImages = boot.loadPlayerData = boot.loadGameFonts = () => {};
        await StorageManager.updateForageKeys();
        boot.onDatabaseLoaded();
        DataManager.loadGlobalInfo();
        await until(() => DataManager.isGlobalInfoLoaded());
        DataManager.setupNewGame();
        $gamePlayer.performTransfer();
        expect($gameMap.mapId() === 1, "The engine did not enter the test map");
    });
}

async function inGame(browser, origin, plugins, test) {
    const context = await browser.newContext();
    try {
        const page = await context.newPage();
        page.setDefaultTimeout(5000);
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await startGame(page, origin, plugins);
        await test(page);
        assert.deepEqual(errors, []);
    } finally {
        await context.close();
    }
}

module.exports = { plugins, editorDefaults, withEngine, startGame, inGame };
