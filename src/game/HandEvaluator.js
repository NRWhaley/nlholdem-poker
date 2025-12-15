const Card = require('./Card');

class HandEvaluator {
  // Hand rankings from best to worst
  static HAND_RANKS = {
    ROYAL_FLUSH: 800,
    STRAIGHT_FLUSH: 700,
    FOUR_OF_A_KIND: 600,
    FULL_HOUSE: 500,
    FLUSH: 400,
    STRAIGHT: 300,
    THREE_OF_A_KIND: 200,
    TWO_PAIR: 150,
    PAIR: 100,
    HIGH_CARD: 0
  };

  static evaluate(cards) {
    // cards: array of 7 Card objects
    if (cards.length !== 7) throw new Error('Must evaluate 7 cards');

    const result = {
      rank: HandEvaluator.HAND_RANKS.HIGH_CARD,
      name: 'High Card',
      cards: [],
      kickers: []
    };

    // Check for flush
    const flushResult = HandEvaluator.checkFlush(cards);
    if (flushResult) {
      const straight = HandEvaluator.checkStraight(flushResult.cards);
      if (straight) {
        result.rank = HandEvaluator.HAND_RANKS.STRAIGHT_FLUSH;
        result.name = 'Straight Flush';
        result.cards = flushResult.cards;
        return result;
      }
      result.rank = HandEvaluator.HAND_RANKS.FLUSH;
      result.name = 'Flush';
      result.cards = flushResult.cards;
      return result;
    }

    // Check for straight
    const straightResult = HandEvaluator.checkStraight(cards);
    if (straightResult) {
      result.rank = HandEvaluator.HAND_RANKS.STRAIGHT;
      result.name = 'Straight';
      result.cards = straightResult;
      return result;
    }

    // Check for pairs/trips/quads
    const pairResult = HandEvaluator.checkPairs(cards);
    if (pairResult.rank > 0) {
      return pairResult;
    }

    // High card
    const sorted = [...cards].sort((a, b) => b.rank - a.rank);
    result.cards = sorted.slice(0, 5);
    result.kickers = sorted.slice(1, 5);
    return result;
  }

  static checkFlush(cards) {
    const suitCounts = { 0: [], 1: [], 2: [], 3: [] };
    cards.forEach(card => suitCounts[card.suit].push(card));

    for (let suit in suitCounts) {
      if (suitCounts[suit].length >= 5) {
        const flush = suitCounts[suit].sort((a, b) => b.rank - a.rank).slice(0, 5);
        return { cards: flush };
      }
    }
    return null;
  }

  static checkStraight(cards) {
    const ranks = [...new Set(cards.map(c => c.rank))].sort((a, b) => b - a);
    
    for (let i = 0; i < ranks.length - 4; i++) {
      if (ranks[i] - ranks[i + 4] === 4) {
        const straightRanks = ranks.slice(i, i + 5);
        return cards.filter(c => straightRanks.includes(c.rank)).slice(0, 5);
      }
    }

    // Check for A-2-3-4-5 (wheel)
    if (ranks.includes(14) && ranks.includes(2) && ranks.includes(3) && 
        ranks.includes(4) && ranks.includes(5)) {
      const wheelCards = cards.filter(c => [14, 2, 3, 4, 5].includes(c.rank));
      return wheelCards.slice(0, 5);
    }

    return null;
  }

  static checkPairs(cards) {
    const rankCounts = {};
    cards.forEach(card => {
      rankCounts[card.rank] = (rankCounts[card.rank] || 0) + 1;
    });

    const groups = {
      4: [],
      3: [],
      2: []
    };

    Object.entries(rankCounts).forEach(([rank, count]) => {
      if (count >= 2) {
        groups[count].push(parseInt(rank));
      }
    });

    groups[4].sort((a, b) => b - a);
    groups[3].sort((a, b) => b - a);
    groups[2].sort((a, b) => b - a);

    // Four of a kind
    if (groups[4].length > 0) {
      const rank = groups[4][0];
      const hand = cards.filter(c => c.rank === rank).concat(
        cards.filter(c => c.rank !== rank).sort((a, b) => b.rank - a.rank)[0]
      ).slice(0, 5);
      return {
        rank: HandEvaluator.HAND_RANKS.FOUR_OF_A_KIND,
        name: 'Four of a Kind',
        cards: hand,
        kickers: hand.slice(1)
      };
    }

    // Full house
    if (groups[3].length > 0 && (groups[2].length > 0 || groups[3].length > 1)) {
      const threeRank = groups[3][0];
      const twoRank = groups[2].length > 0 ? groups[2][0] : 
                      (groups[3].length > 1 ? groups[3][1] : null);
      
      if (twoRank) {
        const hand = cards.filter(c => c.rank === threeRank).concat(
          cards.filter(c => c.rank === twoRank).slice(0, 2)
        );
        return {
          rank: HandEvaluator.HAND_RANKS.FULL_HOUSE,
          name: 'Full House',
          cards: hand,
          kickers: []
        };
      }
    }

    // Three of a kind
    if (groups[3].length > 0) {
      const rank = groups[3][0];
      const kickers = cards.filter(c => c.rank !== rank)
        .sort((a, b) => b.rank - a.rank).slice(0, 2);
      const hand = cards.filter(c => c.rank === rank).concat(kickers);
      return {
        rank: HandEvaluator.HAND_RANKS.THREE_OF_A_KIND,
        name: 'Three of a Kind',
        cards: hand,
        kickers: kickers
      };
    }

    // Two pair
    if (groups[2].length >= 2) {
      const pair1 = groups[2][0];
      const pair2 = groups[2][1];
      const kicker = cards.filter(c => c.rank !== pair1 && c.rank !== pair2)
        .sort((a, b) => b.rank - a.rank)[0];
      const hand = cards.filter(c => c.rank === pair1)
        .concat(cards.filter(c => c.rank === pair2))
        .concat([kicker]);
      return {
        rank: HandEvaluator.HAND_RANKS.TWO_PAIR,
        name: 'Two Pair',
        cards: hand.slice(0, 5),
        kickers: [kicker]
      };
    }

    // Pair
    if (groups[2].length > 0) {
      const rank = groups[2][0];
      const kickers = cards.filter(c => c.rank !== rank)
        .sort((a, b) => b.rank - a.rank).slice(0, 3);
      const hand = cards.filter(c => c.rank === rank).concat(kickers);
      return {
        rank: HandEvaluator.HAND_RANKS.PAIR,
        name: 'Pair',
        cards: hand,
        kickers: kickers
      };
    }

    return {
      rank: 0,
      name: 'High Card',
      cards: [],
      kickers: []
    };
  }

  static compare(hand1, hand2) {
    // Returns: 1 if hand1 wins, -1 if hand2 wins, 0 if tie
    if (hand1.rank !== hand2.rank) {
      return hand1.rank > hand2.rank ? 1 : -1;
    }

    // Same hand rank, compare by card values
    for (let i = 0; i < 5; i++) {
      if (hand1.cards[i].rank !== hand2.cards[i].rank) {
        return hand1.cards[i].rank > hand2.cards[i].rank ? 1 : -1;
      }
    }

    return 0;
  }
}

module.exports = HandEvaluator;
