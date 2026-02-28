import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import os from 'os';
import fs from 'fs';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { autoUpdater } from 'electron-updater';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#1a1a1a',
            symbolColor: '#ffffff',
        },
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true
        },
        autoHideMenuBar: true,
    });

    if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
        mainWindow.loadURL('http://localhost:5173');
        // mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    }
}

app.whenReady().then(() => {
    createWindow();

    autoUpdater.checkForUpdatesAndNotify();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// IPC Handler to run PowerShell scripts
ipcMain.handle('run-script', async (event, scriptPath, injectedInput) => {
    return new Promise((resolve, reject) => {
        try {
            // Read original script content
            let content = fs.readFileSync(scriptPath, 'utf8');

            const inputStr = injectedInput !== undefined ? injectedInput.toString() : '1';

            // 1. Remove UAC Elevation Re-launcher
            content = content.replace(/If \(!\(\[Security\.Principal\.WindowsPrincipal\].*?\{Start-Process PowerShell\.exe.*?Exit\}/gis, '');

            // 2. Remove commands that try to modify the console window directly
            content = content.replace(/\$Host\.UI\.RawUI\..*?\n/gi, '');
            content = content.replace(/\$Host\.PrivateData\..*?\n/gi, '');
            content = content.replace(/Clear-Host/gi, '');

            // 3. Remove "Press any key to continue" blockers and bypass menus with Option 1
            content = content.replace(/.*?\$Host\.UI\.RawUI\.ReadKey.*?\n/gi, '');
            content = content.replace(/Read-Host[^\n]*\n?/gi, `"${inputStr}"\n`);
            content = content.replace(/pause\n?/gi, '');

            // 4. Optionally remove commands opening Explorer or Settings if user wants EVERYTHING inside
            content = content.replace(/Start-Process\s+explorer[^\n]*\n?/gi, '');
            content = content.replace(/Start-Process\s+ms-settings[^\n]*\n?/gi, '');
            content = content.replace(/Start-Process\s+diskmgmt[^\n]*\n?/gi, '');

            // Create a temp file to run
            const tempScriptPath = path.join(os.tmpdir(), `temp_opt_${Date.now()}.ps1`);
            fs.writeFileSync(tempScriptPath, content, 'utf8');

            const ps = spawn(
                'powershell.exe',
                ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-ExecutionPolicy', 'Bypass', '-File', tempScriptPath],
                {
                    cwd: path.dirname(scriptPath),
                    windowsHide: true
                }
            );

            ps.stdout.on('data', (data) => {
                if (mainWindow) mainWindow.webContents.send('script-output', data.toString());
            });

            ps.stderr.on('data', (data) => {
                if (mainWindow) mainWindow.webContents.send('script-output', `\nERROR: ${data.toString()}`);
            });

            ps.on('close', (code) => {
                try { fs.unlinkSync(tempScriptPath); } catch (e) { }
                resolve(`\n\nProcess exited with code ${code}\n`);
            });

            ps.on('error', (err) => {
                try { fs.unlinkSync(tempScriptPath); } catch (e) { }
                reject(err.message);
            });
        } catch (e) {
            reject(e.message);
        }
    });
});

ipcMain.handle('get-base-dir', () => {
    // The main directory where the powershell scripts are located
    return path.join(__dirname, '..');
});

ipcMain.handle('get-scripts', () => {
    const baseDir = path.join(__dirname, '..');
    const items = fs.readdirSync(baseDir, { withFileTypes: true });
    const result = [];

    for (const item of items) {
        if (item.isDirectory() && !item.name.startsWith('.') && item.name !== 'Windows-Optimizer-App' && /^\d+\s/.test(item.name)) {
            const folderPath = path.join(baseDir, item.name);
            const scriptFiles = fs.readdirSync(folderPath)
                .filter(f => f.endsWith('.ps1'))
                .map(f => ({ name: f.replace('.ps1', ''), file: f, path: path.join(folderPath, f) }));

            if (scriptFiles.length > 0) {
                result.push({
                    category: item.name,
                    scripts: scriptFiles
                });
            }
        }
    }

    // Append Github-Game-Configs-main specifically
    const gamesBaseDir = path.join(baseDir, 'Github-Game-Configs-main');
    if (fs.existsSync(gamesBaseDir)) {
        const gameFolders = fs.readdirSync(gamesBaseDir, { withFileTypes: true });
        const gameScripts = [];

        for (const gf of gameFolders) {
            if (gf.isDirectory()) {
                const innerPath = path.join(gamesBaseDir, gf.name);
                const ps1Files = fs.readdirSync(innerPath).filter(f => f.endsWith('.ps1'));
                for (const file of ps1Files) {
                    gameScripts.push({
                        name: file.replace('.ps1', ''),
                        file: file,
                        path: path.join(innerPath, file),
                        isGame: true
                    });
                }
            }
        }

        if (gameScripts.length > 0) {
            result.push({
                category: '9 Games',
                scripts: gameScripts
            });
        }
    }

    return result;
});
