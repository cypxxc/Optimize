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
        // start "Title" /wait cmd /c "command & pause"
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
                resolve({
                    success: true,
                    message: msgToReturn,
                    output: 'Output was displayed in the external terminal window.'
                });
            }
        });
    });
});

ipcMain.handle('is-electron', () => true);
