const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 500;
canvas.height = 400;

let player = {x: canvas.width/2 - 25, y: canvas.height - 60, width: 50, height: 40};
let obstacles = [];
let score = 0;
let highScore = localStorage.getItem('surfHighScore') || 0;
let gameRunning = false;
let isPaused = false;
let gameSpeed = 3;
let obstacleSpeed = 2;
let spawnRate = 120;
let obstacleType = 'normal';

document.getElementById('highScore').textContent = highScore;

function initPlayer() {
    player = {
        x: canvas.width/2 - 25,
        y: canvas.height - 60,
        width: 50,
        height: 40,
        speed: 5
    };
}

function drawPlayer() {
    // Corps du surfeur
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(player.x + 10, player.y + 10, 30, 30);
    
    // Planche
    ctx.fillStyle = '#fff';
    ctx.fillRect(player.x, player.y + 35, 50, 8);
    
    // Tête
    ctx.fillStyle = '#ffe5d1';
    ctx.beginPath();
    ctx.arc(player.x + 25, player.y + 15, 10, 0, Math.PI * 2);
    ctx.fill();
    
    // Bras
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(player.x + 5, player.y + 15, 10, 3);
    ctx.fillRect(player.x + 35, player.y + 15, 10, 3);
}

function createObstacle() {
    const types = obstacleType === 'easy' ? ['rocher'] : ['rocher', 'balise'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    obstacles.push({
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        type: type
    });
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        if (obstacle.type === 'rocher') {
            ctx.fillStyle = '#666';
            ctx.beginPath();
            ctx.arc(obstacle.x + 20, obstacle.y + 20, 20, 0, Math.PI * 2);
            ctx.fill();
        } else if (obstacle.type === 'balise') {
            ctx.fillStyle = '#ff6b6b';
            ctx.fillRect(obstacle.x, obstacle.y, 40, 40);
            ctx.fillStyle = '#fff';
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('⚠', obstacle.x + 20, obstacle.y + 28);
        }
    });
}

function update() {
    if (!gameRunning || isPaused) return;
    
    obstacles.forEach((obstacle, index) => {
        obstacle.y += obstacleSpeed;
        
        // Supprimer les obstacles hors écran
        if (obstacle.y > canvas.height) {
            obstacles.splice(index, 1);
            score += 10;
            document.getElementById('score').textContent = score;
            
            if (score > highScore) {
                highScore = score;
                localStorage.setItem('surfHighScore', highScore);
                document.getElementById('highScore').textContent = highScore;
            }
        }
        
        // Collision
        if (obstacle.x < player.x + player.width &&
            obstacle.x + obstacle.width > player.x &&
            obstacle.y < player.y + player.height &&
            obstacle.y + obstacle.height > player.y) {
            gameOver();
        }
    });
    
    // Génération d'obstacles
    if (Math.random() < 1/spawnRate) {
        createObstacle();
    }
}

function draw() {
    // Fond (océan)
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Vagues
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(0, canvas.height - 20 - i * 30);
        for (let x = 0; x <= canvas.width; x += 50) {
            ctx.quadraticCurveTo(x + 25, canvas.height - 20 - i * 30 + Math.sin(Date.now()/1000 + i) * 10, x + 50, canvas.height - 20 - i * 30);
        }
        ctx.stroke();
    }
    
    drawPlayer();
    drawObstacles();
    
    // Texte de pause
    if (isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSE', canvas.width/2, canvas.height/2);
    }
}

function gameOver() {
    gameRunning = false;
    alert(`Game Over! Score: ${score}`);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        score = 0;
        obstacles = [];
        isPaused = false;
        document.getElementById('score').textContent = score;
        initPlayer();
        applySettings();
        gameLoop();
    }
}

function pauseGame() {
    if (gameRunning) {
        isPaused = !isPaused;
    }
}

function applySettings() {
    const speedValue = document.getElementById('speedSelect').value;
    const difficultyValue = document.getElementById('difficultySelect').value;
    
    const speeds = {
        slow: {speed: 2, spawnRate: 150, label: 'Lent'},
        normal: {speed: 3, spawnRate: 120, label: 'Normal'},
        fast: {speed: 4, spawnRate: 90, label: 'Rapide'},
        extreme: {speed: 6, spawnRate: 60, label: 'Extrême'}
    };
    
    const difficulties = {
        easy: 'easy',
        normal: 'normal',
        hard: 'hard'
    };
    
    obstacleSpeed = speeds[speedValue].speed;
    spawnRate = speeds[speedValue].spawnRate;
    obstacleType = difficulties[difficultyValue];
    
    document.getElementById('speed').textContent = speeds[speedValue].label;
}

// Contrôles
let mouseX = canvas.width/2;

canvas.addEventListener('mousemove', (e) => {
    if (gameRunning) {
        const rect = canvas.getBoundingClientRect();
        mouseX = e.clientX - rect.left;
        player.x = mouseX - player.width/2;
        player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    }
});

document.addEventListener('keydown', (e) => {
    if (gameRunning) {
        if (e.key === 'ArrowLeft' && player.x > 0) {
            player.x -= player.speed;
        }
        if (e.key === 'ArrowRight' && player.x < canvas.width - player.width) {
            player.x += player.speed;
        }
    }
});

// Initialisation
applySettings();
initPlayer();
gameLoop();

