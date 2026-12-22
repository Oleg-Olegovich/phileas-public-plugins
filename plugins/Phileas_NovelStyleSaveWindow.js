//=============================================================================
// Phileas_NovelStyleSaveWindow.js
//=============================================================================
// [Update History]
// 2025.May.09 Ver1.0.0 First Release
// 2025.May.15 Ver1.0.1 Fixed encrypted game processing
// 2025.June.07 Ver1.0.2 Fixed compatibility with the web environment
// 2025.June.09 Ver1.0.3 Fixed bitmap loading in the web environment
// 2025.June.09 Ver1.0.4 Added bitmap compression
// 2025.October.11 Ver1.0.5 Fixed screenshot loading in a project with encrypted images
// 2026.December.14 Ver1.0.6 Correct paged slot selection and associate screenshots with the saved slot
// 2026.December.17 Ver1.0.7 Redraw the displayed save slot when its thumbnail becomes available
// 2026.December.22 Ver1.0.8 Update support and catalog links in the plugin help

/*:
 * @target MZ
 * @plugindesc v1.0.8 A novel-style save menu
 * @author Phileas
 * 
 * @param screenshotSettings
 * @text Screenshot Settings
 *
 * @param screenshotWidth
 * @parent screenshotSettings
 * @text Width
 * @type number
 * @default 624
 *
 * @param screenshotHeight
 * @parent screenshotSettings
 * @text Height
 * @type number
 * @default 624
 * 
 * @param screenshotAnchorX
 * @parent screenshotSettings
 * @text Anchor X
 * @type select
 * @option Left
 * @value left
 * @option Middle
 * @value middle
 * @option Right
 * @value right
 * @default middle
 * 
 * @param screenshotAnchorY
 * @parent screenshotSettings
 * @text Anchor Y
 * @type select
 * @option Top
 * @value top
 * @option Middle
 * @value middle
 * @option Bottom
 * @value bottom
 * @default middle
 * 
 * 
 * @param windowSettings
 * @text Window Settings
 *
 * @param columnsNumber
 * @parent windowSettings
 * @text Columns Number
 * @type number
 * @default 2
 *
 * @param rowsNumber
 * @parent windowSettings
 * @text Rows Number
 * @type number
 * @default 2
 *
 * @param spacing
 * @parent windowSettings
 * @text Spacing
 * @type number
 * @default 8
 *
 * @param maxSaveFiles
 * @parent windowSettings
 * @text Max Save Files
 * @type number
 * @default 100
 *
 * @param pageButtonPosition
 * @parent windowSettings
 * @text Page Button Position
 * @type select
 * @option Top
 * @value top
 * @option Bottom
 * @value bottom
 * @default top
 * 
 * @param pageButtonMargin
 * @parent windowSettings
 * @text Page Button Margin
 * @type number
 * @default 8
 *
 * 
 * @help
 * 
 * The plugin changes the appearance of the save and load screens.
 * The layout is inspired by the default Ren'Py interface.
 * 
 * The plugin does not provide commands,
 * configure it using the parameters.
 * 
 *-----------------------------------------------------------------------------
 * INSTALLATION
 * 
 * For the plugin to work, you need to install Phileas' File Manager:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_FileManager.js
 * File Manager stores and loads save screenshots.
 * In the plugin manager, place Phileas' File Manager above Phileas' Novel Style Save Window.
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
 * @plugindesc v1.0.8 Меню сохранений в стиле новеллы
 * @author Phileas
 *
 * @param screenshotSettings
 * @text Настройки скриншотов
 *
 * @param screenshotWidth
 * @parent screenshotSettings
 * @text Ширина
 * @type number
 * @default 624
 *
 * @param screenshotHeight
 * @parent screenshotSettings
 * @text Высота
 * @type number
 * @default 624
 * 
 * @param screenshotAnchorX
 * @parent screenshotSettings
 * @text Якорь X
 * @type select
 * @option Left
 * @value left
 * @option Middle
 * @value middle
 * @option Right
 * @value right
 * @default middle
 * 
 * @param screenshotAnchorY
 * @parent screenshotSettings
 * @text Якорь Y
 * @type select
 * @option Top
 * @value top
 * @option Middle
 * @value middle
 * @option Bottom
 * @value bottom
 * @default middle
 * 
 * 
 * @param windowSettings
 * @text Настройки окна
 *
 * @param columnsNumber
 * @parent windowSettings
 * @text Кол-во столбцов
 * @type number
 * @default 2
 *
 * @param rowsNumber
 * @parent windowSettings
 * @text Кол-во строк
 * @type number
 * @default 2
 *
 * @param spacing
 * @parent windowSettings
 * @text Отступы
 * @type number
 * @default 8
 *
 * @param maxSaveFiles
 * @parent windowSettings
 * @text Макс. кол-во сохранений
 * @type number
 * @default 100
 *
 * @param pageButtonPosition
 * @parent windowSettings
 * @text Положение кнопок страниц
 * @type select
 * @option Top
 * @value top
 * @option Bottom
 * @value bottom
 * @default top
 * 
 * @param pageButtonMargin
 * @parent windowSettings
 * @text Отступы кнопок страниц
 * @type number
 * @default 8
 *
 * 
 * @help
 * 
 * Плагин меняет визуальный вид окон сохранений и загрузки.
 * Оформление основано на стандартном интерфейсе Ren'Py.
 * 
 * Плагин не предоставляет команд,
 * настраивайте его с помощью параметров.
 * 
 *-----------------------------------------------------------------------------
 * УСТАНОВКА
 * 
 * Для работы плагина необходимо установить Phileas' File Manager:
 * https://github.com/Oleg-Olegovich/phileas-public-plugins/blob/master/plugins/Phileas_FileManager.js
 * Этот плагин необходим для сохранения и загрузки скриншотов.
 * В менеджере плагинов расположите Phileas' File Manager выше Phileas' Novel Style Save Window.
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
// MY CODE
 
 //-----------------------------------------------------------------------------
 // Constants
 
    const $screenshotFolder = "img/saves/";
    
 //-----------------------------------------------------------------------------
 // Data
    
    const parameters = PluginManager.parameters("Phileas_NovelStyleSaveWindow");
 
    const $screenshotSettings = {
        width: Number(parameters["screenshotWidth"] || 624),
        height: Number(parameters["screenshotHeight"] || 624),
        anchorX: parameters["screenshotAnchorX"] || "middle",
        anchorY: parameters["screenshotAnchorY"] || "middle"
    };
 
    const $windowSettings = {
        columns: Number(parameters["columnsNumber"] || 2),
        rows: Number(parameters["rowsNumber"] || 2),
        maxSaveFiles: Number(parameters["maxSaveFiles"] || 100),
        spacing: Number(parameters["spacing"] || 8),
        pageButtonPosition: parameters["pageButtonPosition"] || "top",
        //pageButtonSize: Number(parameters["pageButtonSize"] || 24),
        pageButtonSize: 48,
        pageButtonMargin: Number(parameters["pageButtonMargin"] || 8)
    };

    let $windowItemSizes = null;
 
    let $page = 0;
    const previewSession = Math.random().toString(36).slice(2);
    let previewNumber = 0;


 //-----------------------------------------------------------------------------
 // Main
 
    function getFileName(savefileId, info) {
        if (info?.phileasScreenshotVersion === 3) {
            return info.phileasScreenshotId
                ? $screenshotFolder + savefileId + "-" + info.phileasScreenshotId + ".png"
                : null;
        }
        const version = info?.phileasScreenshotVersion === 2 ? "-" + info.timestamp : "";
        return $screenshotFolder + savefileId + version + ".png";
    }
 
    function getCropBitmapX(width, cropWidth = $screenshotSettings.width) {
        switch ($screenshotSettings.anchorX) {
           case "left":
              return 0;
           case "right":
              return width - cropWidth;
           case "middle":
           default:
              return (width - cropWidth) / 2;
        }
    }
 
    function getCropBitmapY(height, cropHeight = $screenshotSettings.height) {
        switch ($screenshotSettings.anchorY) {
           case "top":
              return 0;
           case "bottom":
              return height - cropHeight;
           case "middle":
           default:
              return (height - cropHeight) / 2;
        }
    }
 
    function captureScreenshot() {
        const onMap = SceneManager._scene instanceof Scene_Map;
        const bitmap = onMap ? SceneManager.snap() : SceneManager.backgroundBitmap();
        if (!bitmap?.width || !bitmap.height) return null;

        let thumbnail;
        try {
            const cropWidth = Math.max(1, Math.min(bitmap.width, $screenshotSettings.width));
            const cropHeight = Math.max(1, Math.min(bitmap.height, $screenshotSettings.height));
            const height = Math.max(1, $windowItemSizes?.height ?? cropHeight);
            const width = Math.max(1, Math.round(cropWidth * height / cropHeight));
            thumbnail = new Bitmap(width, height);
            thumbnail.blt(bitmap, getCropBitmapX(bitmap.width, cropWidth),
                getCropBitmapY(bitmap.height, cropHeight), cropWidth, cropHeight, 0, 0, width, height);
            return thumbnail.canvas.toDataURL("image/png");
        } finally {
            thumbnail?.destroy();
            if (onMap) bitmap.destroy();
        }
    }

    async function saveScreenshot(savefileId, info, dataURL, previousInfo) {
        const fileName = getFileName(savefileId, info);
        const data = Utils.isNwjs() ? Buffer.from(dataURL.split(",")[1], "base64") : dataURL;
        await Phileas_FileManager.writeFile(fileName, data);

        const scene = SceneManager._scene;
        if (scene instanceof Scene_File && DataManager.savefileInfo(savefileId) === info) {
            const list = scene._listWindow;
            const index = list?.savefileIdToIndex(savefileId);
            if (list?.isCurrentPage(index)) list.redrawItem(index - $page * list.maxPageItems());
        }

        if (previousInfo) {
            const previousName = getFileName(savefileId, previousInfo);
            if (previousName && previousName !== fileName) await Phileas_FileManager.removeFile(previousName);
        }
    }

    function loadScreenshot(savefileId, info) {
        const fileName = getFileName(savefileId, info);
        return fileName && globalThis.Phileas_FileManager?.fileExistsSync(fileName) ? Bitmap.load(fileName) : null;
    }

    function getWindowItemSizes() {
        const padding = 12;
		const helpAreaHeight = 36 + 12 * 2;
        const innerHeight = Graphics.boxHeight - padding * 2 - 52 - helpAreaHeight;
        const innerWidth = Graphics.boxWidth - padding * 2;

        return {
            width: Math.floor(innerWidth / $windowSettings.columns - padding * 2 - $windowSettings.spacing),
            height: Math.floor(innerHeight / $windowSettings.rows - padding * 2 - $windowSettings.spacing)
        };
    }
    

 //-----------------------------------------------------------------------------
 // Sprites
 
    function Sprite_SavelistButton() {
        this.initialize(...arguments);
    }
 
    Sprite_SavelistButton.prototype = Object.create(Sprite_Button.prototype);
    Sprite_SavelistButton.prototype.constructor = Sprite_SavelistButton;
 
    Sprite_SavelistButton.prototype.initialize = function(buttonType) {
        Sprite_Button.prototype.initialize.call(this, buttonType);
        this.enable();
    };
 
    Sprite_SavelistButton.prototype.enable = function() {
        this._enabled = true;
        this.opacity = 255;
    };
 
    Sprite_SavelistButton.prototype.disable = function() {
        this._enabled = false;
        this.opacity = 128;
    };
 
    Sprite_SavelistButton.prototype.isClickEnabled = function() {
        return this.worldVisible && this._enabled;
    };
 
 
    function Sprite_PageNumber() {
        this.initialize(...arguments);
    }
 
    Sprite_PageNumber.prototype = Object.create(Sprite_Clickable.prototype);
    Sprite_PageNumber.prototype.constructor = Sprite_PageNumber;
 
    Sprite_PageNumber.prototype.initialize = function(scene, number) {
        Sprite_Clickable.prototype.initialize.call(this);
        this._scene = scene;
        this._number = number;
        this.drawNumberBitmap();
        this.enable();
    };
 
    Sprite_PageNumber.prototype.drawNumberBitmap = function(pressed = false) {
        const size = $windowSettings.pageButtonSize;
 
        const systemBmp = ImageManager.loadSystem("ButtonSet");
        this.bitmap = new Bitmap(size, size);
 
        systemBmp.addLoadListener(() => {
           const sw = size * 2 / 3;
           const sw2 = size - sw;
           const sh = size;
           const sx = 0;
           const sx2 = size * 2 - sw2;
           const sy = pressed ? size : 0;
 
           this.bitmap.blt(systemBmp, sx, sy, sw, sh, 0, 0);
           this.bitmap.blt(systemBmp, sx2, sy, sw2, sh, size - sw2, 0);
 
           this.bitmap.fontSize  = Math.floor(size * 0.6);
           this.bitmap.textColor = "#ffffff";
           this.bitmap.drawText(String(this._number + 1), 0, 0, size, size, "center");
        });
    };
 
    Sprite_PageNumber.prototype.enable = function() {
        this._enabled = true;
        this.opacity = 255;
    };
 
    Sprite_PageNumber.prototype.disable = function() {
        this._enabled = false;
        this.opacity = 128;
    };
 
    Sprite_PageNumber.prototype.isClickEnabled = function() {
        return this.worldVisible && this._enabled;
    };
 
    Sprite_PageNumber.prototype.onClick = function() {
        this._scene.setPage(this._number);
        this._scene.createPageButtons();
    };
 
    Sprite_PageNumber.prototype.updateNumberBitmap = function() {
        if (this._oldState == this._pressed) {
           return;
        }
 
        this.drawNumberBitmap(this._pressed);
        this._oldState = this._pressed;
    };
 
    Sprite_PageNumber.prototype.update = function() {
        Sprite_Clickable.prototype.update.call(this);
        this.updateNumberBitmap();
        this.updateOpacity();
    };
 
    Sprite_PageNumber.prototype.updateOpacity = function() {
        if (!this._enabled) {
           this.opacity = 128;
           return;
        }
 
        this.opacity = this._pressed ? 255 : 192;
    };
 
 //-----------------------------------------------------------------------------
 // Windows
 
    Window_SavefileList.prototype.itemWidth = function() {
        return $windowItemSizes.width;
    };
 
    Window_SavefileList.prototype.leftMargin = function() {
        return (this.innerWidth - this.itemWidth() * $windowSettings.columns) / 2;
    };
 
    Window_SavefileList.prototype.topMargin = function() {
        return (this.innerHeight - this.itemHeight() * $windowSettings.rows) / 2;
    };
 
    Window_SavefileList.prototype.drawScreenshotBitmap = function(bitmap, rect) {
        const scale = Math.min(rect.width / bitmap.width, rect.height / bitmap.height);
        this.contents.blt(bitmap, 0, 0, bitmap.width, bitmap.height, rect.x, rect.y,
            Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    };
 
    Window_SavefileList.prototype.screenshotScale = function() {
        return this.itemHeight() / $screenshotSettings.height;
    };
 
    Window_SavefileList.prototype.drawTitleSafe = function(savefileId, rect) {
        const titleOutX = rect.x + this.screenshotScale() * $screenshotSettings.width + 10;
        const titleInX = rect.x + rect.width - this._autosaveTextWidth;
        const titleX = Math.min(titleOutX, titleInX);
  
        this.drawTitle(savefileId,
           titleX,
           rect.y + 4);
    };
 
    Window_SavefileList.prototype.isCurrentPage = function(index) {
        const itemsPerPage = this.maxPageItems();
        const firstIndex = $page * itemsPerPage;
        const lastIndex = firstIndex + itemsPerPage;
        return firstIndex <= index && index < lastIndex;
    };
 
 //-----------------------------------------------------------------------------
 // Scenes
 
    Scene_File.prototype.maxPageCount = function() {
        return Math.max(1, Math.ceil(this._listWindow.phileasTotalItems() / this._listWindow.maxPageItems()));
    };
 
    Scene_File.prototype.clearPageButtons = function() {
        this._pageButtons.forEach(b => this._windowLayer.removeChild(b));
        this._pageButtons = [];
    };
 
    Scene_File.prototype.createNumberPageButtons = function() {
        const totalPages = this.maxPageCount();
        if (totalPages <= 1) {
           return;
        }
 
        const buttonSize = $windowSettings.pageButtonSize;
        const margin = $windowSettings.pageButtonMargin;
        const spaceForNumbers = (this._cancelButton?.x ?? Graphics.boxWidth) - 2 * buttonSize - margin * 3;
        const buttonsCount = Math.floor(spaceForNumbers / (buttonSize + margin));
        
        const half = Math.floor(buttonsCount / 2);
        let start = Math.max(0, $page - half);
        let end = Math.min(totalPages, start + buttonsCount);
        if (end - start < buttonsCount) {
           start = Math.max(0, end - buttonsCount);
        }
 
        for (let i = start; i < end; ++i) {
           const numberButton = new Sprite_PageNumber(this, i);
           this._pageButtons.push(numberButton);
           this.addWindow(numberButton);
        }
    };
 
    Scene_File.prototype.setButtonsLocation = function() {
        const buttonSize = $windowSettings.pageButtonSize;
        const margin = $windowSettings.pageButtonMargin;
        const panelWidth = this._pageButtons.length * (buttonSize + margin) + margin;
        const cancelX = Graphics.boxWidth - buttonSize * 2 - 4;
        const baseX = (cancelX - panelWidth) / 2;
        const y = this.buttonY();
 
        for (let i = 0; i < this._pageButtons.length; ++i) {
           this._pageButtons[i].x = baseX + (buttonSize + margin) * i;
           this._pageButtons[i].y = y;
        }
    };
 
    Scene_File.prototype.setPage = function(page) {
        $page = page.clamp(0, this.maxPageCount() - 1);
        const list = this._listWindow;
        list.refresh();
        const index = list.maxItems() - 1;
        list.select(index < 0 ? -1 : list.index().clamp(0, index));
    };

    Scene_File.prototype.changePageBy = function(offset) {
        const page = ($page + offset).clamp(0, this.maxPageCount() - 1);
        if (page !== $page) {
            this.setPage(page);
            this.createPageButtons();
        }
        this._listWindow.activate();
    };

    Scene_File.prototype.initializePage = function() {
        const list = this._listWindow;
        const index = Math.max(0, list.savefileIdToIndex(this.firstSavefileId()));
        const perPage = list.maxPageItems();
        this.setPage(Math.floor(index / perPage));
        if (list.maxItems() > 0) {
            list.select(Math.min(index - $page * perPage, list.maxItems() - 1));
        }
    };

 
 //-----------------------------------------------------------------------------
// MODIFIED CODE

    const Origin_Scene_Boot_adjustBoxSize = Scene_Boot.prototype.adjustBoxSize;
    Scene_Boot.prototype.adjustBoxSize = function() {
        Origin_Scene_Boot_adjustBoxSize.call(this);
        $windowItemSizes = getWindowItemSizes();
    };
 
    const Origin_Bitmap_startLoading = Bitmap.prototype._startLoading;
    Bitmap.prototype._startLoading = function() {
        if (!this._url.startsWith($screenshotFolder)) {
            Origin_Bitmap_startLoading.call(this);
            return;
        }

        if (Utils.isNwjs()) {
            this._image = new Image();
            this._image.onload = this._onLoad.bind(this);
            this._image.onerror = this._onError.bind(this);
            this._destroyCanvas();
            this._loadingState = "loading";
            this._image.src = this._url;
            if (this._image.width > 0) {
                this._image.onload = null;
                this._onLoad();
            }

            return;
        }

        this._image = new Image();
        this._image.onload  = this._onLoad.bind(this);
        this._image.onerror = this._onError.bind(this);
        this._destroyCanvas();
        this._loadingState = "loading";
        Phileas_FileManager
            .readFile(this._url)
            .then(dataURL => {
                this._image.src = dataURL;
            })
            .catch(error => {
                console.error(`Не удалось загрузить скриншот ${this._url}:`, error);
                this._onError();
            });
    };
 
    const Origin_Window_SavefileList_initialize = Window_SavefileList.prototype.initialize;
    Window_SavefileList.prototype.initialize = function(rect) {
        Origin_Window_SavefileList_initialize.call(this, rect);
        this._autosaveTextWidth = this.textWidth(TextManager.autosave);
    };
 
    Window_SavefileList.prototype.itemHeight = function() {
        return $windowItemSizes.height;
    };
 
    Window_SavefileList.prototype.itemRect = function(index) {
        const width = this.itemWidth();
        const height = this.itemHeight();
 
        const x = index % $windowSettings.columns * (width + $windowSettings.spacing) + this.leftMargin();
        const y = Math.floor(index / $windowSettings.columns) * (height + $windowSettings.spacing) + this.topMargin();
        return new Rectangle(x, y, width, height);
    };
 
    Window_SavefileList.prototype.drawItem = function(index, rectIndex) {
        const savefileId = this.indexToSavefileId(index);
        const info = DataManager.savefileInfo(savefileId);
        const rect = this.itemRectWithPadding(rectIndex);
        this.resetTextColor();
        this.changePaintOpacity(this.isEnabled(savefileId));
 
        if (info) {
            const bitmap = loadScreenshot(savefileId, info);
            this.drawContents(bitmap?.isReady() ? bitmap : null, info, rect);
            if (bitmap && !bitmap.isReady()) {
                bitmap.addLoadListener(() => {
                    if (this.contents && !this.destroyed && this.isCurrentPage(index) &&
                        DataManager.savefileInfo(savefileId) === info) {
                        this.clearItem(rectIndex);
                        this.drawItemBackground(rectIndex);
                        this.changePaintOpacity(this.isEnabled(savefileId));
                        this.drawContents(bitmap, info, rect);
                        this.drawTitleSafe(savefileId, rect);
                    }
                });
            }
        }

        this.drawTitleSafe(savefileId, rect);
    };
 
    Window_SavefileList.prototype.drawContents = function(bitmap, info, rect) {
        if (bitmap && !bitmap.isError()) {
           this.drawScreenshotBitmap(bitmap, rect);
        }
        
        const lineHeight = this.lineHeight();
        const bottom = rect.y + rect.height;
        const y2 = bottom - lineHeight - 4;
        if (y2 >= lineHeight) {
           this.changePaintOpacity(true);
           this.drawPlaytime(info, rect.x, y2, rect.width);
        }
    };
 
    Window_SavefileList.prototype.phileasTotalItems = Window_SavefileList.prototype.maxItems;

    Window_SavefileList.prototype.maxItems = function() {
        return Math.max(0, Math.min(this.maxPageItems(), this.phileasTotalItems() - $page * this.maxPageItems()));
    };

    Window_SavefileList.prototype.maxCols = function() {
        return $windowSettings.columns;
    };

    Window_SavefileList.prototype.drawAllItems = function() {
        for (let i = 0; i < this.maxItems(); i++) {
            this.drawItemBackground(i);
            this.drawItem($page * this.maxPageItems() + i, i);
        }
    };

    Window_SavefileList.prototype.redrawItem = function(index) {
        if (index >= 0 && index < this.maxItems()) {
            this.clearItem(index);
            this.drawItemBackground(index);
            this.drawItem($page * this.maxPageItems() + index, index);
        }
    };

    Window_SavefileList.prototype.maxPageItems = function() {
        return $windowSettings.rows * $windowSettings.columns;
    };
 
    Window_SavefileList.prototype.savefileId = function() {
        const itemsPerPage = this.maxPageItems();
        const startIndex = $page * itemsPerPage;
        const index = this.index();
        return index >= 0 && index < this.maxItems() ? this.indexToSavefileId(startIndex + index) : -1;
    };
 
    Window_SavefileList.prototype.smoothScrollDown = function(n) {
    };
    
    Window_SavefileList.prototype.smoothScrollUp = function(n) {
    };
    
    Window_SavefileList.prototype.smoothScrollTo = function(n) {
    };
    
    Window_SavefileList.prototype.scrollTo = function(n) {
    };
 
    Window_SavefileList.prototype.updateArrows = function() {
        this.downArrowVisible = false;
        this.upArrowVisible = false;
    };
 
    const Origin_Scene_Map_callMenu = Scene_Map.prototype.callMenu;
    Scene_Map.prototype.callMenu = function() {
        SceneManager.snapForBackground();
        Origin_Scene_Map_callMenu.call(this);
    };
 
    const Origin_Scene_File_initialize = Scene_File.prototype.initialize;
    Scene_File.prototype.initialize = function() {
        Origin_Scene_File_initialize.call(this);
        this._pageButtons = [];
    };
 
    const Origin_Scene_File_create = Scene_File.prototype.create;
    Scene_File.prototype.create = function() {
        Origin_Scene_File_create.call(this);
        this.createCancelButton();
        this.createPageButtons();
    };
 
    Scene_File.prototype.createButtons = function() {
    };
 
    Scene_File.prototype.isBottomButtonMode = function() {
        return $windowSettings.pageButtonPosition != "top";
    };
 
    Scene_File.prototype.createPageButtons = function() {
        this.clearPageButtons();
 
        const prevButton = new Sprite_SavelistButton("pageup");
        const nextButton = new Sprite_SavelistButton("pagedown");
        prevButton.setClickHandler(() => this.changePageBy(-1));
        nextButton.setClickHandler(() => this.changePageBy(1));
        this.addWindow(prevButton);
        this.addWindow(nextButton);
 
        this._pageButtons.push(prevButton);
        this.createNumberPageButtons();
        this._pageButtons.push(nextButton);
 
        this.setButtonsLocation();
        this.updatePageButtons();
    };
 
    Scene_File.prototype.updatePageButtons = function() {
        if ($page > 0) {
           this._pageButtons[0].enable();
        } else {
           this._pageButtons[0].disable();
        }
 
        if ($page < this.maxPageCount() - 1) {
           this._pageButtons[this._pageButtons.length - 1].enable();
        } else {
           this._pageButtons[this._pageButtons.length - 1].disable();
        }
 
        for (let i = 1; i + 1 < this._pageButtons.length; ++i) {
           if (this._pageButtons[i]._number == $page) {
              this._pageButtons[i].disable();
              continue;
           }
 
           this._pageButtons[i].enable();
        }
    };
 
    Scene_File.prototype.createListWindow = function() {
        const rect = this.listWindowRect();
        this._listWindow = new Window_SavefileList(rect);
        this._listWindow.setHandler("ok", this.onSavefileOk.bind(this));
        this._listWindow.setHandler("cancel", this.popScene.bind(this));
        this._listWindow.setHandler("pageup", () => this.changePageBy(-1));
        this._listWindow.setHandler("pagedown", () => this.changePageBy(1));
        this._listWindow.setMode(this.mode(), this.needsAutosave());
        this.initializePage();
        this.addWindow(this._listWindow);
    };
 
    
    Window_SavefileList.prototype.setMode = function(mode, autosave) {
        this._mode = mode;
        this._autosave = autosave;
    };
 
    const Origin_makeSavefileInfo = DataManager.makeSavefileInfo;
    DataManager.makeSavefileInfo = function() {
        const info = Origin_makeSavefileInfo.call(this);
        info.phileasScreenshotVersion = 3;
        info.phileasScreenshotId = info.timestamp + "-" + previewSession + "-" + ++previewNumber;
        return info;
    };

    DataManager.phileasPrepareSavePreview = function(savefileId, previous) {
        const screenshot = captureScreenshot();
        return screenshot ? info => saveScreenshot(savefileId, info, screenshot, previous) : null;
    };

    DataManager.maxSavefiles = function() {
        return $windowSettings.maxSaveFiles;
    };
 
 }());
