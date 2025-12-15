# Poker Table UI - Quick Start Guide

## Starting a Game

1. Launch the application (`npm start`)
2. Configure game settings:
   - **Game Mode**: Cash or Tournament
   - **Starting Stack**: Initial chips per player
   - **Number of Players**: 2-9 players
   - **Player Configuration**: Name and type (Human/Basic Bot/ML Bot)
3. Click **"Start Game"**

## The Poker Table Layout

### Main Elements

**Top Info Bar:**
- **Pot**: Total chips in the pot
- **Blinds**: Current blind levels (e.g., 25/50)
- **Hand #**: Which hand of the game
- **Street**: Current betting round (Preflop/Flop/Turn/River)

**Poker Table (Center):**
- Elliptical green felt with players positioned around it
- Community cards displayed in the center
- Dealer button (D) marks the dealer position
- SB = Small Blind, BB = Big Blind

**Player Information:**
Each player shows:
- Name
- Stack ($XXX)
- Current bet ($XX)
- Hole cards (yours visible, others hidden until showdown)
- Player type

**Action Panel (Bottom Left):**
- Current player name and stack
- Action buttons
- Bet/Raise input field (when needed)

**Hand History (Bottom Right):**
- Log of game actions
- Winners announcement
- Next hand button

## Playing Your Hand

### When It's Your Turn

Your player seat will have a **bright green glowing border** and stand out.

The Action Panel shows available actions:

### Available Actions

**If no bet to you:**
- ✓ **Check** - Pass to next player without betting
- 💰 **Bet** - Make the first bet
- 📈 **Raise** - Increase a bet (if you had action to act)
- 🎯 **All In** - Bet all remaining chips
- ✗ **Fold** - Exit the hand

**If facing a bet:**
- ✗ **Fold** - Exit the hand, lose chips
- ✓ **Call** - Match the current bet
- 📈 **Raise** - Increase the bet
- 🎯 **All In** - Bet all remaining chips

## Entering a Bet or Raise

### Step-by-Step

1. Click **"Bet"** or **"Raise"** button
2. A text input box appears:
   ```
   Raise Amount (max $500):
   [_____________]
   [Confirm] [Cancel]
   ```
3. Enter the amount (up to maximum shown)
4. Click **"Confirm"** or press **Enter**
5. Action is processed immediately

### Tips
- Input shows maximum allowed amount
- Minimum typically $1 or current bet + 1
- Use keyboard for quick entry
- Click "Cancel" to hide input without acting

## Understanding the Game State

### Player Seat Colors/Effects

| State | Appearance | Meaning |
|-------|------------|---------|
| **Your turn** | Bright green glow, thick border | You must act |
| **Active** | Normal border | Player is in the hand |
| **Folded** | Red border, 40% opacity | Folded, out of hand |
| **All-in** | Orange glow, thick border | All chips committed |
| **Dealer** | Small "D" badge | Dealer position |

### Card Display

- **Before Showdown**: 
  - You see your cards clearly
  - Opponents show card back (🂠)
  - Community cards visible in center

- **At Showdown**:
  - All remaining players' cards revealed
  - Winners announced in Hand History

## Game Flow

1. **Blinds Posted** - Small blind and big blind post
2. **Hole Cards Dealt** - Each player gets 2 cards
3. **Preflop Betting** - Players act starting after big blind
4. **Flop** - 3 community cards revealed, more betting
5. **Turn** - 4th community card revealed, more betting
6. **River** - 5th community card revealed, final betting
7. **Showdown** - Remaining players show hands
8. **Winner Announced** - Pot awarded
9. **Next Hand** - Dealer moves, new hand starts

## Tips for Playing

### Strategy
- **Early Position**: Play tighter (fewer hands)
- **Late Position**: Play wider (more hands)
- **Stack Size**: Matters for decision making
- **Pot Odds**: Consider ratio of bet to total pot

### Bet Sizing
- **Small Bet**: 25-50% of pot
- **Pot Bet**: Equal to current pot
- **Half Pot**: 50% of pot
- **All-in**: Bet entire stack

### Common Scenarios

**You have strong hand (e.g., pair):**
- Click "Raise" to build pot
- Enter aggressive amount (2-3x blinds)

**You have medium hand:**
- Call if pot odds are good
- Check/fold if facing large bets

**You have weak hand:**
- Usually fold to bets
- Check if free to see next card

## Tournament Mode

- Blinds increase at set intervals (configurable)
- Players eliminated when stack reaches $0
- Last player with chips wins tournament

## Cash Game Mode

- Blinds stay constant
- Play continues indefinitely
- Quit anytime (in future versions)

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Enter** | Confirm bet amount |
| **Esc** | Cancel bet input |
| *Tab* | Switch between buttons |

(More shortcuts can be added)

## Troubleshooting

### "Waiting..." for Player
- AI bot is thinking (1-2 second delay)
- Game continues automatically

### Can't Enter Bet Amount
- Check maximum shown in label
- Ensure amount is within range
- Try clicking "Cancel" and retrying

### Cards Not Showing
- Opponents' cards hidden until showdown
- Your cards always visible on your turn
- Showdown reveals all cards

### Game Won't Start
- Check all required fields filled
- Ensure at least 1 human player
- Try refreshing application

## Advanced Features

### Player Types

**Human**
- You control all decisions
- Manual actions required
- Can set any player as human

**Basic Bot**
- Uses heuristic strategy
- Fast decisions (~1 second)
- Good for learning

**ML Bot**
- Machine learning based
- Advanced decision making
- Competitive opponent

### Game Modes

**Cash Game**
- Fixed blind levels
- Play indefinitely
- Realistic poker experience

**Tournament**
- Increasing blinds
- Elimination format
- Better for testing bankroll

## Advanced UI Tips

### Resizing Window
- Game adapts to window size
- Minimum 800x600 recommended
- Full HD (1920x1080) optimal

### Monitor Position
- Position window center for best view
- Dual monitor: use primary display
- Fullscreen: optimal table view

## Getting Help

For issues or questions:
1. Check this guide first
2. Review game configuration
3. Check console for errors (DevTools)
4. Review hand history for action sequence

---

**Enjoy the game!** 🎴♠️♥️♣️♦️
