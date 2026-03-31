
import { Grid, SudokuCell } from '../types';

export const generateEmptyGrid = (): number[][] => 
  Array(9).fill(null).map(() => Array(9).fill(0));

const isValid = (grid: number[][], row: number, col: number, num: number): boolean => {
  for (let x = 0; x < 9; x++) if (grid[row][x] === num) return false;
  for (let x = 0; x < 9; x++) if (grid[x][col] === num) return false;
  let startRow = row - (row % 3), startCol = col - (col % 3);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (grid[i + startRow][j + startCol] === num) return false;
  return true;
};

const solve = (grid: number[][]): boolean => {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(grid, row, col, num)) {
            grid[row][col] = num;
            if (solve(grid)) return true;
            grid[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

export const generateSolvedGrid = (): number[][] => {
  const grid = generateEmptyGrid();
  // Fill first row randomly to get different puzzles
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 9; i++) grid[0][i] = nums[i];
  solve(grid);
  return grid;
};

export const generatePuzzle = (difficulty: number = 30): { puzzle: Grid; solution: number[][] } => {
  const solution = generateSolvedGrid();
  const puzzleRaw = solution.map(row => [...row]);
  
  // Remove numbers
  let attempts = 81 - difficulty;
  while (attempts > 0) {
    let row = Math.floor(Math.random() * 9);
    let col = Math.floor(Math.random() * 9);
    if (puzzleRaw[row][col] !== 0) {
      puzzleRaw[row][col] = 0;
      attempts--;
    }
  }

  const puzzle: Grid = puzzleRaw.map((row, rIdx) => 
    row.map((val, cIdx) => ({
      row: rIdx,
      col: cIdx,
      value: val === 0 ? null : val,
      notes: new Set<number>(),
      isFixed: val !== 0,
      isError: false
    }))
  );

  return { puzzle, solution };
};
