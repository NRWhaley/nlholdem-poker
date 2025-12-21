# Building NL Hold'em Poker for Distribution

This guide explains how to create executable installers for Windows, macOS, and Linux.

## Prerequisites

1. **Node.js and npm** installed
2. **All dependencies installed**: Run `npm install` if you haven't already
3. **(Optional) Application icons**: Place custom icons in the `build/` directory

## Build Commands

### Build for All Platforms (Current Platform)
```bash
npm run build
```
This creates installers for your current operating system.

### Platform-Specific Builds

#### Windows
```bash
npm run build:win
```
Creates:
- **NSIS Installer** (`.exe`) - Standard Windows installer
- **Portable** (`.exe`) - Standalone executable (no installation required)

#### macOS
```bash
npm run build:mac
```
Creates:
- **DMG** (`.dmg`) - Disk image for drag-and-drop installation
- **ZIP** (`.zip`) - Compressed archive

*Note: Building for macOS typically requires a Mac computer.*

#### Linux
```bash
npm run build:linux
```
Creates:
- **AppImage** (`.AppImage`) - Universal Linux executable
- **DEB** (`.deb`) - Debian/Ubuntu package

## Output Location

All built installers will be in the `dist/` directory:
```
dist/
├── NL Hold'em Poker Setup 1.0.0.exe      (Windows NSIS installer)
├── NL Hold'em Poker 1.0.0.exe            (Windows portable)
├── NL Hold'em Poker-1.0.0.dmg            (macOS disk image)
├── NL Hold'em Poker-1.0.0-mac.zip        (macOS archive)
├── NL Hold'em Poker-1.0.0.AppImage       (Linux AppImage)
└── nl-hold-em-poker_1.0.0_amd64.deb      (Linux Debian package)
```

## Quick Test Build

To quickly test the build without creating installers:
```bash
npm run pack
```
This creates an unpacked version in `dist/` for testing.

## Installation Features

### Windows (NSIS Installer)
- Choose installation directory
- Desktop shortcut option
- Start menu shortcut
- Uninstaller included

### Windows (Portable)
- No installation required
- Run directly from any location
- Perfect for USB drives

### macOS (DMG)
- Drag-and-drop to Applications folder
- Signed and notarized (requires Apple Developer account)

### Linux (AppImage)
- No installation required
- Make executable and run: `chmod +x *.AppImage && ./NL-Hold-em-Poker-*.AppImage`

### Linux (DEB)
- Install with: `sudo dpkg -i nl-hold-em-poker_*.deb`
- Integrates with system package manager

## Troubleshooting

### Build Fails
1. Ensure all dependencies are installed: `npm install`
2. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
3. Check that `src/` directory contains all game files

### Icons Not Showing
- Add custom icons to `build/` directory (see `build/ICONS_README.md`)
- Electron-builder will use default icons if custom ones are missing

### Cross-Platform Building
- **Windows → macOS/Linux**: Not fully supported (use VM or CI/CD)
- **macOS → Windows/Linux**: Requires wine and additional tools
- **Linux → Windows/macOS**: Requires wine and additional tools

For best results, build on the target platform or use CI/CD services like GitHub Actions.

## Publishing Checklist

Before distributing your game:

1. ✓ Test the application thoroughly
2. ✓ Update version number in `package.json`
3. ✓ Add custom application icons
4. ✓ Build for target platforms
5. ✓ Test the installers on clean machines
6. ✓ Prepare release notes
7. ✓ Upload to distribution platform (website, GitHub Releases, etc.)

## Next Steps

- **Code Signing**: Sign your executables for Windows (requires certificate) and macOS (requires Apple Developer account)
- **Auto-Updates**: Implement with electron-updater
- **Analytics**: Track usage and crashes
- **Distribution**: Upload to GitHub Releases, your website, or app stores

## Ready to Build?

```bash
# Install dependencies (if not already done)
npm install

# Build for your current platform
npm run build

# Find your installer in the dist/ directory!
```

Enjoy sharing your NL Hold'em Poker game! 🎰🃏
