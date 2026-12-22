//=============================================================================
// Phileas_DestinationSprite.js
//=============================================================================
// [Update History]
// 2024.April.14 Ver1.0.0 First Release
// 2025.January.13 Ver1.0.1 Fixed invisible type
// 2026.December.14 Ver1.0.2 Handle absent animation settings and invalid scale values
// 2026.December.17 Ver1.0.3 Fit enlarged destination markers on the bitmap without clipping their outlines or hollow centers
// 2026.December.22 Ver1.0.4 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.4 Customize the destination sprite
 * @author Phileas
 *
 * @param type
 * @text Type
 * @type select
 * @option Invisible
 * @value invisible
 * @option Square
 * @value square
 * @option Frame
 * @value frame
 * @option Circle
 * @value circle
 * @option Ring
 * @value ring
 * @default square
 *
 * @param xOffset
 * @text Offset X
 * @type number
 * @min -1000
 * @default 0
 *
 * @param yOffset
 * @text Offset Y
 * @type number
 * @min -1000
 * @default 0
 *
 * @param color
 * @text Color
 * @desc Color in HEX, RGB or RGBA format.
 * @default #ffffff
 *
 * @param outlineColor
 * @text Outline color
 * @desc Color in HEX, RGB or RGBA format. Leave it blank for the default value.
 *
 * @param blendMode
 * @text Blend mode
 * @type select
 * @option normal
 * @value 0
 * @option add
 * @value 1
 * @default 1
 *
 * @param scale
 * @text Scale
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 1.00
 *
 * @param animation
 * @text Animation
 * @type struct<AnimStruct>
 * @default {"bounceRate":"20","minOpacity":"16","maxOpacity":"192","minScale":"0.15","maxScale":"1.50"}
 * 
 * @help
 * 
 * The default destination sprite is a white square that is displayed when you click on the map.
 * The plugin allows you to replace this sprite with a custom one.
 * The plugin does not provide commands. The configuration is carried out entirely through the plugin parameters.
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

/*~struct~AnimStruct:

 * @param bounceRate
 * @text Bounce rate
 * @desc Bounce effect rate. Less is faster.
 * @type number
 * @min 1
 * @default 20

 * @param minOpacity
 * @text Min opacity
 * @type number
 * @min 0
 * @default 16

 * @param maxOpacity
 * @text Max opacity
 * @type number
 * @min 0
 * @max 255
 * @default 192

 * @param minScale
 * @text Min scale
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 0.15

 * @param maxScale
 * @text Max scale
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 1.50

*/
 
/*:ru
 * @target MZ
 * @plugindesc v1.0.4 Кастомизация спрайта назначения
 * @author Phileas
 *
 * @param type
 * @text Тип
 * @type select
 * @option Невидимый
 * @value invisible
 * @option Квадрат
 * @value square
 * @option Рамка
 * @value frame
 * @option Круг
 * @value circle
 * @option Кольцо
 * @value ring
 * @default square
 *
 * @param xOffset
 * @text Смещение по X
 * @type number
 * @min -1000
 * @default 0
 *
 * @param yOffset
 * @text Смещение по Y
 * @type number
 * @min -1000
 * @default 0
 *
 * @param color
 * @text Цвет
 * @desc Цвет в формате HEX, RGB или RGBA
 * @default #ffffff
 *
 * @param outlineColor
 * @text Цвет контура
 * @desc Цвет в формате HEX, RGB или RGBA. Оставьте пустым для значения по умолчанию.
 *
 * @param blendMode
 * @text Режим смешивания
 * @type select
 * @option normal
 * @value 0
 * @option add
 * @value 1
 * @default 1
 *
 * @param scale
 * @text Масштабирование
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 1.00
 *
 * @param animation
 * @text Анимация
 * @type struct<AnimStruct>
 * @default {"bounceRate":"20","minOpacity":"16","maxOpacity":"192","minScale":"0.15","maxScale":"1.50"}
 *
 * 
 * @help
 * 
 * Стандартный спрайт назначения - белый квадрат, который отображается при клике по карте.
 * Плагин позволяет заменить этот спрайт на кастомный.
 * Плагин не предоставляет команд. Конфигурация осуществляется полностью через параметры плагина.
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

/*~struct~AnimStruct:ru

 * @param bounceRate
 * @text Коэффициент отскока
 * @desc Коэффициент эффекта отскока. Меньше - быстрее.
 * @type number
 * @min 1
 * @default 20

 * @param minOpacity
 * @text Минимальная прозрачность
 * @type number
 * @min 0
 * @default 16

 * @param maxOpacity
 * @text Максимальная прозрачность
 * @type number
 * @min 0
 * @max 255
 * @default 192

 * @param minScale
 * @text Минимальный масштаб
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 0.15

 * @param maxScale
 * @text Максимальный масштаб
 * @type number
 * @decimals 2
 * @min 0.01
 * @default 1.50

*/


