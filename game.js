// Game State
let gameState = {
    contestant: {
        name: '',
        songTitle: '',
        genre: '',
        vocals: 5,
        stagePresence: 5,
        choreography: 5,
        costume: 5
    },
    budget: 1000,
    popularity: 50,
    currentRound: 0,
    rounds: ['Semi-Final 1', 'Semi-Final 2', 'Grand Final'],
    gameOver: false,
    energy: 100
};

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    initializeCreationScreen();
});

function initializeCreationScreen() {
    const form = document.getElementById('contestant-form');
    const sliders = document.querySelectorAll('.skill-slider');
    
    // Update skill values and points remaining
    sliders.forEach(slider => {
        slider.addEventListener('input', updateSkillPoints);
    });
    
    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const pointsRemaining = calculatePointsRemaining();
        
        if (pointsRemaining !== 0) {
            alert('You must use exactly 20 skill points!');
            return;
        }
        
        createContestant();
    });
    
    updateSkillPoints();
}

function updateSkillPoints() {
    const vocals = parseInt(document.getElementById('vocals').value);
    const stagePresence = parseInt(document.getElementById('stage-presence').value);
    const choreography = parseInt(document.getElementById('choreography').value);
    const costume = parseInt(document.getElementById('costume').value);
    
    document.getElementById('vocals-value').textContent = vocals;
    document.getElementById('stage-presence-value').textContent = stagePresence;
    document.getElementById('choreography-value').textContent = choreography;
    document.getElementById('costume-value').textContent = costume;
    
    const pointsRemaining = calculatePointsRemaining();
    const remainingElement = document.getElementById('points-remaining');
    remainingElement.textContent = pointsRemaining;
    
    if (pointsRemaining === 0) {
        remainingElement.parentElement.classList.add('valid');
        remainingElement.parentElement.classList.remove('invalid');
    } else {
        remainingElement.parentElement.classList.remove('valid');
        remainingElement.parentElement.classList.add('invalid');
    }
}

function calculatePointsRemaining() {
    const vocals = parseInt(document.getElementById('vocals').value);
    const stagePresence = parseInt(document.getElementById('stage-presence').value);
    const choreography = parseInt(document.getElementById('choreography').value);
    const costume = parseInt(document.getElementById('costume').value);
    
    const totalUsed = vocals + stagePresence + choreography + costume;
    return 20 - totalUsed;
}

function createContestant() {
    gameState.contestant.name = document.getElementById('name').value;
    gameState.contestant.songTitle = document.getElementById('song-title').value;
    gameState.contestant.genre = document.getElementById('genre').value;
    gameState.contestant.vocals = parseInt(document.getElementById('vocals').value);
    gameState.contestant.stagePresence = parseInt(document.getElementById('stage-presence').value);
    gameState.contestant.choreography = parseInt(document.getElementById('choreography').value);
    gameState.contestant.costume = parseInt(document.getElementById('costume').value);
    
    // Switch to management screen
    document.getElementById('creation-screen').classList.remove('active');
    document.getElementById('management-screen').classList.add('active');
    
    updateUI();
    addLog(`Welcome ${gameState.contestant.name}! Your journey at Festivali i Këngës begins now!`, 'success');
}

function updateUI() {
    const c = gameState.contestant;
    
    // Update contestant info
    document.getElementById('contestant-name').textContent = c.name;
    document.getElementById('contestant-song').textContent = c.songTitle;
    document.getElementById('contestant-genre').textContent = c.genre.charAt(0).toUpperCase() + c.genre.slice(1);
    
    // Update stats
    updateStatBar('vocals', c.vocals);
    updateStatBar('stage-presence', c.stagePresence);
    updateStatBar('choreography', c.choreography);
    updateStatBar('costume', c.costume);
    
    // Update resources
    document.getElementById('budget').textContent = gameState.budget;
    document.getElementById('popularity').textContent = gameState.popularity;
    
    if (gameState.currentRound === 0) {
        document.getElementById('round').textContent = 'Preparation';
    } else {
        document.getElementById('round').textContent = gameState.rounds[gameState.currentRound - 1];
    }
}

