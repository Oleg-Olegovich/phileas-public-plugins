const fs = require('fs');
const path = require('path');

const dataDir = './data/';
const outputJSON = './en.json';

const localizationData = fs.existsSync(outputJSON)
    ? JSON.parse(fs.readFileSync(outputJSON, 'utf8'))
    : {};
const updatedFiles = [];

function extractMessageText(list, prefix) {
    let changed = false;
    for (const [commandIndex, command] of list.entries()) {
        if (command?.code !== 401) {
            continue;
        }

        for (const [paramIndex, text] of command.parameters.entries()) {
            if (typeof text !== 'string' || text.trim() === '') {
                continue;
            }

            if (/^\$\{[\w.[\]|]+\}$/.test(text)) {
                continue;
            }

            const legacyTag = text.match(/^#\{([\w]+)\}$/)?.[1];
            if (legacyTag && Object.hasOwn(localizationData, legacyTag)) {
                command.parameters[paramIndex] = '$' + text.slice(1);
                changed = true;
                continue;
            }

            const baseTag = `${prefix}_command${commandIndex}_param${paramIndex}`;
            let tag = baseTag;
            let suffix = 2;
            while (Object.hasOwn(localizationData, tag) && localizationData[tag] !== text) {
                tag = baseTag + '_' + suffix++;
            }

            localizationData[tag] = text;
            command.parameters[paramIndex] = '${' + tag + '}';
            changed = true;
        }
    }
    return changed;
}

for (const file of fs.readdirSync(dataDir)) {
    if (file !== 'CommonEvents.json' && !/^Map\d+\.json$/.test(file)) {
        continue;
    }

    const filePath = path.join(dataDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const fileName = path.basename(file, '.json');
    let changed = false;

    if (file === 'CommonEvents.json') {
        for (const event of data) {
            if (event?.list) {
                changed = extractMessageText(event.list, fileName + '_event' + event.id) || changed;
            }
        }
    } else {
        for (const event of data.events) {
            if (!event?.pages) {
                continue;
            }

            for (const [pageIndex, page] of event.pages.entries()) {
                const prefix = `${fileName}_event${event.id}_page${pageIndex}`;
                changed = extractMessageText(page.list, prefix) || changed;
            }
        }
    }

    if (changed) {
        updatedFiles.push({ filePath, data });
    }
}

function writeChanges(files) {
    const staged = [];
    const installed = [];
    let keepBackups = false;
    try {
        for (const { filePath, data } of files) {
            const directory = fs.mkdtempSync(path.join(path.dirname(filePath), '.localization-export-'));
            const temporary = path.join(directory, 'updated.json');
            const backup = fs.existsSync(filePath) ? path.join(directory, 'previous.json') : null;
            const file = { filePath, directory, temporary, backup };
            staged.push(file);
            if (backup) fs.copyFileSync(filePath, backup);
            fs.writeFileSync(temporary, JSON.stringify(data, null, 2), {
                encoding: 'utf8',
                mode: backup ? fs.statSync(filePath).mode : undefined,
            });
            if (backup) fs.chmodSync(temporary, fs.statSync(filePath).mode);
        }

        for (const file of staged) {
            fs.renameSync(file.temporary, file.filePath);
            installed.push(file);
        }
    } catch (error) {
        for (const { filePath, backup } of installed.reverse()) {
            try {
                if (backup) fs.renameSync(backup, filePath);
                else fs.unlinkSync(filePath);
            } catch (restoreError) {
                keepBackups = true;
                console.error('Could not restore', filePath, 'from', backup, restoreError);
            }
        }
        throw error;
    } finally {
        if (!keepBackups) {
            for (const { directory } of staged) {
                fs.rmSync(directory, { recursive: true, force: true });
            }
        }
    }
}

if (updatedFiles.length > 0 || !fs.existsSync(outputJSON)) {
    // Write the translation file first, so installed map references are valid after an interruption.
    writeChanges([{ filePath: outputJSON, data: localizationData }, ...updatedFiles]);
}

console.log('Text export and replacement complete.');
