//=============================================================================
// Phileas_InputSubWindowsInMessage.js
//=============================================================================
// [Update History]
// 2025.March.12 Ver1.0.0 First Release
// 2025.July.28 Ver1.1.0 Added a mode for displaying a limited number of choices
// 2025.November.08 Ver1.1.1 Refactoring
// 2026.December.13 Ver1.1.2 Keep the speaker name and touch Cancel button visible
// 2026.December.20 Ver1.1.3 Paginate text at the configured height and redraw the dimmed background when choices expand the window
// 2026.December.22 Ver1.1.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.1.4 Choices and number input windows in message window
 * @author Phileas
 * 
 * @param numVisibleRows
 * @text Min message window visible rows number
 * @type number
 * @default 4
 * @min 1
 * 
 * 
 * @param choicesDisplay
 * @text Choices display
 * 
 * @param choicesDisplayMode
 * @parent choicesDisplay
 * @text Mode
 * @type select
 * @option All at once
 * @value all
 * @option Limited number
 * @value limited
 * @default all
 * 
 * @param choicesMaxVisible
 * @parent choicesDisplay
 * @text Max number of visible options
 * @desc If the "Limited number" display mode is selected
 * @type number
 * @min 1
 * @default 4
 * 
 * 
 * @help
 * 
 * This plugin displays choices and number input windows in message window.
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
 * @plugindesc v1.1.4 Окна выбора и ввода числа в окне сообщения
 * @author Phileas
 * 
 * @param numVisibleRows
 * @text Мин. кол-во видимых строк в окне сообщения
 * @type number
 * @default 4
 * @min 1
 * 
 * 
 * @param choicesDisplay
 * @text Отображение выборов
 * 
 * @param choicesDisplayMode
 * @parent choicesDisplay
 * @text Режим
 * @type select
 * @option Все сразу
 * @value all
 * @option С ограничением
 * @value limited
 * @default all
 * 
 * @param choicesMaxVisible
 * @parent choicesDisplay
 * @text Макс. кол-во отображаемых опций
 * @desc Если выбран режим отображения "С ограничением"
 * @type number
 * @min 1
 * @default 4
 * 
 * 
 * @help
 * 
 * Этот плагин отображает окна выбора и ввода числа в окне сообщения.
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

