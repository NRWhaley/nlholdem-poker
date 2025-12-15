const Card = require('./Card');

class Deck {
  constructor() {
    this.cards = [];
    this.reset();
  }

  reset() {
    this.cards = [];
    for (let rank = 2; rank <= 14; rank++) {
      for (let suit = 0; suit < 4; suit++) {
        this.cards.push(new Card(rank, suit));
      }
    }
    this.shuffle();
  }

  shuffle() {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  drawCard() {
    if (this.cards.length === 0) {
      throw new Error('Deck is empty');
    }
    return this.cards.pop();
  }

  drawCards(count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      drawn.push(this.drawCard());
    }
    return drawn;
  }
}

module.exports = Deck;
