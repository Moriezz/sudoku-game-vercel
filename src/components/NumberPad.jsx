function NumberPad({
  onNumberClick,
  onErase,
  onHint,
  hints = 0,
  hintDisabled = false,
  completedNumbers = [],
}) {
  return (
    <div className="number-pad">
      <div className="number-buttons">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => {
          const isDone = completedNumbers.includes(number);

          return (
            <button
              key={number}
              className={`number-btn ${isDone ? "number-done" : ""}`}
              onClick={() => onNumberClick(number)}
              disabled={isDone}
              aria-label={isDone ? `${number} is complete` : `Enter ${number}`}
            >
              {isDone ? "✓" : number}
            </button>
          );
        })}
      </div>

      <div className="pad-actions">
        <button className="erase-btn" onClick={onErase}>
          ✕ Erase
        </button>

        <button
          className="hint-btn"
          onClick={onHint}
          disabled={hintDisabled || hints <= 0}
          aria-label={`Use a hint, ${hints} left`}
        >
          <span>💡 Hint</span>
          <span className="hint-count">{hints}</span>
        </button>
      </div>
    </div>
  );
}

export default NumberPad;