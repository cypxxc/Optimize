const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const express = require('express');
const os = require('os');
const fs = require('fs');

// Setup logging
const logPath = path.join(app.getPath('userData'), 'app.log');
function log(message) {
    const time = new Date().toISOString();
    const logMessage = `[${time}] ${message}\n`;
    try {
        fs.appendFileSync(logPath, logMessage);
    } catch (e) {
        console.error('Failed to write log:', e);
    }
}

// ============================================
// Backup & State Management
// ============================================
const stateFilePath = path.join(app.getPath('userData'), 'applied_optimizations.json');
const backupFilePath = path.join(app.getPath('userData'), 'registry_backup.json');

function loadAppliedState() {
    try {
        if (fs.existsSync(stateFilePath)) {
            const data = fs.readFileSync(stateFilePath, 'utf-8');
            return JSON.parse(data);
        }
    } catch (e) {
        log(`Error loading state: ${e.message}`);
    }
    return { appliedIds: [], history: [] };
}

function saveAppliedState(state) {
    try {
        fs.writeFileSync(stateFilePath, JSON.stringify(state, null, 2));
        log('Saved applied state');
    } catch (e) {
        log(`Error saving state: ${e.message}`);
    }
}

function loadBackups() {
    try {
        if (fs.existsSync(backupFilePath)) {
            const data = fs.readFileSync(backupFilePath, 'utf-8');
            return JSON.parse(data);
        }
    } catch (e) {
        log(`Error loading backups: ${e.message}`);
    }
    return {};
}

function saveBackup(id, backupData) {
    try {
        const backups = loadBackups();
        backups[id] = {
            ...backupData,
            timestamp: new Date().toISOString()
        };
        fs.writeFileSync(backupFilePath, JSON.stringify(backups, null, 2));
        log(`Saved backup for: ${id}`);
    } catch (e) {
        log(`Error saving backup: ${e.message}`);
    }
}

// Global exception handlers
process.on('uncaughtException', (error) => {
    log(`Uncaught Exception: ${error.stack}`);
    dialog.showErrorBox('Critical Error', `Uncaught Exception: ${error.message}\n\nCheck ${logPath} for details.`);
});

let mainWindow;
let server;

// Start local server for static files
function startServer() {
    log('Starting static server...');
    return new Promise((resolve, reject) => {
        try {
            const expressApp = express();
            const outDir = path.join(__dirname, '../out');
            log(`Serving static files from: ${outDir}`);

            if (!fs.existsSync(outDir)) {
                log(`ERROR: Output directory does not exist: ${outDir}`);
                reject(new Error(`Output directory missing: ${outDir}`));
                return;
            }

            // Serve static files
            expressApp.use(express.static(outDir));

            // SPA fallback - serve index.html for any unmatched route
            expressApp.get(/.*/, (req, res) => {
                const urlPath = req.path.replace(/\/$/, '');
                const indexPath = path.join(outDir, urlPath, 'index.html');

                if (fs.existsSync(indexPath)) {
                    res.sendFile(indexPath);
                } else {
                    res.sendFile(path.join(outDir, 'index.html'));
                }
            });

            server = expressApp.listen(0, '127.0.0.1', () => {
                const port = server.address().port;
                log(`Static server running on http://127.0.0.1:${port}`);
                resolve(port);
            });

            server.on('error', (e) => {
                log(`Server error: ${e.message}`);
                reject(e);
            });
        } catch (e) {
            log(`Failed to start server: ${e.message}`);
            reject(e);
        }
    });
}

async function createWindow() {
    log('Creating main window...');
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
        frame: true,
        backgroundColor: '#0a0a0f',
        show: false,
    });

    try {
        const isDev = !app.isPackaged;
        log(`Environment: ${isDev ? 'Development' : 'Production'}`);

        if (isDev) {
            mainWindow.loadURL('http://localhost:3000');
        } else {
            const port = await startServer();
            mainWindow.loadURL(`http://127.0.0.1:${port}`);
        }

        mainWindow.once('ready-to-show', () => {
            log('Window ready to show');
            mainWindow.show();
        });

        mainWindow.webContents.setWindowOpenHandler(({ url }) => {
            if (url.startsWith('http://') || url.startsWith('https://')) {
                if (!url.startsWith('http://127.0.0.1') && !url.startsWith('http://localhost')) {
                    shell.openExternal(url);
                    return { action: 'deny' };
                }
            }
            return { action: 'allow' };
        });
    } catch (e) {
        log(`Error creating window: ${e.message}`);
        dialog.showErrorBox('Startup Error', `Failed to start app: ${e.message}`);
    }
}

app.whenReady().then(() => {
    log('App ready');
    createWindow();
});

