// Manages card rendering logic

export class CardRenderer {
  constructor() {
    this.rankMap = { 
      2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 
      8: '8', 9: '9', 10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' 
    };
    this.suitMap = { 
      0: '♥', 1: '♦', 2: '♣', 3: '♠' 
    };
  }

  cardToString(card) {
    if (!card) return '?';
    if (typeof card.toString === 'function') return card.toString();
    
    const rank = this.rankMap[card.rank] || card.rank;
    const suit = this.suitMap[card.suit] || '';
    return `${rank}${suit}`;
  }

  renderCommunityCards(container, cards) {
    if (!container) return;
    
    container.innerHTML = '';
    
    if (!cards || cards.length === 0) {
      return;
    }
    
    cards.forEach(card => {
      const cardEl = document.createElement('div');
      cardEl.className = 'card';
      
      const cardStr = this.cardToString(card);
      cardEl.textContent = cardStr;
      
      // Color the card based on suit
      const suit = card.suit !== undefined ? card.suit : this.getSuitFromString(cardStr);
      if (suit === 0 || suit === 1) { // Hearts or Diamonds
        cardEl.style.color = '#e74c3c';
      } else {
        cardEl.style.color = '#2c3e50';
      }
      
      container.appendChild(cardEl);
    });
  }

  getSuitFromString(cardStr) {
    if (cardStr.includes('♥')) return 0;
    if (cardStr.includes('♦')) return 1;
    if (cardStr.includes('♣')) return 2;
    if (cardStr.includes('♠')) return 3;
    return 3; // Default to spades
  }

  renderPlayerCards(cards, showCards) {
    if (!cards || cards.length === 0) return '';
    
    return cards.map(card => {
      if (showCards) {
        return this.cardToString(card);
      }
      return '🂠'; // Card back
    }).join(' ');
  }

  getCardSuitColor(card) {
    const suit = card.suit;
    if (suit === 0 || suit === 1) { // Hearts or Diamonds
      return '#e74c3c';
    }
    return '#2c3e50'; // Clubs or Spades
  }
}
