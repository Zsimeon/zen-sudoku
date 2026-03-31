
import React, { useState, useEffect } from 'react';
import { 
  RotateCcw, 
  Lightbulb, 
  Eraser, 
  Pencil, 
  Settings, 
  ChevronLeft, 
  Share2, 
  Palette,
  Play,
  Pause,
  Upload,
  X,
  Check,
  Brush,
  Trash2
} from 'lucide-react';
import { GameState, Grid, GameDifficulty, Theme } from './types';
import { generatePuzzle, generateSolvedGrid } from './utils/sudokuLogic';
import SudokuCell from './components/SudokuCell';
import DrawingCanvas from './components/DrawingCanvas';

const THEMES: Theme[] = [
  {
    name: 'Default',
    appBg: 'bg-slate-50',
    gridBg: 'bg-slate-900',
    cellBg: 'bg-white',
    selectedBg: 'bg-blue-600',
    relatedBg: 'bg-blue-50',
    sameValueBg: 'bg-blue-200',
    textFixed: 'text-slate-900',
    textInput: 'text-blue-700',
    textError: 'text-red-500',
    thickBorder: 'border-slate-900',
    thinBorder: 'border-slate-900',
    drawingColor: '#2563eb'
  },
  {
    name: 'Warm',
    appBg: 'bg-amber-50',
    gridBg: 'bg-amber-950',
    cellBg: 'bg-orange-50',
    selectedBg: 'bg-orange-600',
    relatedBg: 'bg-orange-100',
    sameValueBg: 'bg-orange-200',
    textFixed: 'text-amber-900',
    textInput: 'text-orange-700',
    textError: 'text-red-600',
    thickBorder: 'border-amber-950',
    thinBorder: 'border-amber-950',
    drawingColor: '#ea580c'
  },
  {
    name: 'Fresh',
    appBg: 'bg-emerald-50',
    gridBg: 'bg-emerald-950',
    cellBg: 'bg-emerald-50',
    selectedBg: 'bg-emerald-600',
    relatedBg: 'bg-emerald-100',
    sameValueBg: 'bg-emerald-200',
    textFixed: 'text-emerald-900',
    textInput: 'text-emerald-700',
    textError: 'text-red-500',
    thickBorder: 'border-emerald-950',
    thinBorder: 'border-emerald-950',
    drawingColor: '#059669'
  },
  {
    name: 'Soft',
    appBg: 'bg-rose-50',
    gridBg: 'bg-rose-950',
    cellBg: 'bg-rose-50',
    selectedBg: 'bg-rose-600',
    relatedBg: 'bg-rose-100',
    sameValueBg: 'bg-rose-200',
    textFixed: 'text-rose-900',
    textInput: 'text-rose-700',
    textError: 'text-red-500',
    thickBorder: 'border-rose-950',
    thinBorder: 'border-rose-950',
    drawingColor: '#e11d48'
  },
  {
    name: 'Cool',
    appBg: 'bg-indigo-50',
    gridBg: 'bg-indigo-950',
    cellBg: 'bg-indigo-50',
    selectedBg: 'bg-indigo-600',
    relatedBg: 'bg-indigo-100',
    sameValueBg: 'bg-indigo-200',
    textFixed: 'text-indigo-900',
    textInput: 'text-indigo-700',
    textError: 'text-red-500',
    thickBorder: 'border-indigo-950',
    thinBorder: 'border-indigo-950',
    drawingColor: '#4f46e5'
  },
];