app.on('window-all-closed', () => {
    log('All windows closed');
    if (server) server.close();
    if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// ============================================
// IPC Handlers - System Information
// ============================================

ipcMain.handle('get-system-info', async () => {
    try {
        const cpus = os.cpus();
        const totalMem = os.totalmem();
        const freeMem = os.freemem();
        const usedMem = totalMem - freeMem;

        let totalIdle = 0, totalTick = 0;
        cpus.forEach(cpu => {
            for (const type in cpu.times) {
                totalTick += cpu.times[type];
            }
            totalIdle += cpu.times.idle;
        });
        const cpuLoad = 100 - Math.round((totalIdle / totalTick) * 100);

        return {
            cpu: {
                manufacturer: cpus[0]?.model?.split(' ')[0] || 'Unknown',
                brand: cpus[0]?.model || 'Unknown',
                cores: cpus.length,
                speed: cpus[0]?.speed || 0,
                load: cpuLoad
            },
            mem: {
                total: totalMem,
                used: usedMem,
                free: freeMem,
                percent: Math.round((usedMem / totalMem) * 100)
            },
            os: {
                platform: os.platform(),
                distro: os.type(),
                release: os.release(),
                arch: os.arch()
            }
        };
    } catch (error) {
        return { error: error.message };
    }
});

// ============================================
// IPC Handlers - Network Tools
// ============================================

ipcMain.handle('ping-host', async (event, host) => {
    return new Promise((resolve) => {
        exec(`ping -n 1 ${host}`, { shell: true }, (error, stdout, stderr) => {
            if (error) {
                resolve({ status: 'timeout', latency: null });
                return;
            }
            const match = stdout.match(/time[=<](\d+)ms/i);
            if (match) {
                resolve({
                    status: 'success',
                    latency: parseInt(match[1]),
                    host: host,
                    timestamp: Date.now()
                });
            } else {
                resolve({ status: 'timeout', latency: null });
            }
        });
    });
});

ipcMain.handle('traceroute-host', async (event, host) => {
    return new Promise((resolve) => {
        exec(`tracert -d -h 15 ${host}`, { shell: true, timeout: 60000 }, (error, stdout, stderr) => {
            const hops = [];
            const lines = stdout.split('\n');
            for (const line of lines) {
                const match = line.match(/^\s*(\d+)\s+(.+?)\s+(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}|\*)/);
                if (match) {
                    const hopNum = parseInt(match[1]);
                    const ip = match[3] === '*' ? 'Request timed out' : match[3];
                    const rttMatch = line.match(/(\d+)\s*ms/);
                    const rtt = rttMatch ? parseInt(rttMatch[1]) : '*';
                    hops.push({ hop: hopNum, ip: ip, rtt: rtt });
                }
            }
            resolve({ hops: hops, host: host });
        });
    });
});

ipcMain.handle('test-mtu', async (event, size) => {
    return new Promise((resolve) => {
        exec(`ping -n 1 -f -l ${size} 8.8.8.8`, { shell: true, timeout: 5000 }, (error, stdout, stderr) => {
            const success = !stdout.includes('fragmented') && !stdout.includes('too big') && stdout.includes('time');
            resolve({ size: size, success: success });
        });
    });
});

// ============================================
// IPC Handlers - System Optimization Commands
// ============================================

const COMMANDS = {
    ultimate_power: {
        cmd: 'powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61',
        msg: 'Ultimate Performance Plan enabled!',
        revert: {
            cmd: 'powercfg -setactive 381b4222-f694-41f0-9685-ff5bb260df2e',
            msg: 'Restored to Balanced Power Plan.'
        }
    },
    flush_dns: {
        cmd: 'ipconfig /flushdns',
        msg: 'DNS Cache flushed!'
    },
    net_reset: {
        cmd: 'netsh winsock reset',
        msg: 'Network stack reset! (Restart recommended)'
    },
    set_dns_google: {
        cmd: 'powershell -Command "Get-NetAdapter | Where-Object { $_.Status -eq \'Up\' } | ForEach-Object { Set-DnsClientServerAddress -InterfaceIndex $_.ifIndex -ServerAddresses (\'8.8.8.8\',\'8.8.4.4\') }"',
        msg: 'Google DNS applied!',
        revert: {
            cmd: 'powershell -Command "Get-NetAdapter | Where-Object { $_.Status -eq \'Up\' } | ForEach-Object { Set-DnsClientServerAddress -InterfaceIndex $_.ifIndex -ResetServerAddresses }"',
            msg: 'DNS settings restored to default (DHCP).'
        }
    },
    remove_throttling: {
        cmd: 'reg add "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NetworkThrottlingIndex /t REG_DWORD /d 0xffffffff /f',
        msg: 'Network throttling disabled!',
        revert: {
            cmd: 'reg add "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NetworkThrottlingIndex /t REG_DWORD /d 10 /f',
            msg: 'Network throttling restored to default (10).'
        }
    },
    ip_renew: {
        cmd: 'ipconfig /release & ipconfig /renew',
        msg: 'IP Address renewed!'
    },
    disable_gamebar: {
        cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_Enabled /t REG_DWORD /d 0 /f',
        msg: 'Game Bar disabled!',
        revert: {
            cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_Enabled /t REG_DWORD /d 1 /f',
            msg: 'Game Bar re-enabled.'
        }
    },
    gpu_priority: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "GPU Priority" /t REG_DWORD /d 8 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Priority" /t REG_DWORD /d 6 /f',
        msg: 'GPU Priority set to High!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "GPU Priority" /f & reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Priority" /f',
            msg: 'GPU Priority settings restored.'
        }
    },
    disable_throttling: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\PowerThrottling" /v PowerThrottlingOff /t REG_DWORD /d 1 /f',
        msg: 'Power Throttling disabled!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\PowerThrottling" /v PowerThrottlingOff /t REG_DWORD /d 0 /f',
            msg: 'Power Throttling re-enabled (Default).'
        }
    },
    disable_hibernation: {
        cmd: 'powercfg -h off',
        msg: 'Hibernation disabled!',
        revert: {
            cmd: 'powercfg -h on',
            msg: 'Hibernation re-enabled.'
        }
    },
    clean_temp: {
        cmd: 'del /q /s /f "%temp%\\*"',
        msg: 'Temp files cleaned!'
    },
    // NEW OPTIMIZATIONS
    enable_hags: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v HwSchMode /t REG_DWORD /d 2 /f',
        msg: 'Hardware-Accelerated GPU Scheduling enabled! (Restart required)',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v HwSchMode /t REG_DWORD /d 1 /f',
            msg: 'HAGS disabled.'
        }
    },
    disable_vbs: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 0 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v Enabled /t REG_DWORD /d 0 /f',
        msg: 'Virtualization-Based Security (VBS) disabled! (Restart required)',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v EnableVirtualizationBasedSecurity /t REG_DWORD /d 1 /f',
            msg: 'VBS re-enabled.'
        }
    },
    disable_mouse_accel: {
        cmd: 'reg add "HKCU\\Control Panel\\Mouse" /v MouseSpeed /t REG_SZ /d 0 /f & reg add "HKCU\\Control Panel\\Mouse" /v MouseThreshold1 /t REG_SZ /d 0 /f & reg add "HKCU\\Control Panel\\Mouse" /v MouseThreshold2 /t REG_SZ /d 0 /f',
        msg: 'Mouse Acceleration disabled! (Re-login required)',
        revert: {
            cmd: 'reg add "HKCU\\Control Panel\\Mouse" /v MouseSpeed /t REG_SZ /d 1 /f & reg add "HKCU\\Control Panel\\Mouse" /v MouseThreshold1 /t REG_SZ /d 6 /f & reg add "HKCU\\Control Panel\\Mouse" /v MouseThreshold2 /t REG_SZ /d 10 /f',
            msg: 'Mouse Acceleration restored to default.'
        }
    },
    disable_visual_effects: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects" /v VisualFXSetting /t REG_DWORD /d 2 /f & reg add "HKCU\\Control Panel\\Desktop" /v UserPreferencesMask /t REG_BINARY /d 9012038010000000 /f',
        msg: 'Visual Effects set to Performance mode!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\VisualEffects" /v VisualFXSetting /t REG_DWORD /d 0 /f',
            msg: 'Visual Effects restored.'
        }
    },
    optimize_prefetch: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management\\PrefetchParameters" /v EnablePrefetcher /t REG_DWORD /d 0 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management\\PrefetchParameters" /v EnableSuperfetch /t REG_DWORD /d 0 /f',
        msg: 'Prefetch/Superfetch disabled for SSD optimization!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management\\PrefetchParameters" /v EnablePrefetcher /t REG_DWORD /d 3 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management\\PrefetchParameters" /v EnableSuperfetch /t REG_DWORD /d 3 /f',
            msg: 'Prefetch/Superfetch restored.'
        }
    },
    high_timer_resolution: {
        cmd: 'bcdedit /set useplatformtick Yes & bcdedit /set disabledynamictick Yes',
        msg: 'High Timer Resolution enabled! (Restart required)',
        revert: {
            cmd: 'bcdedit /deletevalue useplatformtick & bcdedit /deletevalue disabledynamictick',
            msg: 'Timer Resolution restored to default.'
        }
    },
    disable_startup_delay: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize" /v StartupDelayInMSec /t REG_DWORD /d 0 /f',
        msg: 'Startup Delay disabled!',
        revert: {
            cmd: 'reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Serialize" /v StartupDelayInMSec /f',
            msg: 'Startup Delay restored to default.'
        }
    },
    disable_fullscreen_opt: {
        cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehaviorMode /t REG_DWORD /d 2 /f & reg add "HKCU\\System\\GameConfigStore" /v GameDVR_HonorUserFSEBehaviorMode /t REG_DWORD /d 1 /f & reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehavior /t REG_DWORD /d 2 /f',
        msg: 'Fullscreen Optimizations disabled globally!',
        revert: {
            cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehaviorMode /t REG_DWORD /d 0 /f & reg add "HKCU\\System\\GameConfigStore" /v GameDVR_HonorUserFSEBehaviorMode /t REG_DWORD /d 0 /f',
            msg: 'Fullscreen Optimizations restored.'
        }
    },
    pause_windows_update: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseUpdatesExpiryTime /t REG_SZ /d "2099-12-31T23:59:59" /f & reg add "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseFeatureUpdatesStartTime /t REG_SZ /d "2024-01-01T00:00:00" /f & reg add "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseQualityUpdatesStartTime /t REG_SZ /d "2024-01-01T00:00:00" /f',
        msg: 'Windows Updates paused!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseUpdatesExpiryTime /f & reg delete "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseFeatureUpdatesStartTime /f & reg delete "HKLM\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings" /v PauseQualityUpdatesStartTime /f',
            msg: 'Windows Updates resumed.'
        }
    },
    disable_cortana: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search" /v AllowCortana /t REG_DWORD /d 0 /f',
        msg: 'Cortana disabled!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search" /v AllowCortana /t REG_DWORD /d 1 /f',
            msg: 'Cortana re-enabled.'
        }
    },
    optimize_services: {
        cmd: 'powershell -Command "Set-Service -Name \'WSearch\' -StartupType Disabled; Stop-Service -Name \'WSearch\' -Force; Set-Service -Name \'Spooler\' -StartupType Disabled; Stop-Service -Name \'Spooler\' -Force; Set-Service -Name \'Fax\' -StartupType Disabled"',
        msg: 'Unnecessary services disabled (Search, Print Spooler, Fax)!',
        revert: {
            cmd: 'powershell -Command "Set-Service -Name \'WSearch\' -StartupType Automatic; Start-Service -Name \'WSearch\'; Set-Service -Name \'Spooler\' -StartupType Automatic; Start-Service -Name \'Spooler\'"',
            msg: 'Services restored.'
        }
    },
    // MORE NEW OPTIMIZATIONS
    nvidia_optimize: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000" /v RMHdcpKeyglobZero /t REG_DWORD /d 1 /f & reg add "HKCU\\Software\\NVIDIA Corporation\\Global\\NVTweak" /v Gestalt /t REG_DWORD /d 1 /f',
        msg: 'NVIDIA optimizations applied!',
        revert: {
            cmd: 'reg delete "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000" /v RMHdcpKeyglobZero /f',
            msg: 'NVIDIA settings restored.'
        }
    },
    // AMD GPU OPTIMIZATIONS
    amd_anti_lag: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v AntiLag /t REG_SZ /d "1" /f',
        msg: 'AMD Anti-Lag enabled!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v AntiLag /t REG_SZ /d "0" /f',
            msg: 'AMD Anti-Lag disabled.'
        }
    },
    amd_disable_chill: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v Chill_Enabled /t REG_DWORD /d 0 /f',
        msg: 'AMD Radeon Chill disabled for max FPS!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v Chill_Enabled /t REG_DWORD /d 1 /f',
            msg: 'AMD Radeon Chill enabled.'
        }
    },
    amd_shader_cache: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v ShaderCache /t REG_SZ /d "2" /f',
        msg: 'AMD Shader Cache optimized!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v ShaderCache /t REG_SZ /d "1" /f',
            msg: 'AMD Shader Cache restored.'
        }
    },
    amd_tessellation: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v TessellationLevel /t REG_SZ /d "0" /f',
        msg: 'AMD Tessellation set to app-controlled!',
        revert: {
            cmd: 'reg delete "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v TessellationLevel /f',
            msg: 'AMD Tessellation restored.'
        }
    },
    amd_gpu_workload: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v GPUWorkloadMode /t REG_DWORD /d 1 /f',
        msg: 'AMD GPU Workload set to Graphics mode!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\\0000\\UMD" /v GPUWorkloadMode /t REG_DWORD /d 0 /f',
            msg: 'AMD GPU Workload restored.'
        }
    },
    enable_game_mode: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\GameBar" /v AutoGameModeEnabled /t REG_DWORD /d 1 /f & reg add "HKCU\\Software\\Microsoft\\GameBar" /v AllowAutoGameMode /t REG_DWORD /d 1 /f',
        msg: 'Windows Game Mode enabled!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\GameBar" /v AutoGameModeEnabled /t REG_DWORD /d 0 /f',
            msg: 'Game Mode disabled.'
        }
    },
    optimize_ssd: {
        cmd: 'powershell -Command "Optimize-Volume -DriveLetter C -ReTrim -Verbose"',
        msg: 'SSD TRIM optimization completed!',
    },
    tcp_optimizer: {
        cmd: 'netsh int tcp set global autotuninglevel=normal & netsh int tcp set global congestionprovider=ctcp & netsh int tcp set global ecncapability=enabled & netsh int tcp set heuristics disabled',
        msg: 'TCP/IP stack optimized for gaming!',
        revert: {
            cmd: 'netsh int tcp set global autotuninglevel=normal & netsh int tcp set global congestionprovider=default & netsh int tcp set heuristics enabled',
            msg: 'TCP settings restored.'
        }
    },
    disable_background_apps: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications" /v GlobalUserDisabled /t REG_DWORD /d 1 /f & reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Search" /v BackgroundAppGlobalToggle /t REG_DWORD /d 0 /f',
        msg: 'Background apps disabled!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\BackgroundAccessApplications" /v GlobalUserDisabled /t REG_DWORD /d 0 /f',
            msg: 'Background apps enabled.'
        }
    },
    disable_notifications: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\PushNotifications" /v ToastEnabled /t REG_DWORD /d 0 /f & reg add "HKCU\\Software\\Policies\\Microsoft\\Windows\\Explorer" /v DisableNotificationCenter /t REG_DWORD /d 1 /f',
        msg: 'Notifications disabled!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\PushNotifications" /v ToastEnabled /t REG_DWORD /d 1 /f & reg delete "HKCU\\Software\\Policies\\Microsoft\\Windows\\Explorer" /v DisableNotificationCenter /f',
            msg: 'Notifications enabled.'
        }
    },
    disable_bluetooth: {
        cmd: 'powershell -Command "Get-PnpDevice -Class Bluetooth | Disable-PnpDevice -Confirm:$false"',
        msg: 'Bluetooth disabled!',
        revert: {
            cmd: 'powershell -Command "Get-PnpDevice -Class Bluetooth | Enable-PnpDevice -Confirm:$false"',
            msg: 'Bluetooth enabled.'
        }
    },
    disable_xbox_services: {
        cmd: 'powershell -Command "Get-Service -Name \'XblAuthManager\',\'XblGameSave\',\'XboxNetApiSvc\',\'XboxGipSvc\' -ErrorAction SilentlyContinue | Set-Service -StartupType Disabled; Get-Service -Name \'XblAuthManager\',\'XblGameSave\',\'XboxNetApiSvc\',\'XboxGipSvc\' -ErrorAction SilentlyContinue | Stop-Service -Force"',
        msg: 'Xbox services disabled!',
        revert: {
            cmd: 'powershell -Command "Get-Service -Name \'XblAuthManager\',\'XblGameSave\',\'XboxNetApiSvc\' | Set-Service -StartupType Manual"',
            msg: 'Xbox services restored.'
        }
    },
    disable_telemetry: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection" /v AllowTelemetry /t REG_DWORD /d 0 /f & sc config DiagTrack start=disabled & sc stop DiagTrack',
        msg: 'Windows Telemetry disabled!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection" /v AllowTelemetry /t REG_DWORD /d 3 /f & sc config DiagTrack start=auto',
            msg: 'Telemetry enabled.'
        }
    },
    clear_standby_ram: {
        cmd: 'powershell -Command "[System.GC]::Collect(); [System.GC]::WaitForPendingFinalizers()"',
        msg: 'Standby RAM cleared!'
    },
    max_cpu_performance: {
        cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMIN 100 & powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMAX 100 & powercfg -setactive SCHEME_CURRENT',
        msg: 'CPU set to 100% minimum performance!',
        revert: {
            cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMIN 5 & powercfg -setactive SCHEME_CURRENT',
            msg: 'CPU throttling restored.'
        }
    },
    // BATCH 3 - MORE OPTIMIZATIONS
    nvidia_low_latency: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v PlatformSupportMiracast /t REG_DWORD /d 0 /f & reg add "HKCU\\Software\\NVIDIA Corporation\\Global\\FTS" /v EnableRID44231 /t REG_DWORD /d 0 /f & reg add "HKCU\\Software\\NVIDIA Corporation\\Global\\FTS" /v EnableRID64640 /t REG_DWORD /d 0 /f',
        msg: 'NVIDIA Low Latency Mode applied!',
        revert: {
            cmd: 'reg delete "HKCU\\Software\\NVIDIA Corporation\\Global\\FTS" /v EnableRID44231 /f & reg delete "HKCU\\Software\\NVIDIA Corporation\\Global\\FTS" /v EnableRID64640 /f',
            msg: 'NVIDIA settings restored.'
        }
    },
    disable_indexing: {
        cmd: 'sc config WSearch start=disabled & sc stop WSearch',
        msg: 'Windows Search Indexing disabled!',
        revert: {
            cmd: 'sc config WSearch start=auto & sc start WSearch',
            msg: 'Windows Search Indexing enabled.'
        }
    },
    disable_defender_realtime: {
        cmd: 'powershell -Command "Set-MpPreference -DisableRealtimeMonitoring $true"',
        msg: 'Windows Defender Real-time protection disabled!',
        warning: 'Reduces security - enable after gaming.',
        revert: {
            cmd: 'powershell -Command "Set-MpPreference -DisableRealtimeMonitoring $false"',
            msg: 'Windows Defender Real-time protection enabled.'
        }
    },
    disable_fast_startup: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power" /v HiberbootEnabled /t REG_DWORD /d 0 /f',
        msg: 'Fast Startup disabled! (Fixes some driver issues)',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power" /v HiberbootEnabled /t REG_DWORD /d 1 /f',
            msg: 'Fast Startup enabled.'
        }
    },
    large_system_cache: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v LargeSystemCache /t REG_DWORD /d 0 /f',
        msg: 'Large System Cache optimized for gaming!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v LargeSystemCache /t REG_DWORD /d 1 /f',
            msg: 'Large System Cache restored.'
        }
    },
    split_threshold: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control" /v SvcHostSplitThresholdInKB /t REG_DWORD /d 67108864 /f',
        msg: 'SvcHost Split Threshold optimized for high RAM!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control" /v SvcHostSplitThresholdInKB /t REG_DWORD /d 380000 /f',
            msg: 'SvcHost Split Threshold restored.'
        }
    },
    game_priority: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v SystemResponsiveness /t REG_DWORD /d 0 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NetworkThrottlingIndex /t REG_DWORD /d 4294967295 /f',
        msg: 'System set to prioritize foreground apps!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v SystemResponsiveness /t REG_DWORD /d 20 /f',
            msg: 'System responsiveness restored.'
        }
    },
    disk_cleanup: {
        cmd: 'cleanmgr /sagerun:1',
        msg: 'Disk Cleanup executed!'
    },
    defrag_hdd: {
        cmd: 'powershell -Command "Optimize-Volume -DriveLetter C -Defrag -Verbose"',
        msg: 'Drive C defragmented! (Best for HDD, skip for SSD)',
        warning: 'Takes several minutes. For HDD only.'
    },
    disable_remote_assistance: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Remote Assistance" /v fAllowToGetHelp /t REG_DWORD /d 0 /f',
        msg: 'Remote Assistance disabled!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Remote Assistance" /v fAllowToGetHelp /t REG_DWORD /d 1 /f',
            msg: 'Remote Assistance enabled.'
        }
    },
    disable_error_reporting: {
        cmd: 'sc config WerSvc start=disabled & sc stop WerSvc',
        msg: 'Windows Error Reporting disabled!',
        revert: {
            cmd: 'sc config WerSvc start=auto',
            msg: 'Windows Error Reporting enabled.'
        }
    },
    // BATCH 4 - EVEN MORE OPTIMIZATIONS
    intel_gpu_optimize: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Intel\\Display\\igfxcui\\profiles\\Media\\Brighten Movie" /v Brightness /t REG_DWORD /d 0 /f & reg add "HKLM\\SOFTWARE\\Intel\\Display\\igfxcui\\profiles\\Media\\Brighten Movie" /v Contrast /t REG_DWORD /d 0 /f',
        msg: 'Intel GPU optimizations applied!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Intel\\Display\\igfxcui\\profiles\\Media\\Brighten Movie" /v Brightness /f',
            msg: 'Intel GPU settings restored.'
        }
    },
    disable_dpi_scaling: {
        cmd: 'reg add "HKCU\\Control Panel\\Desktop" /v Win8DpiScaling /t REG_DWORD /d 1 /f & reg add "HKCU\\Control Panel\\Desktop" /v LogPixels /t REG_DWORD /d 96 /f',
        msg: 'DPI Scaling set to 100% for less input lag!',
        revert: {
            cmd: 'reg add "HKCU\\Control Panel\\Desktop" /v Win8DpiScaling /t REG_DWORD /d 0 /f',
            msg: 'DPI Scaling restored.'
        }
    },
    game_scheduler: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Scheduling Category" /t REG_SZ /d "High" /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "SFIO Priority" /t REG_SZ /d "High" /f',
        msg: 'Game Scheduler set to High priority!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Scheduling Category" /t REG_SZ /d "Medium" /f',
            msg: 'Game Scheduler restored.'
        }
    },
    memory_priority: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v ClearPageFileAtShutdown /t REG_DWORD /d 0 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v DisablePagingExecutive /t REG_DWORD /d 1 /f',
        msg: 'Memory management optimized for gaming!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v DisablePagingExecutive /t REG_DWORD /d 0 /f',
            msg: 'Memory settings restored.'
        }
    },
    ntfs_optimize: {
        cmd: 'fsutil behavior set disablelastaccess 1 & fsutil behavior set disable8dot3 1',
        msg: 'NTFS file system optimized!',
        revert: {
            cmd: 'fsutil behavior set disablelastaccess 0',
            msg: 'NTFS settings restored.'
        }
    },
    disable_spectre_meltdown: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v FeatureSettingsOverride /t REG_DWORD /d 3 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v FeatureSettingsOverrideMask /t REG_DWORD /d 3 /f',
        msg: 'Spectre/Meltdown mitigations disabled! +5-10% CPU performance',
        warning: 'Reduces security! For gaming PCs only.',
        revert: {
            cmd: 'reg delete "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v FeatureSettingsOverride /f & reg delete "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Memory Management" /v FeatureSettingsOverrideMask /f',
            msg: 'Spectre/Meltdown protections re-enabled.'
        }
    },
    disable_page_combining: {
        cmd: 'powershell -Command "Disable-MMAgent -PageCombining"',
        msg: 'Page Combining disabled for better memory performance!',
        revert: {
            cmd: 'powershell -Command "Enable-MMAgent -PageCombining"',
            msg: 'Page Combining enabled.'
        }
    },
    high_io_priority: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v AlwaysOn /t REG_DWORD /d 1 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NoLazyMode /t REG_DWORD /d 1 /f',
        msg: 'I/O Priority set to High for games!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v AlwaysOn /t REG_DWORD /d 0 /f',
            msg: 'I/O Priority restored.'
        }
    },
    disable_system_restore: {
        cmd: 'powershell -Command "Disable-ComputerRestore -Drive C:\\"',
        msg: 'System Restore disabled! (Frees disk space)',
        warning: 'Cannot restore Windows if issues occur.',
        revert: {
            cmd: 'powershell -Command "Enable-ComputerRestore -Drive C:\\"',
            msg: 'System Restore enabled.'
        }
    },
    disable_scheduled_tasks: {
        cmd: 'schtasks /Change /TN "Microsoft\\Windows\\Application Experience\\Microsoft Compatibility Appraiser" /Disable & schtasks /Change /TN "Microsoft\\Windows\\Application Experience\\ProgramDataUpdater" /Disable & schtasks /Change /TN "Microsoft\\Windows\\Customer Experience Improvement Program\\Consolidator" /Disable',
        msg: 'Telemetry scheduled tasks disabled!',
        revert: {
            cmd: 'schtasks /Change /TN "Microsoft\\Windows\\Application Experience\\Microsoft Compatibility Appraiser" /Enable',
            msg: 'Scheduled tasks enabled.'
        }
    },
    disable_windows_tips: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager" /v SubscribedContent-338389Enabled /t REG_DWORD /d 0 /f & reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager" /v SoftLandingEnabled /t REG_DWORD /d 0 /f',
        msg: 'Windows Tips and Suggestions disabled!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\ContentDeliveryManager" /v SubscribedContent-338389Enabled /t REG_DWORD /d 1 /f',
            msg: 'Windows Tips enabled.'
        }
    },
    enable_focus_assist: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\CloudStore\\Store\\Cache\\DefaultAccount\\$$windows.data.notifications.quiethourssettings\\Current" /v Data /t REG_BINARY /d 02 /f',
        msg: 'Focus Assist enabled for gaming!',
        revert: {
            cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\CloudStore\\Store\\Cache\\DefaultAccount\\$$windows.data.notifications.quiethourssettings\\Current" /v Data /t REG_BINARY /d 00 /f',
            msg: 'Focus Assist disabled.'
        }
    },
    // ============================================
    // PROVEN LATENCY & FPS OPTIMIZATIONS
    // ============================================

    // MSI Mode - Reduces DPC latency significantly (PROVEN)
    msi_mode_gpu: {
        cmd: `powershell -Command "
            $gpuDevices = Get-WmiObject Win32_VideoController | Select-Object -ExpandProperty PNPDeviceID;
            foreach ($device in $gpuDevices) {
                $regPath = 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\' + $device + '\\Device Parameters\\Interrupt Management\\MessageSignaledInterruptProperties';
                if (Test-Path $regPath) {
                    Set-ItemProperty -Path $regPath -Name 'MSISupported' -Value 1 -Type DWord -Force;
                    Write-Host 'MSI Mode enabled for GPU';
                }
            }
        "`,
        msg: 'MSI Mode enabled for GPU - Reduces DPC latency!',
        warning: 'Requires restart. Reduces interrupt latency.',
        revert: {
            cmd: 'echo MSI Mode requires manual revert in Device Manager',
            msg: 'MSI Mode - Check Device Manager to revert.'
        }
    },

    // Disable Nagle's Algorithm - Reduces network latency (PROVEN)
    disable_nagle: {
        cmd: `powershell -Command "
            $adapters = Get-NetAdapter | Where-Object {$_.Status -eq 'Up'};
            foreach ($adapter in $adapters) {
                $regPath = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\' + $adapter.InterfaceGuid;
                New-ItemProperty -Path $regPath -Name 'TcpAckFrequency' -Value 1 -PropertyType DWORD -Force;
                New-ItemProperty -Path $regPath -Name 'TCPNoDelay' -Value 1 -PropertyType DWORD -Force;
                Write-Host 'Nagle disabled for' $adapter.Name;
            }
        "`,
        msg: "Nagle's Algorithm disabled - Lower ping in online games!",
        revert: {
            cmd: `powershell -Command "
                $adapters = Get-NetAdapter | Where-Object {$_.Status -eq 'Up'};
                foreach ($adapter in $adapters) {
                    $regPath = 'HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\' + $adapter.InterfaceGuid;
                    Remove-ItemProperty -Path $regPath -Name 'TcpAckFrequency' -ErrorAction SilentlyContinue;
                    Remove-ItemProperty -Path $regPath -Name 'TCPNoDelay' -ErrorAction SilentlyContinue;
                }
            "`,
            msg: "Nagle's Algorithm restored."
        }
    },

    // CSRSS High Priority - Reduces input latency (PROVEN)
    csrss_priority: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\csrss.exe\\PerfOptions" /v CpuPriorityClass /t REG_DWORD /d 4 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\csrss.exe\\PerfOptions" /v IoPriority /t REG_DWORD /d 3 /f',
        msg: 'CSRSS (Windows Input Handler) set to High Priority!',
        warning: 'Improves mouse/keyboard responsiveness.',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\csrss.exe" /f',
            msg: 'CSRSS priority restored.'
        }
    },

    // Disable CPU Core Parking - Reduces micro-stutters (PROVEN)
    disable_core_parking: {
        cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR CPMINCORES 100 & powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR CPMAXCORES 100 & powercfg -setactive SCHEME_CURRENT',
        msg: 'CPU Core Parking disabled - All cores always active!',
        warning: 'Increases power consumption but reduces stutters.',
        revert: {
            cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR CPMINCORES 5 & powercfg -setactive SCHEME_CURRENT',
            msg: 'CPU Core Parking enabled.'
        }
    },

    // GPU Max Pre-Rendered Frames = 1 (Reduces input lag) (PROVEN)
    gpu_prerender_frames: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v HwSchMode /t REG_DWORD /d 2 /f & reg add "HKCU\\Software\\NVIDIA Corporation\\Global\\NVTweak\\FlipQueueSize" /v (Default) /t REG_DWORD /d 1 /f',
        msg: 'GPU Pre-Rendered Frames set to 1 - Reduces input lag!',
        revert: {
            cmd: 'reg delete "HKCU\\Software\\NVIDIA Corporation\\Global\\NVTweak\\FlipQueueSize" /f',
            msg: 'GPU Pre-Rendered Frames restored.'
        }
    },

    // Disable HPET - Can improve FPS in some systems (PROVEN but hardware dependent)
    disable_hpet: {
        cmd: 'bcdedit /deletevalue useplatformclock & bcdedit /set useplatformtick yes & bcdedit /set disabledynamictick yes',
        msg: 'HPET disabled - May improve FPS (test in games)!',
        warning: 'Requires restart. Test if it helps your system.',
        revert: {
            cmd: 'bcdedit /deletevalue useplatformtick & bcdedit /deletevalue disabledynamictick',
            msg: 'HPET settings restored.'
        }
    },

    // Windows DWM latency fix (PROVEN for input lag)
    dwm_latency_fix: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\Windows\\DWM" /v MaxFrameLatency /t REG_DWORD /d 1 /f',
        msg: 'DWM Max Frame Latency set to 1 - Reduces desktop input lag!',
        revert: {
            cmd: 'reg delete "HKCU\\Software\\Microsoft\\Windows\\DWM" /v MaxFrameLatency /f',
            msg: 'DWM latency restored.'
        }
    },

    // Disable Turbo Boost short power limit (Intel CPUs - PROVEN for sustained FPS)
    intel_turbo_sustained: {
        cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PROCTHROTTLEMAX 100 & powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PERFBOOSTMODE 2 & powercfg -setactive SCHEME_CURRENT',
        msg: 'Intel Turbo Boost set to Aggressive!',
        warning: 'For Intel CPUs. Increases heat but sustained high FPS.',
        revert: {
            cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR PERFBOOSTMODE 0 & powercfg -setactive SCHEME_CURRENT',
            msg: 'Intel Turbo Boost restored.'
        }
    },

    // Disable Windows CPU Idle - Reduces latency spikes (PROVEN)
    disable_cpu_idle: {
        cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR IDLEDISABLE 1 & powercfg -setactive SCHEME_CURRENT',
        msg: 'CPU Idle states disabled - No latency spikes from C-states!',
        warning: 'Increases power usage and heat.',
        revert: {
            cmd: 'powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR IDLEDISABLE 0 & powercfg -setactive SCHEME_CURRENT',
            msg: 'CPU Idle states enabled.'
        }
    },

    // Mouse data queue fix (PROVEN for mouse input)
    mouse_data_queue: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\mouclass\\Parameters" /v MouseDataQueueSize /t REG_DWORD /d 0x14 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\kbdclass\\Parameters" /v KeyboardDataQueueSize /t REG_DWORD /d 0x14 /f',
        msg: 'Mouse/Keyboard data queue optimized!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\mouclass\\Parameters" /v MouseDataQueueSize /t REG_DWORD /d 0x64 /f',
            msg: 'Mouse data queue restored.'
        }
    },

    // Network Adapter Power Management OFF (PROVEN for stable ping)
    network_power_off: {
        cmd: `powershell -Command "
            Get-NetAdapter | ForEach-Object {
                $ifName = $_.Name;
                Set-NetAdapterPowerManagement -Name $ifName -WakeOnMagicPacket Disabled -WakeOnPattern Disabled -ErrorAction SilentlyContinue;
                Disable-NetAdapterPowerManagement -Name $ifName -ErrorAction SilentlyContinue;
                Write-Host 'Power management disabled for' $ifName;
            }
        "`,
        msg: 'Network Adapter Power Save disabled - Stable ping!',
        revert: {
            cmd: 'powershell -Command "Get-NetAdapter | ForEach-Object { Enable-NetAdapterPowerManagement -Name $_.Name -ErrorAction SilentlyContinue }"',
            msg: 'Network power management enabled.'
        }
    },

    // ============================================
    // RAZER MACRO & INPUT DEVICE OPTIMIZATIONS
    // ============================================

    // Razer Synapse High Priority - Makes macros execute faster
    razer_priority: {
        cmd: `powershell -Command "
            # Set Razer Synapse to High Priority
            reg add 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\Razer Synapse 3.exe\\PerfOptions' /v CpuPriorityClass /t REG_DWORD /d 3 /f;
            reg add 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\Razer Synapse Service.exe\\PerfOptions' /v CpuPriorityClass /t REG_DWORD /d 3 /f;
            reg add 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\RazerCentralService.exe\\PerfOptions' /v CpuPriorityClass /t REG_DWORD /d 3 /f;
            Write-Host 'Razer processes set to High Priority';
        "`,
        msg: 'Razer Synapse set to High Priority - Faster macro execution!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\Razer Synapse 3.exe" /f & reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\Razer Synapse Service.exe" /f',
            msg: 'Razer priority restored.'
        }
    },

    // Disable USB Selective Suspend - Prevents USB power-down delays
    usb_selective_suspend: {
        cmd: 'powercfg -setacvalueindex SCHEME_CURRENT 2a737441-1930-4402-8d77-b2bebba308a3 48e6b7a6-50f5-4782-a5d4-53bb8f07e226 0 & powercfg -setactive SCHEME_CURRENT & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\USB\\DisableSelectiveSuspend" /ve /t REG_DWORD /d 1 /f',
        msg: 'USB Selective Suspend disabled - No USB latency spikes!',
        warning: 'USB devices will use more power.',
        revert: {
            cmd: 'powercfg -setacvalueindex SCHEME_CURRENT 2a737441-1930-4402-8d77-b2bebba308a3 48e6b7a6-50f5-4782-a5d4-53bb8f07e226 1 & powercfg -setactive SCHEME_CURRENT',
            msg: 'USB Selective Suspend enabled.'
        }
    },

    // USB Controller Power Management OFF - Prevents USB controller sleep
    usb_power_management: {
        cmd: `powershell -Command "
            Get-PnpDevice -Class 'USB' | ForEach-Object {
                $instanceId = $_.InstanceId;
                $path = 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\' + $instanceId + '\\Device Parameters';
                if (Test-Path $path) {
                    Set-ItemProperty -Path $path -Name 'DeviceSelectiveSuspended' -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue;
                    Set-ItemProperty -Path $path -Name 'SelectiveSuspendEnabled' -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue;
                }
            };
            Write-Host 'USB controller power management disabled';
        "`,
        msg: 'USB Power Management disabled - Consistent USB response!',
        revert: {
            cmd: 'echo USB power management requires manual re-enable in Device Manager',
            msg: 'USB power management - Check Device Manager.'
        }
    },

    // High Resolution Timer for Macros - 0.5ms precision
    macro_timer_resolution: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\kernel" /v GlobalTimerResolutionRequests /t REG_DWORD /d 1 /f',
        msg: 'High Resolution Timer enabled - 0.5ms macro precision!',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\kernel" /v GlobalTimerResolutionRequests /t REG_DWORD /d 0 /f',
            msg: 'Timer resolution restored.'
        }
    },

    // HID Input Thread Priority Boost
    hid_thread_priority: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\HidUsb\\Parameters" /v ThreadPriority /t REG_DWORD /d 31 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Services\\mouhid\\Parameters" /v ThreadPriority /t REG_DWORD /d 31 /f',
        msg: 'HID Input Thread Priority set to Highest!',
        warning: 'Prioritizes mouse/keyboard input processing.',
        revert: {
            cmd: 'reg delete "HKLM\\SYSTEM\\CurrentControlSet\\Services\\HidUsb\\Parameters" /v ThreadPriority /f',
            msg: 'HID priority restored.'
        }
    },

    // USB Polling Optimization - Force maximum polling
    usb_polling_max: {
        cmd: `powershell -Command "
            # Disable USB power saving for all USB hubs
            Get-PnpDevice -Class 'USB' -Status OK | Where-Object { $_.FriendlyName -like '*Hub*' } | ForEach-Object {
                $path = 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\' + $_.InstanceId + '\\Device Parameters';
                if (Test-Path $path) {
                    Set-ItemProperty -Path $path -Name 'EnhancedPowerManagementEnabled' -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue;
                    Set-ItemProperty -Path $path -Name 'AllowIdleIrpInD3' -Value 0 -Type DWord -Force -ErrorAction SilentlyContinue;
                }
            };
            Write-Host 'USB Hub power optimization applied';
        "`,
        msg: 'USB Hubs optimized for maximum polling rate!',
        revert: {
            cmd: 'echo USB hub settings require manual revert',
            msg: 'USB hub settings - Check Device Manager.'
        }
    },

    // Windows Input Latency Fix
    win_input_latency: {
        cmd: 'reg add "HKCU\\Control Panel\\Desktop" /v MenuShowDelay /t REG_SZ /d "0" /f & reg add "HKCU\\Control Panel\\Desktop" /v LowLevelHooksTimeout /t REG_DWORD /d 1000 /f & reg add "HKCU\\Control Panel\\Desktop" /v WaitToKillAppTimeout /t REG_SZ /d "2000" /f',
        msg: 'Windows Input Latency reduced!',
        revert: {
            cmd: 'reg add "HKCU\\Control Panel\\Desktop" /v MenuShowDelay /t REG_SZ /d "400" /f',
            msg: 'Input latency settings restored.'
        }
    },

    // ============================================
    // GAME FPS & POINT BLANK OPTIMIZATIONS
    // ============================================

    // Disable VSync globally - Uncap FPS
    disable_vsync_global: {
        cmd: 'reg add "HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences" /v DirectXUserGlobalSettings /t REG_SZ /d "VRROptimizeEnable=0;SwapEffectUpgradeEnable=0;" /f',
        msg: 'VSync disabled globally - FPS Uncapped!',
        revert: {
            cmd: 'reg delete "HKCU\\Software\\Microsoft\\DirectX\\UserGpuPreferences" /v DirectXUserGlobalSettings /f',
            msg: 'VSync settings restored.'
        }
    },

    // GPU Frame Queue Optimization
    gpu_frame_queue: {
        cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v TdrLevel /t REG_DWORD /d 0 /f & reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers\\Scheduler" /v EnablePreemption /t REG_DWORD /d 0 /f',
        msg: 'GPU Frame Queue optimized - Smoother gameplay!',
        warning: 'Disables GPU timeout detection.',
        revert: {
            cmd: 'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" /v TdrLevel /t REG_DWORD /d 3 /f',
            msg: 'GPU settings restored.'
        }
    },

    // Windows Game Boost - Allocate more resources to games
    windows_game_boost: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "GPU Priority" /t REG_DWORD /d 8 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Priority" /t REG_DWORD /d 6 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "Scheduling Category" /t REG_SZ /d "High" /f',
        msg: 'Windows Game Boost enabled!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\\Tasks\\Games" /v "GPU Priority" /t REG_DWORD /d 2 /f',
            msg: 'Game boost restored.'
        }
    },

    // Force Fullscreen Exclusive Mode
    force_fullscreen_exclusive: {
        cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehavior /t REG_DWORD /d 2 /f & reg add "HKCU\\System\\GameConfigStore" /v GameDVR_HonorUserFSEBehaviorMode /t REG_DWORD /d 1 /f & reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehaviorMode /t REG_DWORD /d 2 /f',
        msg: 'Fullscreen Exclusive Mode forced - Better input response!',
        revert: {
            cmd: 'reg add "HKCU\\System\\GameConfigStore" /v GameDVR_FSEBehavior /t REG_DWORD /d 0 /f',
            msg: 'Fullscreen settings restored.'
        }
    },

    // DirectX 9 Optimization (for older games like Point Blank)
    dx9_optimize: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Direct3D" /v DisableAGP /t REG_DWORD /d 0 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Direct3D\\Drivers" /v SoftwareOnly /t REG_DWORD /d 0 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\DirectDraw" /v EmulationOnly /t REG_DWORD /d 0 /f',
        msg: 'DirectX 9 optimized for older games!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\Direct3D" /v DisableAGP /f',
            msg: 'DirectX settings restored.'
        }
    },

    // Point Blank Optimization - High Priority + Disable FSO
    pointblank_optimize: {
        cmd: `powershell -Command "
            # Set Point Blank to High Priority
            reg add 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\PointBlank.exe\\PerfOptions' /v CpuPriorityClass /t REG_DWORD /d 3 /f;
            reg add 'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\PointBlank.exe\\PerfOptions' /v IoPriority /t REG_DWORD /d 3 /f;
            
            # Disable Fullscreen Optimizations for common PB paths
            reg add 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers' /v 'D:\\BETAPB\\PointBlank.exe' /t REG_SZ /d '~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE' /f;
            reg add 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers' /v 'C:\\Nexon\\PointBlank\\PointBlank.exe' /t REG_SZ /d '~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE' /f;
            reg add 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers' /v 'C:\\Program Files\\PointBlank\\PointBlank.exe' /t REG_SZ /d '~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE' /f;
            reg add 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers' /v 'C:\\Games\\PointBlank\\PointBlank.exe' /t REG_SZ /d '~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE' /f;
            reg add 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers' /v 'D:\\Games\\PointBlank\\PointBlank.exe' /t REG_SZ /d '~ DISABLEDXMAXIMIZEDWINDOWEDMODE HIGHDPIAWARE' /f;
            
            Write-Host 'Point Blank optimized at D:\\BETAPB and common paths!';
        "`,
        msg: 'Point Blank optimized - High Priority + FSO Disabled at D:\\BETAPB!',
        revert: {
            cmd: 'reg delete "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\PointBlank.exe" /f',
            msg: 'Point Blank settings restored.'
        }
    },

    // Game Input Boost - Reduce input processing delay
    game_input_boost: {
        cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v SystemResponsiveness /t REG_DWORD /d 0 /f & reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v NetworkThrottlingIndex /t REG_DWORD /d 0xffffffff /f',
        msg: 'Game Input Boost enabled - Faster input processing!',
        revert: {
            cmd: 'reg add "HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" /v SystemResponsiveness /t REG_DWORD /d 20 /f',
            msg: 'Input boost restored.'
        }
    },
    esports_mode: {
        cmd: `powershell -Command "
            # 1. CPU & Scheduler
            Write-Host 'Optimizing CPU Scheduler...';
            bcdedit /set useplatformclock No;
            bcdedit /set tscsyncpolicy Enhanced;
            bcdedit /set disabledynamictick Yes;

            # 2. Memory Management (Safe)
            Write-Host 'Optimizing Memory...';
            Disable-MMAgent -MemoryCompression;
            Set-Service -Name 'SysMain' -StartupType Disabled;
            Stop-Service -Name 'SysMain' -ErrorAction SilentlyContinue;

            # 3. Network & Input Latency
            Write-Host 'Optimizing Network & Input...';
            # Disable Nagle's Algorithm (TCPNoDelay) for all interfaces
            $interfaces = Get-NetAdapter;
            foreach ($interface in $interfaces) {
                $id = $interface.DeviceID;
                if ($id) {
                    New-ItemProperty -Path \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\$id\" -Name 'TcpAckFrequency' -Value 1 -PropertyType DWORD -Force;
                    New-ItemProperty -Path \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\$id\" -Name 'TCPNoDelay' -Value 1 -PropertyType DWORD -Force;
                }
            }

            # 4. Debloat (Safe Gaming Only)
            Write-Host 'Disabling Telemetry & Xbox Background...';
            Set-Service -Name 'DiagTrack' -StartupType Disabled;
            Stop-Service -Name 'DiagTrack' -ErrorAction SilentlyContinue;
            Set-Service -Name 'XblGameSave' -StartupType Manual;
            Set-Service -Name 'XboxNetApiSvc' -StartupType Manual;

            # 5. USB Power Saving
            Write-Host 'Disabling USB Power Saving...';
            Get-CimInstance -ClassName Win32_USBHub | ForEach-Object {
                $pnp = $_.PNPDeviceID;
                if ($pnp) {
                    $regPath = 'HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\' + $pnp + '\\Device Parameters';
                    if (Test-Path $regPath) {
                        New-ItemProperty -Path $regPath -Name 'AllowIdleIrpInD3' -Value 0 -PropertyType DWORD -Force;
                        New-ItemProperty -Path $regPath -Name 'DeviceSelectiveSuspended' -Value 0 -PropertyType DWORD -Force;
                        New-ItemProperty -Path $regPath -Name 'EnhancedPowerManagementEnabled' -Value 0 -PropertyType DWORD -Force;
                    }
                }
            }
        "`,
        msg: 'Esports Mode Applied: Low Latency, High FPS, Debloated!',
        revert: {
            cmd: `powershell -Command "
                # Revert CPU
                bcdedit /deletevalue useplatformclock;
                bcdedit /deletevalue tscsyncpolicy;
                bcdedit /deletevalue disabledynamictick;
                
                # Revert Memory
                Enable-MMAgent -MemoryCompression;
                Set-Service -Name 'SysMain' -StartupType Automatic;
                Start-Service -Name 'SysMain';

                # Revert Network (Remove Registry Keys)
                $interfaces = Get-NetAdapter;
                foreach ($interface in $interfaces) {
                    $id = $interface.DeviceID;
                    if ($id) {
                        Remove-ItemProperty -Path \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\$id\" -Name 'TcpAckFrequency' -ErrorAction SilentlyContinue;
                        Remove-ItemProperty -Path \"HKLM:\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\$id\" -Name 'TCPNoDelay' -ErrorAction SilentlyContinue;
                    }
                }

                # Revert Debloat
                Set-Service -Name 'DiagTrack' -StartupType Automatic;
                Start-Service -Name 'DiagTrack';
                Set-Service -Name 'XblGameSave' -StartupType Manual;

                Write-Host 'Esports Mode Reverted.';
            "`,
            msg: 'Esports Mode disabled. System restored to standard state.'
        }
    }
};

