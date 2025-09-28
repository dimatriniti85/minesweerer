import React, { useEffect } from 'react';
import './GameInfo.css';

const GameInfo = ({
                      flagsCount,
                      time,
                      setTime,
                      isTimerRunning,
                      gameStatus,
                      onRestart
                  }) => {
    useEffect(() => {
        let interval;
        if (isTimerRunning) {
            interval = setInterval(() => {
                setTime(prevTime => prevTime + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, setTime]);

    const getStatusEmoji = () => {
        switch (gameStatus) {
            case 'win': return '😎';
            case 'lose': return '😵';
            default: return '🙂';
        }
    };

    return (
        <div className="game-info">
            <div className="counter flags-counter">
                🚩 {flagsCount}
            </div>

            <button
                className="restart-button"
                onClick={onRestart}
            >
                {getStatusEmoji()}
            </button>

            <div className="counter time-counter">
                ⏰ {time}
            </div>
        </div>
    );
};

export default GameInfo;