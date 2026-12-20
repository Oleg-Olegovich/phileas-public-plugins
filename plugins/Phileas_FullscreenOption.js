//=============================================================================
// Phileas_FullscreenOption.js
//=============================================================================
// [Update History]
// 2023.March.05 Ver1.0.0 First Release
// 2023.June.18 Ver1.1.0 The parameter value is updated when f4 is pressed.
// 2026.December.14 Ver1.1.1 Apply the requested fullscreen mode and show the browser's actual state

/*:
 * @target MZ
 * @plugindesc v1.1.1 (deprecated) Adds a fullscreen option to the Options window
 * @author Phileas
 *
 * @param Option name
 * @default Fullscreen
 *
 * 
 * @help
 * [License]
 * Released under the MIT License. You may use, modify, and distribute
 * this plugin in commercial and non-commercial projects.
 * When distributing a copy or a substantial portion of the plugin, retain
 * the copyright notice and the license text.
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/LICENSE
 *
 * If you use this plugin in a game, please mention Phileas in the credits.
 */

(function() {

//--------DATA:
    var parameters = PluginManager.parameters('Phileas_FullscreenOption');
    var optionName = parameters['Option name'] || "Fullscreen";

//-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_addOptions = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function() {
        Origin_addOptions.call(this);
        if (this.findSymbol("fullscreen") < 0) this.addCommand(optionName, "fullscreen");
    };

    function isFullscreen() {
        return !!(document.fullscreenElement || Graphics._isFullScreen());
    }

    Graphics.phileasSetFullscreen ??= function(enabled) {
        const target = enabled ? document.body : document;
        const request = enabled ? target.requestFullscreen : target.exitFullscreen;
        if (request) {
            return Promise.resolve(request.call(target))
                .catch(error => console.warn("Could not change fullscreen mode:", error));
        }
        return enabled ? this._requestFullScreen() : this._cancelFullScreen();
    };

    const Origin_getConfigValue = Window_Options.prototype.getConfigValue;
    Window_Options.prototype.getConfigValue = function(symbol) {
        return symbol === "fullscreen" ? isFullscreen() : Origin_getConfigValue.call(this, symbol);
    };

    const Origin_changeValue = Window_Options.prototype.changeValue;
    Window_Options.prototype.changeValue = function(symbol, value) {
        if (symbol !== "fullscreen") {
            return Origin_changeValue.call(this, symbol, value);
        }
        if (isFullscreen() !== value) {
            Graphics.phileasSetFullscreen(value);
            this.playCursorSound();
        }
    };

    function onFullscreenChange() {
        ConfigManager.fullscreen = isFullscreen();
        const window = SceneManager._scene?._optionsWindow;
        const index = window?.findSymbol("fullscreen") ?? -1;
        if (index >= 0) window.redrawItem(index);
    }
    for (const event of ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange"]) {
        document.addEventListener(event, onFullscreenChange);
    }
}());
