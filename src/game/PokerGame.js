const Deck = require('./Deck');
const Player = require('./Player');
const PokerSolverEngine = require('./PokerSolverEngine');
const BlindSchedule = require('./BlindSchedule');

class PokerGame {
  constructor(config) {
    this.config = {
      gameMode: config.gameMode, // 'cash' or 'tournament'
      startingStack: config.startingStack,
      numPlayers: config.numPlayers,
      levelUpInterval: config.levelUpInterval, // in minutes
      startingLevel: config.startingLevel || 0, // ERROR FIX: Add default value
      players: config.players || [], // ERROR FIX: Add default empty array
      ...config
    };

    this.players = [];
    this.deck = new Deck();
    this.blindSchedule = new BlindSchedule(this.config.startingLevel);
    this.communityCards = [];
    this.pot = 0;
    this.sidePots = [];
    this.currentStreet = 'preflop'; // preflop, flop, turn, river
    this.dealerButton = 0;
    this.currentToAct = 0;
    this.handNumber = 0;
    this.gameOver = false;
    this.winners = [];
    this.history = [];
    this.levelUpTime = this.config.levelUpInterval * 60 * 1000; // Convert to ms
    this.lastLevelUpTime = Date.now();
    this.lastRaiseOrBetIndex = -1; // Track who made the last raise/bet
    this.bettingRoundActive = false; // Track if betting round is in progress
    this.playersWhoActed = new Set(); // Track which players have had a chance to act this round

    this.initializePlayers();
  }

  initializePlayers() {
    const playerConfigs = this.config.players;
    
    // ERROR FIX: Check if playerConfigs exists and has length
    if (!playerConfigs || playerConfigs.length === 0) {
      console.warn('No players configured');
      return;
    }
    
    for (let i = 0; i < playerConfigs.length; i++) {
      const config = playerConfigs[i];
      const player = new Player(i, config.name, this.config.startingStack, config.playerType);
      player.position = i;
      this.players.push(player);
    }
  }
  
  replaceBustedBots() {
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
    
    const replacedBots = [];
    
    this.players.forEach((player, index) => {
      // Only replace busted bots (not human players)
      if (player.stack <= 0 && player.playerType !== 'human') {
        // Generate new bot name
        const randomName = botNames[Math.floor(Math.random() * botNames.length)];
        const randomNum = Math.floor(Math.random() * 100);
        const newName = `${randomName}${randomNum > 50 ? randomNum : ''}`;
        
        // Reset the bot with new name and full stack
        player.name = newName;
        player.stack = this.config.startingStack;
        player.isActive = true;
        player.bot = null; // Clear old bot instance
        
        replacedBots.push(player);
      }
    });
    
    return replacedBots;
  }

