// ML-based bot using neural network for decision making
const PokerSolverEngine = require('../game/PokerSolverEngine');

class MLBot {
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
    this.modelTrained = false;
    this.initializeModel();
  }

  initializeModel() {
    // Placeholder for ML model initialization
    // In production, this would load a trained TensorFlow model
    // For now, we'll use a simple feature-based approach
    this.weights = {
      handStrength: 0.4,
      position: 0.2,
      stackSize: 0.2,
      opponentCount: 0.1,
      potOdds: 0.1
    };
  }

  async getAction(gameState) {
    try {
      const features = this.extractFeatures(gameState);
      const decision = this.predictAction(features);
      return decision;
    } catch (error) {
      console.error('ML Bot error, falling back to fold:', error);
      return { action: 'fold' };
    }
  }

  extractFeatures(gameState) {
    const holeCards = this.player.cards;
    const communityCards = gameState.communityCards;
    const currentBet = Math.max(...gameState.players.map(p => p.bet));
    
    // Find this player in gameState by ID
    const playerState = gameState.players.find(p => p.id === this.player.id);
    if (!playerState) {
      console.error('Player not found in gameState:', this.player.id);
      return null;
    }
    
    const playerBet = playerState.bet;
    const toCall = currentBet - playerBet;
    const activePlayers = gameState.players.filter(p => !p.folded && p.stack > 0).length;

    return {
      handStrength: this.evaluateHandStrength(holeCards, communityCards),
      position: this.getPositionStrength(gameState),
      stackSize: (playerState.stack + playerBet) / gameState.players.reduce((sum, p) => sum + p.stack + p.bet, 0),
      potOdds: this.calculatePotOdds(toCall, gameState.pot),
      street: this.streetToNumber(gameState.currentStreet),
      opponentCount: (activePlayers - 1) / gameState.players.length,
      toCallRatio: Math.min(toCall / Math.max(playerState.stack, 1), 1)
    };
  }

  predictAction(features) {
    const actionScore = this.calculateActionScore(features);
    const raiseScore = this.calculateRaiseScore(features);
    const callScore = this.calculateCallScore(features);

    // Decide action based on scores
    if (raiseScore > 0.7) {
      const amount = features.toCallRatio * this.player.stack * 0.15;
      return { action: 'raise', amount: Math.max(amount, 10) };
    } else if (callScore > 0.5) {
      return { action: 'call', amount: 0 };
    } else if (features.handStrength > 0.4 && features.street === 1) {
      return { action: 'check', amount: 0 };
    } else {
      return { action: 'fold' };
    }
  }

  calculateActionScore(features) {
    return (
      features.handStrength * this.weights.handStrength +
      features.position * this.weights.position +
      features.stackSize * this.weights.stackSize
    );
  }

  calculateRaiseScore(features) {
    return (
      features.handStrength * 0.5 +
      Math.min(features.stackSize, 0.5) * 0.3 +
      (1 - features.opponentCount) * 0.2
    );
  }

  calculateCallScore(features) {
    return (
      features.potOdds * 0.4 +
      features.handStrength * 0.4 +
      (1 - features.toCallRatio) * 0.2
    );
  }

  evaluateHandStrength(holeCards, communityCards) {
    if (holeCards.length < 2) return 0.2;

    try {
      const strength = PokerSolverEngine.evaluateHandStrength(holeCards, communityCards);
      return Math.max(0, Math.min(strength, 1.0));
    } catch (e) {
      // Fallback to heuristic if evaluation fails
      if (communityCards.length === 0) {
        // Preflop
        const isPair = holeCards[0].rank === holeCards[1].rank;
        const highCard = Math.max(holeCards[0].rank, holeCards[1].rank);
        
        if (isPair) {
          return Math.min((highCard - 2) / 12, 1.0);
        }
        
        const isSuited = holeCards[0].suit === holeCards[1].suit;
        const isConnected = Math.abs(holeCards[0].rank - holeCards[1].rank) === 1;
        
        let strength = (highCard - 2) / 12;
        if (isSuited) strength += 0.15;
        if (isConnected) strength += 0.1;
        
        return Math.min(strength, 1.0);
      }

      // Postflop hand strength estimation
      const allCards = [...holeCards, ...communityCards];
      const rankCounts = {};
      const suitCounts = {};

      allCards.forEach(card => {
        rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1;
        suitCounts[card.suit] = (suitCounts[card.suit] || 0) + 1;
      });

      let strength = 0.3;

      // Pair/trips/quads
      const maxRankCount = Math.max(...Object.values(rankCounts));
      if (maxRankCount >= 4) strength = 0.95;
      else if (maxRankCount === 3) strength = 0.8;
      else if (maxRankCount === 2) strength = 0.5;

      // Flush draw
      const maxSuitCount = Math.max(...Object.values(suitCounts));
      if (maxSuitCount >= 4) strength = Math.max(strength, 0.85);

      return Math.min(strength, 1.0);
    }
  }

  getPositionStrength(gameState) {
    const positionFromButton = (this.player.position - gameState.dealerButton + gameState.players.length) % gameState.players.length;
    return 1 - (positionFromButton / gameState.players.length); // Earlier positions get lower scores
  }

  calculatePotOdds(toCall, pot) {
    if (pot + toCall === 0) return 0;
    return toCall / (pot + toCall);
  }

  streetToNumber(street) {
    const streetMap = { 'preflop': 1, 'flop': 2, 'turn': 3, 'river': 4 };
    return (streetMap[street] || 1) / 4;
  }
}

module.exports = MLBot;
