
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Load girlfriend's photograph
const girlfriendImage = new Image();

girlfriendImage.onload = function() {
    console.log("Girlfriend's photo loaded successfully!");
};

girlfriendImage.onerror = function() {
    console.log("ERROR: Girlfriend's photo could not be loaded!");
};

girlfriendImage.src = "assets/images/girlfriend.png";

// Load voice recordings
const jumpSound = new Audio("assets/sounds/jump.mp3");
const gameOverSound = new Audio("assets/sounds/gameover.mp3");

// Canvas dimensions
const W = canvas.width;
const H = canvas.height;
const groundHeight = 40;

// Character
let birdX = 100;
let birdY = 260;
let birdRadius = 17;

// Physics
const gravity = 0.12;
const jumpStrength = -4.5;
let velocity = 0;

// Game settings
let gameState = "ready";
let score = 0;

// Obstacles
const pipeWidth = 65;
const pipeGap = 210;
const pipeSpeed = 1.5;
const pipeSpacing = 260;

let pipes = [];

// Play sound safely
function playSound(sound) {
    sound.currentTime = 0;

    const playback = sound.play();

    if (playback) {
        playback.catch(error => {
            console.log("Audio playback failed:", error);
        });
    }
}

// End game
function endGame() {
    if (gameState === "over") return;

    gameState = "over";
    playSound(gameOverSound);
}

// Create a pipe
function createPipe() {
    const gapY = 170 + Math.random() * 260;

    pipes.push({
        x: W,
        top: gapY - pipeGap / 2,
        bottom: gapY + pipeGap / 2,
        scored: false
    });
}

// Start or restart game
function startGame() {
    birdY = 260;
    velocity = 0;
    score = 0;
    pipes = [];
    gameState = "playing";
    jump();
}

// Jump
function jump() {
    if (gameState !== "playing") return;

    velocity = jumpStrength;
    playSound(jumpSound);
}

// Controls
document.addEventListener("keydown", function(event) {
    if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();

        if (gameState === "ready" || gameState === "over") {
            startGame();
        } else {
            jump();
        }
    }
});

canvas.addEventListener("pointerdown", function() {
    if (gameState === "ready" || gameState === "over") {
        startGame();
    } else {
        jump();
    }
});

// Update game
function update() {
    if (gameState !== "playing") return;

    // Character movement
    velocity += gravity;
    birdY += velocity;

    // Create pipes
    if (
        pipes.length === 0 ||
        pipes[pipes.length - 1].x < W - pipeSpacing
    ) {
        createPipe();
    }

    // Move and check pipes
    pipes.forEach(pipe => {
        if (gameState !== "playing") return;

        pipe.x -= pipeSpeed;

        // Score
        if (!pipe.scored && pipe.x + pipeWidth < birdX) {
            score++;
            pipe.scored = true;
        }

        // Collision detection
        const hitPipe =
            birdX + birdRadius > pipe.x &&
            birdX - birdRadius < pipe.x + pipeWidth &&
            (
                birdY - birdRadius < pipe.top ||
                birdY + birdRadius > pipe.bottom
            );

        if (hitPipe) {
            endGame();
        }
    });

    // Remove old pipes
    pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);

    // Screen boundaries
    if (
        birdY - birdRadius < 0 ||
        birdY + birdRadius > H - groundHeight
    ) {
        endGame();
    }
}

// Draw background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    gradient.addColorStop(0, "#d9b4ff");
    gradient.addColorStop(0.55, "#f6c6e9");
    gradient.addColorStop(1, "#ffe1ee");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    drawCloud(65, 100);
    drawCloud(300, 165);
    drawCloud(210, 55);
}

// Draw clouds
function drawCloud(x, y) {
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.arc(x + 20, y - 8, 22, 0, Math.PI * 2);
    ctx.arc(x + 42, y, 17, 0, Math.PI * 2);
    ctx.fill();
}

