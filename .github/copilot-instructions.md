# NL Hold'em Poker Game - Project Guidelines

This project is a full-featured No Limit Hold'em poker game built with Electron and JavaScript.

## Project Type
- **Framework**: Electron 27
- **Language**: JavaScript (ES6+)
- **Primary Use**: Desktop poker game with AI opponents

## Key Features Implemented
- ✓ Full poker game engine with hand evaluation
- ✓ Cash game and tournament modes
- ✓ Configurable starting stacks, player counts, blind levels
- ✓ Three player types: Human, Basic Bot, ML Bot
- ✓ Interactive React-free UI with Electron IPC
- ✓ Complete poker logic (blinds, betting, side pots, showdowns)

## Development Status
- Game engine: Complete and tested
- UI Framework: Complete with CSS styling
- AI Systems: Basic bot implemented, ML bot structure ready for neural network integration
- Electron integration: Complete with IPC handlers

## Project Structure
```
src/
├── main/              # Electron main process
├── renderer/          # UI and game controller
├── game/              # Core poker logic
└── ai/                # Bot AI strategies
```

## Running the Project
```bash
npm install           # Install dependencies
npm start            # Run the game
npm run dev          # Run with developer tools
npm test             # Run game logic tests (test.js)
npm run build        # Build executable
```

## Testing
All core game logic has been tested (test.js):
- Card and deck operations
- Hand evaluation (all poker hand types)
- Hand comparison and ranking
- Player management and betting
- Bot AI evaluation
- Game initialization and state management
- Player actions

## Future Enhancement Areas
1. **ML Model Integration**: Currently ML bot uses feature-based decisions. Can be extended with TensorFlow.js neural networks
2. **Network Play**: Add multiplayer over WebSockets
3. **Statistics**: Track hand history, stats, and analytics
4. **UI Enhancements**: Add animations, sound effects, themes
5. **Hand History**: Save and replay hands for analysis

## Notes for Development
- All IPC communication is properly sandboxed
- Game state is centralized in PokerGame class
- UI updates only through electronAPI interface
- Bot actions run with 500ms delay to simulate thinking
- Tests verify all poker hand rankings and game logic

## Building Distribution
To create executables for distribution:
```bash
npm run build
```
This creates Windows, macOS, and Linux installers.
