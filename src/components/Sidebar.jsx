function Sidebar({
  difficulty,
  onSelectDifficulty,
  onNewGame,
  activeView,
  setActiveView,
  isOpen,
  onClose,
}) {
  const levels = ["DDS", "Easy", "Medium", "Hard"];

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <button
        className="sidebar-close"
        onClick={onClose}
        aria-label="Close menu"
      >
        ✕
      </button>

      <div className="brand">
        <div className="brand-icon">67</div>
        <div>
          <h2>Sudoku ni Gorp</h2>
          <span className="brand-subtitle">NUMBER PUZZLE</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="section-label">GAME MENU</p>

        <button
          className={`menu-item ${activeView === "game" ? "active" : ""}`}
          onClick={() => {
            setActiveView("game");
            onClose();
          }}
        >
          <span>▦</span> Game
        </button>

        <button
          className={`menu-item ${activeView === "statistics" ? "active" : ""}`}
          onClick={() => {
            setActiveView("statistics");
            onClose();
          }}
        >
          <span>◷</span> Statistics
        </button>
      </div>

      <div className="sidebar-section">
        <p className="section-label">DIFFICULTY</p>

        <div className="difficulty-list">
          {levels.map((level) => (
            <button
              key={level}
              className={`difficulty-btn ${
                difficulty === level ? "selected" : ""
              }`}
              onClick={() => {
                onSelectDifficulty(level);
                onClose();
              }}
            >
              <span>{level}</span>
              {difficulty === level && <span>✓</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-bottom">
        <div className="tip-card">
          <span>💡</span>
          <h4>Daily Tip</h4>
          <p>
            Look for rows, columns, and boxes with the fewest empty cells first.
          </p>
        </div>

        <button className="new-game-btn" onClick={onNewGame}>
          + New Game
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;