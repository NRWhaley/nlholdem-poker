// Card ranks: 2-14 (2=2, 3=3, ..., 11=J, 12=Q, 13=K, 14=A)
// Suits: 0=hearts, 1=diamonds, 2=clubs, 3=spades

class Card {
  constructor(rank, suit) {
    this.rank = rank; // 2-14
    this.suit = suit; // 0-3
  }

  static create(notation) {
    // notation: "As", "Kh", "2d", etc.
    const rankMap = {
      '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
      'T': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14
    };
    const suitMap = { 'h': 0, 'd': 1, 'c': 2, 's': 3 };
    
    const rank = rankMap[notation[0]];
    const suit = suitMap[notation[1]];
    return new Card(rank, suit);
  }

  toString() {
    const rankMap = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
                     10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
    const suitMap = { 0: '♥', 1: '♦', 2: '♣', 3: '♠' };
    return rankMap[this.rank] + suitMap[this.suit];
  }

  toNotation() {
    const rankMap = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
                     10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
    const suitMap = { 0: 'h', 1: 'd', 2: 'c', 3: 's' };
    return rankMap[this.rank] + suitMap[this.suit];
  }
}

module.exports = Card;
