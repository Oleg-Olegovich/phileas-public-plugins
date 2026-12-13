//=============================================================================
// Phileas_FullscreenOption.js
//=============================================================================
// [Update History]
// 2023.March.05 Ver1.0.0 First Release
// 2023.June.18 Ver1.1.0 The parameter value is updated when f4 is pressed.

/*:
 * @target MZ
 * @plugindesc v1.1.0 (deprecated) Adds a fullscreen option to the Options window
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

    Origin_addOptions = Window_Options.prototype.addGeneralOptions;
    Window_Options.prototype.addGeneralOptions = function() {
        Origin_addOptions.call(this);
        this.addCommand(optionName, "fullscreen");
    };
    
    Origin_processOk = Window_Options.prototype.processOk;
    Window_Options.prototype.processOk = function() {
        const index = this.index();
        const symbol = this.commandSymbol(index);
        if (symbol == "fullscreen") {
            Graphics._switchFullScreen();
        }
        else {        
            Origin_processOk.call(this);
        }
    };
    
    Origin_switchFullscreen = Graphics._switchFullScreen;
    Graphics._switchFullScreen = function() {
        if (SceneManager._scene instanceof Scene_Options) {
            for (var i = 0; i < SceneManager._scene._windowLayer.children.length; ++i) {
                if (SceneManager._scene._windowLayer.children[i] instanceof Window_Options) {
                    SceneManager._scene._windowLayer.children[i].changeValue("fullscreen", !ConfigManager["fullscreen"]);
                    break;
                }
            }
        }
        else {
            ConfigManager["fullscreen"] = !ConfigManager["fullscreen"];
        }
        Origin_switchFullscreen.call(this);
    };
}());
