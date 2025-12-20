// Manages player positioning and rendering on the poker table

import { formatPlayerType } from '../utils/formatters.js';

export class PlayerRenderer {
  constructor(cardRenderer) {
    this.cardRenderer = cardRenderer;
  }

  renderPlayers(players, localPlayerIndex, gameState) {
    const playerInfoContainer = document.getElementById('playerInfoContainer');
    const playerCardsContainer = document.getElementById('playerCardsContainer');
    const pokerTable = document.querySelector('.poker-table');
    
    if (!playerInfoContainer || !playerCardsContainer || !pokerTable) {
      console.error('Player rendering containers not found');
      return;
    }

    playerInfoContainer.innerHTML = '';
    playerCardsContainer.innerHTML = '';

    // Get table dimensions
    const rect = pokerTable.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;

    // Ellipse radii for player positioning
    const radiusX = (width / 2) * 0.75;
    const radiusY = (height / 2) * 0.70;

    const n = players.length;

    players.forEach((player, i) => {
      // Calculate position on ellipse
      const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + radiusX * Math.cos(angle);
      const y = centerY + radiusY * Math.sin(angle);

      // Create player info div
      const playerDiv = document.createElement('div');
      playerDiv.className = 'player-info';
      playerDiv.style.position = 'absolute';
      playerDiv.style.left = `${x}px`;
      playerDiv.style.top = `${y}px`;
      playerDiv.style.transform = 'translate(-50%, -50%)';

      // Highlight current player and local player
      if (i === gameState.currentToAct && gameState.currentStreet !== 'showdown') {
        playerDiv.classList.add('current-player');
      }
      if (i === localPlayerIndex) {
        playerDiv.classList.add('local-player');
      }
      if (player.folded) {
        playerDiv.classList.add('folded');
      }

      // Player name with position indicators
      const nameSpan = document.createElement('div');
      nameSpan.className = 'player-name';
      
      // Calculate positions
      const dealerIndex = gameState.dealerButton;
      const smallBlindIndex = (dealerIndex + 1) % n;
      const bigBlindIndex = (dealerIndex + 2) % n;
      
      // Add position badges
      if (i === dealerIndex) {
        const dealerBadge = document.createElement('span');
        dealerBadge.className = 'position-badge dealer-badge';
        dealerBadge.textContent = 'D';
        dealerBadge.title = 'Dealer';
        nameSpan.appendChild(dealerBadge);
      }
      
      if (i === smallBlindIndex && n > 2) {
        const sbBadge = document.createElement('span');
        sbBadge.className = 'position-badge sb-badge';
        sbBadge.textContent = 'SB';
        sbBadge.title = 'Small Blind';
        nameSpan.appendChild(sbBadge);
      }
      
      if (i === bigBlindIndex && n > 2) {
        const bbBadge = document.createElement('span');
        bbBadge.className = 'position-badge bb-badge';
        bbBadge.textContent = 'BB';
        bbBadge.title = 'Big Blind';
        nameSpan.appendChild(bbBadge);
      }
      
      // Player name text
      const nameText = document.createElement('span');
      nameText.textContent = player.name;
      nameSpan.appendChild(nameText);
      
      const typeSpan = document.createElement('span');
      typeSpan.className = 'player-type';
      typeSpan.textContent = ` (${formatPlayerType(player.playerType)})`;
      nameSpan.appendChild(typeSpan);
      
      playerDiv.appendChild(nameSpan);

      // Stack display
      const stackDiv = document.createElement('div');
      stackDiv.className = 'player-stack';
      stackDiv.textContent = `$${player.stack}`;
      playerDiv.appendChild(stackDiv);

      // Current bet display
      if (player.bet > 0) {
        const betDiv = document.createElement('div');
        betDiv.className = 'player-bet';
        betDiv.textContent = `Bet: $${player.bet}`;
        playerDiv.appendChild(betDiv);
      }

      // Player cards display
      const showCards = i === localPlayerIndex || 
                       (gameState.currentStreet === 'showdown' && !player.folded);
      
      if (player.cards && player.cards.length > 0) {
        const cardsDiv = document.createElement('div');
        cardsDiv.className = 'player-cards-inline';
        const cardsText = this.cardRenderer.renderPlayerCards(player.cards, showCards);
        cardsDiv.textContent = cardsText;
        playerDiv.appendChild(cardsDiv);
      }

      playerInfoContainer.appendChild(playerDiv);
    });
  }

  calculatePlayerPosition(index, totalPlayers, tableRect) {
    const width = tableRect.width;
    const height = tableRect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radiusX = (width / 2) * 0.75;
    const radiusY = (height / 2) * 0.70;

    const angle = (index / totalPlayers) * 2 * Math.PI - Math.PI / 2;
    const x = centerX + radiusX * Math.cos(angle);
    const y = centerY + radiusY * Math.sin(angle);

    return { x, y, angle };
  }
}
