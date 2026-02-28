const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    runScript: (scriptPath, injectedInput) => ipcRenderer.invoke('run-script', scriptPath, injectedInput),
    onScriptOutput: (callback) => ipcRenderer.on('script-output', (_event, value) => callback(value)),
    getBaseDir: () => ipcRenderer.invoke('get-base-dir'),
    getScripts: () => ipcRenderer.invoke('get-scripts'),
    offScriptOutput: () => ipcRenderer.removeAllListeners('script-output')
});
