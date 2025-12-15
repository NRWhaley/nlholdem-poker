const Hand = require('pokersolver').Hand;

/**
 * PokerSolverEngine
 * Wrapper around pokersolver library to evaluate and compare poker hands
 * Converts our Card format to pokersolver format and back
 */
class PokerSolverEngine {
  /**
   * Convert internal Card object to pokersolver card notation (e.g., 'As', 'Kh', '2d')
   * @param {Object} card - Card object with rank and suit properties
   * @returns {string} Card notation for pokersolver
   */
  static cardToNotation(card) {
    const rankMap = {
      2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
      10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A'
    };
    const suitMap = { 0: 'h', 1: 'd', 2: 'c', 3: 's' };
    
    return rankMap[card.rank] + suitMap[card.suit];
  }

  /**
   * Convert pokersolver card notation back to internal Card object
   * @param {string} notation - Card notation (e.g., 'As', 'Kh')
   * @returns {Object} Card object with rank and suit
   */
  static notationToCard(notation) {
    const rankMap = {
      '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
      'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
    };
    const suitMap = { 'h': 0, 'd': 1, 'c': 2, 's': 3 };
    
    return {
      rank: rankMap[notation[0]],
      suit: suitMap[notation[1]]
    };
  }

  /**
   * Evaluate a 7-card hand using pokersolver
   * @param {Array} cards - Array of 7 Card objects
   * @returns {Object} Hand evaluation result with rank, name, and cards
   */
  static evaluate(cards) {
    if (cards.length !== 7) {
      throw new Error('Must evaluate exactly 7 cards');
    }

    // Convert to pokersolver notation
    const cardNotations = cards.map(c => PokerSolverEngine.cardToNotation(c));

    // Use pokersolver to evaluate
    const solvedHand = Hand.solve(cardNotations);

    if (!solvedHand) {
      throw new Error('Failed to evaluate hand');
    }

    return {
      rank: PokerSolverEngine.getHandRank(solvedHand.name),
      name: solvedHand.name,
      descr: solvedHand.descr,
      cards: solvedHand.cards.map(c => ({
        rank: PokerSolverEngine.rankFromValue(c.value),
        suit: PokerSolverEngine.suitFromLetter(c.suit)
      })),
      pokerSolverHand: solvedHand
    };
  }

  /**
   * Compare two hands using pokersolver
   * @param {Array} cards1 - First 7-card hand
   * @param {Array} cards2 - Second 7-card hand
   * @returns {number} 1 if cards1 wins, -1 if cards2 wins, 0 if tie
   */
  static compare(cards1, cards2) {
    if (cards1.length !== 7 || cards2.length !== 7) {
      throw new Error('Both hands must have exactly 7 cards');
    }

    const notations1 = cards1.map(c => PokerSolverEngine.cardToNotation(c));
    const notations2 = cards2.map(c => PokerSolverEngine.cardToNotation(c));

    const hand1 = Hand.solve(notations1);
    const hand2 = Hand.solve(notations2);

    if (!hand1 || !hand2) {
      throw new Error('Failed to evaluate hands');
    }

    // Use pokersolver's winners method to compare
    const winners = Hand.winners([hand1, hand2]);
    
    if (winners.length === 2) {
      // Tie
      return 0;
    }
    
    if (winners[0] === hand1) {
      return 1;
    } else {
      return -1;
    }
  }

  /**
   * Get best 5-card hand from 7 cards
   * @param {Array} cards - Array of 7 Card objects
   * @returns {Array} Best 5-card hand
   */
  static getBestHand(cards) {
    const evaluated = PokerSolverEngine.evaluate(cards);
    return evaluated.cards;
  }

  /**
   * Evaluate hand strength for multiple opponent scenarios
   * Used for AI decision making
   * @param {Array} holeCards - Player's 2 hole cards
   * @param {Array} communityCards - Community cards (0-5)
   * @param {number} numOpponents - Number of opponents to consider
   * @returns {number} Hand strength from 0 to 1
   */
  static evaluateHandStrength(holeCards, communityCards, numOpponents = 1) {
    if (holeCards.length !== 2) {
      throw new Error('Must have exactly 2 hole cards');
    }

    const allCards = [...holeCards, ...communityCards];
    
    if (allCards.length < 5) {
      // Pre-flop evaluation - simple high card estimate
      const highCard = Math.max(...holeCards.map(c => c.rank));
      const isPair = holeCards[0].rank === holeCards[1].rank;
      
      if (isPair) {
        return Math.min((highCard - 2) / 12 + 0.3, 1.0);
      }
      const isSuited = holeCards[0].suit === holeCards[1].suit;
      const isConnected = Math.abs(holeCards[0].rank - holeCards[1].rank) === 1;
      
      let strength = (highCard - 2) / 12 * 0.6 + 0.2;
      if (isSuited) strength += 0.12;
      if (isConnected) strength += 0.08;
      return Math.min(strength, 0.98);
    }

    // Pad to 7 cards if needed (shouldn't happen in normal play, but handle it)
    while (allCards.length < 7) {
      allCards.push({ rank: 2, suit: 0 }); // dummy card
    }

    try {
      const evaluated = PokerSolverEngine.evaluate(allCards.slice(0, 7));
      const rankScore = PokerSolverEngine.getHandStrengthScore(evaluated.name);
      return rankScore;
    } catch (e) {
      return 0.5; // Default to neutral
    }
  }

  /**
   * Convert pokersolver value to internal rank
   * @param {string} value - Card value ('2'-'9', 'T', 'J', 'Q', 'K', 'A')
   * @returns {number} Rank (2-14)
   */
  static rankFromValue(value) {
    const rankMap = {
      '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
      'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
    };
    return rankMap[value];
  }

  /**
   * Convert pokersolver suit letter to internal suit code
   * @param {string} suit - Suit letter ('h', 'd', 'c', 's')
   * @returns {number} Suit code (0-3)
   */
  static suitFromLetter(suit) {
    const suitMap = { 'h': 0, 'd': 1, 'c': 2, 's': 3 };
    return suitMap[suit];
  }

  /**
   * Get numeric rank for a hand type
   * @param {string} handName - Hand name from pokersolver (e.g., 'Straight Flush')
   * @returns {number} Numeric rank value
   */
  static getHandRank(handName) {
    const rankMap = {
      'Royal Flush': 800,
      'Straight Flush': 700,
      'Four of a Kind': 600,
      'Full House': 500,
      'Flush': 400,
      'Straight': 300,
      'Three of a Kind': 200,
      'Two Pair': 150,
      'Pair': 100,
      'High Card': 0
    };
    
    // Extract base hand name if it has kickers (e.g., "Pair, Kings" -> "Pair")
    const baseName = handName.split(',')[0].trim();
    return rankMap[baseName] || 0;
  }

  /**
   * Get hand strength score (0-1) based on hand type
   * @param {string} handType - Hand type name
   * @returns {number} Score from 0 to 1
   */
  static getHandStrengthScore(handType) {
    const scores = {
      'Royal Flush': 1.0,
      'Straight Flush': 0.95,
      'Four of a Kind': 0.9,
      'Full House': 0.8,
      'Flush': 0.6,
      'Straight': 0.5,
      'Three of a Kind': 0.4,
      'Two Pair': 0.3,
      'Pair': 0.15,
      'High Card': 0.05
    };
    
    // Extract base hand name
    const baseName = handType.split(',')[0].trim();
    return scores[baseName] || 0.05;
  }
}

module.exports = PokerSolverEngine;

