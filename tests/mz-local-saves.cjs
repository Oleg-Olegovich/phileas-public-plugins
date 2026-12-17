"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const os = require("node:os");
const engine = process.argv[2];
const repository = process.env.PHILEAS_REPO || path.join(__dirname, "..");
assert(engine, "Pass the js directory of an RPG Maker MZ 1.10.0 project.");
const local = fs.mkdtempSync(path.join(os.tmpdir(), "phileas-save-recovery-"));
function engineContext() {
    const pixiClass = class {};
    // The test uses the engine's save classes and filesystem functions.
    // The graphics classes are declared by the engine but do not render here.
    const PIXI = new Proxy({}, { get: (_, property) => property === "Renderer" ? { registerPlugin() {} } : pixiClass });
    const ctx = vm.createContext({
        PIXI, console, require,
        nw: { App: { argv: [] } },
        process: { versions: { nw: "fixture" }, mainModule: { filename: path.join(local, "index.html") } },
        navigator: { userAgent: "Node", locks: null },
        location: { href: "file:///game/index.html", search: "" },
        document: { createElement: () => ({ getContext: () => ({}) }) },
        setTimeout, clearTimeout
    });
    ctx.window = ctx;
    for (const file of ["libs/pako.min.js", "rmmz_core.js", "rmmz_managers.js", "rmmz_objects.js", "rmmz_scenes.js"]) {
        vm.runInContext(fs.readFileSync(path.join(engine, file), "utf8"), ctx, { filename: file });
    }
    vm.runInContext(`
        PluginManager.setParameters("Phileas_GlobalData", {globalVariables: '["1"]'});
        $dataSystem = { gameTitle: "NW.js file storage fixture", advanced: { gameId: 911 }, switches: ["", ""], variables: ["","",""],
            optSideView: true, optFollowers: false, partyMembers: [], startMapId: 1, startX: 0, startY: 0 };
        for (const type of ["boat", "ship", "airship"]) $dataSystem[type] = { startMapId: 0, startX: 0, startY: 0, characterName: "", characterIndex: 0 };
        $dataActors = [null];
        $dataMap = { width: 1, height: 1, events: [null] };
    `, ctx);
    vm.runInContext(fs.readFileSync(path.join(repository, "plugins/Phileas_GlobalData.js"), "utf8"), ctx);
    assert(vm.runInContext('Utils.RPGMAKER_VERSION === "1.10.0" && StorageManager.isLocalMode()', ctx),
        "The fixture requires the RPG Maker MZ 1.10.0 local storage backend.");
    return ctx;
}

async function run() {
    const boot = ctx => vm.runInContext(`(async () => {
        DataManager.loadGlobalInfo();
        for (let retries = 0; !DataManager.isGlobalInfoLoaded(); retries++) {
            if (retries === 1000) throw new Error("Boot did not finish loading the save catalog.");
            await new Promise(resolve => setTimeout(resolve, 1));
        }
        DataManager.setupNewGame();
    })()`, ctx);
    try {
        const first = engineContext();
        await boot(first);
        await vm.runInContext(`(async () => {
            $gameVariables.setValue(1, 10);
            $gameVariables.setValue(2, 10);
            await DataManager.saveGame(1, () => $gameSystem.onBeforeSave());
            $gameVariables.setValue(1, 20);
            $gameVariables.setValue(2, 20);
            const saveObject = StorageManager.saveObject;
            let fileWrite;
            const entered = new Promise(resolve => { fileWrite = resolve; });
            StorageManager.saveObject = function(name, value) {
                if (name === "file1") {
                    fileWrite();
                    return new Promise(() => {});
                }
                return saveObject.call(this, name, value);
            };
            DataManager.saveGame(1, () => $gameSystem.onBeforeSave());
            await entered;
            if ((await StorageManager.loadObject("phileas_global")).variables[1] !== 20) throw Error("No write to recover");
        })()`, first);
        const journal = path.join(local, "save", "phileas_global_transaction..rmmzsave");
        const hadJournal = fs.existsSync(journal);
        const second = engineContext();
        await boot(second);
        await vm.runInContext(`(async () => {
            await DataManager.loadGame(1);
            if ($gameVariables.value(1) !== 10 || $gameVariables.value(2) !== 10) throw Error("Mixed disk save");
            if (StorageManager.localFileExists(GlobalDataManager._transactionName)) throw Error("Journal not cleared");
            $gameVariables.setValue(1, 30);
            $gameVariables.setValue(2, 30);
            await DataManager.saveGame(1, () => $gameSystem.onBeforeSave());
        })()`, second);
        assert(hadJournal, "The rollback journal was not written.");
        const third = engineContext();
        await boot(third);
        await vm.runInContext(`(async () => {
            await DataManager.loadGame(1);
            if ($gameVariables.value(1) !== 30 || $gameVariables.value(2) !== 30) throw Error("Retry was not durable");
        })()`, third);
        console.log("PASS MZ 1.10.0 local file save interrupted between globals and slot, recovered on new runtime, retried and loaded");
    } finally {
        fs.rmSync(local, { recursive: true, force: true });
    }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