  startNewHand() {
    this.handNumber++;
    this.updateBlindLevel();
    
    // Replace busted bots with new ones
    this.replaceBustedBots();
    
    // Reset players for new hand
    this.players.forEach(p => {
      if (!p.hasMoney() && this.config.gameMode === 'tournament') {
        p.isActive = false;
      }
    });

    // Check if game is over (tournament mode)
    const activePlayers = this.players.filter(p => p.isActive && p.hasMoney());
    if (activePlayers.length <= 1 && this.config.gameMode === 'tournament') {
      this.gameOver = true;
      this.winners = activePlayers;
      return;
    }

    this.players.forEach(p => p.reset());
    this.deck.reset();
    this.communityCards = [];
    this.pot = 0;
    this.sidePots = [];
    this.currentStreet = 'preflop';
    this.lastRaiseOrBetIndex = -1; // Reset betting tracking for new hand
    this.playersWhoActed = new Set(); // Reset action tracking
    
    // Move dealer button
    this.dealerButton = (this.dealerButton + 1) % this.players.length;
    
    // Deal hole cards
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < this.players.length; j++) {
        this.players[j].cards.push(this.deck.drawCard());
      }
    }

    // Post blinds
    this.postBlinds();
    
    // Initialize betting round tracking
    this.lastRaiseOrBetIndex = (this.dealerButton + 2) % this.players.length; // BB is the last raiser preflop
    this.bettingRoundActive = true;
    
    // First to act is left of big blind
    this.currentToAct = (this.dealerButton + 3) % this.players.length;
  }

  updateBlindLevel() {
    if (this.config.gameMode === 'tournament') {
      const timePassed = Date.now() - this.lastLevelUpTime;
      if (timePassed >= this.levelUpTime) {
        this.blindSchedule.nextLevel();
        this.lastLevelUpTime = Date.now();
      }
    }
  }

  postBlinds() {
    const level = this.blindSchedule.getCurrentLevel();
    const smallBlindPos = (this.dealerButton + 1) % this.players.length;
    const bigBlindPos = (this.dealerButton + 2) % this.players.length;

    const sbPlayer = this.players[smallBlindPos];
    const bbPlayer = this.players[bigBlindPos];

    sbPlayer.placeBet(level.small);
    bbPlayer.placeBet(level.big);

    this.pot = level.small + level.big;
  }

  playerAction(playerIndex, action, amount = 0) {
    const player = this.players[playerIndex];
    
    // If player has no chips left and no current bet, they're done with this betting round
    if (player.stack === 0 && player.bet === 0) {
      this.moveToNextPlayer();
      return;
    }
    
    // Track that this player has acted this round
    // (ONE ROUND OF BETTING: each player acts once per street unless there are raises)
    this.playersWhoActed.add(playerIndex);
    
    if (action === 'fold') {
      player.fold();
    } else if (action === 'check') {
      // No chips added
    } else if (action === 'call') {
      const maxBet = Math.max(...this.players.map(p => p.bet));
      const callAmount = Math.min(maxBet - player.bet, player.stack);
      const actualBet = player.placeBet(callAmount);
      this.pot += actualBet;
    } else if (action === 'bet' || action === 'raise') {
      const actualBet = player.placeBet(amount);
      this.pot += actualBet;
      // Update last raiser/bettor for this round
      // This resets the "one round" concept - everyone needs to act again
      this.lastRaiseOrBetIndex = playerIndex;
    } else if (action === 'allin') {
      const actualBet = player.placeBet(player.stack);
      this.pot += actualBet;
      // Update last raiser/bettor for this round if they went all-in with a raise
      if (this.players[playerIndex].allIn && actualBet > 0) {
        this.lastRaiseOrBetIndex = playerIndex;
      }
    }

    this.moveToNextPlayer();
  }

  moveToNextPlayer() {
    // Check if all players except one have folded
    const playersNotFolded = this.players.filter(p => !p.folded);
    if (playersNotFolded.length <= 1) {
      // Skip to winner determination if only one player remains
      this.determineWinner();
      return;
    }
    
    const activePlayers = this.players.filter(p => p.canAct());
    
    // If only one player left who can act, end the hand
    if (activePlayers.length <= 1) {
      this.nextStreet();
      return;
    }

    // Move to next player who can act
    let startingIndex = this.currentToAct;
    do {
      this.currentToAct = (this.currentToAct + 1) % this.players.length;
      // Safety check: if we've cycled through all players, end the round
      if (this.currentToAct === startingIndex) {
        this.nextStreet();
        return;
      }
    } while (!this.players[this.currentToAct].canAct());

    // Check if betting round is complete
    if (this.isBettingRoundComplete()) {
      this.nextStreet();
      return;
    }
  }

  isBettingRoundComplete() {
    // ONE ROUND OF BETTING PER STREET:
    // A betting round is complete when all active (non-folded, non-all-in) players have:
    // 1. Had a chance to act (tracked in playersWhoActed)
    // 2. Matched the highest bet amount
    // 3. No one can raise (all have acted and bet is matched)
    
    // If no one has bet or raised yet, round can't be complete
    if (this.lastRaiseOrBetIndex === -1) {
      return false;
    }

    // Get the highest bet amount
    const maxBet = Math.max(...this.players.map(p => p.bet));
    const activePlayers = this.players.filter(p => p.canAct());

    // If no players can act (all folded, all-in, or out of chips), round is complete
    if (activePlayers.length === 0) {
      return true;
    }

    // Check if all active players have matched the highest bet
    // (or have no chips left to match it with)
    const allMatched = activePlayers.every(p => {
      return p.bet === maxBet || p.stack === 0;
    });

    if (!allMatched) {
      return false; // Someone hasn't matched the bet yet
    }

    // Check if all active players have had a chance to act
    // This ensures everyone gets ONE turn to respond to the current bet
    const allPlayersHaveActed = activePlayers.every(p => {
      const playerIndex = this.players.indexOf(p);
      return this.playersWhoActed.has(playerIndex);
    });

    return allPlayersHaveActed;
  }

  nextStreet() {
    // RESET BETTING FOR NEW STREET (ONE ROUND PER STREET)
    // Reset all street bets to 0 (but only for players who are still in the hand)
    // All-in players keep their bets as they can't act further
    this.players.forEach(p => {
      if (!p.folded && !p.allIn) {
        p.bet = 0;
      }
    });

    if (this.currentStreet === 'preflop') {
      this.currentStreet = 'flop';
      this.communityCards.push(...this.deck.drawCards(3));
    } else if (this.currentStreet === 'flop') {
      this.currentStreet = 'turn';
      this.communityCards.push(this.deck.drawCard());
    } else if (this.currentStreet === 'turn') {
      this.currentStreet = 'river';
      this.communityCards.push(this.deck.drawCard());
    } else if (this.currentStreet === 'river') {
      this.determineWinner();
      return;
    }

    // Reset betting round tracking for new street
    // This allows each player to act once per street again
    this.lastRaiseOrBetIndex = -1;
    this.playersWhoActed = new Set(); // Clear who has acted - reset for new street
    this.bettingRoundActive = true;

    // Set first to act (after dealer button)
    this.currentToAct = (this.dealerButton + 1) % this.players.length;
    let startingIndex = this.currentToAct;
    while (!this.players[this.currentToAct].canAct()) {
      this.currentToAct = (this.currentToAct + 1) % this.players.length;
      // Safety check: if no one can act, go to showdown
      if (this.currentToAct === startingIndex) {
        this.determineWinner();
        return;
      }
    }
  }

  determineWinner() {
    // Ensure we have exactly 5 community cards (pad with remaining deck cards if needed)
    while (this.communityCards.length < 5) {
      this.communityCards.push(this.deck.drawCard());
    }

    const activePlayers = this.players.filter(p => !p.folded);

    if (activePlayers.length === 1) {
      // Everyone folded except one
      activePlayers[0].stack += this.pot;
      this.winners = activePlayers;
      this.winningHandName = 'Opponents Folded'; // Track winning hand type
    } else {
      // Evaluate hands using PokerSolverEngine
      const hands = activePlayers.map(p => {
        const allCards = [...p.cards, ...this.communityCards];
        return {
          player: p,
          cards: allCards,
          hand: PokerSolverEngine.evaluate(allCards)
        };
      });

      // Sort by hand strength (best first) using pokersolver comparison
      hands.sort((a, b) => {
        const comparison = PokerSolverEngine.compare(a.cards, b.cards);
        return comparison * -1; // Reverse for descending order
      });
      
      // Find all hands that tie with the best hand
      const bestHand = hands[0];
      const winners = [bestHand];
      
      for (let i = 1; i < hands.length; i++) {
        const comparison = PokerSolverEngine.compare(bestHand.cards, hands[i].cards);
        if (comparison === 0) {
          // Tie with best hand
          winners.push(hands[i]);
        } else {
          // No longer tied with best hand, stop checking
          break;
        }
      }
      
      // Split pot among winners
      const winningPlayers = winners.map(h => h.player);
      const winnings = Math.floor(this.pot / winningPlayers.length);
      winningPlayers.forEach(p => {
        p.stack += winnings;
      });
      
      this.winners = winningPlayers;
      this.winningHandName = bestHand.hand.name; // Track winning hand type (e.g., "Straight", "Full House")
    }

    this.currentStreet = 'showdown';
  }


  getCurrentPlayer() {
    return this.players[this.currentToAct];
  }

  getGameState() {
    const nextLevelIndex = Math.min(this.blindSchedule.currentLevelIndex + 1, this.blindSchedule.levels.length - 1);
    const nextBlinds = this.blindSchedule.getLevel(nextLevelIndex);
    
    return {
      handNumber: this.handNumber,
      currentStreet: this.currentStreet,
      pot: this.pot,
      communityCards: this.communityCards.map(c => c.toString ? c.toString() : `${c.rank}${c.suit}`),
      players: this.players.map(p => ({
        id: p.id,
        name: p.name,
        stack: p.stack,
        bet: p.bet,
        totalBet: p.totalBet,
        folded: p.folded,
        allIn: p.allIn,
        cardsCount: p.cards.length,
        cards: p.cards.map(c => c.toString ? c.toString() : `${c.rank}${c.suit}`),
        playerType: p.playerType
      })),
      currentToAct: this.currentToAct,
      dealerButton: this.dealerButton,
      blinds: this.blindSchedule.getCurrentLevel(),
      nextBlinds: nextBlinds,
      gameOver: this.gameOver,
      winners: this.winners.map(p => p.id),
      winningHandName: this.winningHandName || '', // Include winning hand name (e.g., "Straight", "Full House")
      gameMode: this.config.gameMode
    };
  }
}

module.exports = PokerGame;