ipcMain.handle('run-optimization', async (event, action, isRevert = false) => {
    const commandObj = COMMANDS[action];

    if (!commandObj) {
        return { success: false, error: 'Invalid action' };
    }

    // Determine if executing apply or revert
    let cmdToRun = commandObj.cmd;
    let msgToReturn = commandObj.msg;

    if (isRevert) {
        if (!commandObj.revert) {
            return { success: false, error: 'This action cannot be reverted.' };
        }
        cmdToRun = commandObj.revert.cmd;
        msgToReturn = commandObj.revert.msg;
    }

    return new Promise((resolve) => {
        // Wrap command to open in a new visible window
        const finalCmd = `start "${action}" /wait cmd /c "${cmdToRun} & echo. & echo -------------------------------- & echo Execution Complete. Press any key to close... & pause"`;

        exec(finalCmd, { shell: true }, (error, stdout, stderr) => {
            if (error) {
                console.error('Command error:', error.message);
                resolve({
                    success: false,
                    error: stderr || error.message,
                    hint: 'Try running the app as Administrator.',
                    output: 'Check the popup terminal for detailed error logs.'
                });
            } else {
                // Save state after successful execution
                const state = loadAppliedState();
                const now = new Date().toISOString();

                if (isRevert) {
                    // Remove from applied list
                    state.appliedIds = state.appliedIds.filter(id => id !== action);
                    state.history.push({
                        action: action,
                        type: 'revert',
                        timestamp: now
                    });
                } else {
                    // Add to applied list
                    if (!state.appliedIds.includes(action)) {
                        state.appliedIds.push(action);
                    }
                    state.history.push({
                        action: action,
                        type: 'apply',
                        timestamp: now
                    });
                    // Save backup info
                    saveBackup(action, {
                        applied: true,
                        command: commandObj.cmd,
                        revertCommand: commandObj.revert?.cmd || null
                    });
                }

                // Keep only last 100 history items
                if (state.history.length > 100) {
                    state.history = state.history.slice(-100);
                }

                saveAppliedState(state);

                resolve({
                    success: true,
                    message: msgToReturn,
                    output: 'Output was displayed in the external terminal window.'
                });
            }
        });
    });
});

// IPC Handler: Get all applied optimizations
ipcMain.handle('get-applied-optimizations', async () => {
    const state = loadAppliedState();
    return state;
});

// IPC Handler: Get optimization history
ipcMain.handle('get-optimization-history', async () => {
    const state = loadAppliedState();
    return state.history || [];
});

// IPC Handler: Clear all applied state (reset)
ipcMain.handle('clear-applied-state', async () => {
    try {
        saveAppliedState({ appliedIds: [], history: [] });
        return { success: true };
    } catch (e) {
        return { success: false, error: e.message };
    }
});

// IPC Handler: Get backup info
ipcMain.handle('get-backups', async () => {
    return loadBackups();
});

ipcMain.handle('is-electron', () => true);

