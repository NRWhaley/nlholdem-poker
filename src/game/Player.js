class Player {
  constructor(id, name, stack, playerType = 'human') {
    this.id = id;
    this.name = name;
    this.stack = stack; // Total chips
    this.bet = 0; // Current bet this street
    this.totalBet = 0; // Total bet this hand
    this.folded = false;
    this.allIn = false;
    this.cards = []; // 2 hole cards
    this.position = 0; // Position number (0=dealer, 1=small blind, 2=big blind)
    this.playerType = playerType; // 'human', 'basic_bot', 'ml_bot'
    this.isActive = true; // Still in the game (tournament)
  }

  reset() {
    this.bet = 0;
    this.totalBet = 0;
    this.folded = false;
    this.allIn = false;
    this.cards = [];
  }

  placeBet(amount) {
    const actualBet = Math.min(amount, this.stack);
    this.stack -= actualBet;
    this.bet += actualBet;
    this.totalBet += actualBet;

    if (this.stack === 0) {
      this.allIn = true;
    }

    return actualBet;
  }

  fold() {
    this.folded = true;
  }

  canAct() {
    return !this.folded && !this.allIn && this.stack > 0;
  }

  hasMoney() {
    return this.stack > 0;
  }
}

module.exports = Player;
