// Basic bot strategy with async thinking delay
const PokerSolverEngine = require('../game/PokerSolverEngine');

class BasicBot {
  constructor(player) {
    this.player = player;
    
    // Generate random name if not already set
    if (!player.name) {
      const botNames = [
        'Ace', 'Bluff Master', 'Chip Leader', 'Diamond Dave', 'Flush Fred',
        'King Kong', 'Lady Luck', 'Monster', 'Nuts', 'Pocket Rockets',
        'The Shark', 'The Professor', 'Maverick', 'Cowboy', 'The Grinder',
        'All-In Annie', 'Check Charlie', 'River Rat', 'The Rock', 'Maniac Mike',
        'Tight Ted', 'Loose Lucy', 'The Magician', 'Bulldog', 'The Hammer',
        'Card Shark', 'High Roller', 'Vegas Vic', 'Lucky Luke', 'Big Stack Bob',
        'The Calculator', 'Poker Face', 'The Terminator', 'Wild Bill', 'The Iceman',
        'Suited Sally', 'The Gambler', 'Smooth Sam', 'Quick Draw', 'The Dealer',
        'Straight Steve', 'Full House Frank', 'Royal Ray', 'The Boss', 'The Snake'
      ];
      const randomName = botNames[Math.floor(Math.random() * botNames.length)];
      const randomNum = Math.floor(Math.random() * 100);
      player.name = `${randomName}${randomNum > 50 ? randomNum : ''}`;
    }
    
    this.name = player.name; // Store bot's name
  }

  // helper delay (ms)
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // async getAction - includes thinking delay and improved decision logic
  async getAction(gameState) {
    // Add a natural thinking delay (1-2 seconds)
    const thinkMs = 1000 + Math.floor(Math.random() * 1000);
    await this.delay(thinkMs);

    const holeCards = this.player.cards || [];
    const communityCards = gameState.communityCards || [];
    const players = gameState.players || [];
    const currentBet = Math.max(...players.map(p => p.bet));
    
    // Find this player in gameState by ID
    const playerState = players.find(p => p.id === this.player.id);
    if (!playerState) {
      console.error('Player not found in gameState:', this.player.id);
      return { action: 'fold' };
    }
    
    const playerBet = playerState.bet;
    const toCall = Math.max(0, currentBet - playerBet);
    const effectiveStack = playerState.stack + playerBet; // chips available

    const handStrength = this.evaluateHandStrength(holeCards, communityCards);
    const pot = gameState.pot || 0;

    // calculate rough pot odds
    const potOdds = toCall > 0 ? toCall / (pot + toCall) : 0;

    // Position factor (late position is better)
    const pos = this.getPositionFactor(gameState);

    // Decision thresholds tuned heuristically
    // Preflop decisions
    if (gameState.currentStreet === 'preflop') {
      return this.getPreflopAction(handStrength, toCall, effectiveStack, pos);
    }

    // Postflop decisions consider pot odds and hand strength
    // If hand is strong, bet/raise
    if (handStrength >= 0.75) {
      // value bet or raise
      if (toCall === 0) {
        const bet = Math.min(Math.max(Math.round(effectiveStack * 0.12), 10), effectiveStack);
        return { action: 'bet', amount: bet };
      }
      // if facing small toCall relative to stack, call; otherwise raise sometimes
      if (toCall <= effectiveStack * 0.15) {
        // sometimes raise for pressure
        if (Math.random() < 0.35) {
          const raiseAmt = Math.min(effectiveStack, Math.max(toCall * 2, Math.round(effectiveStack * 0.18)));
          return { action: 'raise', amount: raiseAmt };
        }
        return { action: 'call' };
      }
      return { action: 'call' };
    }

    // Medium strength hands — consider pot odds
    if (handStrength >= 0.45) {
      if (toCall === 0) {
        // check or small bet depending on position
        if (pos > 0.6 && Math.random() < 0.4) {
          return { action: 'bet', amount: Math.min(Math.round(effectiveStack * 0.08), effectiveStack) };
        }
        return { action: 'check' };
      }
      // call if pot odds favorable or toCall small
      if (potOdds <= handStrength || toCall <= effectiveStack * 0.08) {
        return { action: 'call' };
      }
      // occasionally bluff/raise if in late position
      if (pos > 0.7 && Math.random() < 0.12) {
        const raiseAmt = Math.min(effectiveStack, Math.max(toCall * 2, Math.round(effectiveStack * 0.12)));
        return { action: 'raise', amount: raiseAmt };
      }
      return { action: 'fold' };
    }

    // Weak hands
    if (toCall === 0) {
      // check behind
      return { action: 'check' };
    }

    // If pot odds are very favorable, call a small toCall
    if (potOdds < 0.15 && toCall <= effectiveStack * 0.05) {
      return { action: 'call' };
    }

    // fold by default
    return { action: 'fold' };
  }