function updateStatBar(stat, value) {
    const maxValue = 10;
    const percentage = (value / maxValue) * 100;
    document.getElementById(`bar-${stat}`).style.width = percentage + '%';
    document.getElementById(`stat-${stat}`).textContent = value;
}

function trainSkill(skill, cost) {
    if (gameState.gameOver) {
        addLog('The competition is over!', 'error');
        return;
    }
    
    if (gameState.budget < cost) {
        addLog('Not enough budget!', 'error');
        return;
    }
    
    if (gameState.energy < 20) {
        addLog('Not enough energy! You need to rest.', 'warning');
        return;
    }
    
    const skillKey = skill.replace('-', '');
    const currentValue = gameState.contestant[skillKey === 'stagepresence' ? 'stagePresence' : skillKey];
    
    if (currentValue >= 10) {
        addLog(`${skill.charAt(0).toUpperCase() + skill.slice(1)} is already at maximum!`, 'warning');
        return;
    }
    
    gameState.budget -= cost;
    gameState.energy -= 20;
    
    if (skillKey === 'stagepresence') {
        gameState.contestant.stagePresence++;
    } else {
        gameState.contestant[skillKey]++;
    }
    
    updateUI();
    addLog(`Improved ${skill}! -${cost}€`, 'success');
}

function doPromotion() {
    if (gameState.gameOver) {
        addLog('The competition is over!', 'error');
        return;
    }
    
    if (gameState.budget < 100) {
        addLog('Not enough budget!', 'error');
        return;
    }
    
    gameState.budget -= 100;
    gameState.popularity = Math.min(100, gameState.popularity + 5);
    
    updateUI();
    addLog('Promotion successful! Popularity increased. -100€', 'success');
}

function rest() {
    if (gameState.gameOver) {
        addLog('The competition is over!', 'error');
        return;
    }
    
    gameState.energy = 100;
    addLog('You rested and restored your energy!', 'info');
}

function startRound() {
    if (gameState.gameOver) {
        addLog('The competition is over!', 'error');
        return;
    }
    
    if (gameState.currentRound >= gameState.rounds.length) {
        addLog('All rounds completed!', 'info');
        return;
    }
    
    gameState.currentRound++;
    const roundName = gameState.rounds[gameState.currentRound - 1];
    
    addLog(`Starting ${roundName}...`, 'info');
    
    // Calculate performance score
    const performanceScore = calculatePerformance();
    
    // Show results
    showResults(roundName, performanceScore);
    
    updateUI();
}

function calculatePerformance() {
    const c = gameState.contestant;
    
    // Base score from skills
    let score = (c.vocals * 3) + (c.stagePresence * 2.5) + (c.choreography * 2) + (c.costume * 1.5);
    
    // Popularity bonus
    score += (gameState.popularity / 100) * 20;
    
    // Genre bonus (some genres are more popular)
    const genreBonus = {
        'pop': 5,
        'ballad': 8,
        'folk': 6,
        'rock': 4,
        'electronic': 3
    };
    score += genreBonus[c.genre] || 0;
    
    // Random factor (luck)
    const luck = Math.random() * 15 - 5; // -5 to +10
    score += luck;
    
    // Round difficulty multiplier
    const difficultyMultiplier = [0.8, 0.9, 1.0][gameState.currentRound - 1];
    score *= difficultyMultiplier;
    
    return {
        total: Math.round(score),
        vocals: c.vocals,
        stagePresence: c.stagePresence,
        choreography: c.choreography,
        costume: c.costume,
        popularity: gameState.popularity,
        luck: Math.round(luck)
    };
}

