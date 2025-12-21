# Quick Build Instructions

## 🚀 Ready to Deploy!

Your project is now configured for building Windows executables.

## ✅ Build Now (Windows) - WORKING METHOD

```bash
npm run package:win
```

This creates a portable application in:
- `dist/NL Hold'em Poker-win32-x64/`
- Ready-to-distribute ZIP: `dist/NL-Holdem-Poker-Portable-v1.0.0.zip`

**Size:** ~328 MB (includes all dependencies)

## What's Configured

✅ Electron Packager configured  
✅ Portable Windows executable (no install needed)
✅ All DLLs and dependencies included  
✅ Works on any Windows PC without installation
✅ Build scripts ready  
✅ Output directory: `dist/`

## Build Commands

| Command | Description |
|---------|-------------|
| `npm run package:win` | **Build portable Windows app** (RECOMMENDED) |
| `npm run build:win` | Build with electron-builder (may have permission issues) |
| `npm run build` | Build for current platform |
| `npm start` | Run in development mode |

## Distribution

After building, share the ZIP file with users:
1. Build: `npm run package:win`
2. ZIP is automatically created: `dist/NL-Holdem-Poker-Portable-v1.0.0.zip`
3. Share this ZIP file
4. Users extract and run `NL Hold'em Poker.exe`

## About DLL Files

The portable version includes ALL necessary DLL files:
- d3dcompiler_47.dll
- ffmpeg.dll
- libEGL.dll, libGLESv2.dll
- vulkan-1.dll, vk_swiftshader.dll

These are Electron/Chromium system libraries - users don't need to install anything!

## Optional: Add Custom Icons

Place these in the `build/` directory:
- `icon.ico` - Windows (256x256 recommended)

See [build/ICONS_README.md](build/ICONS_README.md) for details.

## Build Output

All builds appear in `dist/` after building:
```
dist/
├── NL Hold'em Poker-win32-x64/      ← Portable app folder
│   └── NL Hold'em Poker.exe         ← Main executable
└── NL-Holdem-Poker-Portable-v1.0.0.zip  ← Distribution ZIP
```

## Troubleshooting

### "DLL files missing" error
- The portable version includes all DLLs
- Make sure users extract the ENTIRE folder, not just the .exe
- The .exe needs to stay in the same folder with all the DLL files

### Build fails with permission errors
- Use `npm run package:win` instead of `npm run build:win`
- electron-packager doesn't require admin privileges

---

**Ready? Run `npm run package:win` to create your Windows executable!** 🎰

