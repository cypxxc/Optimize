const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // System Optimization Commands
    runOptimization: (action, isRevert) => ipcRenderer.invoke('run-optimization', action, isRevert),

    // State Management
    getAppliedOptimizations: () => ipcRenderer.invoke('get-applied-optimizations'),
    getOptimizationHistory: () => ipcRenderer.invoke('get-optimization-history'),
    clearAppliedState: () => ipcRenderer.invoke('clear-applied-state'),
    getBackups: () => ipcRenderer.invoke('get-backups'),

    // System Information
    getSystemInfo: () => ipcRenderer.invoke('get-system-info'),

    // Network Tools
    pingHost: (host) => ipcRenderer.invoke('ping-host', host),
    tracerouteHost: (host) => ipcRenderer.invoke('traceroute-host', host),
    testMtu: (size) => ipcRenderer.invoke('test-mtu', size),

    // Check if running in Electron
    isElectron: () => ipcRenderer.invoke('is-electron'),

    // Check admin privileges
    checkAdmin: () => ipcRenderer.invoke('check-admin'),

    // Get app version
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),
});

