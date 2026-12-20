"use strict";

module.exports = function addCommandTests(test) {
    test("Global Data named commands store, read, and clear values", ["Phileas_GlobalData"], page => page.evaluate(async () => {
        const call = (name, args) => PluginManager.callCommand(new Game_Interpreter(), "Phileas_GlobalData", name, args);
        $gameSwitches.setValue(2, true);
        $gameVariables.setValue(2, 31);
        call("addSwitchData", { key: "completed", switch: "2" });
        call("addVariableData", { key: "score", variable: "2" });
        call("addTextData", { key: "name", text: "Phileas" });
        call("addNumberData", { key: "amount", number: "2.5" });
        call("saveData", {});
        await GlobalDataManager.flush();
        DataManager.setupNewGame();
        call("getSwitchDataByKey", { key: "completed", switch: "3" });
        call("getDataByKey", { key: "score", variable: "3" });
        call("getDataByKey", { key: "name", variable: "4" });
        call("getDataByKey", { key: "amount", variable: "5" });
        expect($gameSwitches.value(3) && $gameVariables.value(3) === 31 && $gameVariables.value(4) === "Phileas" &&
            $gameVariables.value(5) === 2, "The stored values did not make the round trip");
        call("clearDataByKey", { key: "name" });
        expect(!Object.hasOwn(GlobalDataManager._data, "name"), "The named key was not removed");
        call("clearAllData", {});
        expect(!Object.keys(GlobalDataManager._data).length, "The named values were not cleared");
    }));

    test("File Manager writes, lists, and removes nested browser files", ["Phileas_FileManager"], page => page.evaluate(async () => {
        const manager = Phileas_FileManager;
        const file = "data/test/nested.json";
        await manager.writeJsonFile(file, { values: [12, "тест"] });
        expect(manager.fileExistsSync(file) && manager.getFilesInDirectory("data/test").includes("nested.json"), "The new file was absent from listings");
        expect((await manager.readJsonFile(file)).values.join() === "12,тест", "IndexedDB did not round trip JSON");
        await manager.removeFile(file);
        expect(!manager.fileExistsSync(file), "The removed file still exists");
    }));

    const hotkey = { "Device type": "Keyboard", "Key number": "75", "Key name": "", Switch: "3" };
    test("Game Hot Keys toggles the configured switch and can be disabled", [["Phileas_GameHotKeys", { Switches: JSON.stringify([JSON.stringify(hotkey)]) }]],
        page => page.evaluate(() => {
            const trigger = () => document.dispatchEvent(new KeyboardEvent("keydown", { keyCode: 75 }));
            trigger();
            expect($gameSwitches.value(3), "The configured key did not toggle the switch");
            const event = new Game_Interpreter();
            PluginManager.callCommand(event, "Phileas_GameHotKeys", "setHotKeysState", { enableHotKeys: "false" });
            trigger();
            expect($gameSwitches.value(3), "The disabled hotkey still toggled the switch");
            PluginManager.callCommand(event, "Phileas_GameHotKeys", "setHotKeysState", { enableHotKeys: "true" });
            trigger();
            expect(!$gameSwitches.value(3), "The reenabled hotkey did not toggle back");
        }));

    test("Movement Controller inverts input and persists a movement lock", ["Phileas_MovementController"], page => page.evaluate(async () => {
        const event = new Game_Interpreter();
        const call = (name, args = {}) => PluginManager.callCommand(event, "Phileas_MovementController", name, args);
        call("switchInversion", { horizontalInversion: "true", verticalInversion: "false" });
        setTestKey(37, true);
        expect($gamePlayer.getInputDirection() === 6, "Left input was not inverted");
        setTestKey(37, false);
        call("disallowPlayerMovement");
        $gameSystem.onBeforeSave();
        await DataManager.saveGame(1);
        call("allowPlayerMovement");
        await DataManager.loadGame(1);
        expect(DataManager.makeSaveContents().phileasStopPlayer, "Loading lost the movement lock");
    }));

    for (const plugin of ["Phileas_Cursor", "Phileas_SimpleCursor"]) {
        test(plugin + " applies and hides a configured cursor", [plugin], page => page.evaluate(async plugin => {
            const event = new Game_Interpreter();
            const call = (command, args = {}) => PluginManager.callCommand(event, plugin, command, args);
            testMapScene();
            call("setDefaultCursor", { cursorData: JSON.stringify({
                CursorPicture: "FixtureCursor", CursorPictureOnClick: "FixturePressed", CursorXOffset: "3", CursorYOffset: "4",
                CursorFramesNumber: "1", CursorClickFramesNumber: "1"
            }) });
            await until(() => document.body.style.cursor.includes("FixtureCursor"));
            call("hide");
            expect(document.body.style.cursor === "none", "The hide command did not hide the cursor");
            call("show");
            await until(() => document.body.style.cursor.includes("FixtureCursor"));
        }, plugin));
    }

    test("Cursor applies settings to sparse map event IDs", ["Phileas_Cursor"], page => page.evaluate(() => {
        testMapScene();
        $dataMap.events[5] = { id: 5, x: 3, y: 3, name: "Fixture", note: "", pages: [] };
        const event = $gameMap._events[5] = new Game_Event(1, 5);
        const params = { cursorEventData: JSON.stringify({ CursorPicture: "FixtureCursor", CursorFramesNumber: "1" }) };
        const call = id => PluginManager.callCommand(new Game_Interpreter(), "Phileas_Cursor", "setEventCursorData", { ...params, eventId: id });
        call("5");
        expect(event.phileasCursorData?.CursorPicture === "FixtureCursor", "An existing event with a sparse ID did not receive the cursor");
        call("1");
    }));

    test("Cursor reuses its animation callback when shown repeatedly", ["Phileas_Cursor"], page => page.evaluate(() => {
        const original = window.requestAnimationFrame;
        let scheduled = 0;
        window.requestAnimationFrame = callback => { scheduled++; return original(callback); };
        try {
            const run = command => PluginManager.callCommand(new Game_Interpreter(), "Phileas_Cursor", command, {});
            run("hide");
            run("show");
            run("show");
            run("show");
            expect(scheduled <= 1, "Repeating Show created parallel animation callbacks");
        } finally {
            window.requestAnimationFrame = original;
        }
    }));

    test("Text Wrap command expands variables and wraps a long word", ["Phileas_TextWrap"], page => page.evaluate(() => {
        $gameVariables.setValue(2, "longunbreakableword");
        PluginManager.callCommand(new Game_Interpreter(), "Phileas_TextWrap", "getWrappedText", {
            text: "\\V[2]", fontName: "Arial", fontSize: "26", maxWidth: "72", variableId: "3"
        });
        const wrapped = $gameVariables.value(3);
        expect(wrapped.includes("\n") && wrapped.replace(/\n/g, "") === "longunbreakableword", "Wrapping dropped or corrupted expanded text");
    }));

    test("Message window, Text Wrap, and inner choices use configured dimensions",
        ["Phileas_TextWrap", "Phileas_MessageWindowRectSettings", "Phileas_InputSubWindowsInMessage"], page => page.evaluate(() => {
            const scene = testMapScene();
            const event = new Game_Interpreter();
            PluginManager.callCommand(event, "Phileas_MessageWindowRectSettings", "nextMessageWindowSettings", {
                width: "480", height: "160", horizontalOffset: "18", exactHorizontalOffset: "true", y: "30"
            });
            $gameMessage.add("A short message.");
            $gameMessage.setChoices(["Continue"], 0, -1);
            const window = scene._messageWindow;
            window.startMessage();
            while (window._textState && !window.pause) window.updateMessage();
            expect(window.width === 480 && window.y === 30 && scene._choiceListWindow.active, "Configured message geometry or inner choices were lost");
        }));

    test("Simple Input Window stores the entered variable", ["Phileas_SimpleInputWindow"], page => page.evaluate(() => {
        testMapScene();
        PluginManager.callCommand(new Game_Interpreter(), "Phileas_SimpleInputWindow", "variableInput", {
            variableId: "3", keyMap: "uppercase", additionalKeyMaps: "[]", minLength: "0", maxLength: "10",
            allowCancel: "false", allowSpace: "true", keyboardInput: "true", firstIsUpper: "false", clear: "true",
            language: "en", message: JSON.stringify("Enter a value"), widthPadding: "0", backgroundBlur: "false", backgroundOpacity: "128"
        });
        const scene = SceneManager._nextScene;
        expect(scene instanceof Scene_PhileasInput, "Variable Input did not open the input scene");
        SceneManager._scene = scene;
        scene.create();
        const edit = scene._windows[0].editWindow;
        edit.add("A");
        edit.add("B");
        scene.onInputOk();
        expect($gameVariables.value(3) === "AB", "The selected text was not stored");
    }));

    test("Name Input window applies configured rectangles", [
        ["Phileas_NameInputWindowRectSettings", { nameWindowWidth: "400", nameWindowHeight: "150", inputWindowWidth: "420", windowX: "22", windowY: "34" }]
    ], page => page.evaluate(() => {
        const scene = new Scene_Name();
        const edit = scene.editWindowRect();
        expect(edit.x === 22 && edit.y === 34 && edit.width === 400 && edit.height === 150, "The name editor ignored its configured rectangle");
        scene._editWindow = edit;
        const input = scene.inputWindowRect();
        expect(input.x === 22 && input.y === 192 && input.width === 420, "The keyboard ignored its configured rectangle");
    }));

    test("Title Credits adds its configured command", [["Phileas_TitleCredits", { "Credits Command Name": "About", addExitButton: "true" }]],
        page => page.evaluate(() => {
            const title = testTitleScene();
            const commands = title._commandWindow._list;
            expect(commands.some(command => command.symbol === "phileasCredits" && command.name === "About") &&
                commands.some(command => command.symbol === "exit"), "Configured title commands were missing");
            title._commandWindow.callHandler("phileasCredits");
            expect(SceneManager.isSceneChanging(), "The credits command did not open its scene");
        }));

    test("SheetJS preserves Unicode and blank cells in a workbook round trip", ["xlsx"], page => page.evaluate(() => {
        const worksheet = XLSX.utils.aoa_to_sheet([["Key", "Русский", "日本語"], ["demo", "Текст", ""]]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Language");
        const again = XLSX.read(XLSX.write(workbook, { type: "array", bookType: "xlsx" }), { type: "array" });
        const rows = XLSX.utils.sheet_to_json(again.Sheets.Language, { header: 1, defval: "" });
        expect(XLSX.version === "0.20.3" && rows[0][2] === "日本語" && rows[1][1] === "Текст" && rows[1][2] === "",
            "SheetJS changed the workbook data");
    }));
};
