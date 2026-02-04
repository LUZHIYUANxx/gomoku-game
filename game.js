// Gomoku Game - Main Logic and Rendering
class GomokuGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.boardSize = 15;
        this.cellSize = this.canvas.width / (this.boardSize + 1);
        this.offset = this.cellSize;

        // Game state
        this.grid = this.createEmptyGrid();
        this.currentPlayer = 1; // 1: Black, 2: White
        this.gameOver = false;
        this.winner = null;
        this.lastMove = null;
        this.moveHistory = [];

        // Mode and features
        this.mode = 'PvE'; // 'PvP' or 'PvE'
        this.aiColor = 2;
        this.ai = new GomokuAI(this.aiColor, 2);
        this.hintEnabled = false;
        this.currentHint = null;

        // UI elements
        this.elements = {
            currentPlayer: document.getElementById('current-player'),
            gameMode: document.getElementById('game-mode'),
            hintStatus: document.getElementById('hint-status'),
            gameMessage: document.getElementById('game-message'),
            aiThinking: document.getElementById('ai-thinking'),
            btnRestart: document.getElementById('btn-restart'),
            btnMode: document.getElementById('btn-mode'),
            btnHint: document.getElementById('btn-hint'),
            btnUndo: document.getElementById('btn-undo')
        };

        this.init();
    }

    createEmptyGrid() {
        return Array(this.boardSize).fill(null).map(() => Array(this.boardSize).fill(0));
    }

    init() {
        this.setupEventListeners();
        this.updateUI();
        this.draw();
    }

    setupEventListeners() {
        // Canvas click
        this.canvas.addEventListener('click', (e) => this.handleClick(e));

        // Buttons
        this.elements.btnRestart.addEventListener('click', () => this.restart());
        this.elements.btnMode.addEventListener('click', () => this.toggleMode());
        this.elements.btnHint.addEventListener('click', () => this.toggleHint());
        this.elements.btnUndo.addEventListener('click', () => this.undo());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'r' || e.key === 'R') this.restart();
            if (e.key === 'm' || e.key === 'M') this.toggleMode();
            if (e.key === 'h' || e.key === 'H') this.toggleHint();
        });
    }

    handleClick(e) {
        if (this.gameOver) return;
        if (this.mode === 'PvE' && this.currentPlayer === this.aiColor) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const coords = this.getCellFromMouse(x, y);
        if (coords) {
            const [row, col] = coords;
            this.makeMove(row, col);
        }
    }

    getCellFromMouse(x, y) {
        const col = Math.round((x - this.offset) / this.cellSize);
        const row = Math.round((y - this.offset) / this.cellSize);

        if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize) {
            const gridX = this.offset + col * this.cellSize;
            const gridY = this.offset + row * this.cellSize;
            const dist = Math.sqrt((x - gridX) ** 2 + (y - gridY) ** 2);

            if (dist <= this.cellSize / 2 && this.grid[row][col] === 0) {
                return [row, col];
            }
        }
        return null;
    }

    makeMove(row, col) {
        if (this.grid[row][col] !== 0 || this.gameOver) return false;

        this.grid[row][col] = this.currentPlayer;
        this.lastMove = [row, col];
        this.moveHistory.push({ row, col, player: this.currentPlayer });

        if (this.checkWin(row, col, this.currentPlayer)) {
            this.gameOver = true;
            this.winner = this.currentPlayer;

            // AI learning
            if (this.mode === 'PvE') {
                if (this.currentPlayer === this.aiColor) {
                    this.ai.learn(true);
                } else {
                    this.ai.learn(false);
                }
            }

            this.showMessage(this.winner === 1 ? '🎉 黑棋获胜!' : '🎉 白棋获胜!');
        } else {
            this.currentPlayer = 3 - this.currentPlayer;
        }

        this.updateUI();
        this.draw();

        // AI turn
        if (this.mode === 'PvE' && this.currentPlayer === this.aiColor && !this.gameOver) {
            setTimeout(() => this.aiMove(), 100);
        }

        return true;
    }

    async aiMove() {
        this.elements.aiThinking.classList.remove('hidden');

        // Small delay for UI responsiveness
        await new Promise(resolve => setTimeout(resolve, 300));

        const move = this.ai.getMove(this.grid);
        this.elements.aiThinking.classList.add('hidden');

        if (move) {
            this.makeMove(move[0], move[1]);
        }
    }

    checkWin(row, col, player) {
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];

        for (const [dr, dc] of directions) {
            let count = 1;

            // Forward
            for (let i = 1; i < 5; i++) {
                const r = row + dr * i;
                const c = col + dc * i;
                if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize &&
                    this.grid[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }

            // Backward
            for (let i = 1; i < 5; i++) {
                const r = row - dr * i;
                const c = col - dc * i;
                if (r >= 0 && r < this.boardSize && c >= 0 && c < this.boardSize &&
                    this.grid[r][c] === player) {
                    count++;
                } else {
                    break;
                }
            }

            if (count >= 5) return true;
        }
        return false;
    }

    restart() {
        this.grid = this.createEmptyGrid();
        this.currentPlayer = 1;
        this.gameOver = false;
        this.winner = null;
        this.lastMove = null;
        this.moveHistory = [];
        this.currentHint = null;
        this.elements.gameMessage.classList.add('hidden');
        this.updateUI();
        this.draw();
    }

    toggleMode() {
        this.mode = this.mode === 'PvP' ? 'PvE' : 'PvP';
        this.restart();
    }

    toggleHint() {
        this.hintEnabled = !this.hintEnabled;
        this.elements.btnHint.classList.toggle('active', this.hintEnabled);
        this.updateUI();
        this.draw();
    }

    undo() {
        if (this.moveHistory.length === 0 || this.gameOver) return;

        // Undo one or two moves depending on mode
        const undoCount = this.mode === 'PvE' ? 2 : 1;

        for (let i = 0; i < undoCount && this.moveHistory.length > 0; i++) {
            const lastMove = this.moveHistory.pop();
            this.grid[lastMove.row][lastMove.col] = 0;
            this.currentPlayer = lastMove.player;
        }

        this.lastMove = this.moveHistory.length > 0 ?
            [this.moveHistory[this.moveHistory.length - 1].row,
            this.moveHistory[this.moveHistory.length - 1].col] : null;

        this.updateUI();
        this.draw();
    }

    updateUI() {
        this.elements.currentPlayer.textContent = this.currentPlayer === 1 ? '黑棋' : '白棋';
        this.elements.gameMode.textContent = this.mode === 'PvE' ? '人机对战' : '双人对战';
        this.elements.hintStatus.textContent = this.hintEnabled ? '开启' : '关闭';

        // Calculate hint
        if (this.hintEnabled && !this.gameOver) {
            if (this.mode === 'PvP' || (this.mode === 'PvE' && this.currentPlayer !== this.aiColor)) {
                this.currentHint = this.ai.getHint(this.grid, this.currentPlayer);
            } else {
                this.currentHint = null;
            }
        } else {
            this.currentHint = null;
        }
    }

    showMessage(text) {
        this.elements.gameMessage.textContent = text + ' (按R重新开始)';
        this.elements.gameMessage.classList.remove('hidden');
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.boardSize; i++) {
            // Horizontal
            this.ctx.beginPath();
            this.ctx.moveTo(this.offset, this.offset + i * this.cellSize);
            this.ctx.lineTo(this.canvas.width - this.offset, this.offset + i * this.cellSize);
            this.ctx.stroke();

            // Vertical
            this.ctx.beginPath();
            this.ctx.moveTo(this.offset + i * this.cellSize, this.offset);
            this.ctx.lineTo(this.offset + i * this.cellSize, this.canvas.height - this.offset);
            this.ctx.stroke();
        }

        // Draw star points
        const starPoints = [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]];
        this.ctx.fillStyle = '#000';
        for (const [r, c] of starPoints) {
            const x = this.offset + c * this.cellSize;
            const y = this.offset + r * this.cellSize;
            this.ctx.beginPath();
            this.ctx.arc(x, y, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw stones
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.grid[row][col] !== 0) {
                    const x = this.offset + col * this.cellSize;
                    const y = this.offset + row * this.cellSize;
                    const radius = this.cellSize / 2 - 2;

                    // Stone shadow
                    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                    this.ctx.beginPath();
                    this.ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
                    this.ctx.fill();

                    // Stone
                    const gradient = this.ctx.createRadialGradient(
                        x - radius / 3, y - radius / 3, radius / 10,
                        x, y, radius
                    );

                    if (this.grid[row][col] === 1) {
                        gradient.addColorStop(0, '#666');
                        gradient.addColorStop(1, '#000');
                    } else {
                        gradient.addColorStop(0, '#fff');
                        gradient.addColorStop(1, '#ddd');
                    }

                    this.ctx.fillStyle = gradient;
                    this.ctx.beginPath();
                    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
                    this.ctx.fill();

                    // Stone border
                    this.ctx.strokeStyle = this.grid[row][col] === 1 ? '#000' : '#999';
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }

        // Draw last move marker
        if (this.lastMove) {
            const [row, col] = this.lastMove;
            const x = this.offset + col * this.cellSize;
            const y = this.offset + row * this.cellSize;

            this.ctx.fillStyle = '#ff0000';
            this.ctx.beginPath();
            this.ctx.arc(x, y, 4, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Draw hint
        if (this.currentHint) {
            const [row, col] = this.currentHint;
            const x = this.offset + col * this.cellSize;
            const y = this.offset + row * this.cellSize;
            const radius = this.cellSize / 2 - 4;

            this.ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(x, y, radius, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.strokeStyle = 'rgba(0, 200, 0, 0.8)';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
    }
}

// Initialize game when page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new GomokuGame();
});
