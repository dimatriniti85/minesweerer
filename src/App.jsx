import React, { useState, useCallback } from 'react';
import Board from './components/Board/Board';
import GameInfo from './components/GameInfo/GameInfo';
import './App.css';

const App = () => {
    const [gameStatus, setGameStatus] = useState('playing'); // playing, win, lose
    const [minesCount, setMinesCount] = useState(10);
    const [flagsCount, setFlagsCount] = useState(10);
    const [time, setTime] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);

    const handleGameOver = useCallback((status) => {
        setGameStatus(status);
        setIsTimerRunning(false);
    }, []);

    const handleGameStart = useCallback(() => {
        setIsTimerRunning(true);
    }, []);

    const handleRestart = useCallback(() => {
        setGameStatus('playing');
        setFlagsCount(minesCount);
        setTime(0);
        setIsTimerRunning(true);
    }, [minesCount]);

    const handleFlagChange = useCallback((newFlagsCount) => {
        setFlagsCount(newFlagsCount);
    }, []);

    return (
        <div className="app">
            <h1>Сапер</h1>
            <div className="game-container">
                <GameInfo
                    flagsCount={flagsCount}
                    time={time}
                    setTime={setTime}
                    isTimerRunning={isTimerRunning}
                    gameStatus={gameStatus}
                    onRestart={handleRestart}
                />
                <Board
                    rows={9}
                    cols={9}
                    minesCount={minesCount}
                    gameStatus={gameStatus}
                    onGameOver={handleGameOver}
                    onGameStart={handleGameStart}
                    onFlagChange={handleFlagChange}
                />
            </div>
        </div>
    );
};

export default App;
