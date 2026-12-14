//=============================================================================
// Phileas_TextWrap.js
//=============================================================================
// [Update History]
// 2023.July.02 Ver1.0.0 First Release
// 2023.July.03 Ver1.0.1 Fixed TAA bug
// 2023.July.03 Ver1.0.2 TAA_BookMenu standard padding
// 2025.February.16 Ver1.1.0 Fixed the display of messages
// 2025.February.23 Ver1.1.1 Dynamic calculation lines number
// 2025.April.14 Ver1.1.2 Fixed control characters processing
// 2025.April.19 Ver1.1.3 Fixed text wrapping
// 2025.April.23 Ver1.1.4 Fixed text wrapping
// 2025.May.12 Ver1.1.5 Fixed text size step tag
// 2025.May.13 Ver1.1.6 Fixed num lines calculation
// 2025.July.27 Ver1.1.7 Fixed choices
// 2026.December.13 Ver1.1.8 Wrap expanded text and use the native portrait margin

/*:
 * @target MZ
 * @plugindesc v1.1.8 Automatic text wrapping.
 * @author Phileas
 *
 * @command getWrappedText
 * @text Writes the wrapped text to a variable.
 * @desc Wraps text to the given width, keeping individual glyphs and escape codes intact.
 *
 * @arg text
 * @text Text
 * @type string
 * @desc Input non-empty text
 * @default String
 *
 * @arg fontName
 * @text Font name
 * @type combo
 * @option GameFont
 * @option Arial
 * @option Courier New
 * @option SimHei
 * @option Heiti TC
 * @option Dotum
 * @option AppleGothic
 * @desc Text font.
 * @default GameFont
 *
 * @arg fontSize
 * @text Font size
 * @type number
 * @desc Input a positive number.
 * @default 26
 *
 * @arg maxWidth
 * @text Max text width
 * @type number
 * @desc Input a positive number.
 * @default 700
 *
 * @arg variableId
 * @text A variable id
 * @type variable
 * @desc The text will be written to this variable.
 * @default 1
 *
 *
 * @help
 * The plugin adds a line break to the text in such a way that the text does not go beyond the borders of the window.
 * The plugin works automatically for message windows and the TAA_BookMenu plugin.
 *  
 * Plugin Command: getWrappedText
 * This command will allow you to write the processed text to a variable.
 *
 * Feature of the plugin: the text color setting (\C[x]) is saved when the line is moved. Even if the new line is displayed in another window (which often happens when transferring text in the message window).
 * The same applies to the text size setting (\FS[x]).
 *
 * You can always write to the author if you need support for other windows. Or if you need other features or even plugins.
 * Boosty: https://boosty.to/phileas
 * RPG Maker Web: https://forums.rpgmakerweb.com/index.php?members/phileas.176075/
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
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

"use strict";

(function() {

//-----------------------------------------------------------------------------
// MY CODE    
    PluginManager.registerCommand("Phileas_TextWrap", "getWrappedText", getWrappedTextByCommand);
    
    const graphemeSegmenter = typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null;

    function splitText(text) {
        const tokens = text.match(/\\\\|\\n(?!\[)|\\(?:[a-zA-Z]+(?:\[[^\]\r\n]*\])?|[$.|^!><{}])|[$]\{[\w.|\[\]]+\}|\r\n?|\n|[^\S\r\n]+|[^\\$\s]+|./gu) ?? [];
        const parts = [];
        let word = [];
        for (const token of tokens) {
            if (/^\s+$/u.test(token) || token === "\\n") {
                if (word.length) parts.push(word);
                parts.push(token);
                word = [];
            } else {
                word.push(token);
            }
        }
        if (word.length) parts.push(word);
        return parts;
    }

    function splitWord(word) {
        return word.flatMap(token => {
            if (token.startsWith("\\") || token.startsWith("$" + "{")) return [token];
            return graphemeSegmenter
                ? Array.from(graphemeSegmenter.segment(token), part => part.segment)
                : Array.from(token);
        });
    }

    Window_Base.prototype.phileasGetTextSizes = function(text, x, y, width) {
        const textState = this.createTextState(text, x, y, width);
        textState.drawing = false;
        this.processAllText(textState);
        return textState;
    };

    Window_Base.prototype.phileasGetTextWidth = function(text, x, y, width) {
        return this.phileasGetTextSizes(text, x, y, width).outputWidth;
    };

    Window_Base.prototype.phileasGetTextHeight = function(text, x, y, width) {
        return this.phileasGetTextSizes(text, x, y, width).outputHeight;
    };

    Window_Base.prototype.getWrappedText = function(text, maxWidth) {
        return getWrappedText(text, maxWidth, this.contents.fontFace, this.contents.fontSize);
    };

    function getWrappedText(text, maxWidth, fontFace, fontSize) {
        const window = new Window_Base(new Rectangle(0, 0, 32, 32));
        const lines = [];
        let line = "";
        let space = "";
        let width = 0;
        let lineFontSize = fontSize;
        let color = "";

        function measure(value) {
            window.contents.fontFace = fontFace;
            window.contents.fontSize = lineFontSize;
            return window.phileasGetTextWidth(value, 0, 0, maxWidth);
        }

        function finishLine() {
            const prefix = lineFontSize === fontSize ? "" : "\\FS[" + lineFontSize + "]";
            lines.push(prefix + color + line);
            measure(line);
            lineFontSize = window.contents.fontSize;
            const colors = line.match(/\\\\|\\C\[\d+\]/gi) ?? [];
            for (const code of colors) {
                if (code.length > 2) color = code;
            }
            line = space = "";
            width = 0;
        }

        try {
            // Expand text substitutions before finding word boundaries, then
            // encode the controls for the engine's normal drawTextEx path.
            const expanded = window.convertEscapeCharacters(text)
                .replace(/\\/g, "\\\\").replace(/\x1b/g, "\\");
            for (const part of splitText(expanded)) {
                if (typeof part === "string") {
                    if (part === "\\n" || /[\r\n]/.test(part)) finishLine();
                    else space += part;
                    continue;
                }

                const word = part.join("");
                let candidate = line + space + word;
                let candidateWidth = measure(candidate);
                if (candidateWidth > maxWidth && width > 0) {
                    finishLine();
                    candidate = word;
                    candidateWidth = measure(candidate);
                }
                space = "";

                if (candidateWidth <= maxWidth) {
                    line = candidate;
                    width = candidateWidth;
                    continue;
                }

                for (const unit of splitWord(part)) {
                    let unitWidth = measure(line + unit);
                    if (unitWidth > maxWidth && width > 0) {
                        finishLine();
                        unitWidth = measure(unit);
                    }
                    line += unit;
                    width = unitWidth;
                }
            }
            if (measure(line + space) <= maxWidth) line += space;
            finishLine();
            return lines.join("\n");
        } finally {
            window.destroy();
        }
    }

    function getWrappedTextByCommand(params) {
        const { text, fontName } = params;
        const fontSize = Number(params.fontSize);
        const maxWidth = Number(params.maxWidth);
        const variableId = Number(params.variableId);
        if (!text || !fontName || !(fontSize > 0 && Number.isFinite(fontSize)) ||
            !(maxWidth > 0 && Number.isFinite(maxWidth)) || !Number.isInteger(variableId) || variableId < 1) {
            console.log("Wrapping failed for these parameters:", { text, fontName, fontSize, maxWidth, variableId });
            return;
        }

        const wrappedText = getWrappedText(text, maxWidth, fontName, fontSize);
        $gameVariables.setValue(variableId, wrappedText);
    }

    Window_Message.prototype.phileasGetWindowMessageMargin = function() {
        return this.newLineX({ rtl: false });
    };

    Window_Message.prototype.phileasNumLines = function(text) {
        const rect = this.baseTextRect();
        const window = new Window_Base(new Rectangle(0, 0, 32, 32));
        try {
            window.contents.fontFace = this.contents.fontFace;
            window.contents.fontSize = this.contents.fontSize;
            const lineHeight = window.phileasGetTextHeight(text ?? "", 0, 0, rect.width);
            $gameMessage._numLines = Math.max(1, Math.floor(rect.height / Math.max(1, lineHeight || 1)));
        } finally {
            window.destroy();
        }
    };

//-----------------------------------------------------------------------------
// MODIFIED CODE
    
    const Origin_startMessage = Window_Message.prototype.startMessage;
    Window_Message.prototype.startMessage = function() {
        this.resetFontSettings();
        this.phileasNumLines($gameMessage._texts[0]);

        const text = $gameMessage.allText();

        const maxWidth = Math.max(1, this.innerWidth - this.phileasGetWindowMessageMargin());
        const wrappedText = this.getWrappedText(text, maxWidth).split("\n");

        $gameMessage._texts = wrappedText.slice(0, $gameMessage._numLines);
        $gameMessage._nextTexts = ($gameMessage._nextTexts ?? []).concat(wrappedText.slice($gameMessage._numLines));

        Origin_startMessage.call(this);
    };

    const Origin_Window_Message_startInput = Window_Message.prototype.startInput;
    Window_Message.prototype.startInput = function() {
        if ($gameMessage._nextTexts?.length > 0) {
            return false;
        }

        return Origin_Window_Message_startInput.call(this);
    };
    
    if (typeof Window_BookText != "undefined") {
        const Origin_TaaPreparePrintableObjects = Window_BookText.prototype.preparePrintableObjects;
        Window_BookText.prototype.preparePrintableObjects = function(text) {
            const wrappedText = this.getWrappedText(text, this.windowWidth() - this.standardPadding());
            Origin_TaaPreparePrintableObjects.call(this, wrappedText);
        };
    }

    const Origin_Game_Message_initialize = Game_Message.prototype.initialize;
    Game_Message.prototype.initialize = function() {
        this._nextTexts = [];
        Origin_Game_Message_initialize.call(this);
    };

    const Origin_Game_Message_clear = Game_Message.prototype.clear;
    Game_Message.prototype.clear = function() {
        if (!this._nextTexts?.length) {
            this._nextTexts = [];
            Origin_Game_Message_clear.call(this);
            return;
        }

        const lines = Math.max(1, this._numLines || 1);
        this._texts = this._nextTexts.slice(0, lines);
        this._nextTexts = this._nextTexts.slice(lines);
    };

}());
