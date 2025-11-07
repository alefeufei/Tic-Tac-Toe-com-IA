document.addEventListener('DOMContentLoaded', () => {
    const cells = document.querySelectorAll('.cell');
    const statusArea = document.getElementById('statusArea');
    const resetButton = document.getElementById('resetButton');
    const gameModeSelect = document.getElementById('gameMode');
    let currentPlayer = 'X';
    let board = ['', '', '', '', '', '', '', '', ''];
    let gameActive = true;
    let isAiMode = false;
    let humanPlayer = 'X';
    let aiPlayer = 'O';

    const winningConditions = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    // Funções da IA (Minimax)
    function minimax(newBoard, player) {
        const availableSpots = newBoard.reduce((acc, val, idx) => {
            if (val === '') acc.push(idx);
            return acc;
        }, []);

        if (checkWinForPlayer(newBoard, humanPlayer)) {
            return { score: -10 };
        } else if (checkWinForPlayer(newBoard, aiPlayer)) {
            return { score: 10 };
        } else if (availableSpots.length === 0) {
            return { score: 0 };
        }

        const moves = [];

        for (let i = 0; i < availableSpots.length; i++) {
            const move = {};
            move.index = availableSpots[i];
            newBoard[availableSpots[i]] = player;

            if (player === aiPlayer) {
                const result = minimax(newBoard, humanPlayer);
                move.score = result.score;
            } else {
                const result = minimax(newBoard, aiPlayer);
                move.score = result.score;
            }

            newBoard[availableSpots[i]] = '';
            moves.push(move);
        }

        let bestMove;
        if (player === aiPlayer) {
            let bestScore = -10000;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score > bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        } else {
            let bestScore = 10000;
            for (let i = 0; i < moves.length; i++) {
                if (moves[i].score < bestScore) {
                    bestScore = moves[i].score;
                    bestMove = i;
                }
            }
        }

        return moves[bestMove];
    }

    function checkWinForPlayer(board, player) {
        return winningConditions.some(condition => 
            condition.every(index => board[index] === player)
        );
    }

    function makeAiMove() {
        if (!gameActive || currentPlayer !== aiPlayer) return;

        const bestMove = minimax([...board], aiPlayer);
        if (bestMove && bestMove.index !== undefined) {
            setTimeout(() => {
                board[bestMove.index] = aiPlayer;
                cells[bestMove.index].textContent = aiPlayer;
                cells[bestMove.index].style.color = '#FFFFFF';
                checkResult();
            }, 500); // Pequeno delay para parecer mais natural
        }
    }

    const handleCellClick = (event) => {
        const clickedCell = event.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

        if (board[clickedCellIndex] !== '' || !gameActive) {
            return;
        }

        // Se for modo IA e não for a vez do humano, não faz nada
        if (isAiMode && currentPlayer !== humanPlayer) {
            return;
        }

        board[clickedCellIndex] = currentPlayer;
        clickedCell.textContent = currentPlayer;
        clickedCell.style.color = '#FFFFFF'; // Garante que X e O sejam brancos

        checkResult();
    };

    const checkResult = () => {
        let roundWon = false;
        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            let a = board[winCondition[0]];
            let b = board[winCondition[1]];
            let c = board[winCondition[2]];

            if (a === '' || b === '' || c === '') {
                continue;
            }
            if (a === b && b === c) {
                roundWon = true;
                break;
            }
        }

        if (roundWon) {
            statusArea.textContent = `Jogador ${currentPlayer} venceu!`;
            gameActive = false;
            return;
        }

        if (!board.includes('')) {
            statusArea.textContent = 'Empate!';
            gameActive = false;
            return;
        }

        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusArea.textContent = `Vez do Jogador ${currentPlayer}`;

        // Se for modo IA e for a vez da IA, ela joga
        if (isAiMode && currentPlayer === aiPlayer && gameActive) {
            makeAiMove();
        }
    };

    const resetGame = () => {
        board = ['', '', '', '', '', '', '', '', ''];
        gameActive = true;
        currentPlayer = 'X';
        statusArea.textContent = `Vez do Jogador ${currentPlayer}`;
        cells.forEach(cell => {
            cell.textContent = '';
        });
    };

    const changeGameMode = () => {
        isAiMode = gameModeSelect.value === 'ai';
        resetGame();
        if (isAiMode && currentPlayer === aiPlayer) {
            makeAiMove();
        }
    };

    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    resetButton.addEventListener('click', resetGame);
    gameModeSelect.addEventListener('change', changeGameMode);

    // Estado inicial
    statusArea.textContent = `Vez do Jogador ${currentPlayer}`;
});