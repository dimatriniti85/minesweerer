import React, { useState, useCallback, useEffect } from 'react';
import Cell from '../Cell/Cell';
import './Board.css';

const Board = ({
                   rows = 9,
                   cols = 9,
                   minesCount = 10,
                   gameStatus,
                   onGameOver,
                   onGameStart,
                   onFlagChange
               }) => {
    const [board, setBoard] = useState([]);
    const [isFirstClick, setIsFirstClick] = useState(true);

    // Инициализация пустой доски
    const initializeBoard = useCallback(() => {
        const newBoard = Array(rows).fill().map(() =>
            Array(cols).fill().map(() => ({
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborMines: 0
            }))
        );
        return newBoard;
    }, [rows, cols]);

    // Размещение мин
    const placeMines = useCallback((board, firstClickRow, firstClickCol) => {
        let minesPlaced = 0;
        const newBoard = JSON.parse(JSON.stringify(board));

        while (minesPlaced < minesCount) {
            const row = Math.floor(Math.random() * rows);
            const col = Math.floor(Math.random() * cols);

            // Не ставим мину на первую нажатую ячейку и вокруг нее
            if (
                !newBoard[row][col].isMine &&
                Math.abs(row - firstClickRow) > 1 &&
                Math.abs(col - firstClickCol) > 1
            ) {
                newBoard[row][col].isMine = true;
                minesPlaced++;

                // Обновляем счетчики соседних мин
                for (let i = -1; i <= 1; i++) {
                    for (let j = -1; j <= 1; j++) {
                        const newRow = row + i;
                        const newCol = col + j;
                        if (
                            newRow >= 0 && newRow < rows &&
                            newCol >= 0 && newCol < cols
                        ) {
                            newBoard[newRow][newCol].neighborMines++;
                        }
                    }
                }
            }
        }

        return newBoard;
    }, [rows, cols, minesCount]);

    // Раскрытие соседних ячеек
    const revealNeighbors = useCallback((row, col, board) => {
        const newBoard = JSON.parse(JSON.stringify(board));
        const queue = [[row, col]];

        while (queue.length > 0) {
            const [currentRow, currentCol] = queue.shift();

            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    const newRow = currentRow + i;
                    const newCol = currentCol + j;

                    if (
                        newRow >= 0 && newRow < rows &&
                        newCol >= 0 && newCol < cols &&
                        !newBoard[newRow][newCol].isRevealed &&
                        !newBoard[newRow][newCol].isFlagged
                    ) {
                        newBoard[newRow][newCol].isRevealed = true;

                        if (newBoard[newRow][newCol].neighborMines === 0) {
                            queue.push([newRow, newCol]);
                        }
                    }
                }
            }
        }

        return newBoard;
    }, [rows, cols]);

    // Обработка клика по ячейке
    const handleCellClick = useCallback((row, col) => {
        if (gameStatus !== 'playing') return;

        setBoard(prevBoard => {
            const newBoard = JSON.parse(JSON.stringify(prevBoard));

            if (isFirstClick) {
                onGameStart();
                setIsFirstClick(false);
                const boardWithMines = placeMines(newBoard, row, col);
                return handleCellClickLogic(row, col, boardWithMines);
            }

            return handleCellClickLogic(row, col, newBoard);
        });
    }, [gameStatus, isFirstClick, placeMines, onGameStart]);

    const handleCellClickLogic = (row, col, board) => {
        const cell = board[row][col];

        if (cell.isFlagged || cell.isRevealed) return board;

        cell.isRevealed = true;

        if (cell.isMine) {
            onGameOver('lose');
            return revealAllMines(board);
        }

        if (cell.neighborMines === 0) {
            return revealNeighbors(row, col, board);
        }

        checkWinCondition(board);
        return board;
    };

    // Раскрытие всех мин при проигрыше
    const revealAllMines = (board) => {
        const newBoard = JSON.parse(JSON.stringify(board));
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                if (newBoard[row][col].isMine) {
                    newBoard[row][col].isRevealed = true;
                }
            }
        }
        return newBoard;
    };

    // Проверка условия победы
    const checkWinCondition = useCallback((board) => {
        let unrevealedSafeCells = 0;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const cell = board[row][col];
                if (!cell.isRevealed && !cell.isMine) {
                    unrevealedSafeCells++;
                }
            }
        }

        if (unrevealedSafeCells === 0) {
            onGameOver('win');
        }
    }, [rows, cols, onGameOver]);

    // Обработка правого клика (флажок)
    const handleRightClick = useCallback((e, row, col) => {
        e.preventDefault();
        if (gameStatus !== 'playing') return;

        setBoard(prevBoard => {
            const newBoard = JSON.parse(JSON.stringify(prevBoard));
            const cell = newBoard[row][col];

            if (!cell.isRevealed) {
                cell.isFlagged = !cell.isFlagged;
                const newFlagsCount = cell.isFlagged ?
                    onFlagChange(-1) : onFlagChange(1);
            }

            checkWinCondition(newBoard);
            return newBoard;
        });
    }, [gameStatus, checkWinCondition, onFlagChange]);

    // Инициализация игры
    useEffect(() => {
        setBoard(initializeBoard());
        setIsFirstClick(true);
        onFlagChange(minesCount);
    }, [initializeBoard, minesCount, onFlagChange]);

    return (
        <div className="board">
            {board.map((row, rowIndex) => (
                <div key={rowIndex} className="board-row">
                    {row.map((cell, colIndex) => (
                        <Cell
                            key={`${rowIndex}-${colIndex}`}
                            cell={cell}
                            onClick={() => handleCellClick(rowIndex, colIndex)}
                            onContextMenu={(e) => handleRightClick(e, rowIndex, colIndex)}
                        />
                    ))}
                </div>
            ))}
        </div>
    );
};

export default Board;