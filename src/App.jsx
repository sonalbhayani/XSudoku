import { useState } from 'react'
const createEmptyBoard = () =>
  Array.from({ length: 9 }, () => Array(9).fill(""));


function App() {
  const [board, setBoard] = useState(createEmptyBoard);
  const [message, setMessage] = useState("");
  const [conflictingCells, setConflictingCells] = useState([]);

  // Update cell value
  const handleChange = (row, col, value) => {
    if (!/^[1-9]?$/.test(value)) return;

    const updatedBoard = board.map((r) => [...r]);
    updatedBoard[row][col] = value;

    setBoard(updatedBoard);
    setMessage("");
    setConflictingCells([]);
  };

  // Check duplicates in a group
  const findDuplicates = (cells) => {
    const seen = new Map();
    const conflicts = [];

    cells.forEach(({ value, row, col }) => {
      if (value === "") return;

      if (seen.has(value)) {
        conflicts.push([row, col]);
        conflicts.push(...seen.get(value));
      } else {
        seen.set(value, [[row, col]]);
      }
    });

    return conflicts;
  };

  // Check row
  const isValidRow = (row) => {
    const cells = board[row].map((value, col) => ({
      value,
      row,
      col,
    }));

    return findDuplicates(cells);
  };

  // Check column
  const isValidColumn = (col) => {
    const cells = board.map((r, row) => ({
      value: r[col],
      row,
      col,
    }));

    return findDuplicates(cells);
  };

  // Check 3x3 box
  const isValidBox = (startRow, startCol) => {
    const cells = [];

    for (let row = startRow; row < startRow + 3; row++) {
      for (let col = startCol; col < startCol + 3; col++) {
        cells.push({
          value: board[row][col],
          row,
          col,
        });
      }
    }

    return findDuplicates(cells);
  };

  // Validate complete board
  const handleValidate = () => {
    const conflicts = [];

    for (let i = 0; i < 9; i++) {
      conflicts.push(...isValidRow(i));
      conflicts.push(...isValidColumn(i));
    }

    for (let row = 0; row < 9; row += 3) {
      for (let col = 0; col < 9; col += 3) {
        conflicts.push(...isValidBox(row, col));
      }
    }

    // Remove duplicate coordinates
    const uniqueConflicts = [
      ...new Map(
        conflicts.map(([r, c]) => [`${r}-${c}`, [r, c]])
      ).values(),
    ];

    setConflictingCells(uniqueConflicts);

    if (uniqueConflicts.length > 0) {
      setMessage("Invalid Sudoku! Conflicts found.");
    } else {
      setMessage("Sudoku is valid so far!");
    }
  };

  // Clear board
  const handleClear = () => {
    setBoard(createEmptyBoard());
    setMessage("");
    setConflictingCells([]);
  };

  return (
    <div className='bg-gray-400 flex place-items-center justify-center w-full h-[100vh]'>
    <div className="sudoku-container bg-white p-3 rounded">
      <h1 className='text-2xl font-bold'>Sudoku Validator</h1>

      <p>Enter numbers from 1 to 9 and validate your Sudoku board.</p>

      <div className="board">
        {board.map((row, rowIndex) =>
          row.map((value, colIndex) => {
            const isInvalid = conflictingCells.some(
              ([r, c]) => r === rowIndex && c === colIndex
            );

            return (
              <input
                key={`${rowIndex}-${colIndex}`}
                className={`cell ${isInvalid ? "invalid" : ""}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={value}
                onChange={(e) =>
                  handleChange(rowIndex, colIndex, e.target.value)
                }
                aria-label={`Row ${rowIndex + 1}, Column ${colIndex + 1}`}
              />
            );
          })
        )}
      </div>

      <div className="buttons">
        <button onClick={handleValidate}>Validate</button>
        <button onClick={handleClear}>Clear</button>
      </div>

      {message && (
        <p
          className={`message ${
            conflictingCells.length ? "error" : "success"
          }`}
        >
          {message}
        </p>
      )}
    </div>
    </div>
  );
}

export default App
