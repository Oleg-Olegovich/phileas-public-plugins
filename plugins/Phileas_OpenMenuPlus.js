//=============================================================================
// Phileas_OpenMenuPlus.js
//=============================================================================
// [Update History]
// 2025.May.11 Ver1.0.0 First Release
// 2025.July.12 Ver1.0.1 Fixed checking for third-party plugins
// 2025.November.09 Ver1.0.2 Enabled menu button visibility
// 2025.November.10 Ver1.0.3 Fixed compatibility with Phileas_PointerPictureTrigger
//                           Fixed opening the menu via Escape
// 2025.November.30 Ver1.0.4 Fixed state restoring
// 2026.December.13 Ver1.0.5 Restore dialogue choices and reserve Escape for the menu
// 2026.December.14 Ver1.0.6 Restore dialogue after hidden choices and document menu access during events without messages
// 2026.December.22 Ver1.0.7 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.7 Open the menu during event processing (messages and choices)
 * @author Phileas
 *
 * 
 * @help
 * 
 * Open the map menu while an event is running, including during a dialogue,
 * while a choice is waiting for input, and during events without messages.
 * The game's menu setting still applies.
 * 
 * If you use plugins that modify messages or choices,
 * then place Phileas_OpenMenuPlus under them in the plugins menu.
 * 
 * Plugin features:
 * - Correct processing of saves during a parallel event.
 * - Restore the dialogue and highlighted choice after loading.
 * - Escape opens the menu. X and the gamepad Cancel button still cancel choices
 *   when permitted by the event.
 * - Menu button is visible during event processing.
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
 * @plugindesc v1.0.7 Открывает меню во время обработки событий (сообщения и выборы)
 * @author Phileas
 *
 * 
 * @help
 * 
 * Открывает меню карты во время события, в том числе при показе диалога,
 * ожидании выбора и выполнении события без сообщений.
 * Учитывает настройку доступности меню в игре.
 * 
 * Если вы используете плагины, которые модифицируют сообщения или выборы,
 * то разместите Phileas_OpenMenuPlus под ними в меню плагинов.
 * 
 * Особенности плагина:
 * - Корректная обработка сохранений во время параллельного события.
 * - Восстановление сообщения и выделенного варианта после загрузки.
 * - Escape открывает меню. X и кнопка отмены на геймпаде отменяют выбор,
 *   если это разрешено в событии.
 * - Кнопка меню видна при обработке события.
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

 (function() {

//-----------------------------------------------------------------------------
// MY CODE:

    const $savedStates = new Map();
    const restoredChoiceMessages = new WeakMap();
    const $isImportedDefined = typeof Imported !== "undefined";
    const escapeMenuAction = "phileasOpenMenu";
    

    function extract(interpreter) {
        return {
            index: Math.max(interpreter._index - 1, 0),
            depth: interpreter._depth,
            selectedChoice: $gameTemp.getLastSelectedChoice(),
            message: $gameMessage
        };
    }

    function restore(interpreter, state) {
        const list = interpreter._list;
        let index = state.index;
        if (list?.[index]?.code === 102) {
            if (state.message instanceof Game_Message) {
                restoredChoiceMessages.set(interpreter, state.message);
            } else {
                // Older saves only recorded the choice command index.
                let previous = index - 1;
                while (list[previous]?.code === 401) previous--;
                if (list[previous]?.code === 101 && list[previous].indent === list[index].indent) {
                    index = previous;
                }
            }
        }
        interpreter._index = index;
        interpreter._depth = state.depth;
        $gameTemp.setLastSelectedChoice(state.selectedChoice ?? null);
    }

    function restoreByKey(interpreter, stateKey) {
        const state = $savedStates.get(stateKey);

        if (!state) {
            return;
        }

        restore(interpreter, state);
        $savedStates.delete(stateKey);
    }

    Game_Temp.prototype.setLastSelectedChoice = function(choice) {
        this._lastSelectedChoice = choice;
    };

    Game_Temp.prototype.clearLastSelectedChoice = function() {
        this._lastSelectedChoice = null;
    };

    Game_Temp.prototype.getLastSelectedChoice = function() {
        return this._lastSelectedChoice;
    };

    Game_Temp.prototype.saveChoicesInterpreter = function(interpreter) {
        this._savedInterpreter = interpreter;
    };

    Game_Temp.prototype.clearChoicesInterpreter = function() {
        this._savedInterpreter = null;
    };

    Game_Temp.prototype.getChoicesInterpreter = function() {
        return this._savedInterpreter;
    };

    function mapInterpreters() {
        return [
            $gameMap._interpreter,
            ...$gameMap.events().map(event => event._interpreter),
            ...$gameMap._commonEvents.map(event => event._interpreter)
        ].filter(Boolean);
    }

    function originalStateKey(interpreter) {
        const eventId = interpreter._eventId;
        if (interpreter === $gameMap._interpreter) {
            return `map:${$gameMap._mapId}:${eventId}`;
        }
        
        if (interpreter._commonEventId != undefined) {
            return `common:${interpreter._commonEventId}:${interpreter._depth}`;
        }

        const eventObject = $gameMap.event(eventId);
    
        if (!eventObject) {
            return null;
        }

        const pageId = eventObject._pageIndex;
        return `event:${$gameMap._mapId}:${eventId}:${interpreter._depth}:${pageId || 0}`;
    }

    Game_Interpreter.prototype.getStateKey = function() {
        if (this._depth > 0) {
            for (const root of mapInterpreters()) {
                for (let child = root._childInterpreter; child; child = child._childInterpreter) {
                    if (this === child) {
                        const key = originalStateKey(root);
                        if (key) return key + ":child:" + this._depth;
                    }
                }
            }
        }
        return originalStateKey(this);
    };

    Game_Interpreter.prototype.restoreState = function() {
        const stateKey = this.getStateKey();
        restoreByKey(this, $savedStates.has(stateKey) ? stateKey : originalStateKey(this));
    };

    function recoverUnkeyedChoice(state) {
        const matches = [];
        for (const root of mapInterpreters()) {
            for (let interpreter = root; interpreter; interpreter = interpreter._childInterpreter) {
                if (interpreter._depth === state.depth && interpreter._waitMode === "message" &&
                    interpreter._index === state.index + 1 && interpreter._list?.[state.index]?.code === 102) {
                    matches.push(interpreter);
                }
            }
        }
        return matches.length === 1 ? matches[0].getStateKey() : null;
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_Game_Temp_initialize = Game_Temp.prototype.initialize;
    Game_Temp.prototype.initialize = function() {
        Origin_Game_Temp_initialize.call(this);
        this._lastSelectedChoice = null;
        this._savedInterpreter = null;
    };

    const Origin_Game_Interpreter_setupChoices = Game_Interpreter.prototype.setupChoices;
    Game_Interpreter.prototype.setupChoices = function(params) {
        Origin_Game_Interpreter_setupChoices.call(this, params);
        const savedMessage = restoredChoiceMessages.get(this);
        if (savedMessage) {
            // The interpreter supplies a live callback. The saved message
            // supplies the original text and any filtered choice mapping.
            savedMessage.setChoiceCallback($gameMessage._choiceCallback);
            $gameMessage = savedMessage;
            restoredChoiceMessages.delete(this);
        }
        if ($gameMessage.isChoice()) {
            $gameTemp.saveChoicesInterpreter(this);
        }
    };

    const Origin_Game_Interpreter_update = Game_Interpreter.prototype.update;
    Game_Interpreter.prototype.update = function() {
        if ($savedStates.size && this.isRunning()) {
            this.restoreState();
        }
    
        Origin_Game_Interpreter_update.call(this);
    };

    const Origin_Game_CommonEvent_refresh = Game_CommonEvent.prototype.refresh;
    Game_CommonEvent.prototype.refresh = function() {
        Origin_Game_CommonEvent_refresh.call(this);
        if (this._interpreter) {
            this._interpreter._commonEventId = this._commonEventId;
        }
    };

    const Origin_Window_Message_isTriggered = Window_Message.prototype.isTriggered;
    Window_Message.prototype.isTriggered = function() {
        const scene = SceneManager._scene;

        if (Input.isRepeated("cancel")
            || scene instanceof Scene_Message && scene._menuButton && scene._menuButton._hovered) {
            return false;
        }

        return Origin_Window_Message_isTriggered.call(this);
    };

    const Origin_Window_ChoiceList_callOkHandler = Window_ChoiceList.prototype.callOkHandler
    Window_ChoiceList.prototype.callOkHandler = function() {
        $gameTemp.clearLastSelectedChoice();
        $gameTemp.clearChoicesInterpreter();
        Origin_Window_ChoiceList_callOkHandler.call(this);
    };

    const Origin_Window_ChoiceList_callCancelHandler = Window_ChoiceList.prototype.callCancelHandler
    Window_ChoiceList.prototype.callCancelHandler = function() {
        $gameTemp.clearLastSelectedChoice();
        $gameTemp.clearChoicesInterpreter();
        Origin_Window_ChoiceList_callCancelHandler.call(this);
    };

    const Origin_Window_ChoiceList_selectDefault = Window_ChoiceList.prototype.selectDefault
    Window_ChoiceList.prototype.selectDefault = function() {
        const index = $gameTemp.getLastSelectedChoice();
        if (Number.isInteger(index) && index >= -1 && index < $gameMessage.choices().length) {
            this.select(index);
            return;
        }

        Origin_Window_ChoiceList_selectDefault.call(this); 
    };

    const Origin_Window_ChoiceList_update = Window_ChoiceList.prototype.update
    Window_ChoiceList.prototype.update = function() {
        Origin_Window_ChoiceList_update.call(this);

        if (this.active && $gameMessage.isChoice()) {
            $gameTemp.setLastSelectedChoice(this.index());
        }
    };

    const Origin_Window_ChoiceList_windowY = Window_ChoiceList.prototype.windowY;
    Window_ChoiceList.prototype.windowY = function() {
        this._messageWindow.updatePlacement();
        return Origin_Window_ChoiceList_windowY.call(this);
    };

    function canOpenDuringMessage(scene) {
        return scene instanceof Scene_Map && scene.isActive() &&
            !SceneManager.isSceneChanging() && $gameMessage.isBusy() && scene.isMenuEnabled();
    }

    const Origin_Input_onKeyDown = Input._onKeyDown;
    Input._onKeyDown = function(event) {
        // MZ maps both Escape and X to "escape". Preserve X and the gamepad
        // Cancel button for choices when physical Escape opens the menu.
        if (event.keyCode === 27 && canOpenDuringMessage(SceneManager._scene)) {
            this._currentState[escapeMenuAction] = true;
            return;
        }
        Origin_Input_onKeyDown.call(this, event);
    };

    const Origin_Input_onKeyUp = Input._onKeyUp;
    Input._onKeyUp = function(event) {
        if (event.keyCode === 27) this._currentState[escapeMenuAction] = false;
        Origin_Input_onKeyUp.call(this, event);
    };

    const Origin_Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        Origin_Scene_Map_update.call(this);

        const isTriggered = Input.isTriggered(escapeMenuAction) ||
            Input.isTriggered("menu") || TouchInput.isCancelled();
        if (isTriggered && canOpenDuringMessage(this)) {
            this.callMenu();
        }
    };

    Scene_Map.prototype.isMenuEnabled = function() {
        return $gameSystem.isMenuEnabled() && !Video.isPlaying();
    };

    const Origin_DataManager_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        $savedStates.clear();
        Origin_DataManager_setupNewGame.call(this);
    };

    const Origin_DataManager_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        const contents = Origin_DataManager_makeSaveContents.call(this);

        const choicesInterpreter = $gameMessage.isChoice() && $gameTemp.getChoicesInterpreter();

        if (!choicesInterpreter) {
            contents.message = $gameMessage;
            return contents;
        }

        const stateKey = choicesInterpreter.getStateKey();
        contents.interpreters = [
            {
                stateKey: stateKey,
                state: extract(choicesInterpreter)
            }
        ];
        
        return contents;
    };

    const Origin_DataManager_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_DataManager_extractSaveContents.call(this, contents);

        $savedStates.clear();
        if ($gameTemp.getChoicesInterpreter() && $gameMessage.isChoice()) return;

        if (!contents.interpreters) {
            if (contents.message) {
                $gameMessage = contents.message;
            }

            return;
        }

        contents.interpreters.forEach(function(item) {
            const state = item.state;
            if (!state) return;
            if (state.message instanceof Game_Message && !state.message.isChoice()) {
                // Older saves could store an ordinary dialogue in a choice entry.
                $gameMessage = state.message;
                return;
            }
            const key = item.stateKey || recoverUnkeyedChoice(state);
            if (key) $savedStates.set(key, state);
        });
    };

//--------COMPATIBILITY:

    // HIME_HiddenChoiceConditions
    if ($isImportedDefined && Imported.HiddenChoiceConditions) {
        const Origin_Window_ChoiceList_makeCommandList = Window_ChoiceList.prototype.makeCommandList
        Window_ChoiceList.prototype.makeCommandList = function() {
            if (SceneManager._scene.isActive()) {
                Origin_Window_ChoiceList_makeCommandList.call(this);
            }
        }
    }

    if ($isImportedDefined && Imported.Galv_VisualNovelChoices) {
        const Origin_Window_ChoiceList_drawItem = Window_ChoiceList.prototype.drawItem 
        Window_ChoiceList.prototype.drawItem = function(index) {
            if (!this.choice_background){
                this.choice_background = [];
            };

            Origin_Window_ChoiceList_drawItem.call(this, index);
        };
    }
    
    if ($isImportedDefined && Imported["SumRndmDde Title Command Customizer"]) {
        const Origin_Scene_Title_createMessageWindow = Scene_Title.prototype.createMessageWindow
        Scene_Title.prototype.createMessageWindow = function() {
            $gameMessage.clear();
            Origin_Scene_Title_createMessageWindow.call(this);
        };
    }

}());
