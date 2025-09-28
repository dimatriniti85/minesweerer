import React from 'react';
import './Cell.css';

const Cell = ({ cell, onClick, onContextMenu }) => {
    const getCellContent = () => {
        if (!cell.isRevealed) {
            return cell.isFlagged ? '🚩' : '';
        }

        if (cell.isMine) {
            return '💣';
        }

        return cell.neighborMines > 0 ? cell.neighborMines : '';
    };

    const getCellClass = () => {
        let className = 'cell';

        if (cell.isRevealed) {
            className += ' revealed';
            if (cell.isMine) {
                className += ' mine';
            }
        } else {
            className += ' hidden';
        }

        if (cell.neighborMines > 0 && cell.isRevealed && !cell.isMine) {
            className += ` number-${cell.neighborMines}`;
        }

        return className;
    };

    return (
        <div
            className={getCellClass()}
            onClick={onClick}
            onContextMenu={onContextMenu}
        >
            {getCellContent()}
        </div>
    );
};

export default Cell;