
import React from 'react';
import { SudokuCell as SudokuCellType, Theme } from '../types';

interface Props {
  cell: SudokuCellType;
  isSelected: boolean;
  isRelated: boolean;
  isSameValue: boolean;
  onClick: () => void;
  theme: Theme;
}

const SudokuCell: React.FC<Props> = ({ cell, isSelected, isRelated, isSameValue, onClick, theme }) => {
  const { value, notes, isFixed, isError, row, col } = cell;

  const getBgColor = () => {
    if (isSelected) return theme.selectedBg;
    if (isSameValue && value !== null) return theme.sameValueBg;
    if (isRelated) return theme.relatedBg;
    return theme.cellBg;
  };

  const getTextColor = () => {
    if (isSelected) return 'text-white';
    if (isFixed) return `${theme.textFixed} font-bold`;
    if (isError) return `${theme.textError} font-semibold`;
    return `${theme.textInput} font-medium`;
  };

  // Border logic for a consistent grid
  const borderT = row === 0 ? `border-t-2 ${theme.thickBorder}` : '';
  const borderL = col === 0 ? `border-l-2 ${theme.thickBorder}` : '';
  
  const borderR = (col + 1) % 3 === 0 
    ? `border-r-2 ${theme.thickBorder}` 
    : `border-r ${theme.thinBorder}`;
    
  const borderB = (row + 1) % 3 === 0 
    ? `border-b-2 ${theme.thickBorder}` 
    : `border-b ${theme.thinBorder}`;

  return (
    <div 
      onClick={onClick}
      className={`relative w-full aspect-square flex items-center justify-center cursor-pointer transition-colors duration-300 select-none border-solid ${getBgColor()} ${borderT} ${borderL} ${borderR} ${borderB}`}
    >
      {value !== null ? (
        <span className={`text-2xl sm:text-3xl ${getTextColor()}`}>
          {value}
        </span>
      ) : (
        <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-1 pointer-events-none">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
            <div key={n} className="flex items-center justify-center text-[9px] sm:text-[11px] leading-none text-slate-400 font-medium">
              {notes.has(n) ? n : ''}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SudokuCell;
