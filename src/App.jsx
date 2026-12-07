import { useEffect, useRef, useState } from "react";

import Sidebar from "./components/Sidebar";
import SudokuBoard from "./components/SudokuBoard";
import NumberPad from "./components/NumberPad";
import Lives from "./components/Lives";
import { congratsMessages, failedMessages } from "./data/messages";

import { generatePuzzle } from "./utils/sudoku";

import "./App.css";

function App() {
  const [difficulty, setDifficulty] = useState("Easy");

  const [game, setGame] = useState(() =>
    generatePuzzle("Easy")
  );

  const [board, setBoard] = useState(() =>
    game.puzzle.map(row => [...row])
  );

  const [selectedCell, setSelectedCell] = useState(null);
  const [activeView, setActiveView] = useState("game");
  const [isCompleted, setIsCompleted] = useState(false);
  const [lives, setLives] = useState(5);
  const [wrongCells, setWrongCells] = useState({});
  const [gameOver, setGameOver] = useState(false);
  const [isHit, setIsHit] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState(null); // { type: "win" | "lose", image, text }
  const lastPick = useRef({ win: -1, lose: -1 });
  const [hints, setHints] = useState(3);
  const [hintedCells, setHintedCells] = useState({});

  const [stats, setStats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sudokuStats")) || {
        gamesPlayed: 1,
        gamesCompleted: 0,
      };
    } catch {
      return {
        gamesPlayed: 1,
        gamesCompleted: 0,
      };
    }
  });

  // Show a random win/lose pop-up, never repeating the previous one
  function openResultModal(type) {
    const list = type === "win" ? congratsMessages : failedMessages;

    let index;
    do {
      index = Math.floor(Math.random() * list.length);
    } while (list.length > 1 && index === lastPick.current[type]);

    lastPick.current[type] = index;
    setModal({ type, ...list[index] });
  }
  // Save statistics whenever they change
  useEffect(() => {
    localStorage.setItem("sudokuStats", JSON.stringify(stats));
  }, [stats]);

  // Check whether the puzzle has been solved
  useEffect(() => {
    if (isCompleted) return;

    const solved = board.every((row, rowIndex) =>
      row.every(
        (value, colIndex) =>
          value === game.solution[rowIndex][colIndex]
      )
    );

    if (solved) {
      setIsCompleted(true);
      openResultModal("win");

      setStats(previous => ({
        ...previous,
        gamesCompleted: previous.gamesCompleted + 1,
      }));
    }
  }, [board, game.solution, isCompleted]);

  // Start a new puzzle at a given difficulty
  function startGame(level) {
    const newGame = generatePuzzle(level);

    setGame(newGame);
    setBoard(newGame.puzzle.map(row => [...row]));
    setSelectedCell(null);
    setIsCompleted(false);
    setActiveView("game");
    setLives(5);
    setHints(3);
    setWrongCells({});
    setGameOver(false);
    setSidebarOpen(false);
    setModal(null);
    setHintedCells({});

    setStats(previous => ({
      ...previous,
      gamesPlayed: previous.gamesPlayed + 1,
    }));
  }

  // Restart the SAME puzzle (used by "Try Again")
  function retryGame() {
    setBoard(game.puzzle.map(row => [...row]));
    setSelectedCell(null);
    setIsCompleted(false);
    setLives(5);
    setHints(3);
    setWrongCells({});
    setGameOver(false);
    setIsHit(false);
    setModal(null);
    setHintedCells({});
  }

  // "+ New Game" button: same difficulty as currently selected
  function handleNewGame() {
    startGame(difficulty);
  }

  // Clicking a difficulty: switch to it AND start a fresh puzzle
  function handleSelectDifficulty(level) {
    setDifficulty(level);
    startGame(level);
  }

  // Enter a number
  function handleNumberClick(number) {
    if (completedNumbers.includes(number)) return;
    if (!selectedCell || gameOver || isCompleted) return;

    const { row, col } = selectedCell;

    // Prevent editing original numbers
    if (game.puzzle[row][col] !== 0) return;

    // Prevent repeated penalties for the same incorrect entry
    const cellKey = `${row}-${col}`;
    if (hintedCells[cellKey]) return;

    if (wrongCells[cellKey]?.value === number) return;

    const updatedBoard = board.map(r => [...r]);
    updatedBoard[row][col] = number;

    setBoard(updatedBoard);

    // Check the entered number against the actual solution
    if (number !== game.solution[row][col]) {
      setWrongCells(previous => ({
        ...previous,
        [cellKey]: { value: number },
      }));

      const remaining = Math.max(0, lives - 1);
      setLives(remaining);
      if (remaining === 0) {
        setGameOver(true);
        openResultModal("lose");
      }

      // trigger shake/flash
      setIsHit(true);
      setTimeout(() => setIsHit(false), 400);
    } else {
      // Correct answer: remove the cell's wrong-answer indicator
      setWrongCells(previous => {
        const updated = { ...previous };
        delete updated[cellKey];
        return updated;
      });
    }
  }

  // Erase a number
  function handleErase() {
    if (!selectedCell || gameOver || isCompleted) return;

    const { row, col } = selectedCell;

    if (game.puzzle[row][col] !== 0) return;

    const cellKey = `${row}-${col}`;
    if (hintedCells[cellKey]) return;

    const updatedBoard = board.map(r => [...r]);
    updatedBoard[row][col] = 0;

    setBoard(updatedBoard);

    setWrongCells(previous => {
      const updated = { ...previous };
      delete updated[cellKey];
      return updated;
    });
  }

  // Reveal one correct number
  function handleHint() {
    if (hints <= 0 || gameOver || isCompleted) return;

    // a cell is "open" if it's editable and not currently correct
    const isOpen = (r, c) =>
      game.puzzle[r][c] === 0 && board[r][c] !== game.solution[r][c];

    let target = null;

    if (selectedCell && isOpen(selectedCell.row, selectedCell.col)) {
      target = selectedCell;
    } else {
      const openCells = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (isOpen(r, c)) openCells.push({ row: r, col: c });
        }
      }
      if (openCells.length === 0) return;
      target = openCells[Math.floor(Math.random() * openCells.length)];
    }

    const { row, col } = target;

    const updatedBoard = board.map(r => [...r]);
    updatedBoard[row][col] = game.solution[row][col];
    setBoard(updatedBoard);

    setHintedCells(previous => ({
      ...previous,
      [`${row}-${col}`]: true,
    }));

    setSelectedCell({ row, col });

    setWrongCells(previous => {
      const updated = { ...previous };
      delete updated[`${row}-${col}`];
      return updated;
    });

    setHints(previous => previous - 1);
  }

  // A number is "done" when all nine of its cells are filled in correctly
  const completedNumbers = [];
  for (let n = 1; n <= 9; n++) {
    let count = 0;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === n && game.solution[r][c] === n) count++;
      }
    }
    if (count === 9) completedNumbers.push(n);
  }

  return (
    <div className="app-container">
      <button
        className="menu-toggle"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
      >
        ☰
      </button>

      <div
        className={`sidebar-backdrop ${sidebarOpen ? "show" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <Sidebar
        difficulty={difficulty}
        onSelectDifficulty={handleSelectDifficulty}
        onNewGame={handleNewGame}
        activeView={activeView}
        setActiveView={setActiveView}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">

        {activeView === "game" ? (
          <>
            <header className="top-header">
              <div>
                <p className="welcome-text">
                  YOUR DAILY BRAIN WORKOUT
                </p>

                <h1>Let's play Sudoku.</h1>

                <p className="header-description">
                  Mag Sudoku kayo mga hindot para hindi kayo mabobo.
                </p>
              </div>
            </header>

            <section className="game-layout">
              <div className={`game-card ${isHit ? "hit" : ""}`}>

                <div className="game-card-header">
                  <div>
                    <h2>Current Puzzle</h2>
                    <p>
                      {game.clues} given numbers · {81 - game.clues} empty cells
                    </p>
                  </div>

                  <div className="game-status">
                    <span className="difficulty-tag">{difficulty}</span>
                    <Lives lives={lives} max={5} />
                  </div>

                  <div className={`game-card ${isHit ? "hit" : ""}`}>

                  </div>
                </div>

                <SudokuBoard
                  board={board}
                  originalBoard={game.puzzle}
                  selectedCell={selectedCell}
                  setSelectedCell={setSelectedCell}
                  wrongCells={wrongCells}
                  hintedCells={hintedCells}
                />

                <NumberPad
                  onNumberClick={handleNumberClick}
                  onErase={handleErase}
                  onHint={handleHint}
                  hints={hints}
                  hintDisabled={gameOver || isCompleted}
                  completedNumbers={completedNumbers}
                />

                <p className="game-hint">
                  {gameOver
                    ? "Game Over! You've run out of lives."
                    : isCompleted
                    ? "Congratulations! You solved the puzzle!"
                    : "Select an empty cell, then choose a number."}
                </p>

              </div>

              <div className="info-card">
                <h3>How to Play</h3>

                <p>
                  Fill the 9 × 9 grid so every row, column,
                  and 3 × 3 box contains numbers 1 through 9
                  without repetition.
                </p>
                <p>
                  Kapag hindi mo pa din gets, manood ka na 
                  lang sa youtube kase tinatamad ako gumawa 
                  ng tutorial.
                </p>

                {["Each Row", "Each Column", "Each Box"].map(
                  (rule, index) => (
                    <div className="rule-item" key={rule}>
                      <span>0{index + 1}</span>

                      <div>
                        <strong>{rule}</strong>
                        <p>
                          {[
                            "No repeated numbers horizontally.",
                            "No repeated numbers vertically.",
                            "Each box must contain 1–9.",
                          ][index]}
                        </p>
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          </>
        ) : (
          <section className="statistics-page">
            <p className="welcome-text">YOUR PROGRESS</p>
            <h1>Statistics</h1>
            <p className="header-description">
              Track your Sudoku journey.
            </p>

            <div className="statistics-grid">
              <div className="stat-card">
                <span>🎮</span>
                <p>Games Played</p>
                <h2>{stats.gamesPlayed}</h2>
              </div>

              <div className="stat-card">
                <span>🏆</span>
                <p>Games Completed</p>
                <h2>{stats.gamesCompleted}</h2>
              </div>

              <div className="stat-card">
                <span>📊</span>
                <p>Completion Rate</p>
                <h2>
                  {stats.gamesPlayed
                    ? Math.round(
                        (stats.gamesCompleted / stats.gamesPlayed) * 100
                      )
                    : 0}%
                </h2>
              </div>
            </div>
          </section>
        )}

          </main>
          {modal && (
            <div className="modal-backdrop" onClick={() => setModal(null)}>
              <div
                className={`congrats-modal ${modal.type}`}
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="modal-close"
                  onClick={() => setModal(null)}
                  aria-label="Close"
                >
                  ✕
                </button>

                <img
                  className="congrats-image"
                  src={modal.image}
                  alt={modal.type === "win" ? "Congratulations" : "Game over"}
                />

                <p className="congrats-text">{modal.text}</p>
                <button
                  className={`modal-action ${modal.type}`}
                  onClick={() =>
                    modal.type === "win" ? startGame(difficulty) : retryGame()
                  }
                >
                  {modal.type === "win" ? "New Game" : "Try Again"}
                </button>
              </div>
            </div>
          )}
        </div>
      );
}

export default App;
