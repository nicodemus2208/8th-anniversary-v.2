let appData = null;
const container = document.getElementById('stack-container');

// State Trackers
let activeCard = null;
let startX = 0, startY = 0;
let currentX = 0, currentY = 0;
let currentTriviaIndex = 0;

// Initialize Async Application Fetch Loop
document.addEventListener('DOMContentLoaded', () => {
    fetch('data.json')
        .then(response => response.json())
        .then(data => {
            appData = data;
            renderWebsiteUI();
            initTriviaGame();
        })
        .catch(err => console.error("Error running local asset delivery workflow: ", err));
});

// Structural Assembly Engine
function renderWebsiteUI() {
    if (!appData) return;

    document.getElementById('hero-title').innerText = appData.hero.title;
    document.getElementById('hero-subtitle').innerText = appData.hero.subtitle;

    // Render Draggable Cards
    container.innerHTML = '';
    [...appData.cards].reverse().forEach((cardData) => {
        const item = document.createElement('div');
        item.className = 'stack-item';
        item.innerHTML = `
            <img src="${cardData.img}" alt="Memory Card">
            <div class="caption">${cardData.caption}</div>
        `;
        item.addEventListener('pointerdown', onPointerDown);
        container.appendChild(item);
    });
    updateStackRotations();

    // Render Wishes
    const wishesList = document.getElementById('wishes-list');
    wishesList.innerHTML = '';
    appData.wishes.forEach(wishText => {
        const li = document.createElement('li');
        li.innerText = wishText;
        wishesList.appendChild(li);
    });

    // Render Memories
    const memoriesBox = document.getElementById('memories-container');
    memoriesBox.innerHTML = '';
    appData.memories.forEach(mem => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.innerHTML = `
            <h3 class="memory-date">${mem.date}</h3>
            <p class="memory-description">${mem.text}</p>
        `;
        memoriesBox.appendChild(card);
    });
}

// Global Tab Panel View Controller Switch
function switchView(viewId) {
    document.querySelectorAll('.app-view').forEach(view => {
        view.classList.remove('active-view');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(viewId).classList.add('active-view');
    event.currentTarget.classList.add('active');
}

// Dynamic Trivia Module Components
function initTriviaGame() {
    currentTriviaIndex = 0;
    showTriviaQuestion();
}

function showTriviaQuestion() {
    if (!appData || !appData.trivia) return;
    
    const qData = appData.trivia[currentTriviaIndex];
    document.getElementById('trivia-question').innerText = qData.question;
    document.getElementById('trivia-feedback').classList.add('hidden');
    document.getElementById('trivia-next-btn').classList.add('hidden');
    
    const optionsContainer = document.getElementById('trivia-options');
    optionsContainer.innerHTML = '';
    
    qData.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'trivia-opt-btn';
        btn.innerText = opt;
        btn.onclick = () => checkAnswer(idx);
        optionsContainer.appendChild(btn);
    });
}

function checkAnswer(selectedIdx) {
    const qData = appData.trivia[currentTriviaIndex];
    const feedback = document.getElementById('trivia-feedback');
    const options = document.querySelectorAll('.trivia-opt-btn');
    
    // Disable all options post-click
    options.forEach(btn => btn.disabled = true);
    
    if (selectedIdx === qData.correct) {
        options[selectedIdx].style.backgroundColor = '#4caf50';
        options[selectedIdx].style.color = '#fff';
        feedback.innerHTML = `🎉 **Correct!** <br><small>${qData.fact}</small>`;
    } else {
        options[selectedIdx].style.backgroundColor = '#f44336';
        options[selectedIdx].style.color = '#fff';
        options[qData.correct].style.backgroundColor = '#4caf50';
        options[qData.correct].style.color = '#fff';
        feedback.innerHTML = `😢 **Oops!** <br><small>${qData.fact}</small>`;
    }
    
    feedback.classList.remove('hidden');
    document.getElementById('trivia-next-btn').classList.remove('hidden');
}

function nextQuestion() {
    currentTriviaIndex++;
    if (currentTriviaIndex < appData.trivia.length) {
        showTriviaQuestion();
    } else {
        document.getElementById('trivia-box').innerHTML = `
            <h3 style="color: #e91e63;">💝 Game Completed!</h3>
            <p>You know our story beautifully. Here's to us, our history, and our future adventures!</p>
            <button class="action-btn" onclick="location.reload()">Play Again 🔄</button>
        `;
    }
}

// Draggable Stack Logic
function onPointerDown(e) {
    if (e.currentTarget !== container.lastElementChild) return;
    activeCard = e.currentTarget;
    activeCard.style.transition = 'none';
    startX = e.clientX; startY = e.clientY;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
}

function onPointerMove(e) {
    if (!activeCard) return;
    currentX = e.clientX - startX;
    currentY = e.clientY - startY;
    let rotate = currentX * 0.08; 
    activeCard.style.transform = `translate(${currentX}px, ${currentY}px) rotate(${rotate}deg)`;
}

function onPointerUp(e) {
    if (!activeCard) return;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    
    if (Math.abs(currentX) > 100 || Math.abs(currentY) > 100) {
        let flyX = currentX > 0 ? 400 : -400;
        let flyY = currentY > 0 ? 400 : -400;
        activeCard.style.transition = 'transform 0.4s ease-out';
        activeCard.style.transform = `translate(${flyX}px, ${flyY}px) rotate(${currentX * 0.1}deg)`;
        
        const cardToMove = activeCard;
        setTimeout(() => {
            cardToMove.style.transition = 'none';
            cardToMove.style.transform = '';
            container.insertBefore(cardToMove, container.firstElementChild);
            setTimeout(() => updateStackRotations(), 20);
        }, 400);
    } else {
        activeCard.style.transition = 'transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.2)';
        activeCard.style.transform = '';
        setTimeout(() => updateStackRotations(), 300);
    }
    activeCard = null; currentX = 0; currentY = 0;
}

function updateStackRotations() {
    const currentCards = Array.from(container.getElementsByClassName('stack-item'));
    const rotations = [-3, 4, -5, 2];
    currentCards.forEach((card, index) => {
        card.style.transition = 'transform 0.5s ease';
        let rotIdx = index % rotations.length;
        let depth = (currentCards.length - 1 - index) * -10;
        card.style.transform = `rotate(${rotations[rotIdx]}deg) translateZ(${depth}px)`;
    });
}