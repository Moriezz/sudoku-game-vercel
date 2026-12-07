
const DIFFICULTY_CLUES = {
  DDS: [40, 45],
  Easy: [32, 39],
  Medium: [26, 31],
  Hard: [22, 25],
};

function shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function isValid(board, row, col, number) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === number) return false;
    if (board[i][col] === number) return false;
  }

  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;

  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      if (board[r][c] === number) return false;
    }
  }

  return true;
}

// Generate a complete randomized Sudoku solution
function generateSolution() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));

  function fillBoard() {
    let bestCell = null;
    let bestCandidates = null;

    // Find the empty cell with the fewest possible numbers
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (board[row][col] !== 0) continue;

        const candidates = shuffle(
          Array.from({ length: 9 }, (_, i) => i + 1)
            .filter(number => isValid(board, row, col, number))
        );

        if (candidates.length === 0) return false;

        if (!bestCandidates || candidates.length < bestCandidates.length) {
          bestCell = { row, col };
          bestCandidates = candidates;
        }
      }
    }

    if (!bestCell) return true;

    const { row, col } = bestCell;

    for (const number of bestCandidates) {
      board[row][col] = number;

      if (fillBoard()) return true;

      board[row][col] = 0;
    }

    return false;
  }

  fillBoard();
  return board;
}

// Count possible solutions, stopping once there are two
function countSolutions(board) {
  let bestCell = null;
  let bestCandidates = null;

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] !== 0) continue;

      const candidates = [];

      for (let number = 1; number <= 9; number++) {
        if (isValid(board, row, col, number)) {
          candidates.push(number);
        }
      }

      if (candidates.length === 0) return 0;

      if (!bestCandidates || candidates.length < bestCandidates.length) {
        bestCell = { row, col };
        bestCandidates = candidates;
      }
    }
  }

  if (!bestCell) return 1;

  let solutions = 0;
  const { row, col } = bestCell;

  for (const number of bestCandidates) {
    board[row][col] = number;

    solutions += countSolutions(board);

    board[row][col] = 0;

    if (solutions >= 2) return 2;
  }

  return solutions;
}

// Create a puzzle with a unique solution
export function generatePuzzle(difficulty) {
  const solution = generateSolution();
  const puzzle = solution.map(row => [...row]);

  const [minClues, maxClues] = DIFFICULTY_CLUES[difficulty];
  const targetClues =
    Math.floor(Math.random() * (maxClues - minClues + 1)) + minClues;

  let clues = 81;

  const positions = shuffle(
    Array.from({ length: 81 }, (_, i) => i)
  );

  for (const position of positions) {
    if (clues <= targetClues) break;

    const row = Math.floor(position / 9);
    const col = position % 9;

    const previousValue = puzzle[row][col];
    puzzle[row][col] = 0;

    const testBoard = puzzle.map(r => [...r]);

    if (countSolutions(testBoard) === 1) {
      clues--;
    } else {
      puzzle[row][col] = previousValue;
    }
  }

  return {
    puzzle,
    solution,
    clues,
  };
}
