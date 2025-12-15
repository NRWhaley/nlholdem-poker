# Quick Start Guide - NL Hold'em Poker

## Installation

1. **Install Node.js**
   - Download from https://nodejs.org/ (version 14 or higher)
   - Verify installation: `node --version` and `npm --version`

2. **Navigate to project directory**
   ```bash
   cd c:\workspace\Workspace\NLHoldem
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

## Running the Game

### Play the Game
```bash
npm start
```
This launches the Electron application. You'll see:
1. Setup screen for game configuration
2. Interactive poker table after starting

### Development Mode (with DevTools)
```bash
npm run dev
```
Useful for debugging and inspecting the game state.

### Test Game Logic
```bash
node test.js
```
Verifies all poker mechanics work correctly.

## Game Configuration

When you start the game, configure:

**Game Mode**
- Cash Game: Play indefinitely with fixed blinds
- Tournament: Blinds increase, eliminate players until winner

**Starting Stack**
- Initial chips for each player
- Typical: $1000 for beginners

**Number of Players**
- 2-9 players
- Recommended: 6 for balanced play

**Blind Levels** (Tournament only)
- Level determines small/big blind amounts
- Starts at level 1 (1/2) and can go higher

**Level-Up Interval** (Tournament only)
- Minutes between blind increases
- Typical: 20-30 minutes per level

**Player Setup**
- For each player, select:
  - **Human**: Controlled by you at the keyboard
  - **Basic Bot**: Simple strategy, easier to beat
  - **ML Bot**: More advanced decision-making

## Playing a Hand

### Your Turn (Human Player)
When it's your turn, you'll see action buttons:
- **Check**: Pass without betting (if no bet to call)
- **Call**: Match the current bet
- **Fold**: Give up the hand
- **Raise**: Increase the bet amount
- **All In**: Bet all your remaining chips

### Your Cards
Your hole cards are visible on the screen. Community cards appear in the center.

### Hand Progression
1. **Preflop**: Initial betting after blinds
2. **Flop**: 3 community cards revealed
3. **Turn**: 4th community card revealed
4. **River**: 5th and final community card
5. **Showdown**: Players reveal hands, best hand wins the pot

## Tips for Playing

**Strong Starting Hands**
- Pairs (AA, KK, QQ, JJ, TT)
- Big cards (AK, AQ, AJ)

**Position Matters**
- Play more hands when you're late position (closer to dealer button)
- Play fewer hands when you're in early position

**Bankroll Management**
- Set a maximum buy-in you're comfortable with
- Cash games: Use 50-100 big blinds
- Tournaments: Buy-in is usually fixed

**Against Bots**
- Basic Bot: Tight early, loose late
- ML Bot: Balanced strategy, harder to predict

## Keyboard & Mouse

- **Mouse**: Click buttons for actions, drag sliders for bet amounts
- **Enter**: Confirm actions
- **Escape**: Open/close help (future feature)

## Troubleshooting

**Game won't start**
- Make sure Node.js is installed
- Run `npm install` again
- Check for error messages in the console

**Display issues**
- Resize the window if elements are cut off
- The game should work at 1400x900 minimum

**Bots playing too slowly**
- Bots intentionally pause 500ms to simulate thinking
- This can be adjusted in `src/main/main.js`

## Project Files to Explore

- `src/game/PokerGame.js` - Main game logic
- `src/game/HandEvaluator.js` - Hand ranking system
- `src/ai/BasicBot.js` - Basic AI strategy
- `src/ai/MLBot.js` - ML-based AI
- `src/renderer/gameController.js` - UI logic
- `src/renderer/styles.css` - Visual styling

## Building an Executable

Create an installer for distribution:
```bash
npm run build
```
Output goes to `dist/` folder.

## Need Help?

See README.md for detailed documentation on:
- Game rules
- AI strategies
- Project structure
- Extending the game

Enjoy your poker game!
