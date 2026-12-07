function SudokuBoard({
    board,
    originalBoard,
    selectedCell,
    setSelectedCell,
    wrongCells,
    hintedCells = {},
    }) {
  const selectedValue = selectedCell
    ? board[selectedCell.row][selectedCell.col]
    : 0;

  return (
    <div className="sudoku-board">
      {board.map((row, rowIndex) =>
        row.map((value, colIndex) => {
          const isSelected =
            selectedCell?.row === rowIndex &&
            selectedCell?.col === colIndex;

          const isRelated =
            selectedCell &&
            (selectedCell.row === rowIndex ||
              selectedCell.col === colIndex ||
              (Math.floor(selectedCell.row / 3) === Math.floor(rowIndex / 3) &&
                Math.floor(selectedCell.col / 3) === Math.floor(colIndex / 3)));

          const isSameNumber = value !== 0 && value === selectedValue;
          const isFixed = originalBoard[rowIndex][colIndex] !== 0;

          const cellKey = `${rowIndex}-${colIndex}`;
          const isWrong = Boolean(wrongCells[cellKey]);
          const isHinted = Boolean(hintedCells[cellKey]);

          return (
            <button
              key={`${rowIndex}-${colIndex}`}
              className={[
                "sudoku-cell",
                isSelected ? "selected-cell" : "",
                isWrong ? "wrong-cell" : "",
                isHinted ? "hinted-cell" : "",
                isRelated && !isSelected ? "related-cell" : "",
                isSameNumber ? "same-number" : "",
                isFixed ? "fixed-cell" : "editable-cell",
                colIndex % 3 === 2 && colIndex !== 8 ? "box-right" : "",
                rowIndex % 3 === 2 && rowIndex !== 8 ? "box-bottom" : "",
              ].join(" ")}
              onClick={() =>
                setSelectedCell({ row: rowIndex, col: colIndex })
              }
            >
              {value || ""}
            </button>
          );
        })
      )}
    </div>
  );
}

export default SudokuBoard;
