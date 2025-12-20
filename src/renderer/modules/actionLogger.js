// Manages action logging and hand history display

export class ActionLogger {
  constructor() {
    this.handActions = [];
    this.recentActionTimeout = null;
  }

  logAction(playerName, action, amount = null) {
    let actionStr = `${playerName}: `;
    
    switch(action) {
      case 'fold':
        actionStr += 'Folds';
        break;
      case 'check':
        actionStr += 'Checks';
        break;
      case 'call':
        actionStr += 'Calls';
        if (amount) actionStr += ` $${amount}`;
        break;
      case 'raise':
        actionStr += `Raises to $${amount}`;
        break;
      case 'bet':
        actionStr += `Bets $${amount}`;
        break;
      case 'allin':
        actionStr += `Goes All-In`;
        if (amount) actionStr += ` ($${amount})`;
        break;
      default:
        actionStr += action;
    }
    
    this.handActions.push(actionStr);
    this.showRecentAction(actionStr);
  }

  showRecentAction(actionText) {
    const displayEl = document.getElementById('recentActionDisplay');
    if (!displayEl) return;
    
    displayEl.textContent = actionText;
    displayEl.classList.add('visible');
    
    if (this.recentActionTimeout) {
      clearTimeout(this.recentActionTimeout);
    }
    
    this.recentActionTimeout = setTimeout(() => {
      displayEl.classList.remove('visible');
    }, 3000);
  }

  getHandActions() {
    return [...this.handActions];
  }

  resetHandActions() {
    this.handActions = [];
  }

  renderHandHistory(historyContent, gameState) {
    if (!historyContent) return;
    
    historyContent.innerHTML = '';
    
    const summaryDiv = document.createElement('div');
    summaryDiv.className = 'history-summary';
    
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'history-details';
    
    // Show most recent action in summary
    if (this.handActions.length > 0) {
      const reversedActions = [...this.handActions].reverse();
      const recentActionP = document.createElement('p');
      recentActionP.style.cssText = 'font-size: 0.85em; margin: 0 0 8px 0; color: #f39c12;';
      recentActionP.textContent = `Last: ${reversedActions[0]}`;
      summaryDiv.appendChild(recentActionP);
      
      // All actions in details
      const actionsTitle = document.createElement('h4');
      actionsTitle.style.cssText = 'color: #f39c12; margin: 0 0 6px 0; font-size: 0.9em;';
      actionsTitle.textContent = 'All Actions:';
      detailsDiv.appendChild(actionsTitle);
      
      reversedActions.forEach(action => {
        const actionP = document.createElement('p');
        actionP.style.cssText = 'font-size: 0.8em; margin: 2px 0;';
        actionP.textContent = action;
        detailsDiv.appendChild(actionP);
      });
      
      const hr = document.createElement('hr');
      hr.style.cssText = 'margin: 8px 0; border: none; border-top: 1px solid #34495e;';
      detailsDiv.appendChild(hr);
    }
    
    // Count non-folded players
    const activePlayers = gameState.players.filter(p => !p.folded);
    const showAllHands = activePlayers.length > 1;
    
    // Only show winner/showdown information if we're actually at showdown
    if (gameState.currentStreet === 'showdown') {
      // Show winner(s) information
      if (gameState.winners && gameState.winners.length > 0) {
        const winnersTitle = document.createElement('h4');
        winnersTitle.style.cssText = 'color: #2ecc71; margin: 8px 0 6px 0; font-size: 0.9em;';
        winnersTitle.textContent = 'Winner:';
        detailsDiv.appendChild(winnersTitle);
        
        gameState.winners.forEach(winnerId => {
          const winner = gameState.players.find(p => p.id === winnerId);
          if (winner) {
            const winnerP = document.createElement('p');
            winnerP.style.cssText = 'font-size: 0.85em; margin: 2px 0; color: #2ecc71; font-weight: bold;';
            winnerP.textContent = `${winner.name} wins!`;
            detailsDiv.appendChild(winnerP);
          }
        });
      }
      
      // Show winning hand name in details
      if (gameState.winningHandName) {
        const winHandTitle = document.createElement('h4');
        winHandTitle.style.cssText = 'color: #2ecc71; margin: 8px 0 6px 0; font-size: 0.9em;';
        winHandTitle.textContent = 'Winning Hand:';
        detailsDiv.appendChild(winHandTitle);
        
        const winHandText = document.createElement('p');
        winHandText.style.cssText = 'font-size: 0.85em; margin: 0 0 8px 0; color: #2ecc71;';
        winHandText.textContent = gameState.winningHandName;
        detailsDiv.appendChild(winHandText);
      }
      
      // Show all active players' hands if multiple reached showdown
      if (showAllHands) {
        const handsTitle = document.createElement('h4');
        handsTitle.style.cssText = 'color: #3498db; margin: 8px 0 6px 0; font-size: 0.9em;';
        handsTitle.textContent = 'Showdown:';
        detailsDiv.appendChild(handsTitle);
        
        activePlayers.forEach(player => {
          const handP = document.createElement('p');
          handP.style.cssText = 'font-size: 0.8em; margin: 2px 0;';
          const cardsStr = player.cards ? player.cards.map(c => c.toString()).join(' ') : '';
          handP.textContent = `${player.name}: ${cardsStr}`;
          detailsDiv.appendChild(handP);
        });
      } else if (activePlayers.length === 1) {
        // Single player won (others folded)
        const winnerP = document.createElement('p');
        winnerP.style.cssText = 'font-size: 0.85em; margin: 8px 0; color: #2ecc71;';
        winnerP.textContent = `${activePlayers[0].name} wins (others folded)`;
        detailsDiv.appendChild(winnerP);
      }
    }

    historyContent.appendChild(summaryDiv);
    historyContent.appendChild(detailsDiv);
  }
}
