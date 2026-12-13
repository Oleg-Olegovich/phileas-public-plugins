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

if (updatedFiles.length > 0 || !fs.existsSync(outputJSON)) {
    const tempFolder = fs.mkdtempSync(path.join(path.dirname(outputJSON), '.localization-export-'));
    const tempFile = path.join(tempFolder, path.basename(outputJSON));
    try {
        fs.writeFileSync(tempFile, JSON.stringify(localizationData, null, 2), 'utf8');
        fs.renameSync(tempFile, outputJSON);
    } finally {
        if (fs.existsSync(tempFile)) {
            fs.unlinkSync(tempFile);
        }
        fs.rmdirSync(tempFolder);
    }

    for (const { filePath, data } of updatedFiles) {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    }
}

console.log('Text export and replacement complete.');