  getPositionFactor(gameState) {
    try {
      const players = gameState.players || [];
      const myPos = this.player.position || 0;
      const dealer = gameState.dealerButton || 0;
      const posFromButton = (myPos - dealer + players.length) % players.length;
      // return 0..1 where higher is later position
      return 1 - (posFromButton / Math.max(1, players.length - 1));
    } catch (e) {
      return 0.5;
    }
  }

  // Decide preflop action based on hand strength, toCall and position
  getPreflopAction(handStrength, toCall, effectiveStack, pos) {
    // Very strong hands -> raise/bet
    if (handStrength >= 0.85) {
      if (toCall === 0) {
        const bet = Math.min(Math.round(effectiveStack * 0.18), effectiveStack);
        return { action: 'bet', amount: Math.max(bet, 10) };
      }
      const raiseAmt = Math.min(Math.round(effectiveStack * 0.25), effectiveStack);
      return { action: 'raise', amount: Math.max(raiseAmt, toCall + 10) };
    }

    // Strong hands -> call or small raise from late position
    if (handStrength >= 0.6) {
      if (toCall === 0) return { action: 'check' };
      if (toCall <= effectiveStack * 0.12) {
        if (pos > 0.65 && Math.random() < 0.25) {
          const raiseAmt = Math.min(Math.round(effectiveStack * 0.15), effectiveStack);
          return { action: 'raise', amount: raiseAmt };
        }
        return { action: 'call' };
      }
      return { action: 'fold' };
    }

    // Medium/Speculative hands -> defend small toCall or check
    if (handStrength >= 0.35) {
      if (toCall === 0) return { action: 'check' };
      if (toCall <= effectiveStack * 0.06) return { action: 'call' };
      return { action: 'fold' };
    }

    // Weak hands -> fold unless free
    if (toCall === 0) return { action: 'check' };
    return { action: 'fold' };
  }

  evaluateHandStrength(holeCards, communityCards) {
    // Use PokerSolverEngine for hand strength evaluation
    if (!holeCards || holeCards.length < 2) return 0.2;

    try {
      const strength = PokerSolverEngine.evaluateHandStrength(holeCards, communityCards);
      return Math.max(0, Math.min(strength, 1.0));
    } catch (e) {
      // Fallback to heuristic if evaluation fails
      if (!communityCards || communityCards.length === 0) {
        return this.getPreflopHandStrength(holeCards[0], holeCards[1]);
      }

      const allCards = [...holeCards, ...communityCards];
      const rankCounts = {};
      const suitCounts = {};

      allCards.forEach(card => {
        if (!card) return;
        rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1;
        suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
      });

      let strength = 0.3;
      const counts = Object.values(rankCounts);
      const maxCount = counts.length ? Math.max(...counts) : 1;

      if (maxCount >= 4) strength = 0.95;
      else if (maxCount === 3) strength = 0.8;
      else if (maxCount === 2) strength = 0.5;

      const maxSuit = Object.values(suitCounts).length ? Math.max(...Object.values(suitCounts)) : 0;
      if (maxSuit >= 4) strength = Math.max(strength, 0.85);

      return Math.min(strength, 1.0);
    }
  }

  getPreflopHandStrength(card1, card2) {
    if (!card1 || !card2) return 0.2;
    const isPair = card1.rank === card2.rank;
    const isConnected = Math.abs(card1.rank - card2.rank) === 1;
    const isGapped = Math.abs(card1.rank - card2.rank) === 2;
    const isSuited = card1.suit === card2.suit;
    const high = Math.max(card1.rank, card2.rank);

    if (isPair) return Math.min((high - 2) / 12 + 0.3, 1.0);
    let strength = (high - 2) / 12 * 0.6 + 0.2; // base from high card
    if (isSuited) strength += 0.12;
    if (isConnected) strength += 0.08;
    if (isGapped) strength += 0.03;
    return Math.min(strength, 0.98);
  }
}

module.exports = BasicBot;