(function() {

    "use strict";

//-----------------------------------------------------------------------------
// MY CODE

//-----------------------------------------------------------------------------
// Data

    const $parameters = PluginManager.parameters("Phileas_InputSubWindowsInMessage");
    const $numVisibleRows = Number($parameters["numVisibleRows"] || 4);
    const $choicesDisplayMode = $parameters["choicesDisplayMode"];
    const $choicesMaxVisible = Number($parameters["choicesMaxVisible"] || 4);

//-----------------------------------------------------------------------------
// Objects

    Game_Message.prototype.phileasIsChoiceOrInput = function() {
        return this.isChoice() || this.isNumberInput();
    };


//-----------------------------------------------------------------------------
// Windows

    Window_Base.prototype.phileasIsInnerMessage = function() {
        return false;
    };

    Window_ChoiceList.prototype.phileasIsInnerMessage = function() {
        return true;
    };
  
    Window_NumberInput.prototype.phileasIsInnerMessage = function() {
        return true;
    };

    Window_NumberInput.prototype.phileasWindowX = function() {
        const message = this._messageWindow;
        return message ? message.x + (message.parent?.x ?? 0) : 0;
    };

    Window_Message.prototype.phileasGetTextStateHeight = function() {
        return this._textState ? this._textState.y + this._textState.height : 0;
    };

    Window_Message.prototype.phileasMessageHeightLimit = function() {
        const nameBox = this._nameBoxWindow;
        const nameHeight = $gameMessage.speakerName() && nameBox ? nameBox.windowHeight() : 0;
        const reservedHeight = $gameMessage.positionType() === 1 ? 2 * nameHeight : nameHeight;
        return Math.max(this.fittingHeight(1), Graphics.boxHeight - reservedHeight);
    };

    Window_Message.prototype.phileasWindowHeight = function() {
        return Math.min(this.fittingHeight($numVisibleRows), this.phileasMessageHeightLimit());
    };

    Window_Message.prototype.phileasInputTop = function(minimumHeight) {
        const offset = this.padding + this.phileasGetTextStateHeight();
        return Math.min(offset, Math.max(0, this.phileasMessageHeightLimit() - minimumHeight));
    };

    Window_Message.prototype.phileasOpenForChoice = function() {
        if (!this._textState) {
            this.contents.clear();
        }

        const input = $gameMessage.isChoice() ? this._choiceListWindow : this._numberInputWindow;
        if (input) {
            const height = this.phileasInputTop(input.fittingHeight(1)) + input.windowHeight();
            const expandedHeight = Math.min(this.phileasMessageHeightLimit(), Math.max(this.height, height));
            if (expandedHeight !== this.height) {
                this.height = expandedHeight;
                if (this._dimmerSprite?.visible) this.refreshDimmerBitmap();
            }
        }

        this.updatePlacement();
        this.open();
    };

    Window_Message.prototype.phileasSubWindows = function() {
        return [
            this._goldWindow,
            this._nameBoxWindow,
            this._choiceListWindow,
            this._numberInputWindow,
            this._eventItemWindow
        ];
    };


//-----------------------------------------------------------------------------
// Scenes

    Scene_Message.prototype.phileasChangeChoiceWindowParent = function() {
        const subWindows = this._messageWindow.phileasSubWindows();
        subWindows.forEach(function(window) {
            if (window && window.phileasIsInnerMessage()) {
                this.addChild(this._windowLayer.removeChild(window));
            }
        }, this);
    };

    const Origin_Scene_Message_createAllWindows = Scene_Message.prototype.createAllWindows;
    Scene_Message.prototype.createAllWindows = function() {
        Origin_Scene_Message_createAllWindows.call(this);
        this.phileasChangeChoiceWindowParent();
    };


//-----------------------------------------------------------------------------
// MODIFIED CODE

//-----------------------------------------------------------------------------
// Windows

    const Origin_Window_Message_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        this.phileasApplyPendingMessageResize?.();
        this.height = this.phileasWindowHeight();
        if (this.contents.width !== this.contentsWidth() || this.contents.height !== this.contentsHeight()) {
            this.createContents();
        }
        Origin_Window_Message_startMessage.call(this);
    };

    const Origin_Window_Message_updatePlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function() {
        Origin_Window_Message_updatePlacement.call(this);
        this._nameBoxWindow?.updatePlacement?.();
    };

    const Origin_Window_Message_doesContinue = Window_Message.prototype.doesContinue;
    Window_Message.prototype.doesContinue = function() {
        return Origin_Window_Message_doesContinue.call(this)
            || $gameMessage.phileasIsChoiceOrInput();
    };

    const Origin_Window_ChoiceList_start = Window_ChoiceList.prototype.start;
    Window_ChoiceList.prototype.start = function() {
        this._messageWindow.phileasOpenForChoice();
        Origin_Window_ChoiceList_start.call(this);
    };

    const Origin_Window_ChoiceList_updateBackground = Window_ChoiceList.prototype.updateBackground;
    Window_ChoiceList.prototype.updateBackground = function() {
        Origin_Window_ChoiceList_updateBackground.call(this);
        this.opacity = 0;
        this.setBackgroundType(2);
    };

    Window_ChoiceList.prototype.windowX = function() {
        const message = this._messageWindow;
        return message ? message.x + (message.parent?.x ?? 0) : 0;
    };

    Window_ChoiceList.prototype.windowY = function() {
        const message = this._messageWindow;
        return message
            ? message.y + (message.parent?.y ?? 0) + message.phileasInputTop(this.fittingHeight(1))
            : 0;
    };

    Window_ChoiceList.prototype.windowWidth = function() {
        return this._messageWindow
            ? this._messageWindow.width
            : this.innerWidth;
    };

    const Origin_Window_ChoiceList_placeCancelButton = Window_ChoiceList.prototype.placeCancelButton;
    Window_ChoiceList.prototype.placeCancelButton = function() {
        Origin_Window_ChoiceList_placeCancelButton.call(this);
        this._phileasCancelInset = 0;
        const button = this._cancelButton;
        if (!button || !this.needsCancelButton()) return;

        const spacing = 8;
        const left = this.x + button.x;
        const top = this.y + button.y;
        if (left >= 0 && left + button.width <= Graphics.width &&
            top >= 0 && top + button.height <= Graphics.height) return;

        const right = Math.min(this.x + this.width, Graphics.width) - button.width - spacing;
        button.x = Math.max(0, right) - this.x;
        const below = this.y + this.height + spacing;
        const message = this._messageWindow;
        const above = message.y + (message.parent?.y ?? 0) - button.height - spacing;
        if (below + button.height <= Graphics.height) {
            button.y = below - this.y;
        } else if (above >= 0) {
            button.y = above - this.y;
        } else {
            button.y = Math.max(0, Math.min(top, Graphics.height - button.height)) - this.y;
            this._phileasCancelInset = this.width - button.x;
        }
    };

    Window_ChoiceList.prototype.contentsWidth = function() {
        return this.windowWidth();
    };

    const Origin_Window_ChoiceList_itemRect = Window_ChoiceList.prototype.itemRect;
    Window_ChoiceList.prototype.itemRect = function(index) {
        const rect = Origin_Window_ChoiceList_itemRect.call(this, index);

        if (!this._messageWindow) {
            return rect;
        }

        const newLineX = this._messageWindow.newLineX({ rtl: false });
        rect.x += newLineX;
        const cancelInset = this._phileasCancelInset || 0;
        rect.width = Math.max(0, this.windowWidth() - rect.x - 2 * $gameSystem.windowPadding() - cancelInset);

        return rect;
    };

    const Origin_Window_ChoiceList_drawItemBackground = Window_ChoiceList.prototype.drawItemBackground;
    Window_ChoiceList.prototype.drawItemBackground = function(index) {
        if (!this._messageWindow) {
            Origin_Window_ChoiceList_drawItemBackground.call(this, index);
        }
    };

    Window_ChoiceList.prototype.maxLines = function() {
        const total = $gameMessage.choices().length;
        const limit = $choicesDisplayMode === "limited" ? $choicesMaxVisible : total;
        const message = this._messageWindow;
        const top = message?.phileasInputTop(this.fittingHeight(1)) ?? 0;
        const heightLimit = message?.phileasMessageHeightLimit() ?? Graphics.boxHeight;
        const availableHeight = heightLimit - top - this.fittingHeight(0);
        return Math.min(limit, Math.max(1, Math.floor(availableHeight / this.itemHeight())));
    };

    const Origin_Window_NumberInput_start = Window_NumberInput.prototype.start;
    Window_NumberInput.prototype.start = function() {
        this._messageWindow.phileasOpenForChoice();
        Origin_Window_NumberInput_start.call(this);
    };

    const Origin_Window_NumberInput_updatePlacement = Window_NumberInput.prototype.updatePlacement;
    Window_NumberInput.prototype.updatePlacement = function() {
        Origin_Window_NumberInput_updatePlacement.call(this);

        this.opacity = 0;
        this.setBackgroundType(2);

        this.x = this.phileasWindowX();
        const message = this._messageWindow;
        this.y = message.y + (message.parent?.y ?? 0) + message.phileasInputTop(this.windowHeight());
    };

    Window_NumberInput.prototype.windowWidth = function() {
        return this._messageWindow
            ? this._messageWindow.width
            : this.innerWidth;
    };

    const Origin_Window_NumberInput_drawItemBackground = Window_NumberInput.prototype.drawItemBackground;
    Window_NumberInput.prototype.drawItemBackground = function(index) {
        if (!this._messageWindow) {
            Origin_Window_NumberInput_drawItemBackground.call(this, index);
        }
    };

})();