function showResults(roundName, performanceScore) {
    const resultsDiv = document.getElementById('results');
    const resultsContent = document.getElementById('results-content');
    
    // Generate random competitors
    const competitors = generateCompetitors(5);
    competitors.push({
        name: gameState.contestant.name,
        score: performanceScore.total,
        isPlayer: true
    });
    
    // Sort by score
    competitors.sort((a, b) => b.score - a.score);
    
    // Find player position
    const playerPosition = competitors.findIndex(c => c.isPlayer) + 1;
    
    let html = `<h4>${roundName} Results</h4>`;
    html += `<div class="result-item">
        <strong>Your Performance Breakdown:</strong><br>
        🎤 Vocals: ${performanceScore.vocals}/10<br>
        ✨ Stage Presence: ${performanceScore.stagePresence}/10<br>
        💃 Choreography: ${performanceScore.choreography}/10<br>
        👗 Costume: ${performanceScore.costume}/10<br>
        ⭐ Popularity Bonus: ${performanceScore.popularity}%<br>
        🎲 Luck Factor: ${performanceScore.luck > 0 ? '+' : ''}${performanceScore.luck}<br>
        <strong>Total Score: ${performanceScore.total}</strong>
    </div>`;
    
    html += '<h4>Leaderboard:</h4>';
    competitors.forEach((comp, index) => {
        const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '';
        const highlight = comp.isPlayer ? 'style="background: #fff3cd; font-weight: bold;"' : '';
        html += `<div class="result-item" ${highlight}>
            ${medal} ${index + 1}. ${comp.name} - ${comp.score} points
        </div>`;
    });
    
    // Determine outcome
    let outcome = '';
    let outcomeClass = '';
    
    if (gameState.currentRound === 3) {
        // Grand Final
        if (playerPosition === 1) {
            outcome = '🏆 CONGRATULATIONS! You won Festivali i Këngës! 🏆';
            outcomeClass = 'winner';
            gameState.gameOver = true;
        } else if (playerPosition <= 3) {
            outcome = `🎉 You finished in ${playerPosition}${getOrdinalSuffix(playerPosition)} place! Great performance!`;
            outcomeClass = 'finalist';
            gameState.gameOver = true;
        } else {
            outcome = `You finished in ${playerPosition}${getOrdinalSuffix(playerPosition)} place. Better luck next year!`;
            outcomeClass = 'eliminated';
            gameState.gameOver = true;
        }
    } else {
        // Semi-finals
        if (playerPosition <= 3) {
            outcome = `✅ You qualified for the next round! (Position: ${playerPosition})`;
            outcomeClass = 'finalist';
            gameState.popularity += 10;
            gameState.budget += 300;
        } else {
            outcome = `❌ You were eliminated in ${roundName}. (Position: ${playerPosition})`;
            outcomeClass = 'eliminated';
            gameState.gameOver = true;
        }
    }
    
    html += `<div class="final-result ${outcomeClass}">${outcome}</div>`;
    
    if (!gameState.gameOver && playerPosition <= 3) {
        html += '<p style="margin-top: 15px; text-align: center;">Continue training for the next round!</p>';
    }
    
    resultsContent.innerHTML = html;
    resultsDiv.classList.remove('hidden');
    
    if (gameState.gameOver) {
        addLog('Competition ended. Refresh the page to play again!', 'info');
    }
}

function generateCompetitors(count) {
    const names = [
        'Alban Ramosaj', 'Elvana Gjata', 'Dafina Zeqiri', 'Ronela Hajati',
        'Arilena Ara', 'Anxhela Peristeri', 'Eugent Bushpepa', 'Lindita Halimi',
        'Flaka Krelani', 'Jonida Maliqi', 'Elhaida Dani', 'Hersi Matmuja'
    ];
    
    const competitors = [];
    const usedNames = new Set();
    
    for (let i = 0; i < count; i++) {
        let name;
        do {
            name = names[Math.floor(Math.random() * names.length)];
        } while (usedNames.has(name));
        
        usedNames.add(name);
        
        // Generate random score based on round difficulty
        const baseScore = 40 + Math.random() * 40;
        const roundBonus = gameState.currentRound * 5;
        
        competitors.push({
            name: name,
            score: Math.round(baseScore + roundBonus + (Math.random() * 20 - 10)),
            isPlayer: false
        });
    }
    
    return competitors;
}

function getOrdinalSuffix(num) {
    const j = num % 10;
    const k = num % 100;
    if (j === 1 && k !== 11) return 'st';
    if (j === 2 && k !== 12) return 'nd';
    if (j === 3 && k !== 13) return 'rd';
    return 'th';
}

function addLog(message, type = 'info') {
    const logDiv = document.getElementById('log');
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.textContent = message;
    logDiv.insertBefore(entry, logDiv.firstChild);
    
    // Keep only last 10 entries
    while (logDiv.children.length > 10) {
        logDiv.removeChild(logDiv.lastChild);
    }
}