// Draw pipes
function drawPipe(pipe) {
    const gradient = ctx.createLinearGradient(
        pipe.x, 0, pipe.x + pipeWidth, 0
    );

    gradient.addColorStop(0, "#9b4dbb");
    gradient.addColorStop(0.5, "#c16bd8");
    gradient.addColorStop(1, "#7836a5");

    ctx.fillStyle = gradient;
    ctx.strokeStyle = "#702d91";
    ctx.lineWidth = 3;

    // Top pipe
    ctx.beginPath();
    ctx.roundRect(pipe.x, -15, pipeWidth, pipe.top + 15, 9);
    ctx.fill();
    ctx.stroke();

    // Top pipe cap
    ctx.fillStyle = "#e7a3ef";
    ctx.fillRect(pipe.x - 5, pipe.top - 15, pipeWidth + 10, 15);
    ctx.strokeRect(pipe.x - 5, pipe.top - 15, pipeWidth + 10, 15);

    // Bottom pipe
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(
        pipe.x,
        pipe.bottom,
        pipeWidth,
        H - groundHeight - pipe.bottom + 15,
        9
    );
    ctx.fill();
    ctx.stroke();

    // Bottom pipe cap
    ctx.fillStyle = "#e7a3ef";
    ctx.fillRect(pipe.x - 5, pipe.bottom, pipeWidth + 10, 15);
    ctx.strokeRect(pipe.x - 5, pipe.bottom, pipeWidth + 10, 15);
}

// Draw girlfriend's face
function drawBird() {
    const size = 68;

    const angle = Math.max(
        -0.4,
        Math.min(0.6, velocity * 0.07)
    );

    ctx.save();
    ctx.translate(birdX, birdY);
    ctx.rotate(angle);

    ctx.shadowColor = "#ff69b4";
    ctx.shadowBlur = 20;

    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
    ctx.clip();

    if (girlfriendImage.complete && girlfriendImage.naturalWidth > 0) {
        ctx.drawImage(
            girlfriendImage,
            -size / 2,
            -size / 2,
            size,
            size
        );
    }

    ctx.restore();

    // Pink outline
    ctx.save();
    ctx.beginPath();
    ctx.arc(birdX, birdY, size / 2, 0, Math.PI * 2);
    ctx.strokeStyle = "#ff69b4";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
}

// Ground
function drawGround() {
    ctx.fillStyle = "#b65bbf";
    ctx.fillRect(0, H - groundHeight, W, groundHeight);

    ctx.fillStyle = "#f5a6df";
    ctx.fillRect(0, H - groundHeight, W, 7);
}

// Score
function drawScore() {
    ctx.textAlign = "center";
    ctx.font = "bold 38px Arial";
    ctx.fillStyle = "white";
    ctx.shadowColor = "#9347a5";
    ctx.shadowBlur = 6;
    ctx.fillText(score, W / 2, 55);
    ctx.shadowBlur = 0;
}

// Start and game-over screens
function drawMessage() {
    if (gameState === "playing") return;

    ctx.fillStyle = "rgba(75, 25, 90, 0.25)";
    ctx.fillRect(0, 0, W, H - groundHeight);

    ctx.textAlign = "center";

    if (gameState === "ready") {
        ctx.fillStyle = "white";
        ctx.font = "bold 29px Arial";
        ctx.fillText("Flappy Love 💗", W / 2, 225);

        ctx.font = "17px Arial";
        ctx.fillText("Tap or press SPACE to fly", W / 2, 270);

        ctx.font = "15px Arial";
        ctx.fillText("Let's see how far you can go!", W / 2, 305);
    }

    if (gameState === "over") {
        ctx.fillStyle = "white";
        ctx.font = "bold 34px Arial";
        ctx.fillText("Oops! 💔", W / 2, 240);

        ctx.font = "22px Arial";
        ctx.fillText("Score: " + score, W / 2, 285);

        ctx.font = "16px Arial";
        ctx.fillText("Tap to try again", W / 2, 330);
    }
}

// Draw everything
function draw() {
    drawBackground();

    pipes.forEach(drawPipe);

    drawBird();
    drawGround();
    drawScore();
    drawMessage();
}

// Main loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();

