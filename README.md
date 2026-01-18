# PC Gaming Optimizer

One-click PC optimization for competitive gaming. Boost FPS, reduce input lag, and maximize your Windows PC performance.

## ✨ Features

- **⚡ One-Click Optimization** - Apply all gaming optimizations instantly
- **📊 Real-Time System Monitor** - Monitor CPU and RAM usage live
- **🔒 Safe & Reversible** - All optimizations can be restored
- **📝 Optimization History** - Track all applied changes
- **💾 Export/Import Settings** - Save and load your optimization profile
- **🛡️ Admin Status Indicator** - Always know if you have full access
- **📋 Detailed Logs** - View complete optimization history

## 🎯 What Gets Optimized

### Performance Optimizations
- **CPU**: Priority, Scheduler, Core Parking, C-States
- **GPU**: MSI Mode, Pre-render Frames, HAGS, Low Latency
- **Memory**: RAM Compression, Page Combining, Cache Optimization
- **Network**: TCP/IP Stack, Nagle's Algorithm, Throttling

### System Optimizations
- **Power Plan**: Ultimate Performance Mode
- **Input**: Mouse Acceleration, USB Power Management
- **Windows**: Game Mode, Visual Effects, Game Bar
- **Security**: VBS/Core Isolation (optional, for performance)

### Competitive Gaming
- **Esports Mode**: One-click competitive optimizations
- **Point Blank Optimize**: Specific optimizations for PB
- **Game Priority**: Maximum priority for game processes
- **Input Latency**: Reduced input delay across the system

## 🚀 Getting Started

### Installation

#### Option 1: Download Pre-built Installer
1. Download the latest release from the releases page
2. Run the installer (`Gamer Optimizer Setup.exe`)
3. Follow the installation wizard
4. **Important**: Right-click the app icon and select "Run as Administrator" for full functionality

#### Option 2: Build from Source

```bash
# Clone the repository
git clone <repository-url>
cd optimize

# Install dependencies
npm install

# Development mode
npm run dev

# Build Electron app
npm run electron:build
```

The installer will be created in the `dist` folder.

### First Time Setup

1. **Run as Administrator** (Required for full functionality)
   - Right-click the app icon → "Run as Administrator"
   - The sidebar will show "Admin Mode" when running with admin rights

2. **Choose Your Optimization Profile**
   - **Quick Start**: Go to Dashboard → Click "One-Click Optimize"
   - **Custom**: Go to Optimizer → Select specific optimizations by category

3. **Review Warnings**
   - Each optimization shows potential risks
   - Read warnings carefully before applying
   - Most optimizations can be reverted if needed

## 📖 Usage Guide

### Applying Optimizations

1. Navigate to **Optimizer** tab
2. Choose a category:
   - **Windows OS**: Windows-specific optimizations
   - **Network**: Network latency improvements
   - **In-Game**: Game-specific settings
   - **Competitive**: Esports mode (one-click)
   - **Automations**: Detailed optimization categories

3. Click **Apply** on any optimization
4. Review the result message
5. Use **Revert** to undo if needed

### Reverting All Optimizations

- Click **"Revert All (X)"** button in the top-right of Optimizer page
- Confirms before reverting all applied optimizations

### Export/Import Settings

1. Go to **Settings** tab
2. **Export**: Saves your current optimization profile to JSON
3. **Import**: Load a previously saved profile
4. Useful for applying same settings on multiple PCs

### Viewing Logs

1. Go to **Logs** tab
2. See complete history of all optimizations
3. Filter by type (Applied/Reverted)
4. Click **Refresh** to reload

## ⚠️ Important Notes

### Administrator Rights
- **Required** for most optimizations to work
- Without admin rights, some optimizations will fail
- Check the sidebar indicator for admin status

### Risks & Warnings
- All optimizations include risk warnings
- **Security optimizations** (disabling VBS/Defender) reduce security
- **Power optimizations** increase heat and power consumption
- **Test thoroughly** after applying optimizations

### Reverting Changes
- Most optimizations can be reverted individually
- Use **Revert All** to undo all changes at once
- Some changes require system restart to take effect

## 🛠️ Requirements

- **OS**: Windows 10/11 (64-bit)
- **Node.js**: 18+ (for development)
- **Administrator Rights**: Required for full functionality
- **RAM**: 4GB minimum, 8GB+ recommended

## 📋 Optimization Categories

### ⚡ PROVEN LATENCY & FPS
- MSI Mode GPU, Disable Nagle's Algorithm, Core Parking
- GPU Pre-Render Frames, HPET, DWM Latency Fix

### 🟢 NVIDIA GPU
- Registry Tweaks, Low Latency Mode, HAGS

### 🔴 AMD GPU  
- Anti-Lag, Radeon Chill, Shader Cache

### ⚡ CPU & Memory
- Ultimate Performance Plan, Max CPU Performance
- Timer Resolution, Game Scheduler, Memory Optimization

### 🌐 Network
- TCP/IP Optimizer, Network Throttling
- DNS Configuration, Network Stack Reset

### 🖱️ Input Devices
- Razer Synapse Priority, USB Power Management
- Macro Timer, HID Thread Priority

### 🪟 Windows System
- Game Bar Disable, GPU Priority, VBS Disable
- Visual Effects, Mouse Acceleration, Game Mode

### 🎮 Game FPS & Point Blank
- VSync Global, GPU Frame Queue
- DirectX 9 Optimize, Point Blank Specific

### 🔧 Services & Background
- Background Apps, Notifications, Cortana
- Xbox Services, Telemetry, Search Indexing

### 🧹 Maintenance
- Temp Files, Disk Cleanup, SSD TRIM
- Hibernation, Prefetch, Windows Updates

## 🐛 Troubleshooting

### Optimization Fails
- Ensure you're running as Administrator
- Check if the optimization requires a restart
- Review the error message in the output log

### Settings Not Saving
- Check admin rights
- Verify Electron app is running (not web mode)
- Settings are saved automatically when applied

### Import Settings Not Working
- Verify the JSON file format
- Ensure the file was exported from the same version
- Some optimizations may need to be reapplied

## 📝 FAQ

**Q: Do I need to run as Administrator?**  
A: Yes, most optimizations require admin rights to modify system settings.

**Q: Can I revert all changes?**  
A: Yes, use the "Revert All" button or revert individual optimizations.

**Q: Will this affect my system security?**  
A: Some optimizations (like disabling VBS/Defender) reduce security. Only apply if you understand the risks.

**Q: How do I know what's applied?**  
A: Check the Settings tab or Logs tab for a complete history.

**Q: Can I use this on multiple PCs?**  
A: Yes, export your settings and import on another PC.

## 📄 License

Open Source - MIT

## 🙏 Credits

Built with Next.js, Electron, and Tailwind CSS.

## Getting Started

### Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build Electron App

```bash
npm run electron:build
```

The installer will be created in the `dist` folder.

## Requirements

- Windows 10/11
- Node.js 18+
- Run as Administrator for full optimization access

## License

Open Source - MIT