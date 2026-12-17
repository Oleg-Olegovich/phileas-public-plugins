//=============================================================================
// Phileas_PicturesCollision.js
//=============================================================================
// [Update History]
// 2024.March.10 Ver1.0.0 First Release
// 2025.June.13 Ver1.1.0 Added a collision check with ignoring transparent pixels
// 2025.June.14 Ver1.1.1 Optimized pixel-by-pixel collision calculation
// 2026.December.14 Ver1.1.2 Check the picture shown or replaced before the sprites update that frame
// 2026.December.17 Ver1.1.3 Reject zero-area pictures in collision checks, including rotated zero-scale pictures

/*:
 * @target MZ
 * @plugindesc v1.1.3 Picture collision search
 * @author Phileas
 *
 * @command isColliding
 * @text Check the collision
 * @desc Do the pictures intersect?
 *
 * @arg firstPictureId
 * @text First picture ID
 * @type number
 *
 * @arg secondPictureId
 * @text Second picture ID
 * @type number
 *
 * @arg resultSwitchId
 * @text Result switch ID
 * @type switch
 * 
 * @arg ignoreTransparentPixels
 * @text Ignore transparent pixels
 * @type boolean
 * @default true
 * 
 * @help
 * Allows you to determine if 2 pictures intersect.
 * It will help in mini-games and game mechanics based on collisions.
 *
 * Use the plugin command - "Check the collision".
 * Specify the ID of the pictures and the switch to which the result will be set.
 * 
 * You can always write to the author if you need other features or even plugins.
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
 
/*:ru
 * @target MZ
 * @plugindesc v1.1.3 Поиск коллизии картинок
 * @author Phileas
 *
 * @command isColliding
 * @text Проверь коллизию
 * @desc Картинки пересекаются?
 *
 * @arg firstPictureId
 * @text ID первой картинки
 * @type number
 *
 * @arg secondPictureId
 * @text ID второй картинки
 * @type number
 *
 * @arg resultSwitchId
 * @text ID переключателя результата
 * @type switch
 * 
 * @arg ignoreTransparentPixels
 * @text Игнорировать прозрачные пиксели
 * @type boolean
 * @default true
 * 
 * @help
 * Позволяет определить пересекаются ли 2 картинки.
 * Это поможет в мини-играх и игровых механиках, основанных на столкновениях.
 *
 * Используйте команду плагина - "Проверь коллизию".
 * Укажите ID картинок и переключатель, в который установится результат.
 *
 * Вы всегда можете написать автору, если вам нужны другие функции или даже плагины.
 * Boosty: https://boosty.to/phileas
 * RPG Maker Web: https://forums.rpgmakerweb.com/index.php?members/phileas.176075/
 * RPG Maker Union: https://rpgmakerunion.ru/id/phileas
 * Email: olek.olegovich gmail.com
 * Telegram: olekolegovich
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

//-----------------------------------------------------------------------------
// MY CODE
    const phileasCollisionPictures = {};

    PluginManager.registerCommand("Phileas_PicturesCollision", "isColliding", isColliding);

    const masks = new WeakMap();
    const displayedPictures = new WeakMap();

    function pictureSprite(id) {
        const sprite = phileasCollisionPictures[id];
        const picture = sprite?.picture();
        if (!picture) return null;

        // Show Picture replaces the model before the spriteset updates this frame.
        if (displayedPictures.get(sprite) !== picture) {
            sprite.updateBitmap();
            sprite.updateOrigin();
            sprite.updatePosition();
            sprite.updateScale();
            sprite.updateOther();
            displayedPictures.set(sprite, picture);
        }

        return sprite.worldVisible && sprite.opacity > 0 && sprite.bitmap?.isReady()
            ? sprite
            : null;
    }

    function ensureMask(bitmap) {
        const { width, height } = bitmap;
        const version = bitmap.baseTexture.dirtyId;
        const previous = masks.get(bitmap);
        if (previous && previous.version === version && previous.width === width && previous.height === height) {
            return previous.pixels;
        }

        const rgba = bitmap.context.getImageData(0, 0, width, height).data;
        const pixels = new Uint8Array(width * height);
        for (let i = 0; i < pixels.length; i++) {
            pixels[i] = rgba[i * 4 + 3] > 0;
        }
        masks.set(bitmap, { version, width, height, pixels });
        return pixels;
    }

    function pixelSampler(sprite) {
        const bitmap = sprite.bitmap;
        const matrix = sprite.worldTransform.clone().invert();
        const pixels = ensureMask(bitmap);
        const frame = sprite._frame;
        const width = frame.width;
        const height = frame.height;
        const dx = matrix.tx + sprite.anchor.x * width;
        const dy = matrix.ty + sprite.anchor.y * height;
        return (x, y) => {
            const px = Math.floor(matrix.a * x + matrix.c * y + dx);
            const py = Math.floor(matrix.b * x + matrix.d * y + dy);
            return px >= 0 && py >= 0 && px < width && py < height &&
                pixels[(py + frame.y) * bitmap.width + px + frame.x] > 0;
        };
    }

    function pictureCorners(sprite) {
        const { width, height } = sprite._frame;
        const x = -sprite.anchor.x * width;
        const y = -sprite.anchor.y * height;
        return [
            new Point(x, y), new Point(x + width, y),
            new Point(x + width, y + height), new Point(x, y + height)
        ].map(point => sprite.worldTransform.apply(point));
    }

    function rectanglesOverlap(first, second) {
        const a = pictureCorners(first);
        const b = pictureCorners(second);
        // Project both rectangles onto the normals of their edges.
        for (const corners of [a, b]) {
            for (const edge of [corners[1], corners[3]]) {
                const x = edge.x - corners[0].x;
                const y = edge.y - corners[0].y;
                const project = point => point.x * y - point.y * x;
                const firstRange = a.map(project);
                const secondRange = b.map(project);
                if (Math.max(...firstRange) < Math.min(...secondRange) ||
                    Math.max(...secondRange) < Math.min(...firstRange)) return false;
            }
        }
        return true;
    }

    function picturesCollide(first, second, ignoreTransparentPixels) {
        if (!first || !second) return false;
        const a = first.getBounds();
        const b = second.getBounds();
        for (const sprite of [first, second]) {
            const { a, b, c, d } = sprite.worldTransform;
            if (sprite._frame.width <= 0 || sprite._frame.height <= 0 || a * d - b * c === 0) return false;
        }
        const left = Math.max(a.x, b.x);
        const top = Math.max(a.y, b.y);
        const right = Math.min(a.x + a.width, b.x + b.width);
        const bottom = Math.min(a.y + a.height, b.y + b.height);
        if (!ignoreTransparentPixels) {
            return right >= left && bottom >= top && rectanglesOverlap(first, second);
        }
        if (right <= left || bottom <= top) return false;

        const firstPixel = pixelSampler(first);
        const secondPixel = pixelSampler(second);
        for (let row = Math.floor(top); row < bottom; row++) {
            const y = (Math.max(row, top) + Math.min(row + 1, bottom)) / 2;
            for (let column = Math.floor(left); column < right; column++) {
                const x = (Math.max(column, left) + Math.min(column + 1, right)) / 2;
                if (firstPixel(x, y) && secondPixel(x, y)) return true;
            }
        }
        return false;
    }

    function isColliding(params) {
        const firstPictureId = Number(params["firstPictureId"]);
        const secondPictureId = Number(params["secondPictureId"]);
        const resultSwitchId = Number(params["resultSwitchId"]);
        const ignoreTransparentPixels = params["ignoreTransparentPixels"] == "true";
        
        const result = picturesCollide(pictureSprite(firstPictureId), pictureSprite(secondPictureId), ignoreTransparentPixels);
        
        $gameSwitches.setValue(resultSwitchId, result);
    }

//-----------------------------------------------------------------------------
// MODIFIED CODE
    const Origin_SpriteUpdate = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function() {
        Origin_SpriteUpdate.call(this);
        displayedPictures.set(this, this.picture());
    };

    const Origin_SpriteInitialize = Sprite_Picture.prototype.initialize;
    Sprite_Picture.prototype.initialize = function(pictureId) {
        phileasCollisionPictures[pictureId] = this;
        Origin_SpriteInitialize.call(this, pictureId);
    };

    const Origin_SpriteDestroy = Sprite_Picture.prototype.destroy;
    Sprite_Picture.prototype.destroy = function(options) {
        if (phileasCollisionPictures[this._pictureId] === this) {
            delete phileasCollisionPictures[this._pictureId];
        }
        Origin_SpriteDestroy.call(this, options);
    };
}());
