const API_BASE = 'http://localhost:5000/api';
let gameData = {
    suspects: [],
    locations: [],
    progress: {}
};

// Initialize the game
async function initGame() {
    try {
        const introResponse = await fetch(`${API_BASE}/game-intro`);
        const intro = await introResponse.json();

        document.getElementById('gameTitle').textContent = intro.title;
        document.getElementById('gameDescription').textContent = intro.description;

        const victimInfo = document.getElementById('victimInfo');
        victimInfo.innerHTML = `
            <h3>Victim: ${intro.victim.name}</h3>
            <p><strong>Role:</strong> ${intro.victim.role}</p>
            <p><strong>Cause of Death:</strong> ${intro.victim.cause_of_death}</p>
            <p><strong>Location:</strong> ${intro.victim.location}</p>
            <p><strong>Time of Death:</strong> ${intro.victim.time_of_death}</p>
            <p><strong>Last Seen:</strong> ${intro.victim.last_seen}</p>
        `;

        const [suspectsResponse, locationsResponse] = await Promise.all([
            fetch(`${API_BASE}/suspects`),
            fetch(`${API_BASE}/locations`)
        ]);

        gameData.suspects = await suspectsResponse.json();
        gameData.locations = await locationsResponse.json();

        document.getElementById('loadingSection').style.display = 'none';
        document.getElementById('introSection').style.display = 'block';
    } catch (error) {
        console.error('Error initializing game:', error);
        document.getElementById('loadingSection').innerHTML = '<p>Error loading game. Please make sure the server is running.</p>';
    }
}

function startGame() {
    document.getElementById('introSection').style.display = 'none';
    document.getElementById('gameContent').style.display = 'block';

    renderSuspects();
    renderLocations();
    renderAccusationButtons();
    updateProgress();
}

function renderSuspects() {
    const grid = document.getElementById('suspectsGrid');
    grid.innerHTML = '';

    gameData.suspects.forEach(suspect => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>${suspect.name}</h3>
            <p><strong>Role:</strong> ${suspect.role}</p>
            <p><strong>Personality:</strong> ${suspect.personality}</p>
            <button class="button" onclick="interviewSuspect(${suspect.id})">Interview</button>
        `;
        grid.appendChild(card);
    });
}

function renderLocations() {
    const grid = document.getElementById('locationsGrid');
    grid.innerHTML = '';

    gameData.locations.forEach(location => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <h3>${location.name}</h3>
            <p>${location.description}</p>
            <button class="button" onclick="searchLocation(${location.id})">Search</button>
        `;
        grid.appendChild(card);
    });
}

function renderAccusationButtons() {
    const container = document.getElementById('accusationButtons');
    container.innerHTML = '';

    gameData.suspects.forEach(suspect => {
        const button = document.createElement('button');
        button.className = 'button';
        button.textContent = `Accuse ${suspect.name}`;
        button.onclick = () => makeAccusation(suspect.id);
        container.appendChild(button);
    });
}

async function interviewSuspect(suspectId) {
    try {
        const response = await fetch(`${API_BASE}/interview/${suspectId}`, { method: 'POST' });
        const result = await response.json();

        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = `
            <h3>Interview with ${result.suspect.name}</h3>
            <p><strong>Role:</strong> ${result.suspect.role}</p>
            <p><strong>Alibi:</strong> ${result.suspect.alibi}</p>
            <p><strong>Response:</strong> "${result.response}"</p>
            <div class="evidence-list">
                <h4>Evidence:</h4>
                ${result.suspect.evidence.map(e => `<div class="evidence-item">• ${e}</div>`).join('')}
            </div>
            <p><strong>Possible Motive:</strong> ${result.suspect.motive}</p>
        `;

        document.getElementById('modal').style.display = 'block';
        updateProgress();
    } catch (error) {
        console.error('Error interviewing suspect:', error);
    }
}

async function searchLocation(locationId) {
    try {
        const response = await fetch(`${API_BASE}/search/${locationId}`, { method: 'POST' });
        const result = await response.json();

        const modalContent = document.getElementById('modalContent');
        modalContent.innerHTML = `
            <h3>Search Results: ${result.location.name}</h3>
            <p>${result.location.description}</p>
            <div class="evidence-list">
                <h4>Evidence Found:</h4>
                ${result.evidence_found.map(e => `<div class="evidence-item">• ${e}</div>`).join('')}
            </div>
            <p><strong>Accessible by:</strong> ${result.location.accessible_by
            .map(id => gameData.suspects.find(s => s.id === id)?.name || 'Unknown')
            .join(', ')}</p>
        `;

        document.getElementById('modal').style.display = 'block';
        updateProgress();
    } catch (error) {
        console.error('Error searching location:', error);
    }
}

async function makeAccusation(suspectId) {
    try {
        const response = await fetch(`${API_BASE}/accuse/${suspectId}`, { method: 'POST' });
        const result = await response.json();

        const modalContent = document.getElementById('modalContent');
        if (result.correct) {
            modalContent.innerHTML = `
                <h3>🎉 Case Solved!</h3>
                <p>${result.message}</p>
                <p><strong>Attempts:</strong> ${result.attempts}</p>
                <div class="evidence-list">
                    <h4>Solution:</h4>
                    <div class="evidence-item">Murderer: ${result.solution.murderer.name}</div>
                    <div class="evidence-item">Weapon: ${result.solution.weapon.name}</div>
                    <div class="evidence-item">Motive: ${result.solution.motive}</div>
                    <div class="evidence-item">Method: ${result.solution.method}</div>
                </div>
            `;
        } else {
            modalContent.innerHTML = `
                <h3>❌ Incorrect Accusation</h3>
                <p>${result.message}</p>
                <p><strong>Attempts:</strong> ${result.attempts}</p>
                <p><strong>Hint:</strong> ${result.hint}</p>
            `;
        }

        document.getElementById('modal').style.display = 'block';
        updateProgress();
    } catch (error) {
        console.error('Error making accusation:', error);
    }
}

async function updateProgress() {
    try {
        const response = await fetch(`${API_BASE}/progress`);
        const progress = await response.json();

        document.getElementById('interviewedCount').textContent = `${progress.interviewed_suspects.length}/4`;
        document.getElementById('searchedCount').textContent = `${progress.searched_locations.length}/4`;
        document.getElementById('evidenceCount').textContent = progress.discovered_evidence.length;
        document.getElementById('accusationCount').textContent = progress.accusations_made;
    } catch (error) {
        console.error('Error updating progress:', error);
    }
}

async function resetGame() {
    try {
        await fetch(`${API_BASE}/reset`, { method: 'POST' });
        location.reload();
    } catch (error) {
        console.error('Error resetting game:', error);
    }
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

window.onload = initGame;
