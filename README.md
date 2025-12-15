# NL Hold'em Poker - Desktop Game

A full-featured No Limit Hold'em poker game built with Electron and JavaScript. Play against computer opponents with different AI strategies in both cash game and tournament formats.

## Features

- **Game Modes**: Cash games and tournaments
- **Multiple AI Opponents**: 
  - Human player control
  - Basic Bot with simple strategy
  - ML Bot with neural network decision making
- **Configurable Game Settings**:
  - Starting stack levels
  - Number of players (2-9)
  - Blind level progression
  - Tournament level-up intervals
- **Full Poker Logic**:
  - Proper hand evaluation (high card through royal flush)
  - Side pots for all-in situations
  - Blind and ante management
  - Tournament elimination
- **Interactive UI**:
  - Beautiful poker table visualization
  - Real-time player status updates
  - Action buttons for human players
  - Hand history tracking

## Installation

1. Install Node.js (v14 or higher)

2. Install dependencies:
```bash
npm install
```

## Running the Game

Start the game in production mode:
```bash
npm start
```

Start with developer tools for debugging:
```bash
npm run dev
```

## Game Setup

When you start the game, you'll see a configuration screen where you can:

1. **Choose Game Mode**:
   - Cash Game: Play indefinitely at fixed blinds
   - Tournament: Play until one player remains, blinds increase

2. **Configure Players**:
   - Set player names
   - Assign player type (Human, Basic Bot, ML Bot)
   - You can have multiple human players

3. **Set Game Parameters**:
   - Starting Stack: Initial chips for each player
   - Number of Players: 2-9 players
   - Blind Levels: Starting blind level (tournament mode)
   - Level-up Interval: Time between blind increases (tournament mode)

## Game Rules

- **No Limit Hold'em**: Players can bet any amount of their stack at any time
- **Player Order**: Dealer button rotates clockwise each hand
- **Blinds**: Small blind and big blind posted each hand
- **Street Order**: Preflop → Flop → Turn → River → Showdown
- **Hand Ranking**: Standard poker hand rankings apply

## Bot AI Strategies

### Basic Bot
- Simple hand strength evaluation based on cards
- Position-aware decision making
- Calls with medium hands, folds weak hands, raises strong hands
- Adjusts strategy based on pot odds

### ML Bot
- Feature-based decision making
- Evaluates: hand strength, position, stack size, pot odds
- More sophisticated decision patterns
- Learns from game state to make balanced decisions

## Project Structure

```
NLHoldem/
├── src/
│   ├── main/
│   │   ├── main.js          # Electron main process
│   │   └── preload.js       # IPC bridge to renderer
│   ├── renderer/
│   │   ├── index.html       # Game UI
│   │   ├── styles.css       # Styling
│   │   ├── gameController.js # Game logic controller
│   │   └── uiRenderer.js    # UI update logic
│   ├── game/
│   │   ├── Card.js          # Card class
│   │   ├── Deck.js          # Deck management
│   │   ├── Player.js        # Player state
│   │   ├── HandEvaluator.js # Hand ranking
│   │   ├── BlindSchedule.js # Blind levels
│   │   └── PokerGame.js     # Main game engine
│   └── ai/
│       ├── BasicBot.js      # Basic bot strategy
│       └── MLBot.js         # ML-based bot
├── package.json
└── README.md
```

## Game Flow

1. **Setup**: Configure game mode, players, and starting conditions
2. **Deal**: Each player receives 2 hole cards
3. **Blinds**: Small and big blinds are posted
4. **Preflop**: First betting round starting after big blind
5. **Flop**: 3 community cards revealed, second betting round
6. **Turn**: 4th community card revealed, third betting round
7. **River**: 5th community card revealed, final betting round
8. **Showdown**: Remaining players reveal cards, best hand wins
9. **Next Hand**: Repeat with dealer button moving clockwise

## Controls (Human Player)

- **Check**: Pass action with no bet
- **Call**: Match current bet
- **Fold**: Quit the hand
- **Raise**: Increase the current bet
- **All In**: Bet all remaining chips

## Extending the Game

To add new bot strategies:

1. Create a new file in `src/ai/` directory
2. Implement the bot class with `getAction(gameState)` method
3. Add the bot type to the player configuration options
4. Reference the new bot in `src/main/main.js`

## Building for Distribution

To build an executable installer:

```bash
npm run build
```

This creates installers for Windows, macOS, and Linux in the `dist/` directory.

## Future Enhancements

- Real ML model training with TensorFlow.js
- Network multiplayer support
- Hand history saving and analysis
- Advanced statistics tracking
- Customizable themes
- Sound effects and animations

## License

MIT License

## Contact

For issues or suggestions, please refer to the project repository.