(function() {

//-----------------------------------------------------------------------------
// MY CODE

    const parameters = PluginManager.parameters("Phileas_DestinationSprite");
    const type = parameters["type"] || "square";
    const xOffset = Number(parameters["xOffset"] || 0);
    const yOffset = Number(parameters["yOffset"] || 0);
    const color = parameters["color"] || "#ffffff";
    const outlineColor = parameters["outlineColor"] || "";
    const blendMode = Number(parameters["blendMode"] || 0);
    const scale = Math.max(0.01, Number(parameters["scale"]) || 1);
    const animation = parseAnimParam(parameters["animation"] || "{}");
    
    function parseAnimParam(params) {
        params = JSON.parse(params);
        let anim = {};
        anim.bounceRate = Math.max(1, Number(params["bounceRate"] || 20));
        anim.minOpacity = Number(params["minOpacity"] ?? 16);
        anim.maxOpacity = Number(params["maxOpacity"] ?? 192);
        anim.minScale = Number(params["minScale"] ?? 0.15);
        anim.maxScale = Number(params["maxScale"] ?? 1.50);
        return anim;
    }

    function drawSquare(bitmap, size) {
        const side = size;
        const coord = (bitmap.width - side) / 2;
        bitmap.fillRect(coord, coord, side, side, outlineColor || color);
        if (outlineColor && side > 2) {
            bitmap.fillRect(coord + 1, coord + 1, side - 2, side - 2, color);
        }
    }

    function drawFrame(bitmap, size) {
        drawSquare(bitmap, size);
        const inside = size - 8;
        if (inside > 0) {
            const coord = (bitmap.width - inside) / 2;
            bitmap.clearRect(coord, coord, inside, inside);
        }
    }

    function drawCircle(bitmap, diameter) {
        const radius = diameter / 2;
        const outer = Math.max(0.5, radius - 1);
        const center = bitmap.width / 2;
        bitmap.drawCircle(center, center, outer, outlineColor || color);
        if (outlineColor && outer > 1) {
            bitmap.drawCircle(center, center, outer - 1, color);
        }
    }

    function drawRing(bitmap, diameter) {
        drawCircle(bitmap, diameter);
        const radius = diameter / 2;
        const inside = radius - 4;
        const center = bitmap.width / 2;
        if (inside > 0) {
            const context = bitmap.context;
            context.save();
            context.globalCompositeOperation = "destination-out";
            bitmap.drawCircle(center, center, inside, "#ffffff");
            context.restore();
        }
    }

    var drawer = null;
    switch (type) {
        case "square":
            drawer = drawSquare;
            break;
        case "frame":
            drawer = drawFrame;
            break;
        case "circle":
            drawer = drawCircle;
            break;
        case "ring":
            drawer = drawRing;
            break;
    }

    function drawDestSprite(width, height) {
        const size = Math.min(width, height);
        const diameter = size * scale;
        const canvasSize = Math.ceil(Math.max(size, diameter));
        const bitmap = new Bitmap(canvasSize, canvasSize);
        (drawer || drawSquare)(bitmap, diameter);
        return bitmap;
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE

    Sprite_Destination.prototype.createBitmap = function() {
        if (type == "invisible") {
            return;
        }

        this.bitmap = drawDestSprite($gameMap.tileWidth(), $gameMap.tileHeight());
        this.anchor.x = 0.5;
        this.anchor.y = 0.5;
        this.blendMode = blendMode;
    }

    const Origin_updatePosition = Sprite_Destination.prototype.updatePosition;
    Sprite_Destination.prototype.updatePosition = function() {
        Origin_updatePosition.call(this);
        this.x += xOffset;
        this.y += yOffset;
    }

    Sprite_Destination.prototype.updateAnimation = function() {
        const animScale = (this._frameCount / animation.bounceRate + 0.25).clamp(animation.minScale, animation.maxScale);
        this._frameCount = (this._frameCount + 1) % animation.bounceRate;
        this.opacity = ((animation.bounceRate - this._frameCount) * 10).clamp(animation.minOpacity, animation.maxOpacity);
        this.scale.set(animScale, animScale);
    }

    const Origin_createDestination = Spriteset_Map.prototype.createDestination;
    Spriteset_Map.prototype.createDestination = function() {
        Origin_createDestination.call(this);
        if (type == "invisible") {
            if (this._destinationSprite && this._destinationSprite.parent) {
                this._destinationSprite.parent.removeChild(this._destinationSprite);
            }
        }
    }
}());