const DIFFICULTY_MAP = {
  [GameDifficulty.EASY]: 45,
  [GameDifficulty.MEDIUM]: 35,
  [GameDifficulty.HARD]: 25,
  [GameDifficulty.EXPERT]: 20,
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const { puzzle, solution } = generatePuzzle(DIFFICULTY_MAP[GameDifficulty.MEDIUM]);
    return {
      grid: puzzle,
      solution,
      selectedCell: null,
      isNoteMode: false,
      history: [puzzle],
      historyIndex: 0,
      timer: 0,
      isGameOver: false,
      isDrawingMode: false,
      theme: THEMES[0],
      difficulty: GameDifficulty.MEDIUM,
    };
  });

  const [isPaused, setIsPaused] = useState(false);
  const [showPalette, setShowPalette] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  const [importGrid, setImportGrid] = useState<number[][]>(() => Array(9).fill(0).map(() => Array(9).fill(0)));
  const [importError, setImportError] = useState('');
  const [importSelectedCell, setImportSelectedCell] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (isPaused || gameState.isGameOver) return;
    const interval = setInterval(() => {
      setGameState(prev => ({ ...prev, timer: prev.timer + 1 }));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaused, gameState.isGameOver]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const saveHistory = (newGrid: Grid) => {
    setGameState(prev => {
      const newHistory = prev.history.slice(0, prev.historyIndex + 1);
      return {
        ...prev,
        grid: newGrid,
        history: [...newHistory, newGrid],
        historyIndex: newHistory.length
      };
    });
  };

  const handleCellClick = (row: number, col: number) => {
    setGameState(prev => ({ ...prev, selectedCell: [row, col] }));
  };

  const handleNumberInput = (num: number) => {
    if (!gameState.selectedCell || gameState.isGameOver || isPaused) return;
    const [row, col] = gameState.selectedCell;
    const cell = gameState.grid[row][col];
    if (cell.isFixed) return;

    // Deep clone the grid and notes to ensure reactivity
    const newGrid = gameState.grid.map(r => r.map(c => ({ 
      ...c, 
      notes: new Set(Array.from(c.notes)) 
    })));
    const targetCell = newGrid[row][col];

    if (gameState.isNoteMode) {
      // NOTE MODE: Indicator is lit
      if (targetCell.value !== null) {
        // If switching from value to notes, clear value first
        targetCell.value = null;
        targetCell.isError = false;
      }
      
      if (targetCell.notes.has(num)) {
        targetCell.notes.delete(num); // Selective removal of a single note
      } else {
        targetCell.notes.add(num); // Add note
      }
    } else {
      // VALUE MODE: Indicator is not lit
      if (targetCell.value === num) {
        targetCell.value = null; // Selective removal: toggle off if same
        targetCell.isError = false;
      } else {
        targetCell.value = num;
        targetCell.notes = new Set(); // Clear notes when setting a value
        targetCell.isError = num !== gameState.solution[row][col];
      }
    }

    saveHistory(newGrid);
    checkWinCondition(newGrid);
  };

  const checkWinCondition = (grid: Grid) => {
    const isFull = grid.every(row => row.every(cell => cell.value !== null && !cell.isError));
    if (isFull) {
      setGameState(prev => ({ ...prev, isGameOver: true }));
    }
  };

  const handleUndo = () => {
    if (gameState.historyIndex > 0) {
      setGameState(prev => ({
        ...prev,
        grid: prev.history[prev.historyIndex - 1],
        historyIndex: prev.historyIndex - 1
      }));
    }
  };

  const handleEraser = () => {
    if (!gameState.selectedCell) return;
    const [row, col] = gameState.selectedCell;
    const cell = gameState.grid[row][col];
    if (cell.isFixed) return;

    const newGrid = gameState.grid.map(r => r.map(c => ({ ...c, notes: new Set(c.notes) })));
    newGrid[row][col].value = null;
    newGrid[row][col].notes = new Set();
    newGrid[row][col].isError = false;
    saveHistory(newGrid);
  };

  const handleHint = () => {
    const candidates: [number, number][] = [];
    gameState.grid.forEach((row, r) => {
      row.forEach((cell, c) => {
        if (!cell.isFixed && (cell.value === null || cell.isError)) {
          candidates.push([r, c]);
        }
      });
    });

    if (candidates.length === 0) return;
    const [r, c] = candidates[Math.floor(Math.random() * candidates.length)];
    const newGrid = gameState.grid.map(row => row.map(cell => ({ ...cell, notes: new Set(cell.notes) })));
    newGrid[r][c].value = gameState.solution[r][c];
    newGrid[r][c].isFixed = true;
    newGrid[r][c].notes = new Set();
    newGrid[r][c].isError = false;
    
    saveHistory(newGrid);
    checkWinCondition(newGrid);
  };

  const restartGame = (difficulty?: GameDifficulty) => {
    const diff = difficulty || gameState.difficulty;
    const { puzzle, solution } = generatePuzzle(DIFFICULTY_MAP[diff]);
    setGameState({
      grid: puzzle,
      solution,
      selectedCell: null,
      isNoteMode: false,
      history: [puzzle],
      historyIndex: 0,
      timer: 0,
      isGameOver: false,
      isDrawingMode: false,
      theme: gameState.theme,
      difficulty: diff,
    });
    setIsPaused(false);
  };

  const handleImport = () => {
    // Check if the grid has at least some numbers
    const hasNumbers = importGrid.some(row => row.some(val => val !== 0));
    if (!hasNumbers) {
      setImportError('Please enter at least one number.');
      return;
    }

    // We need to solve it to get a solution grid
    const solution = importGrid.map(row => [...row]);
    const isSolvable = solveGrid(solution);

    if (!isSolvable) {
      setImportError('This puzzle is not solvable.');
      return;
    }

    const puzzle: Grid = importGrid.map((row, rIdx) => 
      row.map((val, cIdx) => ({
        row: rIdx,
        col: cIdx,
        value: val === 0 ? null : val,
        notes: new Set<number>(),
        isFixed: val !== 0,
        isError: false
      }))
    );

    setGameState({
      grid: puzzle,
      solution,
      selectedCell: null,
      isNoteMode: false,
      history: [puzzle],
      historyIndex: 0,
      timer: 0,
      isGameOver: false,
      isDrawingMode: false,
      theme: gameState.theme,
      difficulty: GameDifficulty.MEDIUM,
    });
    setShowImport(false);
    setImportGrid(Array(9).fill(0).map(() => Array(9).fill(0)));
    setImportError('');
    setImportSelectedCell(null);
  };

  const handleImportCellClick = (r: number, c: number) => {
    setImportSelectedCell([r, c]);
  };

  const handleImportNumberInput = (num: number) => {
    if (!importSelectedCell) return;
    const [r, c] = importSelectedCell;
    const newGrid = importGrid.map((row, rIdx) => 
      row.map((val, cIdx) => (rIdx === r && cIdx === c ? (val === num ? 0 : num) : val))
    );
    setImportGrid(newGrid);
  };

  const solveGrid = (grid: number[][]): boolean => {
    const isValid = (g: number[][], r: number, c: number, n: number): boolean => {
      for (let x = 0; x < 9; x++) if (g[r][x] === n) return false;
      for (let x = 0; x < 9; x++) if (g[x][c] === n) return false;
      let startRow = r - (r % 3), startCol = c - (c % 3);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          if (g[i + startRow][j + startCol] === n) return false;
      return true;
    };

    const solve = (g: number[][]): boolean => {
      for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
          if (g[row][col] === 0) {
            for (let num = 1; num <= 9; num++) {
              if (isValid(g, row, col, num)) {
                g[row][col] = num;
                if (solve(g)) return true;
                g[row][col] = 0;
              }
            }
            return false;
          }
        }
      }
      return true;
    };

    return solve(grid);
  };

  const isRelated = (r: number, c: number) => {
    if (!gameState.selectedCell) return false;
    const [selR, selC] = gameState.selectedCell;
    if (r === selR || c === selC) return true;
    const boxR = Math.floor(selR / 3), boxC = Math.floor(selC / 3);
    const cellBoxR = Math.floor(r / 3), cellBoxC = Math.floor(c / 3);
    return boxR === cellBoxR && boxC === cellBoxC;
  };

  const isSameValue = (val: number | null) => {
    if (!gameState.selectedCell || val === null) return false;
    const [r, c] = gameState.selectedCell;
    return gameState.grid[r][c].value === val;
  };

  return (
    <div className={`flex flex-col h-screen max-w-md mx-auto overflow-hidden shadow-2xl relative select-none transition-colors duration-300 ${gameState.theme.appBg}`}>
      <header className="px-4 pt-6 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setShowImport(true)} className={`p-1 flex items-center gap-1 hover:text-blue-600 transition-colors ${gameState.theme.textFixed}`}>
            <Upload className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase">Import</span>
          </button>
        </div>
        <span className="text-xs text-slate-400 font-bold uppercase tracking-widest">Sudoku Pro</span>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowPalette(!showPalette)} className={`p-1 transition-colors ${showPalette ? 'text-blue-600' : gameState.theme.textFixed}`}>
            <Palette className="w-5 h-5" />
          </button>
        </div>
      </header>

      {showPalette && (
        <div className="px-4 py-3 flex justify-center gap-3 bg-white/50 backdrop-blur-sm border-y border-slate-200 animate-in slide-in-from-top duration-300">
          {THEMES.map(theme => (
            <button
              key={theme.name}
              onClick={() => {
                setGameState(prev => ({ ...prev, theme }));
                setShowPalette(false);
              }}
              className={`w-8 h-8 rounded-full border-2 ${theme.appBg} ${gameState.theme.name === theme.name ? 'border-blue-600 scale-110' : 'border-white'} shadow-sm transition-all`}
            />
          ))}
        </div>
      )}

      <section className="px-6 py-2 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Difficulty</span>
          <button 
            onClick={() => setShowDifficultyModal(true)}
            className="flex items-center gap-2 mt-1 bg-white/50 px-3 py-1 rounded-full hover:bg-white transition-all group"
          >
            <span className="text-sm font-black text-blue-600 uppercase">{gameState.difficulty}</span>
            <ChevronLeft className="w-4 h-4 text-slate-400 -rotate-90 group-hover:text-blue-600 transition-colors" />
          </button>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center min-w-[70px]">
             <span className="text-[10px] text-slate-400 uppercase font-bold">Timer</span>
             <div className="flex items-center gap-2">
               <span className="text-sm font-mono font-black">{formatTime(gameState.timer)}</span>
               <button onClick={() => setIsPaused(!isPaused)} className="hover:scale-110 transition-transform">
                 {isPaused ? <Play size={16} className="text-blue-600 fill-blue-600" /> : <Pause size={16} className="text-slate-400 fill-slate-400" />}
               </button>
             </div>
          </div>
        </div>
      </section>

      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <div className={`w-full aspect-square ${gameState.theme.gridBg} overflow-hidden shadow-2xl relative transition-colors duration-300`}>
          <DrawingCanvas isActive={gameState.isDrawingMode} color={gameState.theme.drawingColor} />
          <div className={`grid grid-cols-9 grid-rows-9 h-full w-full ${gameState.theme.gridBg} gap-0 transition-colors duration-300`}>
            {gameState.grid.map((row, rIdx) => 
              row.map((cell, cIdx) => (
                <SudokuCell 
                  key={`${rIdx}-${cIdx}`}
                  cell={cell}
                  isSelected={gameState.selectedCell?.[0] === rIdx && gameState.selectedCell?.[1] === cIdx}
                  isRelated={isRelated(rIdx, cIdx)}
                  isSameValue={isSameValue(cell.value)}
                  onClick={() => handleCellClick(rIdx, cIdx)}
                  theme={gameState.theme}
                />
              ))
            )}
          </div>
        </div>
      </main>

      <div className="flex items-center justify-around px-4 pb-6">
        <ActionButton icon={<RotateCcw />} label="Undo" onClick={handleUndo} />
        <ActionButton icon={<Eraser />} label="Erase" onClick={handleEraser} />
        
        <button 
          onClick={() => setGameState(prev => ({ ...prev, isNoteMode: !prev.isNoteMode, isDrawingMode: false }))}
          className={`flex flex-col items-center gap-1 group relative`}
        >
          <div className={`p-3 rounded-full transition-all border-2 ${gameState.isNoteMode ? 'bg-blue-600 border-blue-400 shadow-lg shadow-blue-200' : 'bg-slate-50 border-transparent hover:bg-slate-100'}`}>
            <Pencil className={`w-6 h-6 ${gameState.isNoteMode ? 'text-white' : 'text-slate-600'}`} />
          </div>
          <span className={`text-[10px] font-bold ${gameState.isNoteMode ? 'text-blue-600' : 'text-slate-500'}`}>Notes</span>
        </button>

        <button 
          onClick={() => setGameState(prev => ({ ...prev, isDrawingMode: !prev.isDrawingMode, isNoteMode: false }))}
          className={`flex flex-col items-center gap-1 group relative`}
        >
          <div className={`p-3 rounded-full transition-all border-2 ${gameState.isDrawingMode ? 'bg-orange-500 border-orange-400 shadow-lg shadow-orange-200' : 'bg-slate-50 border-transparent hover:bg-slate-100'}`}>
            <Brush className={`w-6 h-6 ${gameState.isDrawingMode ? 'text-white' : 'text-slate-600'}`} />
          </div>
          <span className={`text-[10px] font-bold ${gameState.isDrawingMode ? 'text-orange-600' : 'text-slate-500'}`}>Draw</span>
          {gameState.isDrawingMode && (
            <button 
              onClick={(e) => { e.stopPropagation(); window.dispatchEvent(new CustomEvent('clear-sudoku-canvas')); }}
              className="absolute -top-2 -right-2 bg-white p-1 rounded-full shadow-md border border-slate-200 text-red-500 hover:scale-110 transition-transform"
            >
              <Trash2 size={12} />
            </button>
          )}
        </button>

        <ActionButton icon={<Lightbulb />} label="Hint" onClick={handleHint} />
      </div>

      <div className="bg-slate-50 p-4 pb-10 rounded-t-[2.5rem] border-t-2 border-slate-200 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <div className="grid grid-cols-9 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <NumberButton 
              key={num} 
              num={num} 
              isNoteMode={gameState.isNoteMode} 
              onClick={() => handleNumberInput(num)} 
            />
          ))}
        </div>
      </div>

      {/* Victory / Game Over Overlays omitted for brevity but remain functional as per last state */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 z-50 bg-white/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
           <div className="bg-blue-50 p-8 rounded-[2rem] shadow-2xl mb-8 border border-blue-100">
            <h2 className="text-5xl font-black text-blue-600 mb-4 italic">GENIUS!</h2>
            <p className="text-slate-500 font-medium">Expert Puzzle Completed</p>
            <p className="text-4xl font-mono font-black text-slate-800 my-6">{formatTime(gameState.timer)}</p>
            <div className="flex justify-around gap-4 text-sm bg-white p-4 rounded-2xl shadow-inner">
               <div className="text-center">
                 <span className="block text-slate-400 text-[9px] font-bold uppercase">Time</span>
                 <span className="text-lg font-black text-blue-600">{formatTime(gameState.timer)}</span>
               </div>
               <div className="w-px bg-slate-100"></div>
               <div className="text-center">
                 <span className="block text-slate-400 text-[9px] font-bold uppercase">Points</span>
                 <span className="text-lg font-black text-blue-600">4,280</span>
               </div>
            </div>
          </div>
          <button 
            onClick={restartGame}
            className="bg-blue-600 text-white font-black text-xl py-5 px-16 rounded-3xl shadow-xl hover:shadow-blue-300 hover:scale-105 active:scale-95 transition-all"
          >
            Play Again
          </button>
        </div>
      )}
      {/* Import Modal */}
      {showImport && (
        <div className="absolute inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-slate-800">Custom Puzzle</h3>
              <button onClick={() => { setShowImport(false); setImportError(''); setImportSelectedCell(null); }} className="p-2 hover:bg-slate-100 rounded-full">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className={`aspect-square w-full grid grid-cols-9 grid-rows-9 ${gameState.theme.gridBg} border-2 ${gameState.theme.thickBorder} rounded overflow-hidden mb-6 transition-colors duration-300`}>
                {importGrid.map((row, rIdx) => 
                  row.map((val, cIdx) => {
                    const isSelected = importSelectedCell?.[0] === rIdx && importSelectedCell?.[1] === cIdx;
                    const borderR = (cIdx + 1) % 3 === 0 && cIdx !== 8 
                      ? `border-r-2 ${gameState.theme.thickBorder}` 
                      : `border-r ${gameState.theme.thinBorder}`;
                    const borderB = (rIdx + 1) % 3 === 0 && rIdx !== 8 
                      ? `border-b-2 ${gameState.theme.thickBorder}` 
                      : `border-b ${gameState.theme.thinBorder}`;
                    
                    let bg = gameState.theme.cellBg;
                    let text = gameState.theme.textFixed;
                    if (isSelected) {
                      bg = gameState.theme.selectedBg;
                      text = 'text-white';
                    }
 
                    return (
                      <div 
                        key={`${rIdx}-${cIdx}`}
                        onClick={() => handleImportCellClick(rIdx, cIdx)}
                        className={`flex items-center justify-center text-xl font-bold cursor-pointer transition-colors duration-300 ${bg} ${text} ${borderR} ${borderB}`}
                      >
                        {val !== 0 ? val : ''}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="grid grid-cols-5 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button
                    key={num}
                    onClick={() => handleImportNumberInput(num)}
                    className="aspect-square flex items-center justify-center bg-slate-100 rounded-xl text-lg font-black text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-all"
                  >
                    {num}
                  </button>
                ))}
                <button
                  onClick={() => {
                    if (importSelectedCell) {
                      const [r, c] = importSelectedCell;
                      const newGrid = importGrid.map((row, rIdx) => 
                        row.map((val, cIdx) => (rIdx === r && cIdx === c ? 0 : val))
                      );
                      setImportGrid(newGrid);
                    }
                  }}
                  className="aspect-square flex items-center justify-center bg-slate-100 rounded-xl text-slate-700 hover:bg-red-50 hover:text-red-600 transition-all"
                >
                  <Eraser size={20} />
                </button>
              </div>
            </div>

            {importError && <p className="text-red-500 text-[10px] font-bold mb-4 text-center">{importError}</p>}
            
            <button
              onClick={handleImport}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Start Puzzle
            </button>
          </div>
        </div>
      )}

      {/* Difficulty Modal */}
      {showDifficultyModal && (
        <div className="absolute inset-0 z-[60] bg-black/40 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-2xl font-black text-slate-800 mb-6 text-center">Select Difficulty</h3>
            <div className="flex flex-col gap-3">
              {[GameDifficulty.EASY, GameDifficulty.MEDIUM, GameDifficulty.HARD, GameDifficulty.EXPERT].map(diff => (
                <button
                  key={diff}
                  onClick={() => {
                    restartGame(diff);
                    setShowDifficultyModal(false);
                  }}
                  className={`py-4 rounded-2xl font-black text-lg transition-all ${
                    gameState.difficulty === diff
                      ? 'bg-blue-600 text-white shadow-xl shadow-blue-100 scale-105'
                      : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowDifficultyModal(false)}
              className="w-full mt-8 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ActionButton = ({ icon, label, onClick, badge }: any) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group relative">
    <div className="p-3 bg-slate-50 rounded-full group-hover:bg-slate-100 group-active:bg-slate-200 transition-colors border-2 border-transparent">
      {React.cloneElement(icon, { className: "w-6 h-6 text-slate-600" })}
    </div>
    <span className="text-[10px] text-slate-500 font-bold">{label}</span>
    {badge && <div className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-black px-1.5 rounded-full border-2 border-white">{badge}</div>}
  </button>
);

interface NumberButtonProps {
  num: number;
  isNoteMode: boolean;
  onClick: () => void;
}

const NumberButton: React.FC<NumberButtonProps> = ({ num, isNoteMode, onClick }) => (
  <button 
    onClick={onClick}
    className="relative flex items-center justify-center aspect-[2/3] bg-white rounded-xl border-2 border-slate-200 text-slate-800 text-3xl font-black active:bg-blue-600 active:text-white active:border-blue-400 active:scale-95 transition-all shadow-sm hover:border-blue-300"
  >
    {num}
    {/* Corner indicator dot: lit when Note Mode is active */}
    <div 
      className={`absolute top-2 right-2 w-2 h-2 rounded-full transition-all duration-300 border border-white/50 ${
        isNoteMode 
          ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.8)] scale-110' 
          : 'bg-slate-200 scale-100'
      }`}
    ></div>
  </button>
);

export default App;
