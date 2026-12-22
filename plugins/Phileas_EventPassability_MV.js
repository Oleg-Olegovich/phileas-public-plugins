//=============================================================================
// Phileas_EventPassability_MV.js
//=============================================================================
// [Update History]
// 2023.Semptemver.22 Ver1.0.0 First Release
// 2026.December.14 Ver1.0.1 Remove the unrelated event-label reset
// 2026.December.14 Ver1.0.2 Preserve event collisions at all priorities and clarify optional credits
// 2026.December.17 Ver1.0.3 Allow Action Button events to start when the player can pass through them
// 2026.December.22 Ver1.0.4 Update support and catalog links in the plugin help

/*:
 * @target MV
 * @plugindesc v1.0.4 Advanced event passability settings
 * @author Phileas
 *
 * 
 * @help
 * 
 * The plugin allows to set the event passability settings,
 * regardless of its priority (above, below, or at the character level).
 * 
 * Use the "Note" field. It is located to the right of the "Name" field in the event editor.
 * In the current version of the plugin, one tag is available - Passability. Variants:
 * <Passability:player> - the event will pass through the player, but will collide with other events.
 * <Passability:events> - the event will pass through other events, but will collide with the player.
 * <Passability:player-and-events> - The event will pass through the player and other events.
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
 * @target MV
 * @plugindesc v1.0.4 Расширенная настройка проходимости событий
 * @author Phileas
 *
 * 
 * @help
 * 
 * Плагин позволяет задать настройки проходимости события,
 * вне зависимости от его приоритета (над, под или на уровне персонажей).
 * 
 * Используйте поле "Заметка". Оно расположено справа от поля "Название" в редакторе событий.
 * В текущей версии плагина доступен один тег - Passability. Варианты:
 * <Passability:player> - событие будет проходить сквозь игрока, но будет сталкиваться с другими событиями.
 * <Passability:events> - событие будет проходить сквозь другие события, но будет сталкиваться с игроком.
 * <Passability:player-and-events> - событие будет проходить сквозь игрока и другие события.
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

//--------DATA:

    const phileasPassabilityTags = ["Passability"];
    const phileasPassabilityOptionsMap = {
        "player": 1,
        "events": 2,
        "player-and-events": 3
    };
    // {mapId:{eventId:optionsArray}}
    var optionsCash = {};

//-----------------------------------------------------------------------------
// MY CODE

    function getMeta(data) {
        const regExp = /<([^<>:]+)(:?)([^>]*)>/g;
        let meta = {};
        for (; ;) {
            const match = regExp.exec(data);
            if (match) {
                if (match[2] === ":") {
                    meta[match[1]] = match[3];
                } else {
                    meta[match[1]] = true;
                }
            } else {
                break;
            }
        }

        return meta;
    };

    function processEventOptions(eventObject) {
        const e = eventObject.event();
        const meta = getMeta(e.note);

        if (meta == undefined) {
            return;
        }

        const options = {};
        for (let i in phileasPassabilityTags) {
            let tag = phileasPassabilityTags[i];
            if (meta[tag] != undefined) {
                options[tag] = meta[tag];
            }
        }

        if (Object.keys(options).length == 0) {
            return;
        }

        const arr = [];
        
        if (options["Passability"] == null) {
            arr.push(0);
        } else {
            arr.push(phileasPassabilityOptionsMap[options["Passability"]]);
        }

        if (optionsCash[eventObject._mapId] == null) {
            optionsCash[eventObject._mapId] = {};
        }
  
        optionsCash[eventObject._mapId][eventObject._eventId] = arr;
    }

    Scene_Map.prototype.setPhileasEventPassabilityOptions = function() {
        if (!(SceneManager._scene instanceof Scene_Map)) {
            return;
        }

        //let events = $gameMap.events();
        let events = SceneManager._scene._spriteset._characterSprites;

        for (var i = 0; i < events.length; ++i) {
            if (events[i]._character instanceof Game_Player) {
                continue;
            }

            if (!(events[i]._character instanceof Game_Event)) {
                continue;
            }

            processEventOptions(events[i]._character);
        }
    };

    Game_Event.prototype.getPassabilityType = function() {
        if (optionsCash[this._mapId] == undefined) {
            return 0;
        }
        
        const options = optionsCash[this._mapId][this._eventId];

        if (options == undefined) {
            return 0;
        }

        return optionsCash[this._mapId][this._eventId][0];
    };

    Game_Event.prototype.isPlayerThroughEnabled = function() {
        const passabilityType = this.getPassabilityType();
        return passabilityType == 1 || passabilityType == 3;
    };

    Game_Event.prototype.isEventsThroughEnabled = function() {
        const passabilityType = this.getPassabilityType();
        return passabilityType == 2 || passabilityType == 3;
    };

//-----------------------------------------------------------------------------
// MODIFIED CODE
    
    const Origin_onMapLoaded = Scene_Map.prototype.onMapLoaded;
    Scene_Map.prototype.onMapLoaded = function() {
        Origin_onMapLoaded.call(this);
        this.setPhileasEventPassabilityOptions();
    };

    const Origin_setupNewGame = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        Origin_setupNewGame.call(this);
        optionsCash = {};
    };

    const Origin_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        let contents = Origin_makeSaveContents.call(this);
        contents.phileasEventPassabilityOptionsCash = optionsCash;
        return contents;
    };

    const Origin_extractSaveContents = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        Origin_extractSaveContents.call(this, contents);
        optionsCash = contents.phileasEventPassabilityOptionsCash || {};
    };

    const Origin_isCollidedWithPlayerCharacters = Game_Event.prototype.isCollidedWithPlayerCharacters;
    Game_Event.prototype.isCollidedWithPlayerCharacters = function(x, y) {
        return !this.isPlayerThroughEnabled() && Origin_isCollidedWithPlayerCharacters.call(this, x, y);
    };

    const Origin_checkEventTriggerTouch = Game_Event.prototype.checkEventTriggerTouch;
    Game_Event.prototype.checkEventTriggerTouch = function(x, y) {
        if (!this.isPlayerThroughEnabled()) {
            Origin_checkEventTriggerTouch.call(this, x, y);
        }
    };

    Game_Event.prototype.isCollidedWithEvents = function(x, y) {
        if (this.isEventsThroughEnabled()) {
            return false;
        }

        var events = $gameMap.eventsXyNt(x, y);
        return events.some(function(event) {
            return !event.isEventsThroughEnabled();
        });
    };

    Game_Player.prototype.startMapEvent = function(x, y, triggers, normal) {
        if (!$gameMap.isEventRunning()) {
            $gameMap.eventsXy(x, y).forEach(function(event) {
                if (event.isTriggerIn(triggers) && event.isNormalPriority() === normal &&
                    (event.isTriggerIn([0]) || !event.isPlayerThroughEnabled())) {
                    event.start();
                }
            });
        }
    };

    Game_Player.prototype.isCollidedWithEvents = function(x, y) {
        var events = $gameMap.eventsXyNt(x, y);
        return events.some(function(event) {
            return !event.isPlayerThroughEnabled() && event.isNormalPriority();
        });
    };
}());
