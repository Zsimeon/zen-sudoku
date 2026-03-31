
export interface SudokuCell {
  row: number;
  col: number;
  value: number | null; // The final filled value
  notes: Set<number>;   // Candidates
  isFixed: boolean;     // If it was part of the original puzzle
  isError: boolean;     // If the filled value is incorrect
}

export type Grid = SudokuCell[][];

export enum GameDifficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
  EXPERT = 'Expert'
}

export interface Theme {
  name: string;
  appBg: string;
  gridBg: string;
  cellBg: string;
  selectedBg: string;
  relatedBg: string;
  sameValueBg: string;
  textFixed: string;
  textInput: string;
  textError: string;
  thickBorder: string;
  thinBorder: string;
  drawingColor: string;
}

export interface GameState {
  grid: Grid;
  solution: number[][];
  selectedCell: [number, number] | null;
  isNoteMode: boolean;
  history: Grid[];
  historyIndex: number;
  timer: number;
  isGameOver: boolean;
  isDrawingMode: boolean;
  theme: Theme;
  difficulty: GameDifficulty;
}
