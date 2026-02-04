// AI Class for Gomoku with Minimax and Learning
class GomokuAI {
    constructor(color, difficulty = 2) {
        this.color = color; // 1: Black, 2: White
        this.opponentColor = 3 - color;
        this.depth = difficulty;
        this.memory = this.loadMemory();
        this.lastGameMoves = [];
    }

    loadMemory() {
        try {
            const stored = localStorage.getItem('gomoku_ai_memory');
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    }

    saveMemory() {
        try {
            localStorage.setItem('gomoku_ai_memory', JSON.stringify(this.memory));
        } catch (e) {
            console.error('Failed to save memory:', e);
        }
    }

    recordMove(boardHash, move) {
        this.lastGameMoves.push({ hash: boardHash, move: move });
    }

    learn(won) {
        const scoreChange = won ? 1 : -1;
        
        for (const record of this.lastGameMoves) {
            const key = `${record.hash}|${record.move[0]},${record.move[1]}`;
            this.memory[key] = (this.memory[key] || 0) + scoreChange;
        }
        
        this.saveMemory();
        this.lastGameMoves = [];
    }

    getBoardHash(grid) {
        return JSON.stringify(grid);
    }

    getMove(grid) {
        const boardHash = this.getBoardHash(grid);
        const possibleMoves = this.generateMoves(grid);
        
        if (possibleMoves.length === 0) {
            const center = Math.floor(grid.length / 2);
            return [center, center];
        }

        let bestScore = -Infinity;
        let bestMove = null;
        let alpha = -Infinity;
        let beta = Infinity;

        for (const move of possibleMoves) {
            const [row, col] = move;
            grid[row][col] = this.color;
            
            let score = this.minimax(grid, this.depth - 1, alpha, beta, false);
            
            // Add memory bonus
            const key = `${boardHash}|${row},${col}`;
            if (this.memory[key]) {
                score += this.memory[key] * 100;
            }
            
            grid[row][col] = 0;

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
            
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break;
        }

        if (bestMove) {
            this.recordMove(boardHash, bestMove);
            return bestMove;
        }
        
        return possibleMoves[0];
    }

    getHint(grid, playerColor) {
        const originalColor = this.color;
        const originalOpponent = this.opponentColor;
        
        this.color = playerColor;
        this.opponentColor = 3 - playerColor;
        
        const possibleMoves = this.generateMoves(grid);
        
        if (possibleMoves.length === 0) {
            this.color = originalColor;
            this.opponentColor = originalOpponent;
            const center = Math.floor(grid.length / 2);
            return [center, center];
        }

        let bestScore = -Infinity;
        let bestMove = null;
        let alpha = -Infinity;
        let beta = Infinity;

        for (const move of possibleMoves) {
            const [row, col] = move;
            grid[row][col] = this.color;
            
            const score = this.minimax(grid, this.depth - 1, alpha, beta, false);
            
            grid[row][col] = 0;

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
            
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break;
        }

        this.color = originalColor;
        this.opponentColor = originalOpponent;
        
        return bestMove || possibleMoves[0];
    }

    minimax(grid, depth, alpha, beta, isMaximizing) {
        if (depth === 0) {
            return this.evaluate(grid);
        }
        
        const possibleMoves = this.generateMoves(grid);
        if (possibleMoves.length === 0) return 0;

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of possibleMoves) {
                const [row, col] = move;
                grid[row][col] = this.color;
                const evalScore = this.minimax(grid, depth - 1, alpha, beta, false);
                grid[row][col] = 0;
                maxEval = Math.max(maxEval, evalScore);
                alpha = Math.max(alpha, evalScore);
                if (beta <= alpha) break;
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of possibleMoves) {
                const [row, col] = move;
                grid[row][col] = this.opponentColor;
                const evalScore = this.minimax(grid, depth - 1, alpha, beta, true);
                grid[row][col] = 0;
                minEval = Math.min(minEval, evalScore);
                beta = Math.min(beta, evalScore);
                if (beta <= alpha) break;
            }
            return minEval;
        }
    }

    generateMoves(grid) {
        const moves = new Set();
        let hasStones = false;
        const size = grid.length;
        
        for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
                if (grid[r][c] !== 0) {
                    hasStones = true;
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            if (dr === 0 && dc === 0) continue;
                            const nr = r + dr;
                            const nc = c + dc;
                            if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] === 0) {
                                moves.add(`${nr},${nc}`);
                            }
                        }
                    }
                }
            }
        }
        
        if (!hasStones) {
            const center = Math.floor(size / 2);
            return [[center, center]];
        }
        
        return Array.from(moves).map(str => str.split(',').map(Number));
    }

    evaluate(grid) {
        let score = 0;
        score += this.evaluatePlayer(grid, this.color);
        score -= this.evaluatePlayer(grid, this.opponentColor) * 1.2;
        return score;
    }

    evaluatePlayer(grid, player) {
        let totalScore = 0;
        const size = grid.length;
        
        // Horizontal
        for (let r = 0; r < size; r++) {
            totalScore += this.evaluateSequence(grid[r], player);
        }
        
        // Vertical
        for (let c = 0; c < size; c++) {
            const col = [];
            for (let r = 0; r < size; r++) {
                col.push(grid[r][c]);
            }
            totalScore += this.evaluateSequence(col, player);
        }
        
        // Diagonals
        for (let k = 0; k < size * 2; k++) {
            const diag1 = [];
            const diag2 = [];
            for (let j = 0; j <= k; j++) {
                const i = k - j;
                if (i < size && j < size) {
                    diag1.push(grid[i][j]);
                    diag2.push(grid[i][size - 1 - j]);
                }
            }
            if (diag1.length >= 5) totalScore += this.evaluateSequence(diag1, player);
            if (diag2.length >= 5) totalScore += this.evaluateSequence(diag2, player);
        }
        
        return totalScore;
    }

    evaluateSequence(seq, player) {
        let s = '';
        for (const cell of seq) {
            if (cell === player) s += 'P';
            else if (cell === 0) s += '_';
            else s += 'O';
        }
        
        if (s.includes('PPPPP')) return 100000;
        if (s.includes('_PPPP_')) return 10000;
        if (s.includes('_PPPP') || s.includes('PPPP_')) return 2500;
        if (s.includes('_PPP_')) return 2000;
        if (s.includes('_PPP') || s.includes('PPP_')) return 500;
        if (s.includes('_PP_')) return 100;
        
        return 0;
    }
}
