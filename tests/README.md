# Plugin regression tests

Install Node.js and Playwright with Chromium. Run these commands from the repository root.

```sh
npm install --no-save --no-package-lock playwright
npx playwright install chromium
node tests/mz-regressions.cjs /path/to/MZ-project/js
```

The MZ suite uses the JavaScript files from an RPG Maker MZ 1.10.0 project. It tests the engine's scenes, windows, event commands, Web Audio, and IndexedDB in Chromium. The fixture supplies a minimal game database and placeholder assets. The save scenarios delay Global Data, reject individual writes, reopen the same storage after interrupted writes, and retry. They also check concurrent standard and plugin saves against the same catalog.

Run the filesystem recovery scenario with the same MZ engine files. It uses the engine's local save backend and a temporary directory.

```sh
node tests/mz-local-saves.cjs /path/to/MZ-project/js
```

The MV suite expects the [RPG Maker MV CoreScript repository](https://github.com/rpgtkoolmv/corescript/tree/v1.3b) at tag `v1.3b`.

```sh
node tests/mv-regressions.cjs /path/to/corescript
```

Set `CHROMIUM_PATH` to use an installed Chromium binary. Set `PHILEAS_TEST_FILTER` to a regular expression to rerun selected scenarios.
